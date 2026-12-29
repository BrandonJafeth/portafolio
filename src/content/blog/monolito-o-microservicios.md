---
title: "Monolito o microservicios: por qué hice GuanaPOS como una sola aplicación"
seoTitle: "Monolito o microservicios en un proyecto pequeño: un caso real"
description: "Un punto de venta que usa una librería todos los días, hecho como monolito. Qué gané, qué perdí y qué tendría que pasar para separarlo."
slug: monolito-o-microservicios
category: desarrollo
date: 2026-12-29
order: 3
related: [respaldo-datos-negocio]
draft: false
---

GuanaPOS es un punto de venta para Windows. Una librería lo usa todos los días para vender, llevar el inventario y cerrar caja, con internet o sin él.

Es un monolito. Una aplicación, una base de datos y un instalador. Pude haber separado ventas, inventario y reportes en servicios distintos, y habría quedado un diagrama precioso. También habría sido una mala decisión.

## Lo que pesó

El requisito que mandaba era seguir cobrando sin internet. Eso obliga a que todo viva en la computadora del mostrador. Poner ahí varios servicios hablándose entre ellos es pagar el costo de un sistema distribuido sin tener nada que distribuir.

El segundo fue la plata. Una venta guarda el cobro, rebaja el inventario y mueve la caja. Las tres cosas pasan o no pasa ninguna. Con una sola base de datos eso es una transacción. Con tres servicios es coordinar tres bases y decidir qué haces cuando la segunda falla después de que la primera ya guardó.

Y el tercero soy yo. Lo hice solo. Los microservicios ayudan a que varios equipos no se estorben, y yo todavía no me estorbo tanto.

## Una sola aplicación no quiere decir un enredo

Aquí está la confusión de siempre. Monolito describe cómo se despliega. Si el código está ordenado o no es otro tema.

En GuanaPOS la interfaz está en React y no decide nada importante. Pide acciones y muestra resultados. Las reglas de dinero, permisos e inventario están en Rust, del otro lado. Si la pantalla manda un descuento que ese usuario no puede dar, el backend lo rechaza.

Tener esa línea clara me deja cambiar una pantalla sin miedo a dañar un cierre de caja. Las más de 400 pruebas automáticas cuidan lo demás.

## Lo que perdí

No todo es ganancia:

- Un cambio pequeño en reportes obliga a sacar una versión nueva de toda la aplicación.
- Si algo tumba el proceso, se cae todo, no solo una parte.
- Está casado con sus tecnologías. No puedo escribir un módulo en otro lenguaje porque me dio la gana.

Para una librería con un mostrador, los tres me parecen baratos.

## Qué me haría separarlo

Un motivo concreto, no que el proyecto crezca. Por ejemplo:

- Una parte que necesita muchos más recursos que el resto.
- Una parte que tiene que fallar sin llevarse las demás.
- Varios equipos esperándose para publicar.

La factura electrónica es la candidata que tengo más cerca. Depende de un servicio de Hacienda que está fuera de mi control, y vender no puede esperar a que ese servicio conteste. Aun así, empezaría con un módulo y una cola dentro de la misma aplicación, no con un servicio aparte.

## No soy el único que lo ve así

Martin Fowler lo escribió hace años: casi todos los casos exitosos de microservicios que conocía empezaron como un monolito que creció demasiado, y los que arrancaron separados desde cero solían terminar en problemas. Él mismo advierte que la evidencia es poca. También hay buenos argumentos en contra, como que un monolito descuidado después no hay quien lo parta.

Por eso mi regla para proyectos pequeños es empezar con una sola aplicación y ponerle desde el primer día límites claros por dentro. Si un día hay que sacar una pieza, ya sabes por dónde cortar. Y si ese día no llega, te ahorraste el diagrama.

[Ver el proyecto GuanaPOS](/proyectos/guanapos)

[Ver mi experiencia](/experiencia)

---

El artículo de Fowler: [MonolithFirst](https://martinfowler.com/bliki/MonolithFirst.html).
