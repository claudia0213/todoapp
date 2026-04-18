Carpeta sugerida para la entrega de binarios (APK / IPA).

Cómo generarlos
----------------
1) Web de producción: ya se invoca en los scripts cordova:* (salida en carpeta www/).

2) APK (Android, Windows o macOS)
   - Requisitos: Android Studio / SDK, variable ANDROID_HOME.
   - Comando: npm run cordova:build:android
   - Busca el .apk en: platforms\android\app\build\outputs\apk\
   - Copia el APK generado aquí si quieres empaquetar la entrega (p. ej. app-debug.apk).

3) IPA (iOS, solo macOS con Xcode)
   - En Mac: npm run cordova:build:ios luego abre platforms/ios/*.xcworkspace en Xcode.
   - Firma con tu equipo, Product > Archive, Exporta IPA.
   - Copia el .ipa aquí para la entrega.

Nota: Los archivos .apk y .ipa suelen ignorarse en git por tamaño; conserva una copia local o súbela al portal que indique la prueba.
