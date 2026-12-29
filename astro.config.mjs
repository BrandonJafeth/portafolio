// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import { alternatesFor } from './src/i18n/routes.ts';
import { remarkBlog } from './src/lib/remark-blog.ts';

const site = 'https://www.brandoncarrillo.dev';

export default defineConfig({
  site,
  output: 'static',
  // Las capturas se optimizan al compilar; en Cloudflare no hay sharp
  adapter: cloudflare({ imageService: 'compile', platformProxy: { enabled: false } }),
  trailingSlash: 'never',
  // /api/contact compara Origin con Host por su cuenta
  security: { checkOrigin: false },
  build: { inlineStylesheets: 'always' },
  markdown: { remarkPlugins: [remarkBlog] },
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },
  redirects: {
    // Rutas del sitio anterior
    '/about': { status: 301, destination: '/experiencia' },
    '/work': { status: 301, destination: '/proyectos' },
    '/resume': { status: 301, destination: '/experiencia' },
    // Google tiene registrado el sitemap con este nombre
    '/sitemap.xml': { status: 301, destination: '/sitemap-index.xml' },
    '/BrandonCarrillo_Cv.pdf': { status: 301, destination: '/cv/brandon-carrillo-cv-es.pdf' },
  },
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      RESEND_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(404|gracias|thanks)\/?$/.test(page),
      serialize(item) {
        const path = new URL(item.url).pathname;
        const alt = alternatesFor(path);
        if (alt) {
          item.links = [
            { lang: 'es-CR', url: site + alt.es },
            { lang: 'en', url: site + alt.en },
            { lang: 'x-default', url: site + alt.es },
          ];
        }
        return item;
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
