---
title: "GuanaPOS"
slug: guanapos
summary: "Sistema de caja para Windows que funciona sin internet: ventas, inventario, apartados y cierre de caja. Hoy lo usa una librería real todos los días."
seoTitle: "GuanaPOS: caso de desarrollo | Brandon Carrillo"
types: [system]
order: 4.5
status: in-use
year: 2026
client: "Librería y Bazar Chaguí"
role: "Diseño, desarrollo, instalación y soporte"
stack:
  - "Tauri v2"
  - "Rust"
  - "React"
  - "TypeScript"
  - "SQLite cifrado (SQLCipher)"
  - "ESC/POS"
built:
  - title: "Arquitectura"
    items:
      - "La lógica de dinero, permisos e inventario vive en Rust; la interfaz en React solo muestra y pide datos. Así, ninguna regla importante depende de la pantalla."
      - "Base de datos local cifrada: no necesita servidor ni conexión."
  - title: "Decisiones"
    items:
      - "Lo que cambia entre negocios va en configuración, no en código, para poder reutilizarlo."
  - title: "Pruebas"
    items:
      - "Pruebas automáticas en Rust y TypeScript que verifican, entre otras cosas, que el cierre de caja siempre cuadre."
  - title: "Lo que aprendí"
    items:
      - "A diseñar un sistema donde los errores cuestan dinero real: validar todo en el backend, evitar que un doble clic cobre dos veces, migrar la base sin perder datos y probarlo con el cajero en el mostrador, no solo en mi computadora."
cover: guanapos/cover.webp
coverAlt: "Pantalla de venta de GuanaPOS con productos por departamento y tiquete de la venta"
gallery:
  - src: guanapos/cobro.webp
    alt: "Cobro de GuanaPOS dividido entre efectivo y tarjeta, con aviso del monto que falta escribir"
  - src: guanapos/cierre.webp
    alt: "Cierre de caja Z de GuanaPOS con vendido, dinero recibido y formas de pago"
  - src: guanapos/reportes.webp
    alt: "Reporte de ventas de GuanaPOS comparado con el año anterior"
  - src: guanapos/inventario.webp
    alt: "Inventario de GuanaPOS con existencias, mínimos y costo de cada producto"
  - src: guanapos/entrada.webp
    alt: "Entrada de mercadería con proveedor, número de factura, costo y precio de venta nuevo"
  - src: guanapos/apartado.webp
    alt: "Apartado con abono mínimo, fecha límite para retirar y condiciones"
galleryNote: "Capturas con datos de prueba."
metrics:
  - label: "Productos importados de la tienda web"
    value: "719"
  - label: "Pruebas automáticas"
    value: "+400"
related:
  slug: libreria-bazar-chagui
  label: "Mismo cliente: sitio y panel de Librería y Bazar Chaguí"
todos:
  - "Foto real del tiquete impreso y de la caja, con permiso del cliente"
---

## El problema

La librería usaba un sistema de caja de escritorio cuyo desarrollador ya no daba soporte. Si fallaba la computadora, nadie podía recuperar la información. Las opciones del mercado cobraban mensualidad, y el dueño quería pagar una sola vez y tener soporte cuando lo necesitara.

## La solución

GuanaPOS es un punto de venta de escritorio para negocios pequeños de Costa Rica. Funciona sin conexión a internet y guarda todo en una base de datos local cifrada.

- Venta rápida con teclado y lector de código de barras: ventas en espera, descuentos con autorización del dueño y pago mixto (efectivo, tarjeta, SINPE Móvil y transferencia).
- Control de caja pensado contra robos: conteo ciego al abrir y al cerrar, gaveta que solo se abre por causas permitidas y un cierre Z que separa lo vendido del dinero recibido.
- Inventario completo: historial de movimientos, entradas de mercadería, ajustes con motivo y conteo físico.
- Apartados con abonos y proformas que se convierten en venta.
- Reportes con comparación entre períodos, exportables a PDF y a CSV para abrir en Excel.
- Permisos configurables por el dueño, bitácora que no se puede alterar sin que se note y respaldos automáticos cifrados.
- Protección de datos de clientes según la Ley n.º 8968: consentimiento, consulta, corrección y anonimización.

## Resultados

- Reemplazó al sistema anterior en la caja del negocio.
- Sin mensualidad para el cliente: pago único y soporte solo cuando lo necesita.
