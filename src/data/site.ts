import type { Lang } from '../i18n/routes.ts';

/** Fuente única de contacto, enlaces y disponibilidad. */
export const site = {
  url: 'https://www.brandoncarrillo.dev',
  name: 'Brandon Carrillo',
  email: 'brandoncarrilloworks@gmail.com',
  timeZone: 'America/Costa_Rica',
  googleVerification: 'google-site-verification=Fl9DgXBt9k7dTb2PoCQ_A1JWhPhqy14tvtmWBsx0fiI',
  availability: {
    open: true,
    label: { es: 'Disponible para proyectos', en: 'Open to work & projects' },
    short: { es: 'Disponible', en: 'Available' },
  },
  links: {
    github: 'https://github.com/BrandonJafeth',
    linkedin: 'https://www.linkedin.com/in/brandonca/',
    googleReview: 'https://g.page/r/CT1C4CNkqPxNEBM/review',
    /** cid sacado de la redirección del enlace de reseñas (0x4dfca86423e0423d) */
    googleProfile: 'https://www.google.com/maps?cid=5619551583103631933',
  },
  google: { rating: { es: '5,0', en: '5.0' }, count: 4 },
  /**
   * CV por idioma. TODO: falta la versión en inglés.
   * Hoy solo existe el PDF en español; al agregar el inglés a public/cv/ y poner aquí
   * '/cv/brandon-carrillo-cv-en.pdf', los botones aparecen solos.
   */
  cv: { es: '/cv/brandon-carrillo-cv-es.pdf', en: null } as Record<Lang, string | null>,
  /** TODO: el subdominio no tiene registro DNS todavía. Poner live: true cuando responda. */
  dataPortfolio: { url: 'https://datos.brandoncarrillo.dev', live: false },
  whatsapp: {
    number: '50662258331',
    display: '+506 6225 8331',
    messages: {
      home: {
        es: 'Hola Brandon, vi tu página y quiero cotizar un proyecto.',
        en: 'Hi Brandon, I saw your website and I would like a quote for a project.',
      },
      services: {
        es: 'Hola Brandon, quiero información sobre un sitio web o sistema para mi negocio.',
        en: 'Hi Brandon, I would like information about a website or system for my business.',
      },
      web: {
        es: 'Hola Brandon, quiero una página web para mi negocio.',
        en: 'Hi Brandon, I would like a website for my business.',
      },
      systems: {
        es: 'Hola Brandon, quiero un sistema a la medida para mi negocio.',
        en: 'Hi Brandon, I would like a custom system for my business.',
      },
      pos: {
        es: 'Hola Brandon, quiero información sobre el punto de venta GuanaPOS.',
        en: 'Hi Brandon, I would like information about the GuanaPOS point of sale.',
      },
      case: {
        es: 'Hola Brandon, vi el proyecto {title} y quiero algo parecido.',
        en: 'Hi Brandon, I saw the {title} project and I need something similar.',
      },
    },
  },
} as const;

export type WaKey = keyof typeof site.whatsapp.messages;

export function waLink(key: WaKey, lang: Lang = 'es', vars: Record<string, string> = {}): string {
  const text = site.whatsapp.messages[key][lang].replace(/\{(\w+)\}/g, (_, name: string) => vars[name] ?? '');
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

/** CV en el idioma pedido o, si no existe, el que haya. */
export function cvFor(lang: Lang): { href: string; lang: Lang } | null {
  const other: Lang = lang === 'es' ? 'en' : 'es';
  for (const l of [lang, other]) {
    const href = site.cv[l];
    if (href) return { href, lang: l };
  }
  return null;
}
