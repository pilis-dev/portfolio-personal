import {IT_SKILLS, LANGUAGES, SOFT_SKILLS} from '../data/cvData';

export function SkillsSection() {
  return (
    <section
      id="competencias"
      aria-labelledby="competencias-heading"
      className="relative overflow-hidden py-16 sm:py-24 bg-slate-800 text-white"
    >
      {/* Subtle GSAP moving geometric glow */}
      <div
        aria-hidden="true"
        className="gsap-float-slow pointer-events-none absolute -top-24 right-10 w-80 h-80 rounded-full bg-sky-400/10 blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-sky-300 mb-2">Idiomas, Informática y Aptitudes</p>
          <h2
            id="competencias-heading"
            className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-white"
          >
            Idiomas, Informática y <span className="italic font-semibold text-sky-300">Otros Datos</span>
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* Languages Article */}
          <article className="gsap-reveal bg-slate-900/60 border border-slate-700/80 rounded-2xl p-6 sm:p-7">
            <h3 className="font-display text-lg font-bold text-white pb-3 border-b border-slate-700">
              Idiomas <span className="text-xs font-normal italic text-slate-400 ml-1">· Hizkuntza</span>
            </h3>

            <ul className="mt-6 space-y-4">
              {LANGUAGES.map((lang) => (
                <li
                  key={lang.name}
                  className="flex items-baseline justify-between gap-3 pb-3 border-b border-slate-800 last:border-b-0 last:pb-0 text-sm"
                >
                  <span className="font-semibold text-slate-100">{lang.name}</span>
                  <span className="text-xs italic text-sky-300">{lang.level}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* IT & Office Software Article */}
          <article className="gsap-reveal bg-slate-900/60 border border-slate-700/80 rounded-2xl p-6 sm:p-7">
            <h3 className="font-display text-lg font-bold text-white pb-3 border-b border-slate-700">
              Informática <span className="text-xs font-normal italic text-slate-400 ml-1">· Informatika</span>
            </h3>

            <ul className="mt-6 space-y-4">
              {IT_SKILLS.map((skill) => (
                <li key={skill} className="flex items-start gap-3 text-sm text-slate-200 leading-relaxed">
                  <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 rounded-full bg-sky-300 shrink-0" />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* Soft Skills / Other Info Article */}
          <article className="gsap-reveal bg-slate-900/60 border border-slate-700/80 rounded-2xl p-6 sm:p-7">
            <h3 className="font-display text-lg font-bold text-white pb-3 border-b border-slate-700">
              Otros Datos de Interés <span className="text-xs font-normal italic text-slate-400 ml-1">· Beste Datu Batzuk</span>
            </h3>

            <ul className="mt-6 space-y-4">
              {SOFT_SKILLS.map((skill) => (
                <li key={skill} className="flex items-start gap-3 text-sm text-slate-200 leading-relaxed">
                  <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 rounded-full bg-sky-300 shrink-0" />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
