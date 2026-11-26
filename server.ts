import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import {createServer as createViteServer} from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_RECIPIENT = 'gnoa2016@gmail.com';
const CAPTCHA_SECRET = process.env.CAPTCHA_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const CAPTCHA_TTL_MS = 10 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 6;

const usedCaptchas = new Map<string, number>();
const rateLimitStore = new Map<string, {count: number; resetAt: number}>();

function cleanupExpiredMaps(): void {
  const now = Date.now();
  for (const [id, expiresAt] of usedCaptchas.entries()) {
    if (expiresAt <= now) {
      usedCaptchas.delete(id);
    }
  }
  for (const [ip, entry] of rateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(ip);
    }
  }
}

setInterval(cleanupExpiredMaps, 60 * 1000).unref();

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function sanitizeSingleLine(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/[\r\n\t\0]/g, ' ').replace(/\s+/g, ' ').trim();
}

function sanitizeMessage(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/\0/g, '').replace(/\r\n/g, '\n').trim();
}

function getRecipientEmail(): string {
  const configured = sanitizeSingleLine(
    process.env.CONTACT_RECIPIENT_EMAIL || process.env.CONTACT_TO_EMAIL,
  );
  return isValidEmail(configured) ? configured : DEFAULT_RECIPIENT;
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac('sha256', CAPTCHA_SECRET).update(payloadB64).digest('base64url');
}

function hashCaptchaAnswer(id: string, answer: string): string {
  return crypto
    .createHmac('sha256', CAPTCHA_SECRET)
    .update(`${id}:${answer.trim().toUpperCase()}`)
    .digest('hex');
}

function generateCaptchaCode(length = 5): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += alphabet[crypto.randomInt(0, alphabet.length)];
  }
  return result;
}

function buildCaptchaSvg(code: string): string {
  const width = 188;
  const height = 56;
  const chars = code.split('');

  const noiseLines = Array.from({length: 5}, (_, idx) => {
    const x1 = crypto.randomInt(0, 40);
    const y1 = crypto.randomInt(6, height - 6);
    const x2 = crypto.randomInt(width - 40, width);
    const y2 = crypto.randomInt(6, height - 6);
    const stroke = idx % 2 === 0 ? '#7DD3FC' : '#94A3B8';
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1.25" stroke-opacity="0.55" />`;
  }).join('');

  const noiseDots = Array.from({length: 14}, () => {
    const cx = crypto.randomInt(8, width - 8);
    const cy = crypto.randomInt(6, height - 6);
    return `<circle cx="${cx}" cy="${cy}" r="1.2" fill="#64748B" fill-opacity="0.35" />`;
  }).join('');

  const charElements = chars
    .map((char, index) => {
      const x = 24 + index * 32 + crypto.randomInt(-3, 4);
      const y = 37 + crypto.randomInt(-4, 5);
      const rotate = crypto.randomInt(-14, 15);
      const fill = index % 2 === 0 ? '#0F172A' : '#0369A1';
      return `<text x="${x}" y="${y}" fill="${fill}" font-family="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif" font-size="26" font-weight="700" letter-spacing="1" transform="rotate(${rotate} ${x} ${y})">${char}</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Código de verificación anti-spam">
    <rect width="${width}" height="${height}" rx="8" fill="#F8FAFC" />
    ${noiseLines}
    ${noiseDots}
    ${charElements}
  </svg>`;
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const current = rateLimitStore.get(ip);
  if (!current || current.resetAt <= now) {
    rateLimitStore.set(ip, {count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS});
    return true;
  }
  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  current.count += 1;
  return true;
}

function verifyCaptcha(token: string, answer: string): {valid: boolean; reason?: string} {
  if (!token || !answer) {
    return {valid: false, reason: 'Por favor, introduce el código de verificación.'};
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return {valid: false, reason: 'El código de verificación no es válido. Actualízalo e inténtalo de nuevo.'};
  }
  const [payloadB64, signature] = parts;
  const expectedSig = signPayload(payloadB64);

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return {valid: false, reason: 'La verificación ha caducado o no es válida.'};
  }

  let parsed: {id: string; hash: string; exp: number};
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return {valid: false, reason: 'Error al validar el código de verificación.'};
  }

  if (!parsed.id || !parsed.hash || typeof parsed.exp !== 'number') {
    return {valid: false, reason: 'Token de verificación incompleto.'};
  }

  if (Date.now() > parsed.exp) {
    return {valid: false, reason: 'El código de verificación ha expirado. Genera uno nuevo.'};
  }

  if (usedCaptchas.has(parsed.id)) {
    return {valid: false, reason: 'Este código ya fue utilizado. Solicita uno nuevo.'};
  }

  const candidateHash = hashCaptchaAnswer(parsed.id, answer);
  const candBuf = Buffer.from(candidateHash, 'utf8');
  const storedBuf = Buffer.from(parsed.hash, 'utf8');
  if (candBuf.length !== storedBuf.length || !crypto.timingSafeEqual(candBuf, storedBuf)) {
    return {valid: false, reason: 'El código introducido no coincide con la imagen.'};
  }

  usedCaptchas.set(parsed.id, parsed.exp);
  return {valid: true};
}

function resolveRequestOrigin(req: express.Request): {referer: string; origin: string} {
  const rawOrigin = sanitizeSingleLine(req.headers.origin);
  const rawReferer = sanitizeSingleLine(req.headers.referer);

  if (rawOrigin && /^https?:\/\//i.test(rawOrigin)) {
    return {
      origin: rawOrigin,
      referer: rawReferer && /^https?:\/\//i.test(rawReferer) ? rawReferer : `${rawOrigin}/`,
    };
  }

  if (rawReferer && /^https?:\/\//i.test(rawReferer)) {
    try {
      const url = new URL(rawReferer);
      return {origin: url.origin, referer: rawReferer};
    } catch {
      // Fallback below
    }
  }

  const host = sanitizeSingleLine(req.get('host'));
  const appUrl = sanitizeSingleLine(process.env.APP_URL);
  if (appUrl && /^https?:\/\//i.test(appUrl) && (!host || /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host))) {
    try {
      const url = new URL(appUrl);
      return {origin: url.origin, referer: `${url.origin}/`};
    } catch {
      // Fallback below
    }
  }

  if (host) {
    const origin = `${req.protocol}://${host}`;
    return {origin, referer: `${origin}/`};
  }

  return {origin: 'http://localhost:3000', referer: 'http://localhost:3000/'};
}

class FormSubmitError extends Error {
  needsActivation: boolean;

  constructor(message: string, needsActivation = false) {
    super(message);
    this.needsActivation = needsActivation;
  }
}

async function forwardToFormSubmit(
  payload: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  },
  recipientEmail: string,
  origin: string,
  referer: string,
  userAgent: string,
): Promise<void> {
  const formSubmitUrl = `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`;
  const response = await fetch(formSubmitUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Referer: referer,
      Origin: origin,
      'User-Agent': userAgent,
    },
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      phone: payload.phone || 'No especificado',
      subject: payload.subject,
      message: payload.message,
      _subject: `[CV Web] ${payload.subject} — ${payload.name}`,
      _replyto: payload.email,
      _template: 'table',
      _captcha: 'false',
      _honey: '',
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    success?: boolean | string;
    message?: string;
  };

  const succeeded = response.ok && (data.success === true || data.success === 'true');
  if (!succeeded) {
    const upstreamMsg = data.message || `FormSubmit respondió con estado ${response.status}`;
    const needsActivation = /activation|activate/i.test(upstreamMsg);
    throw new FormSubmitError(upstreamMsg, needsActivation);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '64kb'}));

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok'});
  });

  app.get('/api/captcha', (_req, res) => {
    const id = crypto.randomUUID();
    const code = generateCaptchaCode(5);
    const exp = Date.now() + CAPTCHA_TTL_MS;
    const payload = {
      id,
      hash: hashCaptchaAnswer(id, code),
      exp,
    };
    const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const signature = signPayload(payloadB64);
    const token = `${payloadB64}.${signature}`;
    const svg = buildCaptchaSvg(code);

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      token,
      svg,
      expiresAt: exp,
    });
  });

  app.post('/api/contact', async (req, res) => {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Has realizado demasiados envíos seguidos. Por favor, espera unos minutos antes de volver a intentarlo.',
      });
      return;
    }

    const body = req.body ?? {};
    const honeypot = sanitizeSingleLine(body.website);
    if (honeypot.length > 0) {
      res.status(400).json({
        ok: false,
        error: 'No se pudo procesar la solicitud.',
      });
      return;
    }

    const name = sanitizeSingleLine(body.name);
    const email = sanitizeSingleLine(body.email);
    const phone = sanitizeSingleLine(body.phone);
    const subject = sanitizeSingleLine(body.subject) || 'Contacto profesional — Web Mª Pilar Sánchez';
    const message = sanitizeMessage(body.message);
    const captchaToken = sanitizeSingleLine(body.captchaToken);
    const captchaAnswer = sanitizeSingleLine(body.captchaAnswer);

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ok: false, error: 'Introduce un nombre válido (entre 2 y 120 caracteres).'});
      return;
    }
    if (!isValidEmail(email) || email.length > 160) {
      res.status(400).json({ok: false, error: 'Introduce una dirección de correo electrónico válida.'});
      return;
    }
    if (phone.length > 80) {
      res.status(400).json({ok: false, error: 'El campo de teléfono o empresa es demasiado largo.'});
      return;
    }
    if (subject.length < 3 || subject.length > 140) {
      res.status(400).json({ok: false, error: 'Indica un asunto breve (entre 3 y 140 caracteres).'});
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ok: false, error: 'El mensaje debe tener entre 10 y 3000 caracteres.'});
      return;
    }

    const captchaCheck = verifyCaptcha(captchaToken, captchaAnswer);
    if (!captchaCheck.valid) {
      res.status(400).json({
        ok: false,
        captchaInvalid: true,
        error: captchaCheck.reason || 'Código de verificación incorrecto.',
      });
      return;
    }

    const recipientEmail = getRecipientEmail();
    const {origin, referer} = resolveRequestOrigin(req);
    const userAgent =
      sanitizeSingleLine(req.headers['user-agent']) ||
      'Mozilla/5.0 (compatible; CVWebContact/1.0)';

    try {
      await forwardToFormSubmit({name, email, phone, subject, message}, recipientEmail, origin, referer, userAgent);
      res.json({
        ok: true,
        delivered: true,
        mode: 'formsubmit',
        recipient: recipientEmail,
      });
    } catch (error) {
      if (error instanceof FormSubmitError && error.needsActivation) {
        res.status(202).json({
          ok: false,
          needsActivation: true,
          recipient: recipientEmail,
          error: `Activación pendiente en FormSubmit: se ha enviado un correo con el enlace «Activate Form» a ${recipientEmail}. Ábrelo (revisa también Spam) y haz clic en él para activar los envíos desde este dominio.`,
        });
        return;
      }

      console.error('Error al enviar correo via FormSubmit:', error instanceof Error ? error.message : 'Error desconocido');
      res.status(502).json({
        ok: false,
        recipient: recipientEmail,
        error: `No se pudo completar el envío automático en este momento. Puedes escribir directamente a ${recipientEmail} o llamar al 615 747 202.`,
      });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (isProduction && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
