export type Lang = 'es' | 'en';

export const routes = {
  home: { es: '/', en: '/en' },
  projects: { es: '/proyectos', en: '/en/projects' },
  services: { es: '/servicios', en: '/en/services' },
  experience: { es: '/experiencia', en: '/en/experience' },
  contact: { es: '/contacto', en: '/en/contact' },
  thanks: { es: '/contacto/gracias', en: '/en/contact/thanks' },
} as const;

export type RouteKey = keyof typeof routes;

export const otherLang = (lang: Lang): Lang => (lang === 'es' ? 'en' : 'es');

export function getPath(key: RouteKey, lang: Lang): string {
  return routes[key][lang];
}

export function getProjectPath(slug: string, lang: Lang): string {
  return `${routes.projects[lang]}/${slug}`;
}

/** Páginas que solo existen en español. */
export const servicePages = {
  web: '/servicios/paginas-web',
  systems: '/servicios/sistemas-a-la-medida',
  pos: '/servicios/punto-de-venta',
} as const;
export const blogPath = '/blog';

/** A dónde lleva el botón de idioma: el par de la página o, si no existe, lo más parecido. */
export function langHref(pathname: string, to: Lang): string {
  const pair = alternatesFor(pathname);
  if (pair) return pair[to];
  if (pathname.startsWith(`${routes.services.es}/`)) return routes.services[to];
  return routes.home[to];
}

/** Las dos versiones (es/en) de una ruta, o null si no tiene par (ej. /404). */
export function alternatesFor(pathname: string): Record<Lang, string> | null {
  const path = pathname.replace(/\/+$/, '') || '/';
  for (const pair of Object.values(routes)) {
    if (pair.es === path || pair.en === path) return { es: pair.es, en: pair.en };
  }
  const project = path.match(/^(?:\/proyectos|\/en\/projects)\/([^/]+)$/);
  if (project) return { es: getProjectPath(project[1], 'es'), en: getProjectPath(project[1], 'en') };
  return null;
}
