import {COMPLEMENTARY_EDUCATION, FORMAL_EDUCATION} from '../data/cvData';

export function EducationSection() {
  return (
    <section
      id="formacion"
      aria-labelledby="formacion-heading"
      className="py-16 sm:py-24 bg-white border-b border-slate-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-sky-700 mb-2">Cualificación</p>
          <h2
            id="formacion-heading"
            className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-slate-900"
          >
            Formación Académica y <span className="italic font-semibold text-sky-700">Complementaria</span>
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Formal Education Column with GSAP Scroll Timeline */}
          <div className="lg:col-span-7">
            <h3 className="gsap-reveal font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-200 flex items-baseline justify-between">
              <span>Formación Reglada</span>
              <span className="text-xs font-medium italic text-slate-500">Formazio Arautua</span>
            </h3>

            <div className="gsap-timeline-track relative mt-8 pl-9">
              {/* Base Vertical Line */}
              <div
                aria-hidden="true"
                className="absolute left-[12px] top-2 bottom-2 w-[2px] bg-slate-200 rounded-full"
              />
              {/* Animated GSAP Scroll Progress Line */}
              <div
                aria-hidden="true"
                className="gsap-timeline-progress absolute left-[12px] top-2 bottom-2 w-[2px] bg-sky-600 rounded-full origin-top"
              />
              {/* Moving Ball / Dot along the Timeline */}
              <div
                aria-hidden="true"
                className="gsap-timeline-dot absolute left-[13px] -translate-x-1/2 top-2 w-3.5 h-3.5 rounded-full bg-sky-600 ring-4 ring-sky-100 shadow-xs z-10 pointer-events-none"
              />

              <ol className="space-y-8">
                {FORMAL_EDUCATION.map((item) => (
                  <li
                    key={`${item.year}-${item.title}`}
                    className="gsap-reveal relative grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 pb-8 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    {/* Static milestone anchor on the vertical line */}
                    <span
                      aria-hidden="true"
                      className="absolute left-[-23px] -translate-x-1/2 top-2 w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-300"
                    />

                    <div className="sm:col-span-2">
                      <span className="font-display text-lg font-bold text-sky-700 tabular-nums">{item.year}</span>
                    </div>
                    <div className="sm:col-span-10">
                      {item.isAdminFocus && (
                        <p className="text-[11px] font-semibold text-sky-700 mb-0.5">
                          Especialidad administrativa y laboral
                        </p>
                      )}
                      <h4 className="font-display text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-sm italic text-slate-600">{item.institution}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Complementary Education Column */}
          <div className="gsap-reveal lg:col-span-5">
            <div className="bg-sky-50/70 rounded-2xl border border-sky-200/80 p-6 sm:p-8">
              <h3 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-sky-200/80 flex items-baseline justify-between">
                <span>Formación Complementaria</span>
                <span className="text-xs font-medium italic text-sky-800">Gestión y Competencias Digitales</span>
              </h3>

              <ol className="mt-6 space-y-6">
                {COMPLEMENTARY_EDUCATION.map((item) => (
                  <li
                    key={`${item.year}-${item.title}`}
                    className="pb-6 border-b border-sky-200/60 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-sky-800 tabular-nums">
                      <span>{item.year}</span>
                      {item.hours && <span className="italic">{item.hours}</span>}
                    </div>
                    <h4 className="mt-1.5 font-display text-base font-semibold text-slate-900 leading-snug">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">{item.institution}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
