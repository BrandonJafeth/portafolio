import { prices, serviceGroups } from '@/data/prices';
import { site } from '@/data/site';
import { getPath, getProjectPath, t, type Lang } from '@/i18n';
import type { RouteKey } from '@/i18n/routes';
import type { Project } from './projects';

const personId = `${site.url}/#person`;
const businessId = `${site.url}/#business`;
const address = {
  '@type': 'PostalAddress',
  addressLocality: 'Nicoya',
  addressRegion: 'Guanacaste',
  addressCountry: 'CR',
};

/** Migas de pan: inicio, sección y, si aplica, el proyecto. */
function crumbs(lang: Lang, key: Extract<RouteKey, 'projects' | 'services'>, last?: { name: string; path: string }) {
  const home = getPath('home', lang);
  const list = [{ name: site.name, path: home }, { name: t(lang).nav[key], path: getPath(key, lang) }, ...(last ? [last] : [])];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: list.map(({ name, path }, i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + (path === '/' ? '' : path) })),
  };
}

export function servicesSchema(lang: Lang) {
  const { list, faq } = t(lang).services;
  const answered = faq.items.filter(([, answer]) => answer);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...list.map(({ title, text }, i) => ({
        '@type': 'Service',
        name: title,
        serviceType: title,
        description: text,
        url: site.url + getPath('services', lang),
        areaServed: { '@type': 'Country', name: 'Costa Rica' },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'CRC',
          lowPrice: Math.min(...serviceGroups[i].flatMap((g) => prices[g])),
          highPrice: Math.max(...serviceGroups[i].flatMap((g) => prices[g])),
          offerCount: serviceGroups[i].flatMap((g) => prices[g]).length,
        },
        provider: { '@type': 'LocalBusiness', '@id': businessId, name: `${site.name} — Desarrollo web`, url: site.url, telephone: `+${site.whatsapp.number}`, address },
      })),
      {
        '@type': 'FAQPage',
        mainEntity: answered.map(([name, answer]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } })),
      },
      crumbs(lang, 'services'),
    ],
  };
}

export function projectsSchema(projects: Project[], lang: Lang) {
  const { h1, seo } = t(lang).projects;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: h1,
        description: seo.description,
        url: site.url + getPath('projects', lang),
        inLanguage: lang,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: projects.map(({ data }, i) => ({ '@type': 'ListItem', position: i + 1, name: data.title, url: site.url + getProjectPath(data.slug, lang) })),
        },
      },
      crumbs(lang, 'projects'),
    ],
  };
}

export function homeSchema(image: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.name, url: site.url, inLanguage: ['es', 'en'], publisher: { '@id': personId } },
      {
        '@type': 'Person',
        '@id': personId,
        name: site.name,
        jobTitle: 'Full Stack Developer',
        url: site.url,
        image,
        email: `mailto:${site.email}`,
        address,
        knowsLanguage: ['es', 'en'],
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad Nacional de Costa Rica' },
        sameAs: [site.links.github, site.links.linkedin, site.links.googleProfile],
        worksFor: { '@id': businessId },
      },
      {
        '@type': 'LocalBusiness',
        '@id': businessId,
        name: `${site.name} — Desarrollo web`,
        url: site.url,
        image,
        telephone: `+${site.whatsapp.number}`,
        email: site.email,
        address,
        areaServed: { '@type': 'Country', name: 'Costa Rica' },
        founder: { '@id': personId },
        sameAs: [site.links.googleProfile],
      },
    ],
  };
}

export function projectSchema(project: Project, lang: Lang, image: string) {
  const { title, summary, slug, year, url } = project.data;
  const path = getProjectPath(slug, lang);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        name: title,
        description: summary,
        url: site.url + path,
        inLanguage: lang,
        image,
        author: { '@type': 'Person', '@id': personId, name: site.name, url: site.url },
        ...(year && { dateCreated: String(year) }),
        ...(url && { sameAs: url }),
      },
      crumbs(lang, 'projects', { name: title, path }),
    ],
  };
}
