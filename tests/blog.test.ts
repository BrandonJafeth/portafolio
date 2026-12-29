import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createMarkdownProcessor, parseFrontmatter } from '@astrojs/markdown-remark';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPosts, getPublishedPosts } from '@/lib/blog';
import { blogSchema } from '@/lib/blog-schema';
import { remarkBlog } from '@/lib/remark-blog';

const fixtures = vi.hoisted(() => [
  { id: 'publicado', data: { slug: 'publicado', draft: false, date: new Date('2026-01-01') } },
  { id: 'borrador', data: { slug: 'borrador', draft: true, date: new Date('2026-02-01') } },
]);
vi.mock('astro:content', () => ({
  getCollection: async (_: string, filter: (entry: (typeof fixtures)[number]) => boolean) => fixtures.filter(filter),
}));

const slugs = async (posts: ReturnType<typeof getPosts>) => (await posts).map((p) => p.data.slug);

describe('borradores', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('en producción no salen', async () => {
    vi.stubEnv('DEV', false);
    expect(await slugs(getPosts())).toEqual(['publicado']);
  });
  it('en desarrollo se ven, pero no cuentan como publicados', async () => {
    vi.stubEnv('DEV', true);
    expect(await slugs(getPosts())).toEqual(['borrador', 'publicado']);
    expect(await slugs(getPublishedPosts())).toEqual(['publicado']);
  });
});

const articles = readdirSync('src/content/blog').map((file) => {
  const { frontmatter, content } = parseFrontmatter(readFileSync(`src/content/blog/${file}`, 'utf8'));
  return { file, frontmatter, content };
});

describe('frontmatter', () => {
  const valid = { title: 'T', description: 'D', slug: 'un-slug', category: 'negocios', date: new Date('2026-12-29'), draft: true };

  it('acepta lo mínimo', () => expect(blogSchema.safeParse(valid).success).toBe(true));
  it.each(Object.keys(valid))('falla sin %s', (field) => {
    expect(blogSchema.safeParse({ ...valid, [field]: undefined }).success).toBe(false);
  });
  it('falla con un campo mal escrito, una categoría desconocida o un slug que choca', () => {
    expect(blogSchema.safeParse({ ...valid, drat: true }).success).toBe(false);
    expect(blogSchema.safeParse({ ...valid, category: 'otra' }).success).toBe(false);
    for (const slug of ['negocios', 'desarrollo']) expect(blogSchema.safeParse({ ...valid, slug }).success).toBe(false);
  });

  it.each(articles)('$file cumple, se llama como su slug y sus relacionados existen', ({ file, frontmatter }) => {
    const data = blogSchema.parse(frontmatter);
    expect(`${data.slug}.md`).toBe(file);
    for (const slug of data.related) expect(articles.map((a) => a.file)).toContain(`${slug}.md`);
  });
});

describe('botones del final', () => {
  const render = async (file: string) => {
    const { content, frontmatter } = articles.find((a) => a.file === file)!;
    const processor = await createMarkdownProcessor({ remarkPlugins: [remarkBlog] });
    // Astro pasa `fileURL` al compilar; los tipos del procesador no lo declaran
    const options = { fileURL: pathToFileURL(resolve('src/content/blog', file)), frontmatter };
    return (await processor.render(content, options)).code;
  };
  const buttons = (html: string) => [...html.matchAll(/<a [^>]*class="btn (btn-\w+)"[^>]*>/g)].map((m) => m[1]);

  it('en negocios, el primero es principal y el segundo secundario, con su mensaje', async () => {
    const html = await render('cuanto-cuesta-pagina-web-costa-rica.md');
    expect(buttons(html)).toEqual(['btn-primary', 'btn-secondary']);
    expect(html.match(/href="https:\/\/wa\.me\/50662258331\?text=/g)).toHaveLength(2);
    expect(html).toContain('data-label="Lo que pagas"');
  });
  it('en desarrollo se agrega GitHub', async () => {
    const html = await render('monolito-o-microservicios.md');
    expect(buttons(html)).toEqual(['btn-primary', 'btn-secondary', 'btn-secondary']);
    expect(html).toContain('href="https://github.com/BrandonJafeth"');
  });
  it('un enlace dentro de una frase se queda como enlace', async () => {
    expect(buttons(await render('google-rechazo-video-verificacion.md'))).toEqual([]);
  });
});
