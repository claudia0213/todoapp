# To-Do List — Prueba técnica (Ionic + Angular + Cordova)

Aplicación móvil híbrida para gestionar tareas: alta con categoría, completar, eliminar, reclasificar (action sheet), filtro por categoría, persistencia local y opción de **Firebase Remote Config** como feature flag. Incluye proyecto **Cordova** para Android e iOS.

> **Repositorio público:** sustituye esta línea por el enlace a tu repo en GitHub/GitLab cuando lo publiques.

---

## Requisitos previos

| Herramienta | Uso |
|-------------|-----|
| **Node.js** (LTS recomendado, p. ej. 20.x) | Build y scripts npm |
| **npm** | Dependencias |
| **Android Studio** + SDK + `ANDROID_HOME` | Generar APK / ejecutar en Android |
| **macOS + Xcode** | Generar IPA / plataforma iOS |

---

## Instalación y ejecución en local

```bash
git clone https://github.com/claudia0213/todoapp.git
cd todoApp
npm install
npm start
```

Abre el navegador en la URL que indique la consola (por defecto suele ser `http://localhost:4200/`). La ruta inicial redirige a `/home`.

### Otros comandos útiles

| Comando | Descripción |
|---------|-------------|
| `npm run build` | Build web (configuración por defecto del proyecto) |
| `npm run build:web` | Build de **producción** (salida en `www/`, usada por Cordova) |
| `npm test` | Tests unitarios (Karma) |
| `npm run lint` | ESLint |

---

## Funcionalidades implementadas

- **Agregar** tarea con título y categoría (`general`, `trabajo`, `personal` por defecto).
- **Completar** con checkbox (sincronizado con el estado persistido).
- **Eliminar** tarea.
- **Categorizar** en el alta; **reclasificar** tocando el badge de categoría (menú inferior).
- **Almacenamiento local** (`localStorage`, clave `todoApp.tasks`) mediante capa de infraestructura.
- **Filtrado por categoría** con segmento (visible solo cuando hay al menos una tarea).
- **UI** tipo tarjetas, badges con color por categoría, layout responsive del filtro.

Documentación ampliada de estudio y mapeo requisito → código: **`PRUEBA_TECNICA_PASO_A_PASO.md`**.

---

## Arquitectura (resumen)

Se separa **dominio**, **aplicación**, **infraestructura** y **presentación** dentro del feature `tasks`:

| Capa | Contenido |
|------|-----------|
| Dominio | `src/app/features/tasks/domain/` — entidad `Task`, reglas de filtro puras, puerto `TaskRepositoryPort`, token `TASK_REPOSITORY` |
| Aplicación | `src/app/features/tasks/services/task.service.ts` — estado reactivo y CRUD |
| Infraestructura | `src/app/features/tasks/infrastructure/local-task.repository.ts` — `localStorage` |
| Presentación | `src/app/features/tasks/pages/home/` — Ionic |

El enlace **implementación ↔ abstracción** está en `src/main.ts`:

```typescript
{ provide: TASK_REPOSITORY, useClass: LocalTaskRepository }
```

Así se puede sustituir el almacenamiento en tests o en el futuro sin tocar la lógica de la pantalla.

---

## Firebase y Remote Config

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/).
2. Añade una app **Web** y copia la configuración.
3. Pega los valores en `src/environments/environment.ts` y `environment.prod.ts` (sustituye todos los `REPLACE_ME`).
4. En **Remote Config**, crea un parámetro booleano **`show_category_filter`** (valor por defecto el que prefieras). El servicio `FeatureFlagsService` lo lee al arrancar (`provideAppInitializer` en `main.ts`).

Si dejas `REPLACE_ME` en `apiKey`, la app **no** inicializa Firebase y los flags quedan en valores por defecto; la app sigue siendo usable en local.

---

## Cordova (Android e iOS)

El proyecto incluye `config.xml`, plataformas **android** e **ios** (según lo generado en tu entorno) y scripts en `package.json`.

```bash
npm run cordova:prepare    # build web producción + cordova prepare
npm run cordova:run:android
npm run cordova:build:android
npm run cordova:build:android:release
npm run cordova:build:ios   # requiere macOS para compilar
```

- **APK (debug):** suele generarse bajo `platforms/android/app/build/outputs/apk/`.
- **IPA:** en Mac, tras el build, abre el workspace en Xcode, firma, **Product → Archive** y exporta.

Instrucciones breves para copiar binarios a una carpeta de entrega: **`entregables/README.txt`**.

---

## Optimización y calidad

- Rutas con **lazy loading** (`loadComponent`).
- **`ChangeDetectionStrategy.OnPush`** en la página principal.
- Listas con **`@for`** y **`track`** por `id`.
- Streams con **`shareReplay`** donde evita recomputar.
- Remote Config cargado **una vez** al inicio.
- Tests: `npm test` (el spec de `HomePage` incluye stub del repositorio).

Para la defensa oral o escrita puedes profundizar en trade-offs (por qué `localStorage` frente a IndexedDB, límites de Remote Config en Web, etc.) usando también `PRUEBA_TECNICA_PASO_A_PASO.md`.

---

## Entrega (checklist sugerido)

- [ ] Repositorio **Git público** con historial razonable.
- [ ] Este **README** actualizado (URL del repo, nombre del proyecto si cambia).
- [ ] **Capturas o video** de: alta, completar, borrar, filtro, reclasificar, (opcional) Remote Config activo.
- [ ] **APK / IPA** generados y probados, según exija la convocatoria.
- [ ] Credenciales Firebase en `environment` si deben evaluar el flag en vivo (o aclarar en el README que se entrega en modo placeholder).

---

## Stack principal

- **Angular** 20.x  
- **Ionic** Angular 8.x  
- **Apache Cordova** (Android / iOS)  
- **Firebase** (SDK JS, Remote Config)  
- **TypeScript** 5.9.x  

---

## Licencia y autor

Proyecto generado para una **prueba técnica**. realizado por Claudia Ariza
