---
# Revisar inglés
title: "Librería y Bazar Chaguí"
slug: libreria-bazar-chagui
summary: "Online catalog for a stationery store in Hatillo, San José, and the panel they use to manage their products."
types: [web, system]
featured: true
short: Bookstore
layers: ["Astro + React", "Catalog and product admin", "Supabase + Cloudinary"]
order: 2
status: live
year: 2026
client: "Librería y Bazar Chaguí"
role: "Design, development and maintenance"
stack:
  - "Astro"
  - "React"
  - "Supabase"
  - "Cloudinary"
hosting: "Cloudflare (domain)"
url: https://libreriafchagui.com/
built:
  - title: "Architecture"
    items:
      - "Public website with Astro and React."
      - "Data in Supabase and images on Cloudinary."
      - "Separate admin portal for products, categories and content."
cover: libreria-bazar-chagui/cover.webp
coverAlt: "Home page of Librería y Bazar Chaguí, a stationery store in Hatillo"
gallery:
  - src: libreria-bazar-chagui/catalogo.webp
    alt: "Catalog with category, price and availability filters"
  - src: libreria-bazar-chagui/portal.webp
    alt: "Admin portal with the product list and its actions"
  - src: libreria-bazar-chagui/servicios.webp
    alt: "Services page: printing, sublimation, design and photography"
  - src: libreria-bazar-chagui/movil.webp
    alt: "Home page on a phone"
metrics:
  - label: "Products in the catalog"
    value: "~719"
todos:
  - "Pruebas: qué se prueba y cómo"
  - "Resultado para el negocio"
  - "El problema que tenía la librería"
---

## The solution

- Public website with about 719 products, images on Cloudinary and data in Supabase.
- Admin portal for products, categories and content.
- Monthly maintenance: improvements to navigation, pagination and product grids.

At the counter they use [GuanaPOS](/en/projects/guanapos), the desktop point of sale I built for them.
