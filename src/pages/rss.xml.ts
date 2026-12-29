import rss from '@astrojs/rss';
import { site } from '@/data/site';
import { getPosts, postPath } from '@/lib/blog';

export async function GET() {
  const posts = await getPosts();
  return rss({
    title: `Blog de ${site.name}`,
    description: 'Consejos para negocios en Costa Rica y notas de desarrollo.',
    site: site.url,
    trailingSlash: false,
    customData: '<language>es-CR</language>',
    items: posts.map(({ data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.date,
      link: postPath(data.slug),
      categories: [data.category],
    })),
  });
}
