---
# Revisar inglés
title: "Event cash register"
slug: caja-eventos-photographic-chagui
summary: "Cash register app for selling printed photos at events. It keeps working without a signal."
seoTitle: "Offline event cash register | Brandon Carrillo"
types: [system]
featured: true
short: Event POS
layers: ["React + Capacitor", "Sells offline, syncs on its own", "Supabase"]
order: 1
status: private
year: 2026
client: "Photographic Chaguí"
role: "Full design and development"
stack:
  - "React"
  - "TypeScript"
  - "Capacitor"
  - "Supabase"
  - "TanStack Query"
  - "Zustand"
built:
  - title: "Architecture"
    items:
      - "React, Vite and TypeScript with Capacitor: Android and iOS from one codebase."
      - "Supabase for authentication, Postgres and row-level security (RLS)."
      - "Feature-based architecture: service, hook, component."
  - title: "Offline"
    items:
      - "TanStack Query with a persisted cache and offline-first settings: 5-minute stale time, 7-day cache and no refetch on focus."
      - "Pending sales queue stored in IndexedDB and mirrored to the interface with Zustand. A sync manager retries it, in order, when it detects a network (@capacitor/network)."
cover: caja-eventos-photographic-chagui/pantalla.webp
coverAlt: "Sales screen of the app with the manager’s menu and the photo packages"
gallery:
  - src: caja-eventos-photographic-chagui/venta.webp
    alt: "Sales screen with packages of 1 to 10 photos and cash or SINPE payment"
  - src: caja-eventos-photographic-chagui/sin-senal.webp
    alt: "The same screen offline, with three sales saved in the phone’s queue"
  - src: caja-eventos-photographic-chagui/corte.webp
    alt: "Printer’s paper count with starting, spoiled and remaining sheets"
  - src: caja-eventos-photographic-chagui/mis-ventas.webp
    alt: "The cashier’s own sales and shift closing"
  - src: caja-eventos-photographic-chagui/reportes.webp
    alt: "Monthly report with sales, paper, expenses and profit per event"
  - src: caja-eventos-photographic-chagui/ventas.webp
    alt: "Sales of a shift with options to correct or void each one"
  - src: caja-eventos-photographic-chagui/resumen.webp
    alt: "Super admin summary with today’s sales across all venues"
galleryNote: "Screenshots use test data. The app is in Spanish."
related:
  slug: photographic-chagui
  label: "Same client: the Photographic Chaguí website and admin panel"
todos:
  - "Pruebas: qué se prueba y cómo"
  - "Resultado para el negocio"
  - "Status: in use or pilot?"
  - "Metrics: events covered or sales recorded, if the client allows it"
---

## The problem

Printed photo packages are sold on the spot at baptisms, graduations and other events. Venues often have a poor signal, there are several shifts, and the client needed to know what was sold, how much paper was used and how much money came in at each event.

## The solution

- Sales by package, with prices set per venue.
- Offline mode: sales are saved in a queue on the device and sync on their own when the signal returns.
- Paper counts per event and shift, expenses and reports.
- Four roles: printer (paper count only), cashier (sales and history), venue manager (their venue, reports and access) and super admin (packages and prices for every venue).
