---
name: brandoncarrillo.dev
description: Editorial oscuro y técnico, con filas y líneas en lugar de tarjetas.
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
  muted-ink: "#434c47"
  line-ink: "#b9c2b6"
  error: "#f2a08f"
typography:
  display:
    fontFamily: Manrope Variable
    fontSize: clamp(42px, 6vw, 84px)
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: -0.045em
  headline:
    fontFamily: Manrope Variable
    fontSize: clamp(30px, 3.6vw, 48px)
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

Editorial, oscuro y sobrio. La sensación técnica viene de los detalles (índices, fichas, hora local en mono), no de efectos. La fuente de los valores es `src/styles/global.css`.

## Colors

- Un solo acento: jade desaturado, para acciones, enlaces y estado disponible.
- `border` es decorativo. Todo control interactivo usa `border-interactive`.
- El bloque claro (`surface-light`) se reserva para las reseñas. Encima, el verde es `jade-ink`, el texto secundario `muted-ink` y las líneas `line-ink`.
- `error` aparece solo en el formulario.

## Typography

Manrope para títulos y párrafos. IBM Plex Mono solo para etiquetas técnicas, numeración, metadatos, fechas y stack. En el hero el h1 baja a `clamp(42px, 5.3vw, 76px)` desde 1024px para mantener sus dos líneas.

## Layout

Contenedor de 1320px con 20px de margen (40px desde 768px) y rejilla de 12 columnas desiguales: etiqueta o título en 3 y contenido en 9; en los casos, 4 y 8.

## Elevation & Depth

Plano. La profundidad se marca con líneas de 1px y cambios de superficie.

## Shapes

4px en capturas, 6px en botones y campos.

## Components

- **Filas:** línea divisoria arriba; al pasar el cursor, fondo `surface` que sobresale 16px (`row-hover`) y la flecha se corre 4px.
- **Ficha:** lista de definición en mono con líneas.
- **Captura:** borde de 1px, sin mockups ni fondos.
- **Enlace con flecha:** acción principal dentro del contenido.

## Do's and Don'ts

- Sí: capturas reales, datos verificables, asimetría.
- Sí: transiciones de 200ms solo en color, borde, opacidad o un desplazamiento pequeño.
- No: degradados, brillos, sombras, tarjetas en serie, esquinas muy redondas, emojis ni animación constante.
- No: mono en párrafos.
