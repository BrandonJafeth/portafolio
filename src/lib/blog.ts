import { getCollection, type CollectionEntry } from 'astro:content';
import { blogPath } from '../i18n/routes.ts';

export type Post = CollectionEntry<'blog'>;

const newestFirst = (a: Post, b: Post) => b.data.date.valueOf() - a.data.date.valueOf() || (a.data.order ?? 0) - (b.data.order ?? 0);

/** Lo que se muestra: en desarrollo, también los borradores; en producción, nunca. */
export async function getPosts(): Promise<Post[]> {
  return (await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft)).sort(newestFirst);
}

/** Solo publicados, también en desarrollo: deciden si «Blog» sale en el menú y el pie. */
export async function getPublishedPosts(): Promise<Post[]> {
  return (await getCollection('blog', ({ data }) => !data.draft)).sort(newestFirst);
}

export const postPath = (slug: string) => `${blogPath}/${slug}`;

export const readingMinutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));

export const longDate = (date: Date) => date.toLocaleDateString('es-CR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
