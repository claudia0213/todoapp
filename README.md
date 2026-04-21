# To-Do List — prueba técnica

Lo armé con **Ionic**, **Angular** y **Cordova** para cumplir el enunciado: lista de tareas con categorías, persistencia local, filtro, empaquetado móvil y **Firebase Remote Config** como base de feature flags.

---

## Cómo levantarlo en tu máquina

Necesitas **Node** (yo usé una LTS tipo 20.x), **npm**, y si quieres APK, **Android Studio** con el SDK y `ANDROID_HOME` bien puesto. Para IPA hace falta **Mac + Xcode**.

```bash
git clone https://github.com/claudia0213/todoapp.git
cd todoApp
npm install
npm start
```

Cuando arranque, abre la URL que te salga en consola (casi siempre `http://localhost:4200/`). Entra en `/home` si no te redirige solo.


| Comando | Para qué lo uso |
|---------|-----------------|
| `npm run build` | Build web normal |
| `npm run build:web` | Producción → carpeta `www/` (lo que come Cordova) |
| `npm test` | Tests con Karma |
| `npm run lint` | Pasar el linter |

---

## Qué hace la app

- Dar de alta una tarea con **título** y **categoría** (por defecto: general, trabajo, personal).
- **Marcar como hecha** con el checkbox.
- **Borrar** con el botón.
- **Cambiar categoría** después: tocas el badge y eliges en el menú que sale abajo.
- Todo se guarda en **`localStorage`** (clave `todoApp.tasks`). La parte de disco la encapsulé en un repositorio para no mezclar eso con la UI.
- **Filtro por categoría** con el segmento arriba; solo aparece cuando ya hay al menos una tarea.
- La lista la dejé con **tarjetas** y colores distintos por tipo de categoría.


---

## Cómo organicé el código (resumen)

No es una arquitectura enorme, pero sí separé responsabilidades:

| Capa | Dónde |
|------|--------|
| Dominio | `src/app/features/tasks/domain/` — modelo de tarea, reglas de filtro sin RxJS, interfaz del repo |
| Casos de uso / estado | `src/app/features/tasks/services/task.service.ts` |
| Persistencia | `src/app/features/tasks/infrastructure/local-task.repository.ts` |
| Pantalla | `src/app/features/tasks/pages/home/` |

En `src/main.ts` cableé el repo concreto así:

```typescript
{ provide: TASK_REPOSITORY, useClass: LocalTaskRepository }
```

Así en tests pude mockear el puerto sin tocar el servicio.

---

## Firebase (opcional pero pedido en la prueba)

1. Creas proyecto en [Firebase Console](https://console.firebase.google.com/).
2. Agregas app **Web** y copias el objeto de config.
3. Pegas los valores en `src/environments/environment.ts` y `environment.prod.ts` (reemplazas todos los `REPLACE_ME`).
4. En Remote Config defines un booleano **`show_category_filter`**. La app lo lee al iniciar (`FeatureFlagsService` + `provideAppInitializer`).

Si no configuras Firebase, la app **sigue andando** en local; simplemente no llama al SDK (dejé el placeholder a propósito para no subir claves al repo).

---

## Cordova y binarios

En el repo van `config.xml`, scripts en `package.json` y las carpetas de plataforma según lo que hayas generado en tu PC.

```bash
npm run cordova:prepare
npm run cordova:run:android
npm run cordova:build:android
npm run cordova:build:android:release
npm run cordova:build:ios
```

El **IPA** en la práctica lo compilas en Mac con Xcode después del `cordova build ios`. El APK debug suele quedar en `platforms/android/app/build/outputs/apk/`.

Para acordarme dónde copiar los `.apk` / `.ipa` para la entrega, dejé notas en **`entregables/README.txt`**.

---

## Rendimiento 

- Rutas en **lazy** con `loadComponent`.
- La home va con **OnPush** y `markForCheck` donde hace falta con Ionic.
- Listas con **`@for`** y **`track`** por `id`.
- Algunos streams con **`shareReplay`** para no recalcular de más.
- Remote Config se pide **una vez** al arranque.

## Decisiones técnicas

- Se utilizó `localStorage` en lugar de IndexedDB por simplicidad y rapidez de implementación, dado el alcance de la prueba.
- Se aplicó una arquitectura por capas para desacoplar la lógica de negocio de la infraestructura.
- Firebase Remote Config se integró como mecanismo de feature flags para simular control remoto de funcionalidades.
- Se eligió Cordova por requerimiento del enunciado, aunque alternativas modernas como Capacitor podrían simplificar el proceso.

---

## Antes de mandar la entrega (mi checklist)

- [ ] Repo **público** y con commits que se entiendan.
- [ ] URL del clone en este README bien puesta.
- [ ] Capturas o un **video** corto mostrando flujo completo.
- [ ] **APK** (y **IPA** si lo piden) probados en dispositivo.
- [ ] Firebase con datos reales solo si lo evalúan en vivo; si no, lo aclaro en el correo o en la entrega.

---

## Tecnologías

Angular 20 · Ionic 8 (Angular) · Cordova (Android / iOS) · Firebase JS (Remote Config) · TypeScript 5.9

---

**Autora:** Claudia Ariza — proyecto para prueba técnica. 
