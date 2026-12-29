import { getCollection, type CollectionEntry } from 'astro:content';
import { t, type Lang } from '@/i18n';

export type Project = CollectionEntry<'projects'>;

/** Proyectos visibles de un idioma, en orden. */
export async function getProjects(lang: Lang): Promise<Project[]> {
  const all = await getCollection('projects', (p) => p.id.startsWith(`${lang}/`) && !p.data.hidden);
  return all.sort((a, b) => a.data.order - b.data.order);
}

export function statusLabel(project: Project, lang: Lang): string {
  const { status, endsAt } = project.data;
  const text = t(lang).projects;
  if (endsAt && Date.now() > Date.parse(endsAt)) return text.eventDone;
  return text.status[status];
}

export function typeLabel(project: Project, lang: Lang): string {
  return project.data.types.map((type) => t(lang).projects.types[type]).join(' + ');
}

/**
 * Otros casos para enlazar desde uno: los que vienen después del siguiente, en círculo,
 * así todos reciben la misma cantidad de enlaces internos.
 */
export function moreCases(cases: Project[], current: Project, count = 3): Project[] {
  const i = cases.findIndex((p) => p.id === current.id);
  const rest = [...cases.slice(i + 1), ...cases.slice(0, i)].slice(1);
  return rest.filter((p) => p.data.slug !== current.data.related?.slug).slice(0, count);
}

/** Rutas de los casos de estudio, cada uno con el siguiente de la lista. */
export async function projectPaths(lang: Lang) {
  const cases = (await getProjects(lang)).filter((p) => p.data.page);
  return cases.map((project, i) => ({
    params: { slug: project.data.slug },
    props: { project, next: cases[(i + 1) % cases.length] },
  }));
}

/** Une con puntos medios sin que un punto quede suelto al inicio de una línea. */
export const joinDots = (items: readonly string[]) => items.join('\u00a0· ');
