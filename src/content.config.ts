import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { blogSchema } from './lib/blog-schema';

const projects = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/projects',
    // es/<slug> y en/<slug>: sin esto, el campo `slug` pisaría el id y chocarían los idiomas
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    summary: z.string(),
    seoTitle: z.string().optional(),
    /** Varios proyectos son sitio + sistema, por eso es una lista */
    types: z.array(z.enum(['web', 'system', 'academic'])).min(1),
    featured: z.boolean().default(false),
    order: z.number(),
    status: z.enum(['live', 'in-use', 'in-progress', 'finished', 'private']),
    /** Eventos con fecha: después de esta hora el estado pasa a "Evento realizado" */
    endsAt: z.string().datetime({ offset: true }).optional(),
    year: z.number().optional(),
    client: z.string().optional(),
    via: z.string().optional(),
    team: z.string().optional(),
    role: z.string().optional(),
    stack: z.array(z.string()),
    /** «Cómo está hecho», para quien contrata: arquitectura, decisiones, pruebas… */
    built: z.array(z.object({ title: z.string(), items: z.array(z.string()).min(1) })).default([]),
    hosting: z.string().optional(),
    url: z.string().url().optional(),
    repo: z.string().url().optional(),
    /** Ruta dentro de src/assets/projects/ */
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    gallery: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
    galleryNote: z.string().optional(),
    /** Nombre corto para las pestañas del hero */
    short: z.string().optional(),
    /** Capas de la pila 3D del inicio: lo que ves, lo que hace, dónde vive (solo destacados) */
    layers: z.tuple([z.string(), z.string(), z.string()]).optional(),
    /** Solo datos reales */
    metrics: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    /** Fases con su duración; `days` son días hábiles y da el largo de la barra */
    phases: z.array(z.object({ label: z.string(), time: z.string(), days: z.number() })).default([]),
    related: z.object({ slug: z.string(), label: z.string() }).optional(),
    /** false = aparece en la lista, sin página propia */
    page: z.boolean().default(true),
    hidden: z.boolean().default(false),
    /** Pendientes: se ven solo en desarrollo */
    todos: z.array(z.string()).default([]),
  }),
});

const reviews = defineCollection({
  loader: file('src/data/reviews.json', {
    parser: (text) =>
      (JSON.parse(text) as Record<string, unknown>[]).map((r, i) => ({ id: String(i + 1), ...r })),
  }),
  schema: z.object({
    nombre: z.string(),
    estrellas: z.number().min(1).max(5),
    texto: z.string(),
    proyecto: z.string().optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: blogSchema,
});

export const collections = { projects, reviews, blog };
