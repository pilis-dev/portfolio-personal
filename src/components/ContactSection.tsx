import {AlertCircle, CheckCircle2, FileDown, Mail, MapPin, Phone, RefreshCw, Send, ShieldCheck} from 'lucide-react';
import {type FormEvent, useCallback, useEffect, useState} from 'react';
import {PROFILE} from '../data/cvData';

interface CaptchaState {
  mode: 'server' | 'local';
  token: string;
  expectedCode: string;
  imageUrl: string;
  loading: boolean;
  error: string | null;
}

interface SubmitState {
  status: 'idle' | 'submitting' | 'success' | 'activation' | 'error';
  message: string;
  recipient?: string;
}

function createLocalCaptcha(): {code: string; imageUrl: string} {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }

  const width = 188;
  const height = 56;

  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, width, height);

      // Subtle anti-bot lines
      const lineColors = ['#7DD3FC', '#94A3B8', '#BAE6FD'];
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.strokeStyle = lineColors[i % lineColors.length];
        ctx.lineWidth = 1.25;
        ctx.moveTo(Math.random() * 40, 8 + Math.random() * (height - 16));
        ctx.lineTo(width - 40 + Math.random() * 40, 8 + Math.random() * (height - 16));
        ctx.stroke();
      }

      // Subtle dots
      for (let i = 0; i < 16; i += 1) {
        ctx.fillStyle = 'rgba(100, 116, 139, 0.35)';
        ctx.beginPath();
        ctx.arc(8 + Math.random() * (width - 16), 6 + Math.random() * (height - 12), 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw each character with slight rotation
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      code.split('').forEach((char, index) => {
        const x = 28 + index * 32 + (Math.random() * 4 - 2);
        const y = height / 2 + (Math.random() * 6 - 3);
        const angle = ((Math.random() * 24 - 12) * Math.PI) / 180;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.font = '700 25px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = index % 2 === 0 ? '#0F172A' : '#0369A1';
        ctx.fillText(char, 0, 0);
        ctx.restore();
      });

      return {code, imageUrl: canvas.toDataURL('image/png')};
    }
  }

  // Fallback ASCII-only SVG encoded safely with UTF-8 encodeURIComponent (no btoa)
  const charElements = code
    .split('')
    .map((char, index) => {
      const x = 24 + index * 32;
      const y = 37;
      const fill = index % 2 === 0 ? '#0F172A' : '#0369A1';
      return `<text x="${x}" y="${y}" fill="${fill}" font-family="system-ui, sans-serif" font-size="26" font-weight="700">${char}</text>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" rx="8" fill="#F8FAFC" />${charElements}</svg>`;
  return {code, imageUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`};
}

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot anti-spam trap
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  const [captcha, setCaptcha] = useState<CaptchaState>({
    mode: 'server',
    token: '',
    expectedCode: '',
    imageUrl: '',
    loading: true,
    error: null,
  });

  const [submitState, setSubmitState] = useState<SubmitState>({
    status: 'idle',
    message: '',
  });

  const loadCaptcha = useCallback(async () => {
    setCaptcha((prev) => ({...prev, loading: true, error: null}));
    try {
      const response = await fetch('/api/captcha', {cache: 'no-store'});
      if (!response.ok) {
        throw new Error('Server CAPTCHA unavailable');
      }
      const data = (await response.json()) as {token: string; svg: string};
      setCaptcha({
        mode: 'server',
        token: data.token,
        expectedCode: '',
        imageUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(data.svg)}`,
        loading: false,
        error: null,
      });
      setCaptchaAnswer('');
    } catch {
      const local = createLocalCaptcha();
      setCaptcha({
        mode: 'local',
        token: '',
        expectedCode: local.code,
        imageUrl: local.imageUrl,
        loading: false,
        error: null,
      });
      setCaptchaAnswer('');
    }
  }, []);

  useEffect(() => {
    void loadCaptcha();
  }, [loadCaptcha]);

  const sendDirectViaFormSubmit = async (cleanPayload: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }): Promise<{ok: boolean; needsActivation?: boolean; error?: string}> => {
    const formSubmitEndpoint = `https://formsubmit.co/ajax/${encodeURIComponent(PROFILE.inboxEmail)}`;
    const response = await fetch(formSubmitEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: cleanPayload.name,
        email: cleanPayload.email,
        phone: cleanPayload.phone || 'No especificado',
        subject: cleanPayload.subject,
        message: cleanPayload.message,
        _subject: `[CV Web] ${cleanPayload.subject} — ${cleanPayload.name}`,
        _replyto: cleanPayload.email,
        _template: 'table',
        _captcha: 'false',
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      success?: boolean | string;
      message?: string;
    };

    const ok = response.ok && (data.success === true || data.success === 'true');
    if (ok) {
      return {ok: true};
    }

    const upstreamMsg = data.message || '';
    const needsActivation = /activation|activate/i.test(upstreamMsg);
    if (needsActivation) {
      return {
        ok: false,
        needsActivation: true,
        error: `Activación pendiente en FormSubmit: se ha enviado un correo con el enlace «Activate Form» a ${PROFILE.inboxEmail}. Ábrelo (revisa también Spam) y haz clic en él para activar los envíos desde este dominio.`,
      };
    }

    return {
      ok: false,
      error: upstreamMsg || 'No se pudo enviar el correo.',
    };
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitState({status: 'submitting', message: ''});

    if (website.trim().length > 0) {
      setSubmitState({status: 'error', message: 'No se pudo procesar la solicitud.'});
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();
    const cleanCaptcha = captchaAnswer.trim().toUpperCase();

    if (cleanName.length < 2) {
      setSubmitState({status: 'error', message: 'Por favor, indica tu nombre completo.'});
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setSubmitState({status: 'error', message: 'Introduce un correo electrónico válido.'});
      return;
    }
    if (cleanSubject.length < 3) {
      setSubmitState({status: 'error', message: 'Indica el asunto de tu consulta.'});
      return;
    }
    if (cleanMessage.length < 10) {
      setSubmitState({status: 'error', message: 'El mensaje debe contener al menos 10 caracteres.'});
      return;
    }
    if (!cleanCaptcha) {
      setSubmitState({status: 'error', message: 'Introduce el código de verificación de la imagen.'});
      return;
    }

    if (captcha.mode === 'local' && cleanCaptcha !== captcha.expectedCode) {
      setSubmitState({status: 'error', message: 'El código introducido no coincide con la imagen.'});
      await loadCaptcha();
      return;
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          subject: cleanSubject,
          message: cleanMessage,
          website,
          captchaToken: captcha.token,
          captchaAnswer: cleanCaptcha,
        }),
      });

      if (response.status === 404 || response.status >= 500) {
        // Fallback directly from the browser when backend is absent (404) or blocked upstream (5xx)
        const directResult = await sendDirectViaFormSubmit({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          subject: cleanSubject,
          message: cleanMessage,
        });

        if (!directResult.ok) {
          setSubmitState({
            status: directResult.needsActivation ? 'activation' : 'error',
            recipient: PROFILE.inboxEmail,
            message: directResult.error || 'No se pudo enviar el correo.',
          });
          await loadCaptcha();
          return;
        }

        setSubmitState({
          status: 'success',
          recipient: PROFILE.inboxEmail,
          message: `Tu mensaje se ha enviado correctamente a ${PROFILE.inboxEmail}. Gracias por contactar con Mª Pilar Sánchez.`,
        });
        setName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
        setCaptchaAnswer('');
        await loadCaptcha();
        return;
      }

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        needsActivation?: boolean;
        recipient?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setSubmitState({
          status: data.needsActivation ? 'activation' : 'error',
          recipient: data.recipient || PROFILE.inboxEmail,
          message: data.error || 'No se pudo enviar el mensaje. Inténtalo de nuevo.',
        });
        await loadCaptcha();
        return;
      }

      const finalRecipient = data.recipient || PROFILE.inboxEmail;
      setSubmitState({
        status: 'success',
        recipient: finalRecipient,
        message: `Tu mensaje se ha enviado correctamente a ${finalRecipient}. Gracias por contactar con Mª Pilar Sánchez.`,
      });

      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      setCaptchaAnswer('');
      await loadCaptcha();
    } catch {
      setSubmitState({
        status: 'error',
        message: `No se pudo completar el envío automático en este momento. Puedes escribir directamente a ${PROFILE.inboxEmail} o llamar al ${PROFILE.phoneDisplay}.`,
      });
    }
  };

  const mailtoBackupHref = `mailto:${PROFILE.inboxEmail}?subject=${encodeURIComponent(
    subject || 'Contacto profesional — Web CV Mª Pilar Sánchez',
  )}`;

  return (
    <section
      id="contacto"
      aria-labelledby="contacto-heading"
      className="py-16 sm:py-24 bg-slate-50"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-sky-700 mb-2">Disponibilidad y consultas</p>
          <h2
            id="contacto-heading"
            className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-slate-900"
          >
            Contacto <span className="italic font-semibold text-sky-700">Directo</span>
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Para concertar una entrevista personal o solicitar referencias profesionales, utiliza el formulario protegido
            o cualquiera de los canales directos.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Contact Information Column */}
          <aside className="gsap-reveal lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">Datos de contacto</h3>
              <p className="mt-1 text-sm text-slate-500 italic">
                Los mensajes del formulario se remiten a {PROFILE.inboxEmail}
              </p>
            </div>

            <ul className="space-y-5 pt-2">
              <li className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-sky-700" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Teléfono móvil</p>
                  <a
                    href={PROFILE.phoneHref}
                    className="mt-0.5 inline-block text-base font-semibold text-slate-900 hover:text-sky-700 tabular-nums transition-colors"
                  >
                    {PROFILE.phoneDisplay}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-sky-700" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500">Correos electrónicos</p>
                  <a
                    href={`mailto:${PROFILE.inboxEmail}`}
                    className="mt-0.5 block text-sm font-semibold text-slate-900 hover:text-sky-700 truncate transition-colors"
                  >
                    {PROFILE.inboxEmail}
                  </a>
                  <a
                    href={`mailto:${PROFILE.personalEmail}`}
                    className="mt-0.5 block text-xs text-slate-600 hover:text-sky-700 truncate transition-colors"
                  >
                    {PROFILE.personalEmail}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-sky-700" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Localidad</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-800">
                    {PROFILE.postalCode} {PROFILE.city} ({PROFILE.province})
                  </p>
                  <p className="mt-0.5 text-xs italic text-slate-500">{PROFILE.drivingLicense}</p>
                </div>
              </li>
            </ul>

            <div className="pt-5 border-t border-slate-100">
              <a
                href={PROFILE.cvPdfHref}
                download="CV_M_Pilar_Sanchez.pdf"
                className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-lg transition-colors"
              >
                <FileDown className="w-4 h-4 text-sky-700" aria-hidden="true" />
                <span>Descargar currículum original (PDF)</span>
              </a>
            </div>
          </aside>

          {/* Right Functional Contact Form with Anti-Spam CAPTCHA */}
          <div className="gsap-reveal lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">Enviar mensaje</h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <ShieldCheck className="w-4 h-4 text-sky-700" aria-hidden="true" />
                <span>Protegido con CAPTCHA</span>
              </span>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {/* Honeypot field invisible to human users */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Sitio web</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nombre completo *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Laura Etxebarria"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Correo electrónico *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nombre@empresa.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Teléfono o empresa <span className="italic font-normal text-slate-400">(opcional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej. 600 000 000"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Asunto *
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ej. Entrevista para puesto administrativo"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mensaje *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe brevemente la propuesta laboral o consulta..."
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200 transition-colors resize-y"
                />
              </div>

              {/* Anti-Spam Visual SVG CAPTCHA */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="contact-captcha" className="text-xs font-semibold text-slate-700">
                    Verificación anti-spam *
                  </label>
                  <button
                    type="button"
                    onClick={() => void loadCaptcha()}
                    disabled={captcha.loading}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-sky-700 rounded-sm"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${captcha.loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>Actualizar código</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="w-[188px] h-[56px] rounded-lg border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                    {captcha.loading ? (
                      <span className="text-xs text-slate-400">Generando...</span>
                    ) : (
                      <img
                        src={captcha.imageUrl}
                        alt="Código de verificación anti-spam"
                        className="w-full h-full object-contain select-none"
                      />
                    )}
                  </div>

                  <div className="flex-1">
                    <input
                      id="contact-captcha"
                      name="captchaAnswer"
                      type="text"
                      required
                      autoComplete="off"
                      maxLength={8}
                      value={captchaAnswer}
                      onChange={(e) => setCaptchaAnswer(e.target.value.toUpperCase())}
                      placeholder="Escribe los 5 caracteres"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-semibold tracking-widest uppercase text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200 transition-colors"
                    />
                  </div>
                </div>
                {captcha.error && <p className="text-xs text-red-700">{captcha.error}</p>}
              </div>

              {/* Status Feedback Banner */}
              {submitState.status === 'error' && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                    <span>{submitState.message}</span>
                  </div>
                  <div className="pl-7">
                    <a
                      href={mailtoBackupHref}
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-red-900 bg-white border border-red-200 hover:bg-red-100/60 rounded-lg transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Escribir a {PROFILE.inboxEmail}</span>
                    </a>
                  </div>
                </div>
              )}

              {submitState.status === 'activation' && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
                    <span className="font-medium">{submitState.message}</span>
                  </div>
                  <div className="pl-7">
                    <a
                      href={mailtoBackupHref}
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-amber-950 bg-white border border-amber-300 hover:bg-amber-100/70 rounded-lg transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                      <span>Mientras tanto, escribir a {submitState.recipient || PROFILE.inboxEmail}</span>
                    </a>
                  </div>
                </div>
              )}

              {submitState.status === 'success' && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-slate-800 text-sm space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-sky-700" aria-hidden="true" />
                    <span className="font-medium">{submitState.message}</span>
                  </div>
                  <div className="pl-7">
                    <a
                      href={mailtoBackupHref}
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-sky-900 bg-white border border-sky-200 hover:bg-sky-100/70 rounded-lg transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                      <span>Correo de respaldo: {submitState.recipient || PROFILE.inboxEmail}</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitState.status === 'submitting' || captcha.loading}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[46px] px-7 py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{submitState.status === 'submitting' ? 'Enviando mensaje...' : 'Enviar mensaje'}</span>
                </button>

                <a
                  href={mailtoBackupHref}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[46px] px-4 py-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Mail className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                  <span>{PROFILE.inboxEmail}</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
