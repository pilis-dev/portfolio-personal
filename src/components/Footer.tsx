import {ArrowUp} from 'lucide-react';
import {PROFILE} from '../data/cvData';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-base font-bold text-white">{PROFILE.fullName}</p>
          <p className="mt-1 text-xs text-slate-400">
            © {new Date().getFullYear()} · {PROFILE.postalCode} {PROFILE.city} ({PROFILE.province}) ·{' '}
            <span className="italic">Currículum Vitae Profesional</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
          <a href="#perfil" className="hover:text-sky-300 transition-colors whitespace-nowrap">
            Perfil
          </a>
          <a href="#experiencia" className="hover:text-sky-300 transition-colors whitespace-nowrap">
            Experiencia
          </a>
          <a href="#formacion" className="hover:text-sky-300 transition-colors whitespace-nowrap">
            Formación
          </a>
          <a href="#competencias" className="hover:text-sky-300 transition-colors whitespace-nowrap">
            Competencias
          </a>
          <a href="#contacto" className="hover:text-sky-300 transition-colors whitespace-nowrap">
            Contacto
          </a>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Volver arriba"
            className="inline-flex items-center gap-1 text-sky-300 hover:text-white transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 rounded-sm"
          >
            <span>Subir</span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
