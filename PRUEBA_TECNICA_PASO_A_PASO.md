# Prueba técnica — Paso a paso (documento de estudio)

Puedes borrar este archivo cuando ya no lo necesites.

## Enunciado oficial (checklist de cumplimiento)

- [x] **To-Do List** con agregar, completar, eliminar y **categorizar** tareas → `TaskService` + UI `home.page` (select de categoría, checkbox, eliminar).
- [x] **Almacenamiento local** y **filtrado por categoría** → `localStorage` (`todoApp.tasks`) + `filteredTasks$` + segmento de filtro.
- [x] **Cordova** para **Android e iOS** → `config.xml`, plataformas `android` e `ios` en el proyecto, scripts `cordova:*` en `package.json`. *(Compilar IPA solo en macOS + Xcode.)*
- [x] **Firebase Remote Config** como **feature flag** → `FeatureFlagsService`, parámetro `show_category_filter`, `environment*.ts`.
- [x] **Optimización** (inicio, datos, memoria) → rutas lazy, `OnPush`, `@for` + `track`, `shareReplay`, carga única de Remote Config al inicio.
- [ ] **APK e IPA funcionales** → no se versionan en git; **genéralos en tu máquina** (APK: `npm run cordova:build:android`; IPA: Mac + `npm run cordova:build:ios` + Xcode) y copia los binarios a `entregables/` si la prueba pide una carpeta de entrega (ver `entregables/README.txt`).

## Mapa corto requisitos → código

| Requisito | Dónde está |
|-----------|------------|
| CRUD + categorías | `task.service.ts`, `home.page.*`, `task.model.ts` |
| Local + filtro | `task.service.ts` (`persist`, `filteredTasks$`), `home.page.html` |
| Cordova Android/iOS | `config.xml`, `platforms/*`, `package.json` scripts |
| Feature flag | `feature-flags.service.ts`, `main.ts` |
| Rendimiento | `app.routes.ts`, `home.page.ts` (OnPush), listas con `track` |
| Entrega APK/IPA | Comandos abajo + carpeta `entregables/` |

---

## Bloque 1 — Dominio y persistencia (`TaskService`)

1. **Modelo** (`src/app/features/tasks/models/task.model.ts`): `id`, `title`, `completed`, `category`, `createdAt`.
2. **Servicio** (`task.service.ts`):
   - `create` / `update` / `delete` / `getById` / `getAll`.
   - Estado reactivo con `BehaviorSubject` y exposición como `tasks$`.
   - **localStorage**: serialización JSON; al leer, `createdAt` se convierte de ISO a `Date`.
3. **Filtro**: `categoryFilter$`, `filteredTasks$` (combineLatest + `shareReplay`), `distinctCategories$` para el segmento.

---

## Bloque 2 — Interfaz (`home.page`)

1. **Categorías al crear**: constantes en `core/constants/task-categories.ts` + `ion-select`.
2. **Filtro**: `ion-segment` “Todas” + categorías existentes (solo si el feature flag lo permite).
3. **Lista**: `@for` con `track task.id`; `@empty` para lista vacía.
4. **Feature flag**: `@if (featureFlags.showCategoryFilter())` oculta el segmento si Remote Config lo desactiva.

---

## Bloque 3 — Firebase Remote Config

1. **Archivos**: `src/environments/environment.ts` y `environment.prod.ts` + `environment.interface.ts`.
2. **Sustituir** `REPLACE_ME` por las credenciales Web del proyecto Firebase (Consola → Configuración del proyecto).
3. **Consola Firebase** → Remote Config: crear parámetro booleano **`show_category_filter`** (por defecto `true`).
4. **Comportamiento**: si `apiKey` sigue en `REPLACE_ME`, no se llama a Firebase y el filtro permanece visible (modo desarrollo sin backend).

Código principal: `src/app/core/services/feature-flags.service.ts`, cargado al arranque en `src/main.ts` con `provideAppInitializer`.

---

## Bloque 4 — Cordova (Android + iOS en el proyecto)

1. **`config.xml`**: `id` de app `com.todoapp.prueba`, nombre visible, preferencias Android/iOS.
2. **Plataformas**: `cordova-android` y `cordova-ios` (carpetas `platforms/android` y `platforms/ios`; no suelen subirse a git).
3. **Flujo**: Angular compila a **`www/`** (`angular.json`); Cordova empaqueta ese contenido.
4. **Windows**: puedes generar **APK**; la **IPA** requiere **macOS** (Cordova avisa que iOS no se compila en win32).

### Comandos útiles

```bash
# Compilar web producción + copiar a proyectos nativos
npm run cordova:prepare

# Depurar en dispositivo/emulador Android (requiere Android Studio / SDK)
npm run cordova:run:android

# APK debug
npm run cordova:build:android

# APK firmado release (necesitas keystore y configurar build.json — ver doc Cordova)
npm run cordova:build:android:release

# iOS (solo macOS; la plataforma ya está añadida en el repo)
npm run cordova:build:ios
```

**APK (debug):** `platforms/android/app/build/outputs/apk/`. **Copia** el `.apk` a `entregables/` si entregas esa carpeta.

**IPA:** en Mac, tras `npm run cordova:build:ios`, abre `platforms/ios/*.xcworkspace` en Xcode → firma → **Archive** → **Distribute App** → exporta `.ipa` y cópialo a `entregables/`.

---

## Bloque 5 — Rendimiento (decisiones aplicadas)

| Técnica | Dónde |
|--------|--------|
| Rutas lazy | `app.routes.ts` → `loadComponent` para `HomePage` |
| OnPush | `home.page.ts` → menos ciclos de detección de cambios |
| `track` en listas | `@for (...; track task.id)` |
| Streams | `shareReplay` en filtros para no recalcular suscriptores |
| Bootstrap | `provideAppInitializer` solo para cargar Remote Config una vez al inicio |

---

## Checklist antes de entregar

- [ ] Sustituir credenciales Firebase en `environment*.ts` o documentar modo sin Firebase.
- [ ] Probar lista: crear / completar / borrar / filtrar por categoría.
- [ ] `npm run build:web` sin errores.
- [ ] `npm run cordova:prepare` sin errores.
- [ ] **APK:** `npm run cordova:build:android` (o `:release` + firma), probar en dispositivo; copiar APK a `entregables/` si aplica.
- [ ] **IPA:** en Mac, `npm run cordova:build:ios`, abrir Xcode, archivar y exportar; copiar IPA a `entregables/` si aplica.

---

## Referencias rápidas de archivos

- Rutas: `src/app/app.routes.ts`
- Tareas: `src/app/features/tasks/services/task.service.ts`
- Pantalla principal: `src/app/features/tasks/pages/home/home.page.ts` / `.html`
- Flags: `src/app/core/services/feature-flags.service.ts`
- Bootstrap: `src/main.ts`
- Cordova: `config.xml`, scripts en `package.json`
- Entrega binarios: carpeta `entregables/README.txt`
