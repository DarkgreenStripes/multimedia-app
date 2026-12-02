# Estudio Multimedia · UT3 · RA3

Aplicación móvil **React Native + Expo SDK 58 en JavaScript** que integra imágenes, procesamiento de imágenes, audio, vídeo y animaciones. Práctica final individual del módulo 0489 (CFGS DAM, 2º curso).

> Proyecto convertido deliberadamente a **JavaScript** (`.jsx`/`.js`, sin `tsconfig.json`), siguiendo el enunciado y los ejemplos del material de la unidad. El código de referencia es `UT3_RA3_Multimedia_ReactNative_Expo.pptx`; los requisitos son `UT3_Practica_Final_Estudi_Multimedia_Classroom.pdf`.

## 1. Entorno de desarrollo (CA a)

| Entorno | Qué es | Cuándo se usa en esta práctica |
| --- | --- | --- |
| **Expo Go** | App ya compilada que contiene los módulos incluidos en el SDK (`expo-image-picker`, `expo-image-manipulator`, `expo-audio`, `expo-video`…). No permite textos de permiso propios ni ejecución en segundo plano. | Desarrollo y todas las pruebas grabadas: se abre el proyecto desde el servidor Metro con `exp://192.168.1.202:8081` en un **emulador Android (emulator-5554)** (CA a: suficiente). |
| **Development build** (`npx expo run:android` / `eas build --profile development`) | La app del alumno con el código nativo compilado y los config plugins aplicados (`app.json`). Permite personalizar los mensajes de permiso y gravar/reproducir en segundo plano. | Recomendado para la **defensa en dispositivo físico**, especialmente para cámara, micrófono y reproducción en segundo plano (CA a: notable). |
| **Dispositivo físico con Expo Go** | Móvil real con Expo Go. | Pendiente de ejecutar: es el entorno que acredita el nivel notable en CA b/h. |

**Justificación:** las pruebas de esta entrega se hicieron en Expo Go sobre emulador Android porque es el entorno disponible y porque los módulos usados están incluidos en Expo Go en SDK 58. Para las pruebas finales en móvil se recomienda pasar a development build, ya que los textos de permiso configurados en `app.json` solo se aplican al compilar el binario.

## 2. Versiones instaladas

| Paquete | Versión |
| --- | --- |
| expo | 58.1.0 |
| react-native | 0.88.1 |
| react | 19.3.0 |
| expo-router | 58.0.33 |
| expo-image-picker | 58.0.10 |
| expo-image-manipulator | 58.0.16 |
| expo-file-system | 58.0.15 |
| expo-audio | 58.0.12 |
| expo-video | 58.0.14 |
| expo-asset | 58.0.21 |
| expo-image | 58.0.19 |
| eslint / eslint-config-expo | 9.39.5 / 58.0.4 |

Las versiones se fijaron con `npx expo install <paquete>` (resolución compatible con SDK 58). `npx expo-doctor` informa **20/20 checks passed**.

## 3. Cómo ejecutarla

```bash
npm install
npx expo start
# abrir con Expo Go en el móvil/emulador (mismo Wi-Fi) o pulsar 'a'
```

Para development build (permisos propios, segundo plano):

```bash
npx expo run:android      # o: eas build --profile development
```

Comandos de calidad:

```bash
npx expo lint             # ESLint (configuración plana generada por Expo)
npx expo-doctor           # dependencias y configuración
```

No hay `tsc --noEmit`: el proyecto es JavaScript, no TypeScript.

## 4. Estructura

```
src/app/            rutas de Expo Router (6 pestañas + índice)
  index.jsx         menú de módulos
  imagenes.jsx      F1 · galería, cámara, permisos y fitxa
  procesar.jsx      F2 · resize/crop/rotate/flip y conversiones
  audio.jsx         F3 · grabación, lista y reproductor
  video.jsx         F4 · local, remoto, HLS, errores y controles
  animacion.jsx     F5 · entrada interpolada + bucle con limpieza
src/components/     ui.jsx, pulse-dot.jsx (código no-ruta)
src/context/        MediaContext.jsx (imagen, resultados, notas compartidas)
src/constants/      theme.js
assets/videos/      flower.mp4 (vídeo local, CC0)
docs/screenshots/   capturas de las pruebas en emulador
```

## 5. Permisos solicitados y justificación

| Permiso | Dónde se pide | Por qué | Config plugin |
| --- | --- | --- | --- |
| Galería (lectura) | `imagenes.jsx` → `requestMediaLibraryPermissionsAsync()` | Elegir imágenes de la galería (F1). Sin él se muestra mensaje en pantalla y acción alternativa. | `expo-image-picker`, `photosPermission` |
| Cámara | `imagenes.jsx` → `requestCameraPermissionsAsync()` | Hacer fotografías (F1). | `expo-image-picker`, `cameraPermission` |
| Micrófono | `audio.jsx` → `requestRecordingPermissionsAsync()` | Grabar notas de voz (F3). | `expo-audio`, `microphonePermission` |
| Grabación de audio en Android | `expo-audio` | Necesario para `RECORD_AUDIO` en la build. | `recordAudioAndroid: true` (por defecto) |

El permiso de micrófono del plugin `expo-image-picker` se desactiva (`microphonePermission: false`) porque la app no graba vídeo con sonido. Los textos de `app.json` solo se aplican en development build; en Expo Go aparecen los textos del propio Expo Go.

## 6. Funcionalidades y evidencias

### F1 · Imágenes (CA b, e)

Selector de galería (hasta 3 imágenes, se puede elegir la activa), cámara, fitxa con anchura, altura, Mpx, MIME, peso y URI, y botón para copiar el archivo de la caché a `Paths.document` para conservarlo. Permiso denegado → mensaje en pantalla + enlace a Ajustes; cancelación → mensaje diferenciado; error de cámara → capturado con `try/catch`.

<details>
<summary>Ver capturas de F1 · imágenes (4): galería, foto, permiso denegado y copia</summary>

<img src="docs/screenshots/s1-imagenes.png" alt="Galería y fitxa" width="240">
<img src="docs/screenshots/s1-foto.png" alt="Foto con la cámara y su fitxa" width="240">
<img src="docs/screenshots/s1-permiso-denegado.png" alt="Permiso de cámara denegado" width="240">
<img src="docs/screenshots/s1-copia.png" alt="Copia guardada en Documentos" width="240">

</details>

### F2 · Procesamiento (CA c, d, e)

Uso de la API nueva `ImageManipulator.manipulate(uri)` → `resize`/`crop`/`rotate`/`flip` → `renderAsync()` → `saveAsync({ format, compress })`. `manipulateAsync()` está obsoleta en SDK 58 y no se usa. El recorte cuadrado valida que `originX + width` y `originY + height` no excedan la imagen; la cadena (800 px → recorte → giro 90°) calcula las dimensiones intermedias. Los botones se desactivan mientras se procesa. Laboratorio: 3 anchos × 3 compresiones.

<details>
<summary>Ver capturas de F2 · procesamiento (3): controles, comparación de formatos y cadena</summary>

<img src="docs/screenshots/s2-procesar.png" alt="Controles de procesamiento" width="240">
<img src="docs/screenshots/s2-resultados.png" alt="Comparación de formatos y tamaños" width="240">
<img src="docs/screenshots/s2-cadena.png" alt="Cadena resize + recorte + giro" width="240">

</details>

### F3 · Audio (CA b, e, g)

`useAudioRecorder(RecordingPresets.HIGH_QUALITY)` con `{ directory: 'document' }` para que los `.m4a` no dependan de la caché. `useAudioRecorderState` muestra estado y contador; cada nota tiene su propio `useAudioPlayer` + `useAudioPlayerStatus` con Reproducir/Pausa, 1×/1,5×/2×, Eliminar y Reintentar si `status.error`. El reproductor vuelve al inicio con `seekTo(0)` cuando `didJustFinish`.

<details>
<summary>Ver capturas de F3 · audio (2): grabación en curso y reproductor de notas</summary>

<img src="docs/screenshots/s3-grabando.png" alt="Grabando nota de voz" width="240">
<img src="docs/screenshots/s3-notas.png" alt="Lista de notas y reproductor" width="240">

</details>

### F4 · Vídeo (CA e, g)

`useVideoPlayer` + `VideoView` con `nativeControls={false}`. Botones propios: Reproducir/Pausa, −10 s, +10 s (`seekBy`), Reiniciar y Reintentar. Fuentes: MP4 local, MP4 remoto por HTTP y HLS `.m3u8`; además una URL rota para provocar el error. Eventos: `playingChange`, `statusChange`, `timeUpdate` (cada 0,5 s) y `playToEnd`, con contadores en pantalla.

<details>
<summary>Ver capturas de F4 · vídeo (5): local 0:03, remoto 0:09, HLS 0:09, error 404 y Reintentar</summary>

<img src="docs/screenshots/s4-video-local.png" alt="Vídeo local en 0:03" width="240">
<img src="docs/screenshots/s4-video-remoto.png" alt="Vídeo remoto en 0:09" width="240">
<img src="docs/screenshots/s4-video-hls.png" alt="HLS en 0:09" width="240">
<img src="docs/screenshots/s4-video-error.png" alt="Error 404 controlado" width="240">
<img src="docs/screenshots/s4-video-reintentar.png" alt="Botón Reintentar" width="240">

</details>

### F5 · Animaciones (CA f)

1. **Entrada**: un `Animated.Value` 0→1 con `Easing.out(Easing.cubic)` en 800 ms; interpola `opacity`, `translateY`, `scale` y `rotate`. `start(callback)` informa `finalizada` / `interrompida` y `stop()` permite cortarla.
2. **Bucle**: `Animated.loop(Animated.sequence([...]))` de escala 1→1,06→1, con `stop()` en la limpieza del `useEffect`. El punto rojo de grabación usa el mismo patrón.

Los `console.log` de inicio, fin y limpieza se ven en Metro.

<details>
<summary>Ver captura de F5 · animaciones: imagen procesada, entrada finalizada y bucle en curso</summary>

<img src="docs/screenshots/s4-animaciones.png" alt="Animaciones" width="240">

</details>

### F6 · Calidad (CA h)

Este README, la tabla de pruebas, las capturas y el [vídeo de demostración](docs/demo.mp4) (75 s, grabado en el emulador con Expo Go).

## 7. Tabla de pruebas (caso · emulador · dispositivo · resultado)

Entorno emulador: Android Emulator `emulator-5554`, Expo Go, ropes: Android 14, Wi-Fi. Fecha: 01–02/12/2026.

| Caso de prueba | Emulador (Expo Go) | Dispositivo físico | Resultado |
| --- | --- | --- | --- |
| Elegir imagen de la galería | ✅ Permiso concedido; 1 imagen seleccionada | ⏳ Pendiente | ✅ Fitxa 1024×1024, 1,0 Mpx, `image/png`, 780 KB |
| Cancelar selector | ✅ Mensaje «No se seleccionó ninguna imagen» | ⏳ Pendiente | ✅ Diferencia de `canceled` frente a error |
| Permiso de cámara denegado (antes de concederlo) | ✅ Estado «denegado» + enlace a Ajustes | ⏳ Pendiente | ✅ No bloquea la app |
| Hacer foto con la cámara | ✅ Permiso concedido; foto capturada y aceptada | ⏳ Pendiente | ✅ 1440×1920 px, 2,8 Mpx, `image/jpeg`, 62 KB |
| Copiar imagen a Documentos | ✅ Copia en `/files/...`, independiente de la caché | ⏳ Pendiente | ✅ |
| Redimensionar 800 px + WebP 0,6 | ✅ 800×800 px, 34 KB (96 % menos) | ⏳ Pendiente | ✅ |
| Laboratorio 9 variantes | ✅ 9/9 generadas | ⏳ Pendiente | ✅ En 400 px: WebP 0,6 → 12 KB, JPEG 0,4 → 6 KB |
| Cadena resize + crop + giro | ✅ Imagen rotada, 800×800 px, 33 KB | ⏳ Pendiente | ✅ Recorte validado |
| Permiso de micrófono denegado → solicitar | ✅ Denegado inicial, concedido al solicitar | ⏳ Pendiente | ✅ Botón desactivado mientras no hay permiso |
| Grabar y guardar nota | ✅ Nota de 51 s guardada en Documentos | ⏳ Pendiente | ✅ Estado GRABANDO + contador + punto animado |
| Reproducir nota y cambiar velocidad | ✅ «reproduciendo», 5,3 / 50,7 s | ⏳ Pendiente | ✅ Botones 1×/1,5×/2× |
| Vídeo local MP4 | ✅ Captura en 0:03 / 0:05; reproducido hasta `playToEnd` | ⏳ Pendiente | ✅ |
| Vídeo remoto MP4 | ✅ Captura en 0:09 / 0:52; reproducido hasta 0:52 | ⏳ Pendiente | ✅ |
| Vídeo HLS | ✅ Captura en 0:09 / 10:00, estado «listo» | ⏳ Pendiente | ✅ |
| URL rota | ✅ Mensaje 404, estado `error` y botón Reintentar | ⏳ Pendiente | ✅ |
| Animación de entrada | ✅ Captura con imagen y estado «finalizada» | ⏳ Pendiente | ✅ |
| Bucle + limpieza | ✅ Captura con bucle «en curso»; stop en consola | ⏳ Pendiente | ✅ |

**Dos conclusiones del laboratorio de formatos**

1. Reducir la resolución de 1024 px a 400 px baja mucho más el tamaño que bajar la calidad de JPEG 0,8 a 0,4 (de 780 KB a 6–12 KB frente a 30–34 KB a 800 px): el número de píxeles pesa más que la compresión en una imagen con poco detalle.
2. En esta imagen tan simple, a 400 px el JPEG 0,4 (6 KB) salió incluso más pequeño que el WebP 0,6 (12 KB); a 800 px WebP 0,6 (34 KB) y JPEG 0,8 (30 KB) quedaron muy cerca. Conviene comparar formatos **con la misma resolución y calidad** y no asumir que WebP siempre gana: PNG sin pérdida puede pesar más que el original redimensionado.

### 7.1 Auditoría de capturas frente a la rúbrica (CA a–h)

Todas las capturas se han vuelto a tomar el 02/12/2026 en `emulator-5554` con Expo Go. Se ha descartado una captura antigua de `s1-inicio.png` que mostraba un error de render transitorio y otra de `s2-procesar.png` que mostraba el estado vacío. Los archivos PNG están reducidos a 540 px de ancho (4,87 MB → 2,41 MB) y se muestran a 240 px dentro de los desplegables de cada apartado.

| CA | Evidencia | Qué se comprueba en la imagen |
| --- | --- | --- |
| a | `s1-inicio.png` + apartado 1 | App funcionando en Expo Go; justificación de Expo Go frente a development build. |
| b | `s1-imagenes.png`, `s1-foto.png`, `s1-copia.png`, `s3-grabando.png` | Galería, cámara y micrófono; fitxa de la imagen; copia en Documentos. |
| c | `s2-resultados.png` | Variantes JPEG/WebP con resolución, KB y porcentaje de reducción. |
| d | `s2-procesar.png`, `s2-cadena.png` | Botones de resize/recorte/rotar/espejo y resultado de la cadena validada. |
| e | `s1-permiso-denegado.png`, `s4-video-error.png`, `s4-video-reintentar.png` | Permiso denegado con salida a Ajustes, error 404 y acción de reintento. |
| f | `s4-animaciones.png` | Imagen procesada visible, animación «finalizada» y bucle «en curso». |
| g | `s3-notas.png`, `s4-video-local.png`, `s4-video-remoto.png`, `s4-video-hls.png` | Estados de reproducción, contadores de eventos y fuentes local/HTTP/HLS (remoto y HLS capturados en 0:09). |
| h | Este README + `docs/demo.mp4` + capturas | Entorno, permisos, pruebas, limitaciones, licencias y vídeo ≤ 3 min. |

## 8. Limitaciones conocidas

- En Expo Go los textos de permiso son los de Expo; para los textos de `app.json` hace falta development build.
- Grabación/reproducción en segundo plano no está habilitada en Expo Go; necesita el config plugin de `expo-audio`/`expo-video` y una build.
- La cámara del emulador Android genera una imagen de prueba; en iOS Simulator no existe. La foto se ha verificado en emulador, pero se recomienda repetirla en dispositivo físico.
- La galería del emulador estaba vacía: se insertó una imagen de prueba con `adb push` a `/sdcard/Pictures/` y un broadcast `MEDIA_SCANNER_SCAN_FILE`.
- Las copias de imágenes y las notas se guardan en `Paths.document`, pero la **lista en memoria** se pierde al reiniciar la app (los archivos siguen en el dispositivo).
- Los resultados del procesamiento se guardan en caché: el sistema puede borrarlos cuando falte almacenamiento.
- HLS y vídeo remoto requieren red; el stream de prueba de Apple puede dejar de estar disponible.
- WebM no está garantizado en iOS; se usa MP4 H.264 + AAC como formato universal.
- En pantalla completa los controles nativos de `expo-video` se muestran siempre (limitación de la plataforma).

## 9. Fuentes y licencias de los recursos

| Recurso | Fuente | Licencia |
| --- | --- | --- |
| `assets/videos/flower.mp4` | [MDN CC0 videos](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4) | CC0 (dominio público) |
| Vídeo remoto (Sintel trailer) | [W3C Media](https://media.w3.org/2010/05/sintel/trailer.mp4) | Blender Foundation, CC BY 3.0 |
| Stream HLS de prueba | [Apple test streams](https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8) | Muestra pública de Apple |
| `assets/images/icon.png` y splash | Plantilla `create-expo-app` | Expo / plantilla del proyecto |
| Documentos PDF y PPTX | Material de la unidad UT3 del módulo 0489 | Uso docente |

## 10. Historial de commits (S1–S5)

```
S1 · imágenes: galería, cámara, permisos y ficha técnica (CA b, e)
S2 · procesamiento: redimensionar, recortar y convertir JPEG/PNG/WebP (CA c, d, e)
S3 · audio: grabación, notas y reproductor con estados (CA b, e, g)
S4 · vídeo local/remoto/HLS y animaciones con limpieza (CA e, f, g)
S5 · documentación, pruebas y capturas (CA a, h)
```

## 11. Guion de defensa (3 minutos)

1. Abrir **Imágenes** y explicar `abrirGaleria()` y la diferencia entre `canceled` y un permiso denegado.
2. En **Procesar**, cambiar el formato de salida en directo (p. ej., WebP → PNG) y comparar KB.
3. En **Audio**, grabar 3 s, detener y reproducir; enseñar el punto animado.
4. En **Vídeo**, pulsar **Roto** para provocar el error 404 y pulsar **Reintentar**.
5. En **Animar**, iniciar y detener el bucle; mostrar los mensajes de limpieza en la consola de Metro.
