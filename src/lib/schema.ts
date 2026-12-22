import { site } from '@/data/site';
import { getProjectPath, type Lang } from '@/i18n';
import type { Project } from './projects';

const personId = `${site.url}/#person`;
const businessId = `${site.url}/#business`;
const address = {
  '@type': 'PostalAddress',
  addressLocality: 'Nicoya',
  addressRegion: 'Guanacaste',
  addressCountry: 'CR',
};

export function homeSchema(image: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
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
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: title,
    description: summary,
    url: site.url + getProjectPath(slug, lang),
    inLanguage: lang,
    image,
    author: { '@type': 'Person', '@id': personId, name: site.name, url: site.url },
    ...(year && { dateCreated: String(year) }),
    ...(url && { sameAs: url }),
  };
}
