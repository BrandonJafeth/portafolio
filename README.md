# brandoncarrillo.dev

Portafolio de Brandon Carrillo: sitios web y sistemas a la medida para negocios en Costa Rica.
Astro 5, Tailwind CSS v4 y TypeScript. Sitio estático en español (`/`) e inglés (`/en`), sin frameworks en el cliente; lo único que corre en servidor es `/api/contact`.

## Comandos

```bash
npm install
npm run dev      # desarrollo; aquí se ven los datos pendientes ("Pendiente: …")
npm run check    # tipos
npm run lint     # ESLint
npm test         # WhatsApp, SEO, portadas, pares ES/EN, borradores, servicios y formulario
npm run build    # genera dist/
npm run preview  # el sitio compilado, corriendo como en Cloudflare
```

## Dónde se cambia cada cosa

| Qué | Dónde |
| --- | --- |
| Contacto, redes, disponibilidad, CV, mensajes de WhatsApp | `src/data/site.ts` |
| Textos de la interfaz | `src/i18n/es.ts` y `src/i18n/en.ts` |
| Casos de estudio | `src/content/projects/{es,en}/<slug>.md` |
| Páginas de servicio (solo español) | `src/data/service-pages.ts` |
| Precios | `src/data/prices.ts` |
| Artículos del blog (solo español) | `src/content/blog/<slug>.md` |
| Capturas | `src/assets/projects/<slug>/` |
| Reseñas | `src/data/reviews.json` (texto tal cual está en Google) |
| Colores y tipografía | `src/styles/global.css` |
| Rutas en cada idioma | `src/i18n/routes.ts` |

Para agregar un proyecto: crear el `.md` en los dos idiomas con el mismo nombre de archivo y poner la portada (16:10) en `src/assets/projects/<slug>/cover.webp`. `hidden: true` lo saca del sitio sin borrarlo.

## Blog

Cada artículo es un `.md` con `title`, `description`, `slug` (igual al nombre del archivo), `category` (`negocios` o `desarrollo`), `date` y `draft`; opcionales `seoTitle`, `updated`, `order` y `related`. Un campo que falta o mal escrito detiene la compilación.

- `draft: true` se ve con `npm run dev` y no existe en producción. Para publicar: `draft: false` y subir a `master`.
- «Blog» aparece en el menú y el pie cuando hay al menos un artículo publicado.
- Los enlaces que van solos en su párrafo, justo antes de la última línea `---`, salen como botones.

## Variables de entorno

Ver `.env.example`. En Cloudflare (Worker `portafolio`) van en dos lugares: `PUBLIC_TURNSTILE_SITE_KEY` en **Settings → Build**, y las demás en **Settings → Variables and Secrets**, sin comillas.

- `RESEND_API_KEY`: envío de correos. Sin ella el formulario muestra un error y ofrece el correo directo.
- `RESEND_FROM`: remitente, de un dominio verificado en Resend.
- `PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY`: antispam de Cloudflare. La pública se incluye al compilar: después de cambiarla hay que volver a desplegar.

El correo de confirmación solo se envía cuando Turnstile verificó a la persona.

## Publicación

Cada push a `master` se publica solo en Cloudflare Workers: `npm run build` y luego `npx wrangler deploy`, con lo que dice `wrangler.jsonc`.

## Contenido del sitio anterior

`legacy/` guarda los datos, traducciones y plantillas de correo de la versión en Next.js. No se usa en el sitio.
