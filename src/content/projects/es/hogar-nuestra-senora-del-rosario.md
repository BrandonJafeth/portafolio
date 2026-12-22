---
title: "Hogar de Ancianos Nuestra Señora del Rosario"
slug: hogar-nuestra-senora-del-rosario
summary: "Sitio informativo y sistema administrativo para un hogar de ancianos en Santa Cruz (proyecto universitario en equipo)."
seoTitle: "Hogar Nuestra Señora del Rosario | Brandon Carrillo"
types: [academic, system]
order: 9
status: finished
year: 2025
client: "Hogar de Ancianos, Santa Cruz"
team: "Proyecto universitario en equipo"
role: "Backend"
stack:
  - "C# / .NET"
  - "React"
  - "MySQL"
  - "Azure DevOps"
repo: https://github.com/BrandonJafeth/Nuestra-Senora-Del-Rosario-Frontend
cover: hogar-nuestra-senora-del-rosario/inicio.webp
coverAlt: "Página de inicio del sitio del Hogar de Ancianos Nuestra Señora del Rosario"
gallery:
  - src: hogar-nuestra-senora-del-rosario/solicitud.webp
    alt: "Formulario de solicitud de ingreso al hogar"
todos:
  - "El dominio nuestrasenorainformativo.com ya no existe (NXDOMAIN): se quitó el enlace al sitio"
  - "Año: el repo va de agosto 2024 a junio 2025; confirmar"
---

## Qué construí

Todo el backend del sistema administrativo.

## Decisiones técnicas

- API en .NET / ASP.NET con DTOs, CQRS y patrón repositorio.
- Transacciones para las operaciones que tocan varias tablas.
- Rate limiting, autenticación JWT y control de acceso por roles.
- API REST de más de 60 controladores, con pruebas en xUnit y despliegue con Docker.
- Notificaciones en tiempo real con SignalR, reportes en PDF, correo y Google Drive.
- Trabajo en equipo con Scrum en Azure DevOps.
