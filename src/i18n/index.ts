import { en } from './en.ts';
import { es, type Dict } from './es.ts';
import type { Lang } from './routes.ts';

export * from './routes.ts';
export type { Dict };

const dictionaries: Record<Lang, Dict> = { es, en };

export const t = (lang: Lang): Dict => dictionaries[lang];
