import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import type { CollectionEntry } from 'astro:content';
import { describe, expect, it } from 'vitest';
import reviews from '@/data/reviews.json';
import { cvFor, site, waLink } from '@/data/site';
import { alternatesFor, getProjectPath, langHref, routes, t, type Lang } from '@/i18n';

const langs: Lang[] = ['es', 'en'];

describe('waLink', () => {
  it('arma el enlace con el número y el mensaje codificado', () => {
    const url = new URL(waLink('home'));
    expect(url.origin + url.pathname).toBe('https://wa.me/50662258331');
    expect(url.searchParams.get('text')).toBe('Hola Brandon, vi tu página y quiero cotizar un proyecto.');
  });
  it('mete el título del proyecto, con caracteres especiales', () => {
    const text = new URL(waLink('case', 'es', { title: 'Librería & Bazar' })).searchParams.get('text');
    expect(text).toBe('Hola Brandon, vi el proyecto Librería & Bazar y quiero algo parecido.');
  });
  it('usa el mensaje del idioma', () => {
    expect(new URL(waLink('services', 'en')).searchParams.get('text')).toMatch(/^Hi Brandon/);
  });
});

it('los CV configurados existen', () => {
  for (const lang of langs) expect(existsSync(`public${cvFor(lang)!.href}`)).toBe(true);
});

it('hay imagen para compartir en los dos idiomas', () => {
  for (const lang of langs) expect(existsSync(`public/og-${lang}.png`)).toBe(true);
});

/** Se leen los .md directo: en Vitest, getCollection devuelve una lista vacía si no hubo un build antes. */
type ProjectData = CollectionEntry<'projects'>['data'];
const all = langs.flatMap((lang) =>
  readdirSync(`src/content/projects/${lang}`).map((file) => {
    const { frontmatter } = parseFrontmatter(readFileSync(`src/content/projects/${lang}/${file}`, 'utf8'));
    const data = { page: true, hidden: false, gallery: [], metrics: [], ...frontmatter } as unknown as ProjectData;
    return { id: `${lang}/${file.replace(/\.md$/, '')}`, data };
  }),
);

describe('proyectos', () => {
  it('hay proyectos que revisar y el archivo se llama como su slug', () => {
    expect(all.length).toBeGreaterThan(20);
    for (const { id, data } of all) expect(id.split('/')[1]).toBe(data.slug);
  });

  const visible = all.filter((p) => !p.data.hidden);

  it.each(visible.filter((p) => p.data.page).map((p) => [p.id, p.data] as const))(
    '%s tiene portada, textos alternativos y archivos',
    (_, data) => {
      expect(data.cover).toBeTruthy();
      expect(data.coverAlt!.length).toBeGreaterThan(15);
      for (const { src, alt } of [{ src: data.cover!, alt: data.coverAlt! }, ...data.gallery]) {
        expect(existsSync(`src/assets/projects/${src}`), src).toBe(true);
        expect(alt.length, src).toBeGreaterThan(15);
      }
    },
  );

  it('cada proyecto existe en los dos idiomas con los mismos datos', () => {
    const facts = (lang: Lang) =>
      Object.fromEntries(
        all
          .filter((p) => p.id.startsWith(`${lang}/`))
          .map(({ data }) => [
            data.slug,
            { ...data, title: 0, summary: 0, seoTitle: 0, short: Boolean(data.short), layers: data.layers?.length, built: (data.built ?? []).map((b) => b.items.length), coverAlt: 0, client: 0, role: 0, team: 0, galleryNote: 0, todos: 0, stack: data.stack.length, hosting: 0, metrics: data.metrics.length, related: data.related?.slug, phases: (data.phases ?? []).map((p) => p.days), gallery: data.gallery.map((g) => g.src) },
          ]),
      );
    expect(facts('en')).toEqual(facts('es'));
  });

  it('los enlaces a otros proyectos y las reseñas apuntan a proyectos visibles', () => {
    const slugs = new Set(visible.filter((p) => p.data.page).map((p) => p.data.slug));
    const targets = [
      ...visible.flatMap((p) => p.data.related?.slug ?? []),
      ...reviews.flatMap((r) => r.proyecto ?? []),
      ...langs.flatMap((lang) => t(lang).services.list.flatMap((s) => s.examples.map(([, slug]) => slug))),
    ];
    for (const slug of targets) expect(slugs).toContain(slug);
  });

  describe('SEO: títulos ≤ 60 y descripciones ≤ 155', () => {
    const pages = langs.flatMap((lang) => {
      const dict = t(lang);
      return [
        ...(['home', 'projects', 'services', 'experience', 'contact', 'thanks'] as const).map((key) => ({ name: `${lang} ${key}`, ...dict[key].seo })),
        ...visible
          .filter((p) => p.data.page && p.id.startsWith(`${lang}/`))
          .map(({ id, data }) => ({ name: id, title: data.seoTitle ?? `${data.title} | ${site.name}`, description: data.summary })),
      ];
    });
    /** Texto pedido literal por Brandon: Google lo puede recortar */
    const literal = new Set(['Páginas web y sistemas para negocios en Costa Rica | Brandon Carrillo']);
    it.each(pages)('$name', ({ title, description }) => {
      if (!literal.has(title)) expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeLessThanOrEqual(155);
    });
    it('no se repiten títulos dentro de un idioma', () => {
      for (const lang of langs) {
        const titles = pages.filter((p) => p.name.startsWith(lang)).map((p) => p.title);
        expect(new Set(titles).size).toBe(titles.length);
      }
    });
  });
});

describe('idiomas', () => {
  it('cada ruta ES tiene su par EN y viceversa', () => {
    for (const pair of Object.values(routes)) {
      expect(alternatesFor(pair.es)).toEqual(pair);
      expect(alternatesFor(`${pair.en}/`)).toEqual(pair);
    }
    expect(alternatesFor(getProjectPath('roca-business', 'es'))).toEqual({
      es: '/proyectos/roca-business',
      en: '/en/projects/roca-business',
    });
    expect(alternatesFor('/404')).toBeNull();
    // Sin par en inglés no hay hreflang, y el botón EN lleva a algo que sí existe
    for (const path of ['/servicios/punto-de-venta', '/blog', '/blog/un-articulo']) expect(alternatesFor(path)).toBeNull();
    expect(langHref('/servicios/punto-de-venta', 'en')).toBe('/en/services');
    expect(langHref('/blog/un-articulo', 'en')).toBe('/en');
    expect(langHref('/proyectos', 'en')).toBe('/en/projects');
  });

  it('cada archivo de src/pages (menos /404) está en el mapa de rutas', () => {
    const files = (readdirSync('src/pages', { recursive: true }) as string[])
      .map((f) => f.replaceAll('\\', '/'))
      .filter((f) => f.endsWith('.astro') && f !== '404.astro')
      // Las páginas por servicio y el blog existen solo en español
      .filter((f) => !/^(servicios|blog)\//.test(f));
    for (const file of files) {
      const path = `/${file.replace(/\.astro$/, '').replace('[slug]', 'x')}`.replace(/\/index$/, '') || '/';
      expect(alternatesFor(path), file).not.toBeNull();
    }
  });
});
