---
title: "Caja para eventos"
slug: caja-eventos-photographic-chagui
summary: "App de caja para vender fotos impresas en eventos, que sigue funcionando sin señal."
seoTitle: "Caja para eventos sin conexión | Brandon Carrillo"
types: [system]
featured: true
short: Caja
layers: ["React + Capacitor", "Vende sin señal y sincroniza sola", "Supabase"]
order: 1
status: private
year: 2026
client: "Photographic Chaguí"
role: "Diseño y desarrollo completo"
stack:
  - "React"
  - "TypeScript"
  - "Capacitor"
  - "Supabase"
  - "TanStack Query"
  - "Zustand"
built:
  - title: "Arquitectura"
    items:
      - "React, Vite y TypeScript con Capacitor: Android y iOS desde la misma base."
      - "Supabase para autenticación, Postgres y permisos por fila (RLS)."
      - "Arquitectura por features: servicio, hook y componente."
  - title: "Sin conexión"
    items:
      - "TanStack Query con caché persistida y configuración offline-first: datos frescos por 5 minutos, caché de 7 días y sin recargar al volver a la pantalla."
      - "Cola de ventas pendientes guardada en IndexedDB y reflejada en la interfaz con Zustand. Un gestor de sincronización la reintenta, en orden, al detectar red (@capacitor/network)."
cover: caja-eventos-photographic-chagui/pantalla.webp
coverAlt: "Pantalla de venta de la caja con el menú del encargado y los paquetes de fotos"
gallery:
  - src: caja-eventos-photographic-chagui/venta.webp
    alt: "Pantalla de venta con paquetes de 1 a 10 fotos y pago en efectivo o SINPE"
  - src: caja-eventos-photographic-chagui/sin-senal.webp
    alt: "La misma pantalla sin señal, con tres ventas guardadas en la cola del teléfono"
  - src: caja-eventos-photographic-chagui/corte.webp
    alt: "Corte de papel del impresor con papel inicial, sucio y final"
  - src: caja-eventos-photographic-chagui/mis-ventas.webp
    alt: "Ventas del cajero y cierre de caja del turno"
  - src: caja-eventos-photographic-chagui/reportes.webp
    alt: "Reporte del mes con vendido, papel, gastos y ganancia por evento"
  - src: caja-eventos-photographic-chagui/ventas.webp
    alt: "Lista de ventas de un turno con opciones para corregir o anular"
  - src: caja-eventos-photographic-chagui/resumen.webp
    alt: "Resumen del super admin con las ventas del día en todos los lugares"
galleryNote: "Capturas con datos de prueba."
related:
  slug: photographic-chagui
  label: "Mismo cliente: sitio y panel de Photographic Chaguí"
todos:
  - "Pruebas: qué se prueba y cómo"
  - "Resultado para el negocio"
  - "Estado: ¿en uso o piloto?"
  - "Métricas: eventos atendidos o ventas registradas, si el cliente lo permite"
---

## El problema

En bautizos, graduaciones y otros eventos se venden paquetes de fotos impresas en el momento. Los lugares suelen tener mala señal, hay varios turnos y hacía falta saber qué se vendió, cuánto papel se gastó y cuánto dinero entró en cada evento.

## La solución

- Ventas por paquetes con precios configurables por lugar.
- Modo sin conexión: las ventas se guardan en una cola en el dispositivo y se sincronizan solas cuando vuelve la señal.
- Cortes de papel por evento y turno, gastos y reportes.
- Cuatro roles: impresor (solo corte de papel), cajero (ventas e historial), encargado de lugar (su lugar, reportes y accesos) y super admin (paquetes y precios de todos los lugares).
