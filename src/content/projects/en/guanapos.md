---
# Revisar inglés
title: "GuanaPOS"
slug: guanapos
summary: "Offline-first desktop point of sale for Windows: sales, inventory, layaways and cash closing. In daily use at a bookstore in Costa Rica."
seoTitle: "GuanaPOS: offline point of sale | Brandon Carrillo"
types: [system]
order: 4.5
status: in-use
year: 2026
client: "Librería y Bazar Chaguí"
role: "Design, development, deployment and support"
stack:
  - "Tauri v2"
  - "Rust"
  - "React"
  - "TypeScript"
  - "Encrypted SQLite (SQLCipher)"
  - "ESC/POS"
built:
  - title: "Architecture"
    items:
      - "The logic for money, permissions and inventory lives in Rust; the React interface only displays and requests data, so no important rule depends on the screen."
      - "Encrypted local database: no server or connection needed."
  - title: "Decisions"
    items:
      - "What changes between businesses is configuration, not code, so it can be reused."
  - title: "Tests"
    items:
      - "Automated tests in Rust and TypeScript check, among other things, that the cash closing always balances."
  - title: "What I learned"
    items:
      - "How to design a system where mistakes cost real money: validate everything in the backend, keep a double click from charging twice, migrate the database without losing data, and test it with the cashier at the counter, not only on my computer."
cover: guanapos/cover.webp
coverAlt: "GuanaPOS sales screen with products by department and the current ticket"
gallery:
  - src: guanapos/cobro.webp
    alt: "GuanaPOS payment split between cash and card, with a notice for the missing amount"
  - src: guanapos/cierre.webp
    alt: "GuanaPOS end-of-day Z report with sales, money received and payment methods"
  - src: guanapos/reportes.webp
    alt: "GuanaPOS sales report compared with the previous year"
  - src: guanapos/inventario.webp
    alt: "GuanaPOS inventory with stock, minimums and cost for each product"
  - src: guanapos/entrada.webp
    alt: "Goods received screen with supplier, invoice number, cost and new sale price"
  - src: guanapos/apartado.webp
    alt: "Layaway with minimum deposit, pickup deadline and terms"
galleryNote: "Screenshots use test data. The interface is in Spanish."
metrics:
  - label: "Products imported from the online store"
    value: "719"
  - label: "Automated tests"
    value: "400+"
related:
  slug: libreria-bazar-chagui
  label: "Same client: Librería y Bazar Chaguí website and admin panel"
todos:
  - "Real photo of the printed receipt and the counter, with the client’s permission"
---

## The problem

The bookstore ran a desktop checkout system whose developer no longer supported it. If the computer failed, nobody could recover the data. The alternatives charged a monthly fee, and the owner wanted to pay once and get support when needed.

## The solution

GuanaPOS is a desktop point of sale for small businesses in Costa Rica. It works without an internet connection and keeps everything in an encrypted local database.

- Fast checkout with keyboard and barcode scanner: sales on hold, discounts that need the owner’s approval and split payments (cash, card, SINPE Móvil and bank transfer).
- Cash control designed to prevent theft: blind counts at opening and closing, a drawer that only opens for allowed reasons and a Z report that separates sales from money received.
- Full inventory: stock history, goods received, adjustments with a reason and physical counts.
- Layaways with partial payments, and quotes that turn into sales.
- Reports that compare periods, exported to PDF and to CSV for Excel.
- Permissions set by the owner, a tamper-evident audit log and automatic encrypted backups.
- Customer data protection under Costa Rica’s Law 8968: consent, access, correction and anonymization.

## Results

- Replaced the previous system at the store’s checkout.
- No monthly fee for the client: a one-time payment, with support only when needed.
