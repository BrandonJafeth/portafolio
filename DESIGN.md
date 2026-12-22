---
name: brandoncarrillo.dev
description: Oscuro y en profundidad. Un pueblo en 3D donde cada edificio es un cliente real.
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

La idea central: un pueblo pequeño de noche donde cada edificio es un cliente real, con la captura de su sitio en una pantalla. Se recorre, se maneja y se juega. El resto del sitio es plano: las capturas se ven enteras, de frente y en su proporción. Los valores salen de `src/styles/global.css`; las filas de capturas y los paneles, de `src/styles/depth.css`; el pueblo, el gafete, el monograma y los secretos, de `src/styles/town.css`.

## Colors

- Un acento: jade desaturado. También es material: la capa de datos, los bloques y los paneles.
- Los paneles alternan `jade-deep`, `surface-light`, `primary` y `surface`. El color se elige para que la captura contraste.
- Sobre claro, el verde es `jade-ink` y el texto secundario `muted-ink`.
- `border` es decorativo. Todo control interactivo usa `border-interactive`. `error` aparece solo en el formulario.

## Typography

Manrope para todo. Los títulos de página van enormes y con poco texto debajo. IBM Plex Mono queda para fechas, la línea de disponibilidad y el selector de idioma.

## Layout

Contenedor de 1320px con 20px de margen (40px desde 768px). En el inicio, panel de color con texto a un lado y capturas al otro. En proyectos, cuatro destacados grandes y el resto a tres por fila (dos en celular). En servicios, título a la izquierda, texto a la derecha y ejemplos debajo, separados por una línea.

## Elevation & Depth

- WebGL (Three.js) solo en el pueblo y el monograma. Se carga aparte, después de la primera pintura, y dibuja únicamente cuando se ve y algo se mueve. Antes de eso, o sin WebGL, hay una imagen (`pueblo.webp`) o el logo plano.
- Si cambia la escena del pueblo, hay que volver a capturar `src/assets/pueblo.webp` desde el canvas.
- El 3D es solo para el pueblo, el gafete y el monograma. Nada más se inclina.
- GSAP (con ScrollTrigger) dirige el gafete y el monograma al desarmarse; Lenis da el scroll suave. Todo arranca en `requestIdleCallback` desde `src/scripts/motion.ts`, para no competir con la primera pintura.
- Solo se animan `transform`, `opacity` y `clip-path`.
- Sin JavaScript o con movimiento reducido, todo queda quieto y completo: sin Lenis ni recorrido automático. El juego sigue disponible: la cámara y el pickup saltan a su lugar.
- Las capturas llevan borde, no sombra.
- El movimiento plano vive en `src/styles/motion.css`: CSS ligado al scroll (`animation-timeline: view()`), solo `transform`, `clip-path` y `opacity`, dentro de `@supports` y de `prefers-reduced-motion: no-preference`. Cada animación muestra algo del trabajo; no hay apariciones genéricas.
- En celular el pueblo es una imagen hasta que se toca, se elige un negocio o se juega: son 600 KB de Three.js. Con mouse se arma solo.
- Desde la segunda sección, `content-visibility: auto`. Si una sección cambia mucho de alto, revisar `contain-intrinsic-size`.

## Shapes

4px en capturas, 14px en el gafete, 6px en botones, campos y paneles.

## Components

- **Pueblo (`Town`)**: hero. Cuatro negocios, cada uno con su `pantalla.webp`, alrededor de un guanacaste. Las pestañas o un toque llevan el pickup y acercan la cámara. Recorre los negocios una vez y se detiene cuando alguien interactúa. Un proyecto nuevo necesita su edificio en `DRESS` (`src/scripts/town/build.ts`); el pueblo tiene cuatro lotes.
- **Juego**: «Se fue la luz». Hay que manejar hasta cada negocio para ponerlo en línea. Flechas, WASD o toques; Escape sale. El mejor tiempo queda en el navegador.
- **Gafete (`Badge`)**: foto y cargo colgados de una cinta. Se jala, se balancea y se voltea.
- **Secretos**: el garrobo del pueblo, escribir «pura vida» (o el código Konami, o tocar el guanacaste tres veces) y tocar cinco veces el monograma. El aviso lleva la cuenta.
- **Fila (`Row`)**: capturas con el mismo alto; el ancho se reparte según su proporción. En celular van una debajo de otra.
- **Pantalla (`Peek`)**: el sitio real baja dentro de su marco mientras baja la página. Arranca en la primera vista completa. Usa `largo.webp` (1440×2880) y `movil-largo.webp` (780×5402). Antes de publicar una captura larga, ocultar datos de terceros (reseñas de pacientes, por ejemplo).
- **Demostración (`Demo`)**: cuatro escenas cortas de HTML y CSS, una por servicio. Corren una vez al verse y otra al pasar el cursor.
- **Cotizador (`Quote`)**: tres preguntas arman el mensaje de WhatsApp a la vista. Sin JavaScript sale el de las primeras opciones.
- **Precios (`Prices`)**: lista que se abre por servicio. Montos en `src/data/prices.ts`; el cotizador, la lista y los datos estructurados salen de ahí. Toda cifra en colones lleva la clase `price`.
- **Fases (`Phases`)**: barras a escala con lo que tomó cada etapa. Solo con duraciones reales que sumen el plazo del caso.
- **Capturas**: `pantalla.webp` (1200×750 al doble) para las pantallas del pueblo; `cover.webp` (1440×900, guardada a 2400) para casos y listas. La portada es siempre la captura completa. Sin barras del navegador.
- **Panel (`.panel`)**: bloque de color.
- **Lista de proyectos**: capturas 16:10; las que tienen otra proporción van enteras sobre `surface`. Al filtrar, las capturas viajan a su nuevo lugar; al abrir un caso, la portada también.
- **Monograma (`Mark3D`)**: cierre del inicio y contacto. Extruido desde el mismo trazo del logo; gira al arrastrarlo.

## Do's and Don'ts

- Sí: capturas reales, datos verificables, una frase donde antes había un párrafo.
- Sí: que cada ejemplo muestre lo que promete. En sistemas, el panel por dentro; no la portada pública.
- No: objetos 3D de relleno. Lo que se construye representa a un cliente, a Guanacaste o sirve para jugar.
- No: recortar una captura (salvo `Peek`, que empieza entera y se recorre), inclinarla o taparla con otra. Si no cabe, se reacomoda la fila.
- No: números de sección, etiquetas sobre los títulos, tarjetas iguales en serie.
- No: brillos, texto con degradado, vidrio, emojis.
- No: la misma animación de entrada en cada sección.
