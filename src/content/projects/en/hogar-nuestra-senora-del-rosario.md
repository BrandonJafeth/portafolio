---
# Revisar inglés
title: "Nuestra Señora del Rosario Nursing Home"
slug: hogar-nuestra-senora-del-rosario
summary: "Informational website and admin system for a nursing home in Santa Cruz (university team project)."
seoTitle: "Nursing home system, .NET backend | Brandon Carrillo"
types: [academic, system]
order: 9
status: finished
year: 2025
client: "Nursing home, Santa Cruz"
team: "University team project"
role: "Backend"
stack:
  - "C# / .NET"
  - "React"
  - "MySQL"
  - "Azure DevOps"
repo: https://github.com/BrandonJafeth/Nuestra-Senora-Del-Rosario-Frontend
cover: hogar-nuestra-senora-del-rosario/inicio.webp
coverAlt: "Home page of the Nuestra Señora del Rosario nursing home website"
gallery:
  - src: hogar-nuestra-senora-del-rosario/solicitud.webp
    alt: "Admission request form for the nursing home"
todos:
  - "The domain nuestrasenorainformativo.com no longer exists (NXDOMAIN): site link removed"
  - "Year: the repo runs from August 2024 to June 2025; confirm"
---

## What I built

The whole backend of the admin system.

## Technical decisions

- .NET / ASP.NET API with DTOs, CQRS and the repository pattern.
- Transactions for operations that touch several tables.
- Rate limiting, JWT authentication and role-based access control.
- REST API with over 60 controllers, tested with xUnit and deployed with Docker.
- Real-time notifications with SignalR, PDF reports, email and Google Drive.
- Teamwork with Scrum in Azure DevOps.
