import type {IncomingMessage, ServerResponse} from 'node:http';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (data: unknown) => void;
}

interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  website: string;
}

const DEFAULT_RECIPIENT = 'gnoa2016@gmail.com';
const MAX_BODY_BYTES = 64 * 1024;

function sendJson(res: VercelResponse, statusCode: number, data: unknown): void {
  if (typeof res.status === 'function') {
    const target = res.status(statusCode);
    if (typeof target.json === 'function') {
      target.json(data);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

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

async function parseRequestBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk;
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('Payload demasiado grande'));
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(raw);
        resolve(parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });

    req.on('error', () => {
      reject(new Error('Error leyendo la petición'));
    });
  });
}

function resolveRequestOrigin(req: VercelRequest): {referer: string; origin: string} {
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

  const forwardedProto = sanitizeSingleLine(req.headers['x-forwarded-proto']).split(',')[0].trim();
  const proto = forwardedProto === 'http' || forwardedProto === 'https' ? forwardedProto : 'https';
  const host = sanitizeSingleLine(req.headers['x-forwarded-host'] || req.headers.host).split(',')[0].trim();

  if (host) {
    const origin = `${proto}://${host}`;
    return {origin, referer: `${origin}/`};
  }

  return {origin: 'https://vercel.app', referer: 'https://vercel.app/'};
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, {ok: false, error: 'Método no permitido. Usa POST.'});
    return;
  }

  const rawEnvRecipient = sanitizeSingleLine(process.env.CONTACT_RECIPIENT_EMAIL);
  const recipientEmail = isValidEmail(rawEnvRecipient) ? rawEnvRecipient : DEFAULT_RECIPIENT;

  let rawBody: Record<string, unknown>;
  try {
    rawBody = await parseRequestBody(req);
  } catch {
    sendJson(res, 413, {ok: false, error: 'El contenido enviado supera el tamaño permitido.'});
    return;
  }

  const payload: ContactPayload = {
    name: sanitizeSingleLine(rawBody.name),
    email: sanitizeSingleLine(rawBody.email),
    phone: sanitizeSingleLine(rawBody.phone),
    subject: sanitizeSingleLine(rawBody.subject) || 'Contacto profesional — Web Mª Pilar Sánchez',
    message: sanitizeMessage(rawBody.message),
    website: sanitizeSingleLine(rawBody.website),
  };

  // Honeypot anti-spam check
  if (payload.website.length > 0) {
    sendJson(res, 400, {ok: false, error: 'No se pudo procesar la solicitud.'});
    return;
  }

  if (payload.name.length < 2 || payload.name.length > 120) {
    sendJson(res, 400, {ok: false, error: 'Introduce un nombre válido (entre 2 y 120 caracteres).'});
    return;
  }

  if (!isValidEmail(payload.email) || payload.email.length > 160) {
    sendJson(res, 400, {ok: false, error: 'Introduce una dirección de correo electrónico válida.'});
    return;
  }

  if (payload.phone.length > 80) {
    sendJson(res, 400, {ok: false, error: 'El campo de teléfono o empresa es demasiado largo.'});
    return;
  }

  if (payload.subject.length < 3 || payload.subject.length > 140) {
    sendJson(res, 400, {ok: false, error: 'Indica un asunto breve (entre 3 y 140 caracteres).'});
    return;
  }

  if (payload.message.length < 10 || payload.message.length > 3000) {
    sendJson(res, 400, {ok: false, error: 'El mensaje debe tener entre 10 y 3000 caracteres.'});
    return;
  }

  const {origin, referer} = resolveRequestOrigin(req);
  const userAgent =
    sanitizeSingleLine(req.headers['user-agent']) ||
    'Mozilla/5.0 (compatible; CVWebContact/1.0)';
  const formSubmitUrl = `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`;

  try {
    const upstreamResponse = await fetch(formSubmitUrl, {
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

    const upstreamData = (await upstreamResponse.json().catch(() => ({}))) as {
      success?: boolean | string;
      message?: string;
    };

    const succeeded =
      upstreamResponse.ok && (upstreamData.success === true || upstreamData.success === 'true');

    if (!succeeded) {
      const upstreamMsg = upstreamData.message || '';
      const needsActivation = /activation|activate/i.test(upstreamMsg);

      if (needsActivation) {
        sendJson(res, 202, {
          ok: false,
          needsActivation: true,
          recipient: recipientEmail,
          error: `Activación pendiente en FormSubmit: se ha enviado un correo con el enlace «Activate Form» a ${recipientEmail}. Ábrelo (revisa también Spam) y haz clic en él para activar los envíos desde este dominio.`,
        });
        return;
      }

      sendJson(res, 502, {
        ok: false,
        recipient: recipientEmail,
        error: `No se pudo completar el envío automático en este momento. Puedes escribir directamente a ${recipientEmail}.`,
      });
      return;
    }

    sendJson(res, 200, {
      ok: true,
      delivered: true,
      mode: 'formsubmit',
      recipient: recipientEmail,
    });
  } catch (error) {
    console.error('Error reenviando formulario a FormSubmit:', error instanceof Error ? error.message : 'Error desconocido');
    sendJson(res, 502, {
      ok: false,
      recipient: recipientEmail,
      error: `Error de conexión al enviar el mensaje. Puedes escribir directamente a ${recipientEmail}.`,
    });
  }
}
