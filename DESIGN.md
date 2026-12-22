---
name: brandoncarrillo.dev
description: Oscuro y en profundidad. Los sitios reales, cada uno en su ventana, apilados hacia el fondo.
colors:
  background: "#101211"
  surface: "#1b1f1d"
  surface-2: "#343b37"
  surface-light: "#e4e9e0"
  foreground: "#f3f4ef"
  muted: "#c3cbc5"
  primary: "#8cd6af"
  primary-hover: "#a5e4c2"
  on-primary: "#101211"
  border: "#343b37"
  border-interactive: "#68736d"
  jade-ink: "#2f6b4f"
  jade-deep: "#1f4a36"
  slab-top: "#262c29"
  slab-side: "#151816"
  light-side: "#aeb8ad"
  muted-ink: "#434c47"
  line-ink: "#b9c2b6"
  error: "#f2a08f"
typography:
  display:
    fontFamily: Manrope Variable
    fontSize: clamp(56px, 12.5vw, 184px)
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: -0.06em
  headline:
    fontFamily: Manrope Variable
    fontSize: clamp(38px, 5.4vw, 80px)
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: -0.045em
  title:
    fontFamily: Manrope Variable
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.02em
  body:
    fontFamily: Manrope Variable
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: IBM Plex Mono
    fontSize: 12px
    fontWeight: 400
    letterSpacing: 0.04em
rounded:
  sm: 4px
  md: 6px
  window: 10px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    padding: 12px 20px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: 12px 20px
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: 12px 16px
---

# Design System: brandoncarrillo.dev

## Overview

La idea central: los sitios reales, cada uno en una ventana de navegador con su dominio, apilados en profundidad. Nada de objetos inventados (computadoras, bloques, losas): la profundidad la dan capturas reales a distinta distancia. Abre el inicio en grande y se repite en pequeño para explicar los servicios y el proceso. Los valores salen de `src/styles/global.css`; todo lo que tiene profundidad, de `src/styles/depth.css`.

## Colors

- Un acento: jade desaturado. También es material: la capa de datos, los bloques y los paneles.
- Las ventanas de atrás se oscurecen con una capa del color de fondo, no con filtros.
- Los paneles alternan `jade-deep`, `surface-light`, `primary` y `surface`. El color se elige para que la captura contraste.
- Sobre claro, el verde es `jade-ink` y el texto secundario `muted-ink`.
- `border` es decorativo. Todo control interactivo usa `border-interactive`. `error` aparece solo en el formulario.

## Typography

Manrope para todo. Los títulos de página van enormes y con poco texto debajo. IBM Plex Mono queda para fechas, la línea de disponibilidad y el selector de idioma.

## Layout

Contenedor de 1320px con 20px de margen (40px desde 768px). Las composiciones son asimétricas: escaleras de tres y cuatro pasos, muro de capturas 7/5 y 5/7 desfasado, nombre al lado de la foto, alineado abajo, sin taparla. Dos secciones seguidas no repiten estructura.

## Elevation & Depth

- CSS 3D con `preserve-3d` y capturas reales. Sin WebGL ni canvas.
- GSAP (con ScrollTrigger) dirige el hero, las piezas de servicios y el bloque del nombre; Lenis da el scroll suave. Todo arranca en `requestIdleCallback` desde `src/scripts/motion.ts`, para no competir con la primera pintura.
- Paneles apilados, escenas de casos y monograma siguen con `animation-timeline` en CSS.
- Solo se animan `transform`, `opacity` y `clip-path`.
- Sin JavaScript o con movimiento reducido, todo queda quieto y completo: sin Lenis, sin rotación automática.
- Las sombras van bajo ventanas y celulares, con desplazamiento y desenfoque.

## Shapes

4px en capturas sueltas, 10px en ventanas, 6px en botones, campos y paneles.

## Components

- **Vitrina (`Showcase`)**: hero. Cuatro ventanas con `pantalla.webp` y el dominio real, apiladas hacia el fondo, y el celular del proyecto adelante. Al cambiar de proyecto la ventana de adelante se va y la pila avanza. Recorre los proyectos una vez y se detiene cuando alguien interactúa. Al bajar, se endereza.
- **Ventana (`.win`)**: barra mínima de navegador con el dominio en Plex Mono. Si no hay sitio público, dice que es demo con datos de prueba.
- **Pieza (`Glyph`)**: ventana pequeña con capturas reales. Servicios: sitio con su celular, panel con la caja, dos páginas de un sitio que se mantiene. Proceso: el mismo sitio vacío, en planos, a medio construir y en línea.
- **Capturas**: `pantalla.webp` (1200×750 al doble) para el hero; `cover.webp` (1440×900, guardada a 2400) para casos y listas. Sin barras del navegador.
- **Escena (`Scene`)**: capturas de escritorio y celular a distinta profundidad dentro de un panel.
- **Panel (`.panel`)**: bloque de color. En el inicio se apilan al bajar.
- **Muro (`.wall`)**: lista de proyectos. Al filtrar, las capturas viajan a su nuevo lugar; al abrir un caso, la portada también.
- **Monograma (`Mark3D`)**: cierre del inicio y contacto.

## Do's and Don'ts

- Sí: capturas reales, datos verificables, una frase donde antes había un párrafo.
- Sí: que la profundidad explique algo (qué proyecto va adelante, avance, qué cubre un servicio).
- No: objetos 3D inventados (computadoras, bloques, losas). Solo capturas reales.
- No: números de sección, etiquetas sobre los títulos, tarjetas iguales en serie.
- No: brillos, texto con degradado, vidrio, emojis.
- No: la misma animación de entrada en cada sección.
