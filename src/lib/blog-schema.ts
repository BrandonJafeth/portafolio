import { z } from 'astro/zod';

export const blogCategories = { negocios: 'Negocios', desarrollo: 'Desarrollo' } as const;
export type BlogCategory = keyof typeof blogCategories;

/** Frontmatter de un artículo. Un campo que falta o sobra detiene la compilación. */
export const blogSchema = z
  .object({
    title: z.string().min(1),
    seoTitle: z.string().min(1).optional(),
    description: z.string().min(1).max(155),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones')
      // /blog/negocios y /blog/desarrollo son las categorías
      .refine((slug) => !Object.keys(blogCategories).includes(slug), 'El slug no puede ser el nombre de una categoría'),
    category: z.enum(['negocios', 'desarrollo']),
    date: z.date(),
    updated: z.date().optional(),
    /** Desempata artículos con la misma fecha: el menor sale primero */
    order: z.number().optional(),
    /** Slugs de «Artículos relacionados» */
    related: z.array(z.string()).default([]),
    /** Obligatorio a propósito: publicar es una decisión explícita */
    draft: z.boolean(),
  })
  .strict();
