# Preparación de Firebase

## Prueba local con emuladores

Requiere Node.js, Java y las dependencias instaladas con `npm.cmd install`. En dos terminales abiertas en la carpeta del proyecto, ejecuta:

1. `npm.cmd run emuladores`
2. `npm.cmd run local`

Espera a que los emuladores estén listos y abre `http://127.0.0.1:8080/?emuladores=1` en una ventana normal y otra de incógnito. Entra con nombres distintos en la misma sala y comprueba muñecos, presencia, chat, decoración y fondo. El parámetro es obligatorio para usar los emuladores: sin él se usa Firebase real. La interfaz de los emuladores está en `http://127.0.0.1:4000`.

Las cuentas y datos de prueba son temporales. Para detener los procesos, pulsa Ctrl+C en cada terminal. Los recursos externos, como el SDK cargado desde Google, requieren internet.

La aplicación usa Firebase Authentication anónima para asociar cada muñeco y presencia al UID de Firebase. Las reglas propuestas están en [database.rules.json](./database.rules.json). Se han probado en el emulador; todavía deben verificarse y aplicarse en el proyecto Firebase. Su presencia en el repositorio no cambia las reglas publicadas.

La batería automática se ejecuta con `npm.cmd test` y usa emuladores independientes. Requisitos, alcance y decisiones están en [DOCUMENTACION.md](./DOCUMENTACION.md).

## Activación coordinada

1. En Firebase Console, selecciona el proyecto `cozyroom-5f36e`. En Authentication > Sign-in method, habilita el proveedor Anónimo. Revisa los dominios autorizados si es necesario.
2. Antes de modificar reglas, guarda una copia de las reglas actuales y comprueba que esta instancia de Realtime Database no atiende a otras aplicaciones. Las reglas propuestas deniegan todas las rutas no indicadas y podrían interrumpirlas.
3. Prueba la aplicación y las reglas con el emulador de Realtime Database y Authentication, incluyendo dos identidades diferentes. Comprueba que cada una escribe su propio avatar y presencia, que no puede escribir los de la otra y que chat, objetos, vídeo, fondo y desconexión siguen funcionando.
4. Publica la versión de la aplicación que usa autenticación anónima y verifica que funciona. Después aplica las reglas propuestas desde Realtime Database > Reglas. Las pestañas antiguas sin autenticación dejarán de funcionar con las reglas nuevas y necesitarán recargar. Coordina el cambio con las personas que estén usando la sala.

El cambio de identificador crea un avatar nuevo para cada navegador; no migra automáticamente los avatares guardados con el identificador anterior. El nombre local se conserva. Los avatares antiguos permanecen en la base de datos hasta que se decida cómo limpiarlos.

## Alcance de la protección

La autenticación anónima identifica una sesión de Firebase, no verifica la identidad real ni restringe quién puede crear una cuenta anónima. Toda persona autenticada que conozca o adivine un código puede leer los datos de esa sala; los códigos no son contraseñas. La decoración, el vídeo y el fondo siguen siendo compartidos y modificables por cualquier usuario autenticado. Los mensajes nuevos solo se pueden crear con el UID propio. Estas reglas no proporcionan privacidad de sala, controles de abuso ni límites completos de datos.

Al borrar los datos del navegador se puede perder la cuenta anónima y obtener otro UID. Evita guardar información sensible hasta diseñar y verificar un sistema de acceso a salas.
