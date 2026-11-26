import {useState} from 'react';
import {EXPERIENCES, type ExperienceCategory} from '../data/cvData';

const FILTERS: {id: ExperienceCategory; label: string}[] = [
  {id: 'todas', label: 'Todas las áreas'},
  {id: 'administracion', label: 'Administración'},
  {id: 'comercio', label: 'Comercio y Ventas'},
  {id: 'sociosanitaria', label: 'Sociosanitaria'},
];

export function ExperienceSection() {
  const [activeFilter, setActiveFilter] = useState<ExperienceCategory>('todas');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleExperiences =
    activeFilter === 'todas'
      ? EXPERIENCES
      : EXPERIENCES.filter((item) => item.category === activeFilter);

  return (
    <section
      id="experiencia"
      aria-labelledby="experiencia-heading"
      className="py-16 sm:py-24 bg-slate-50 border-b border-slate-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold tracking-wider text-sky-700 mb-2">Trayectoria laboral</p>
            <h2
              id="experiencia-heading"
              className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-slate-900"
            >
              Experiencia <span className="italic font-semibold text-sky-700">Profesional</span>
            </h2>
          </div>

          {/* Interactive Filter Tabs (Functional Controls) */}
          <div
            role="group"
            aria-label="Filtrar experiencia por área profesional"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl self-start md:self-auto"
          >
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  aria-pressed={isActive}
                  className={`px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-700 ${
                    isActive
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Career Blocks with Featured Prominence for Administration */}
        <div className="gsap-reveal mt-12 space-y-10 lg:space-y-12">
          {visibleExperiences.map((exp, index) => {
            const isFeatured = Boolean(exp.featured);
            const reverseLayout = !isFeatured && index % 2 === 1;
            const imgBroken = Boolean(failedImages[exp.id]);

            return (
              <article
                key={exp.id}
                className={`rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch ${
                  isFeatured
                    ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                    : 'bg-white text-slate-900 border border-slate-200'
                }`}
              >
                {/* Corporate Visual Column */}
                <div
                  className={`lg:col-span-5 relative overflow-hidden bg-slate-100 min-h-[250px] ${
                    reverseLayout ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  {imgBroken ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-sky-50 to-slate-200 text-center">
                      <p className="font-display text-lg font-bold text-slate-800">{exp.role}</p>
                      <p className="mt-1 text-xs text-slate-600">{exp.period}</p>
                    </div>
                  ) : (
                    <img
                      src={exp.imageSrc}
                      alt={exp.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({...prev, [exp.id]: true}))}
                      className="gsap-parallax-img w-full h-full object-cover scale-105"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/85 via-slate-900/45 to-transparent p-5">
                    <p className="text-xs font-medium text-sky-200 italic">{exp.imageCaption}</p>
                  </div>
                </div>

                {/* Experience Detail Column */}
                <div
                  className={`lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center ${
                    reverseLayout ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  {exp.areaLabel && (
                    <p
                      className={`text-xs font-semibold tracking-wide mb-2 ${
                        isFeatured ? 'text-sky-300' : 'text-sky-700'
                      }`}
                    >
                      {exp.areaLabel}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold tabular-nums">
                    <span className={isFeatured ? 'text-sky-200' : 'text-sky-700'}>{exp.period}</span>
                    <span aria-hidden="true" className={isFeatured ? 'text-slate-600' : 'text-slate-300'}>
                      /
                    </span>
                    <span className={`italic font-medium ${isFeatured ? 'text-slate-300' : 'text-slate-500'}`}>
                      {exp.organizations}
                    </span>
                  </div>

                  <h3
                    className={`mt-2 font-display tracking-tight font-bold ${
                      isFeatured ? 'text-2xl sm:text-3xl text-white' : 'text-xl sm:text-2xl text-slate-900'
                    }`}
                  >
                    {exp.role}
                  </h3>

                  <p
                    className={`mt-3 text-sm sm:text-base leading-relaxed ${
                      isFeatured ? 'text-slate-200' : 'text-slate-600'
                    }`}
                  >
                    {exp.summary}
                  </p>

                  <ul
                    className={`mt-5 space-y-3 pt-5 border-t ${
                      isFeatured ? 'border-slate-700' : 'border-slate-100'
                    }`}
                  >
                    {exp.highlights.map((highlight, hIdx) => (
                      <li
                        key={hIdx}
                        className={`text-sm leading-relaxed flex items-start gap-3 ${
                          isFeatured ? 'text-slate-100' : 'text-slate-700'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                            isFeatured ? 'bg-sky-300' : 'bg-sky-500'
                          }`}
                        />
                        <span>
                          {highlight.title && (
                            <strong
                              className={`font-semibold italic ${
                                isFeatured ? 'text-sky-200' : 'text-slate-900'
                              }`}
                            >
                              {highlight.title}:{' '}
                            </strong>
                          )}
                          {highlight.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
