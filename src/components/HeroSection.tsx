import {ArrowDownRight, FileDown} from 'lucide-react';
import {useState} from 'react';
import {HERO_HIGHLIGHTS, PROFILE} from '../data/cvData';

export function HeroSection() {
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <section
      id="inicio"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-gradient-to-b from-sky-50/70 via-white to-white border-b border-slate-200"
    >
      {/* Subtle geometric background accents animated via GSAP */}
      <div
        aria-hidden="true"
        className="gsap-float-slow pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-sky-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="gsap-float-reverse pointer-events-none absolute bottom-10 -left-20 w-72 h-72 rounded-full bg-slate-200/45 blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Typographic Column */}
          <div className="lg:col-span-8 flex flex-col justify-center">
            <p className="hero-stagger text-sm font-medium text-sky-700 tracking-wide mb-3">
              Auxiliar Administrativa <span aria-hidden="true">·</span> {PROFILE.city}, {PROFILE.province}
            </p>

            <h1
              id="hero-heading"
              className="hero-stagger font-display text-[clamp(1.75rem,3vw,2.65rem)] font-extrabold tracking-tight text-slate-900 leading-[1.12] text-balance"
            >
              Mª Pilar Sánchez:{' '}
              <span className="italic font-semibold text-sky-700">gestión administrativa</span>, facturación y
              organización de oficina.
            </h1>

            <p className="hero-stagger mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Perfil administrativo con experiencia como{' '}
              <span className="italic font-medium text-slate-800">Auxiliar Administrativa</span> en Complejo Frigorífico
              y FATCO, S.L., respaldado por formación en{' '}
              <span className="font-medium text-slate-800">gestión de salarios y seguros sociales</span>, ContaPlus,
              Factura plus, Nominaplus y Office, junto a trayectoria en gestión comercial y atención sociosanitaria.
            </p>

            <div className="hero-stagger mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-500">
              <span>{PROFILE.drivingLicense}</span>
              <span aria-hidden="true">·</span>
              <span>
                <span className="tabular-nums">{PROFILE.postalCode}</span> {PROFILE.city}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{PROFILE.phoneDisplay}</span>
            </div>

            <div className="hero-stagger mt-7 flex flex-wrap items-center gap-4">
              <a
                href="#contacto"
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
              >
                <span>Contactar ahora</span>
                <ArrowDownRight className="w-4 h-4 text-sky-300" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.cvPdfHref}
                download="CV_M_Pilar_Sanchez.pdf"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-sky-500 hover:text-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                <FileDown className="w-4 h-4 text-sky-700" aria-hidden="true" />
                <span>Descargar CV (PDF)</span>
              </a>
            </div>
          </div>

          {/* Right Compact Portrait & Moving Object Frame Column */}
          <div className="lg:col-span-4 flex items-center justify-center lg:justify-end">
            <div className="hero-portrait-wrap relative w-44 sm:w-48">
              {/* Moving Architectural Objects (GSAP) */}
              <div
                aria-hidden="true"
                className="gsap-float-card absolute -top-3 -right-3 w-20 h-20 rounded-xl bg-sky-200/80 border border-sky-300/70 -z-10"
              />
              <div
                aria-hidden="true"
                className="gsap-float-reverse absolute -bottom-3 -left-3 w-24 h-16 rounded-xl bg-slate-800 -z-10"
              />

              <figure className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3">
                <div className="overflow-hidden rounded-xl bg-slate-100 aspect-[4/5]">
                  {portraitFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 to-slate-100 text-slate-600 p-4 text-center">
                      <span className="font-display text-lg font-bold text-slate-800">{PROFILE.fullName}</span>
                      <span className="mt-1 text-xs text-slate-500">{PROFILE.city}</span>
                    </div>
                  ) : (
                    <img
                      src={PROFILE.portraitSrc}
                      alt="Fotografía de perfil de Mª Pilar Sánchez"
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitFailed(true)}
                      className="w-full h-full object-cover object-top"
                    />
                  )}
                </div>
                <figcaption className="pt-3 pb-0.5 px-1">
                  <p className="font-display text-sm font-bold text-slate-900 leading-tight">{PROFILE.fullName}</p>
                  <p className="mt-0.5 text-[11px] italic text-slate-500">
                    {PROFILE.postalCode} {PROFILE.city}
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        {/* Full-Width Factual Timeline Summary Strip below Split Hero */}
        <div className="mt-12 pt-7 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HERO_HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.period}
              className={`hero-metric ${idx === 0 ? 'sm:pr-2' : ''}`}
            >
              <p
                className={`font-display text-xl sm:text-2xl font-bold tracking-tight tabular-nums ${
                  idx === 0 ? 'text-sky-700' : 'text-slate-900'
                }`}
              >
                {item.period}
              </p>
              <p className={`mt-1 text-xs sm:text-sm leading-snug ${idx === 0 ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
