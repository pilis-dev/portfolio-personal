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
          {/* Formal Education Column */}
          <div className="gsap-reveal lg:col-span-7">
            <h3 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-200 flex items-baseline justify-between">
              <span>Formación Reglada</span>
              <span className="text-xs font-medium italic text-slate-500">Formazio Arautua</span>
            </h3>

            <ol className="mt-6 space-y-6">
              {FORMAL_EDUCATION.map((item) => (
                <li
                  key={`${item.year}-${item.title}`}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 pb-6 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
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
