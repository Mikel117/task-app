# Task App — TODO List MVP

SPA de gestión de tareas construida con **Angular 21** y **Signals** como prueba técnica frontend.

## Requisitos previos

- Node.js ≥ 20
- Yarn 1.x (`npm i -g yarn`)

## Instalación

```bash
yarn install
```

## Desarrollo

```bash
yarn start
```

Abre `http://localhost:4200`. La app recarga automáticamente al modificar archivos.

## Tests

```bash
yarn test            # watch mode
yarn ng test --no-watch  # ejecución única (CI)
```

Runner: **Vitest 4** vía `@angular/build:unit-test`.

## Build de producción

```bash
yarn build
```

Artefactos en `dist/`.

## Estructura del proyecto

```
src/app/
├── models/              # Task interface, DTOs, enums
├── services/            # TaskService, StorageService, ApiService, SyncService
├── components/          # Atomic Design
│   ├── atoms/               # Elementos UI básicos (extensible)
│   ├── molecules/           # Combinaciones funcionales
│   │   ├── task-card/           # Tarjeta de tarea individual
│   │   ├── task-filters/        # Barra de filtros y ordenamiento
│   │   ├── confirm-dialog/      # Diálogo de confirmación reutilizable
│   │   └── sync-indicator/      # Indicador de estado de sincronización
│   └── organisms/           # Secciones complejas
│       ├── task-form/           # Formulario crear/editar
│       └── task-list/           # Vista principal con filtros
├── app.ts               # Componente raíz
└── app.routes.ts        # Rutas (lazy loading)
```

## Funcionalidades

- CRUD completo de tareas (título, descripción, prioridad, etiquetas, fecha límite, estado)
- Filtrado por estado, prioridad, etiquetas y búsqueda de texto
- Ordenamiento por fecha de creación, límite o prioridad
- Persistencia offline con localStorage
- Sincronización simulada con API remota (optimistic UI)
- Indicador visual de estado de sincronización con reintentos manuales

## Decisiones técnicas

Ver [DECISIONS.md](DECISIONS.md) para las decisiones de arquitectura y riesgos identificados.
