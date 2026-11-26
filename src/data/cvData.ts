export type ExperienceCategory = 'todas' | 'administracion' | 'comercio' | 'sociosanitaria';

export interface ExperienceItem {
  id: string;
  category: Exclude<ExperienceCategory, 'todas'>;
  featured?: boolean;
  areaLabel?: string;
  period: string;
  role: string;
  organizations: string;
  summary: string;
  highlights: {title?: string; detail: string}[];
  imageSrc: string;
  imageAlt: string;
  imageCaption: string;
}

export interface EducationItem {
  year: string;
  title: string;
  institution: string;
  hours?: string;
  isAdminFocus?: boolean;
}

export interface LanguageItem {
  name: string;
  level: string;
}

export const PROFILE = {
  fullName: 'Mª Pilar Sánchez',
  birthDate: '15/08/1970',
  postalCode: '20115',
  city: 'Astigarraga',
  province: 'Gipuzkoa',
  phoneDisplay: '615 747 202',
  phoneHref: 'tel:+34615747202',
  personalEmail: 'sanchez.maria10@yahoo.es',
  inboxEmail: 'gnoa2016@gmail.com',
  drivingLicense: 'Permiso de conducir B (vehículo propio)',
  disabilityNote: 'Certificado de incapacidad TOTAL',
  portraitSrc: '/assets/pilar-sanchez-0.jpg',
  cvPdfHref: '/assets/aistudio/CV_M__Pilar_S_nchez_cd58e2ff.pdf',
};

export const HERO_HIGHLIGHTS = [
  {period: '2002 y 2007', label: 'Auxiliar Administrativa · Complejo Frigorífico (2002) y FATCO, S.L. (2007)'},
  {period: '1990 · 2002 · 2007 · 2026', label: 'Formación Administrativa y Digital · Nazaret, ContaPlus/Office, Amara Formación y Centro Seim'},
  {period: '1997 – 2008', label: 'Encargada de Comercio, Comercial y Dependienta · Gestión de tienda, stock, proveedores y caja'},
  {period: '2009 – 2025', label: 'Sociosanitaria · Residencia Berra (Asociación ERROAK 2009 y Domusvi 2009–2025)'},
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'administracion',
    category: 'administracion',
    featured: true,
    areaLabel: 'Experiencia Principal · Administración de Oficina',
    period: '2002 y 2007',
    role: 'Auxiliar Administrativa',
    organizations: 'Complejo Frigorífico (2002) · FATCO, S.L. (2007)',
    summary:
      'Desempeño de funciones administrativas y soporte operativo de oficina en Complejo Frigorífico (2002) y FATCO, S.L. (2007), asegurando el orden documental, la atención telefónica y el control de la facturación.',
    highlights: [
      {
        title: 'Tareas administrativas y oficina',
        detail:
          'Realización de tareas administrativas y apoyo a la organización diaria de la oficina.',
      },
      {
        title: 'Gestión documental y facturación',
        detail:
          'Tramitación de facturación, archivo y control ordenado de documentación administrativa.',
      },
      {
        title: 'Atención telefónica',
        detail:
          'Atención telefónica y canalización de comunicaciones.',
      },
      {
        title: 'Respaldo formativo específico',
        detail:
          'Auxiliar Administrativa (Nazaret, 1990), Experta en gestión de salarios y seguros sociales (Amara Formación, 2007), Contabilidad y Gestión de empresas: ContaPlus, Factura plus y Nominaplus (2002 · 170 horas), Técnica en Office (2002 · 210 horas) y Competencias digitales (Centro Seim, 2026 · 45 horas).',
      },
    ],
    imageSrc: '/src/assets/images/corp_admin_office_1795521628486.jpg',
    imageAlt: 'Escritorio corporativo moderno con documentación administrativa organizada y portátil',
    imageCaption: 'Tareas administrativas, gestión documental, facturación y organización de oficina',
  },
  {
    id: 'comercio',
    category: 'comercio',
    areaLabel: 'Gestión Comercial y Administrativa de Tienda',
    period: '1997 – 2008',
    role: 'Encargada de Comercio · Comercial · Dependienta',
    organizations:
      'Autónoma (1997–2002) · Perfumerías If (2003–2007) · Myrurgia, S.A. (Cosmética Pinaud y fragancias) · Procter & Gamble (2007) · Calzados DON PIE (2007) · Perfumerías IF (2007–2008)',
    summary:
      'Gestión integral de establecimientos comerciales, realizando atención al cliente, asesoramiento y venta de productos, control de stock, gestión de pedidos y proveedores, cobros y caja, así como tareas administrativas para garantizar el correcto funcionamiento del negocio.',
    highlights: [
      {
        title: 'Encargada de comercio',
        detail:
          'Coordinación de la actividad del establecimiento, gestionando el stock, proveedores, caja y tareas administrativas para asegurar el correcto funcionamiento del negocio.',
      },
      {
        title: 'Comercial',
        detail:
          'Promoción y comercialización de productos, asesorando a clientes y gestionando pedidos para alcanzar los objetivos de venta.',
      },
      {
        title: 'Dependienta',
        detail:
          'Atención y asesoramiento al cliente, gestión del cobro de productos y reposición de mercancía para garantizar una experiencia de compra satisfactoria.',
      },
    ],
    imageSrc: '/src/assets/images/corp_retail_cosmetics_1795521628614.jpg',
    imageAlt: 'Boutique moderna de perfumería y cosmética con atención personalizada al cliente',
    imageCaption: 'Coordinación comercial, pedidos a proveedores, caja y tareas administrativas',
  },
  {
    id: 'sociosanitaria',
    category: 'sociosanitaria',
    areaLabel: 'Atención a Personas Dependientes',
    period: '2009 – 2025',
    role: 'Sociosanitaria',
    organizations: 'Asociación ERROAK · Residencia Berra (2009) · Domusvi · Residencia Berra (2009–2025)',
    summary:
      'Atención residencial a personas en situación de dependencia en Residencia Berra (Asociación ERROAK en 2009 y Domusvi entre 2009 y 2025), velando por su bienestar cotidiano y favoreciendo su autonomía personal.',
    highlights: [
      {
        detail:
          'Acompañamiento y atención integral a personas dependientes, garantizando su bienestar y favoreciendo su autonomía personal.',
      },
    ],
    imageSrc: '/src/assets/images/corp_sociosanitaria_care_1795521627839.jpg',
    imageAlt: 'Espacio luminoso de residencia sociosanitaria con atención cercana a personas mayores',
    imageCaption: 'Acompañamiento y atención integral a personas dependientes',
  },
];

export const FORMAL_EDUCATION: EducationItem[] = [
  {
    year: '2007',
    title: 'Experta en gestión de salarios y seguros sociales',
    institution: 'Amara Formación',
    isAdminFocus: true,
  },
  {
    year: '1990',
    title: 'Auxiliar Administrativa',
    institution: 'Nazaret',
    isAdminFocus: true,
  },
  {
    year: '2011',
    title: 'Atención sociosanitaria a personas dependientes en instituciones sociales',
    institution: 'EASO Politeknikoa',
  },
];

export const COMPLEMENTARY_EDUCATION: EducationItem[] = [
  {
    year: '2026',
    title: 'Competencias digitales',
    institution: 'Centro Seim',
    hours: '45 horas',
    isAdminFocus: true,
  },
  {
    year: '2002',
    title: 'Contabilidad y Gestión de empresas: ContaPlus, Factura plus y Nominaplus',
    institution: 'Formación complementaria',
    hours: '170 horas',
    isAdminFocus: true,
  },
  {
    year: '2002',
    title: 'Técnica en Office',
    institution: 'Formación complementaria',
    hours: '210 horas',
    isAdminFocus: true,
  },
];

export const LANGUAGES: LanguageItem[] = [
  {name: 'Castellano', level: 'Nivel Alto'},
  {name: 'Euskera', level: 'Nivel Básico'},
  {name: 'Inglés', level: 'Nivel Básico'},
];

export const IT_SKILLS: string[] = [
  'Microsoft Office',
  'Internet y Correo Electrónico',
];

export const SOFT_SKILLS: string[] = [
  'Capacidad de trabajo en equipo',
  'Adaptable a todo tipo de trabajo',
  'Facilidad de aprendizaje',
];
