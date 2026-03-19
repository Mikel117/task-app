# Decisiones Técnicas

## Modelo de datos

Cada tarea se define con una interfaz `Task` que incluye: `id` (UUID v4), título, descripción, prioridad (`low | medium | high`), etiquetas (array de strings), fecha límite opcional, estado (`pending | in-progress | done`), timestamps de creación/actualización y un flag `synced` que indica si el registro está sincronizado con el servidor.

Se optó por una interfaz plana sin herencia ni clases para mantener la serialización a JSON trivial y compatible con `localStorage`.

## Gestión de estado — Angular Signals

Se usa `signal()` y `computed()` de Angular como store reactivo centralizado en `TaskService`. No se añadió NgRx ni otra librería externa porque el alcance del MVP no lo justifica: un solo dominio (tareas) con operaciones CRUD simples.

Las vistas consumen señales derivadas (`pendingTasks`, `tasksByPriority`, `filteredTasks`) que se recalculan automáticamente al mutar la señal raíz `_tasks`, eliminando la necesidad de suscripciones manuales.

## Persistencia — localStorage

`StorageService` serializa el array de tareas en `localStorage` bajo la clave `task-app:tasks`. Un `effect()` en `TaskService` persiste automáticamente cada cambio de estado.

**Trade-off aceptado:** localStorage tiene un límite de ~5 MB y es síncrono; suficiente para un MVP pero no para un volumen alto de datos. En producción se migraría a IndexedDB.

## Sincronización — Optimistic UI

La estrategia es *optimistic update*: los cambios se aplican inmediatamente en el estado local y se sincronizan en background con la API simulada (`ApiService`). Si la llamada falla, la tarea se queda marcada como `synced: false` y el usuario puede reintentar manualmente.

`SyncService` orquesta el proceso usando `switchMap` para evitar peticiones concurrentes y `takeUntilDestroyed` para limpieza automática. El indicador de estado (`SyncIndicator`) muestra en tiempo real el estado de la sincronización.

## Riesgos para producción

1. **Resolución de conflictos:** actualmente no existe. Si dos dispositivos editan la misma tarea offline, la última escritura gana. En producción se necesitaría un mecanismo de *last-write-wins* con timestamps del servidor o CRDTs.

2. **Pérdida de datos en localStorage:** si el usuario limpia datos del navegador, pierde todo lo no sincronizado. Mitigación: sincronizar de forma más agresiva y/o usar Service Workers con cache de respaldo.

## Arquitectura de componentes — Atomic Design

Los componentes se organizan siguiendo el patrón Atomic Design en tres niveles:

- **Atoms:** elementos UI básicos reutilizables (botones, inputs). Carpeta reservada para futuras extracciones cuando la app crezca.
- **Molecules:** combinaciones funcionales con una responsabilidad clara y sin dependencia de servicios de dominio (excepto presentación). Ejemplos: `TaskCard`, `ConfirmDialog`, `TaskFilters`, `SyncIndicator`.
- **Organisms:** secciones complejas que componen múltiples moléculas e inyectan servicios de negocio. Ejemplos: `TaskList` (vista principal), `TaskForm` (formulario con validación).

Esta jerarquía facilita la escalabilidad: añadir un nuevo componente simple va a `molecules/`, y una nueva vista o sección compleja a `organisms/`.
