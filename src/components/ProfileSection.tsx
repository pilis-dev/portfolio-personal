import {useState} from 'react';
import {PROFILE} from '../data/cvData';

export function ProfileSection() {
  const [sealFailed, setSealFailed] = useState(false);

  return (
    <section id="perfil" aria-labelledby="perfil-heading" className="py-16 sm:py-20 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-sky-700 mb-2">Presentación</p>
          <h2 id="perfil-heading" className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
            Perfil Administrativo y <span className="italic font-semibold text-sky-700">Trayectoria</span>
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Narrative Column */}
          <div className="gsap-reveal lg:col-span-7 space-y-5 text-slate-600 text-base leading-relaxed">
            <p>
              Cuento con una base sólida en <strong className="font-semibold text-slate-900">administración de oficina</strong>{' '}
              desarrollada como <strong className="font-semibold text-slate-900">Auxiliar Administrativa</strong> en{' '}
              <span className="italic">Complejo Frigorífico</span> (2002) y <span className="italic">FATCO, S.L.</span>{' '}
              (2007), realizando tareas administrativas, atención telefónica, gestión documental, facturación y apoyo a
              la organización diaria de la oficina.
            </p>
            <p>
              Esta labor se apoya en una preparación específica como <strong className="font-semibold text-slate-900">Auxiliar Administrativa</strong>{' '}
              (Nazaret, 1990), <strong className="font-semibold text-slate-900">Experta en gestión de salarios y seguros sociales</strong>{' '}
              (Amara Formación, 2007) y formación en <span className="italic">ContaPlus, Factura plus y Nominaplus</span>{' '}
              (170 horas) y <span className="italic">Técnica en Office</span> (210 horas), además de haber asumido tareas
              administrativas, control de stock, proveedores y caja como <span className="italic">Encargada de comercio</span>,
              junto a mi etapa en atención sociosanitaria en la Residencia Berra (2009–2025).
            </p>
            <blockquote className="pt-2 text-slate-800 italic text-lg font-medium border-t border-slate-200">
              “Capacidad de trabajo en equipo, adaptable a todo tipo de trabajo y facilidad de aprendizaje.”
            </blockquote>
          </div>

          {/* Factual Personal & Logistics Card with Monogram Seal */}
          <div className="gsap-reveal lg:col-span-5 bg-slate-50 rounded-2xl border border-slate-200 p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold text-sky-700">Datos personales</p>
                <p className="font-display text-base font-bold text-slate-900">{PROFILE.fullName}</p>
              </div>
              {!sealFailed && (
                <div className="w-12 h-12 rounded-full bg-white border border-slate-200/80 p-1 shadow-xs shrink-0 flex items-center justify-center">
                  <img
                    src={PROFILE.monogramSrc}
                    alt="Monograma PS de Mª Pilar Sánchez"
                    referrerPolicy="no-referrer"
                    onError={() => setSealFailed(true)}
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
              )}
            </div>

            <dl className="space-y-4">
              <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-200/80">
                <dt className="text-xs font-semibold text-slate-500">Nombre completo</dt>
                <dd className="text-sm font-semibold text-slate-900 text-right">{PROFILE.fullName}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-200/80">
                <dt className="text-xs font-semibold text-slate-500">Fecha de nacimiento</dt>
                <dd className="text-sm font-medium text-slate-800 tabular-nums text-right">{PROFILE.birthDate}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-200/80">
                <dt className="text-xs font-semibold text-slate-500">Residencia</dt>
                <dd className="text-sm font-medium text-slate-800 text-right">
                  <span className="tabular-nums">{PROFILE.postalCode}</span> {PROFILE.city} ({PROFILE.province})
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-200/80">
                <dt className="text-xs font-semibold text-slate-500">Movilidad</dt>
                <dd className="text-sm font-medium text-slate-800 text-right">{PROFILE.drivingLicense}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-xs font-semibold text-slate-500">Acreditación</dt>
                <dd className="text-sm font-medium text-slate-800 text-right">{PROFILE.disabilityNote}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
