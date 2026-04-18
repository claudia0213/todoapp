# Prueba técnica — Paso a paso (documento de estudio)

Puedes borrar este archivo cuando ya no lo necesites.

## ¿Hay que actualizar este archivo en cada cambio?

**No hace falta en cada ajuste pequeño** (un color, un texto). Conviene **actualizarlo cuando**:

- Cambie el **comportamiento** que te interesa para la entrega o el estudio (CRUD, filtro, Firebase, Cordova).
- Añadas o quites una **funcionalidad** visible (por ejemplo reclasificar, reglas del filtro).
- Cambie el **flujo** que quieras explicar en la defensa oral o por escrito.

Así el documento sigue siendo una **guía fiel** al código sin convertirlo en otra tarea constante. La fecha de última revisión está al final.

---

## Enunciado oficial (checklist de cumplimiento)

- [x] **To-Do List** — agregar, completar, eliminar y **categorizar** → alta con `ion-select` de categoría; **reclasificar** tocando el badge (action sheet); lista con etiquetas y colores por categoría.
- [x] **Almacenamiento local** y **filtrado por categoría** → `localStorage` (`todoApp.tasks`); `filteredTasks$`; segmento **solo si hay al menos una tarea** (`hasTasks$`).
- [x] **Cordova Android e iOS** → `config.xml`, plataformas en el proyecto, scripts `cordova:*`. *(IPA solo en macOS + Xcode.)*
- [x] **Firebase Remote Config** → `FeatureFlagsService` + `provideAppInitializer` en `main.ts`; parámetro de ejemplo `show_category_filter` en consola. *El segmento de filtro en `home` no depende de este flag* (quedó el servicio listo para flags; el filtro se muestra según `hasTasks$`).
- [x] **Optimización** → rutas lazy, `OnPush`, `@for` + `track task.id`, `shareReplay` en streams, Remote Config una vez al arranque.
- [ ] **APK e IPA** → generarlos en tu entorno y copiar a `entregables/` si aplica (ver `entregables/README.txt`).

---

## Mapa requisitos → código (resumen)

| Requisito | Dónde está |
|-----------|------------|
| CRUD + categorías | `task.service.ts` (aplicación), `domain/*`, `home.page.*` |
| Local + filtro | `LocalTaskRepository` + `task.service.ts` |
| UI listado | Badges con colores por categoría; sin `ion-select` por fila en la lista |
| Reclasificar | `ActionSheetController` + `openChangeCategory` en `home.page.ts` |
| Cordova | `config.xml`, `platforms/*`, `package.json` |
| Remote Config | `feature-flags.service.ts`, `main.ts` |
| Rendimiento | `app.routes.ts`, `home.page.ts`, `track` en `@for` |
| Entrega binarios | `entregables/README.txt` |

---

## Arquitectura limpia (feature `tasks`)

| Capa | Rol | Carpetas / archivos |
|------|-----|----------------------|
| **Dominio** | Entidades y reglas sin Ionic ni `localStorage` | `domain/task.entity.ts`, `domain/category-filter.ts` (funciones puras), `domain/task-repository.port.ts` (interfaz) |
| **Aplicación** | Orquestación y estado reactivo expuesto a la UI | `services/task.service.ts` (inyecta el puerto) |
| **Infraestructura** | Detalle de persistencia (ahora `localStorage`) | `infrastructure/local-task.repository.ts` |
| **Presentación** | Ionic, plantillas, action sheet | `pages/home/*` |

- **Inversión de dependencias**: el token `TASK_REPOSITORY` se enlaza a `LocalTaskRepository` en `main.ts`. Para tests o otro backend, se puede sustituir el `useClass` / `useValue`.
- **`models/task.model.ts`** reexporta el tipo `Task` desde dominio para no romper imports antiguos.

---

## Bloque 1 — Dominio y persistencia

1. **Entidad** (`domain/task.entity.ts`): `Task`, `createNewTask()`.
2. **Reglas de filtro** (`domain/category-filter.ts`): `filterTasksByCategory`, `distinctCategories`, `mergePresetAndStoredCategories` (funciones puras).
3. **Puerto** `TaskRepositoryPort`: `loadAll` / `saveAll`.
4. **Implementación** `LocalTaskRepository`: clave `todoApp.tasks`, serialización JSON.
5. **Servicio de aplicación** (`task.service.ts`): `BehaviorSubject`, CRUD, al persistir con **0 tareas** resetea el filtro a **`all`**.
6. **Presets** (`core/constants/task-categories.ts`): `general`, `trabajo`, `personal`.

---

## Bloque 2 — Interfaz (`home.page`)

1. **Alta**: `ion-input` + `ion-select` de categoría (**único selector** en formulario) + **Agregar** → `create()`.
2. **Lista**: título + **badge** de categoría (toca el badge → **action sheet** para cambiar categoría). Colores en `home.page.scss` + `badgeClassForCategory()`:
   - **trabajo** → tonos verdes  
   - **personal** → tonos azules  
   - **general** → tonos naranjas  
   - otras cadenas → estilo neutro (`cat-badge-otra`).
3. **Completar**: `ion-checkbox` → `onCompletedChange` (usa `detail.checked`).
4. **Eliminar**: botón → `delete()`.
5. **Filtro**: `ion-segment` con `[(ngModel)]="segmentFilter"` + `filterSegmentCategories$`; **`@if (hasTasks$ | async)`** para mostrar el filtro solo cuando hay tareas.
6. **Detección de cambios**: `OnPush` + `ChangeDetectorRef.markForCheck()` en acciones; suscripción a `categoryFilter$` para alinear el segmento.

---

## Bloque 3 — Firebase Remote Config

1. **Archivos**: `environment.ts`, `environment.prod.ts`, `environment.interface.ts`.
2. Sustituir `REPLACE_ME` por credenciales Web del proyecto Firebase.
3. En consola Remote Config: parámetro booleano **`show_category_filter`** (ejemplo de feature flag). El servicio actualiza el `signal` `showCategoryFilter`.
4. Sin credenciales válidas, no se inicializa Firebase y los valores por defecto se mantienen.

Código: `src/app/core/services/feature-flags.service.ts`, arranque en `src/main.ts` con `provideAppInitializer`.

---

## Bloque 4 — Cordova (Android + iOS)

1. **`config.xml`**, plataformas `android` / `ios`, salida Angular en **`www/`**.
2. **Windows**: APK; **IPA** en Mac con Xcode.

### Comandos útiles

```bash
npm run cordova:prepare
npm run cordova:run:android
npm run cordova:build:android
npm run cordova:build:android:release
npm run cordova:build:ios
```

Rutas de salida y copia a `entregables/`: ver `entregables/README.txt`.

---

## Bloque 5 — Rendimiento

| Técnica | Dónde |
|--------|--------|
| Rutas lazy | `app.routes.ts` → `loadComponent` |
| OnPush | `home.page.ts` |
| `@for` + `track task.id` | `home.page.html` |
| `shareReplay` | Streams de filtro / categorías en `TaskService` |
| `provideAppInitializer` | Carga única de Remote Config en `main.ts` |

---

## Checklist antes de entregar

- [ ] Credenciales Firebase o modo sin backend documentado.
- [ ] Probar: crear / completar / borrar / filtrar / reclasificar desde el badge.
- [ ] `npm run build:web` sin errores.
- [ ] `npm run cordova:prepare` sin errores.
- [ ] APK / IPA según lo que pida la prueba.

---

## Referencias rápidas de archivos

- Rutas: `src/app/app.routes.ts`
- Tareas: `src/app/features/tasks/services/task.service.ts`
- Pantalla: `src/app/features/tasks/pages/home/home.page.ts` / `.html` / `.scss`
- Categorías preset: `src/app/core/constants/task-categories.ts`
- Flags: `src/app/core/services/feature-flags.service.ts`
- Bootstrap: `src/main.ts`
- Cordova: `config.xml`, `package.json`
- Entrega: `entregables/README.txt`

---

*Última revisión del contenido frente al código: 2026-04-18 (capas dominio / infra / aplicación).*
