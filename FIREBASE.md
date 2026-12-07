# Preparación de Firebase

## Prueba local con emuladores

Requiere Node.js, Java y las dependencias instaladas con `npm.cmd install`. En dos terminales abiertas en la carpeta del proyecto, ejecuta:

1. `npm.cmd run emuladores`
2. `npm.cmd run local`

Espera a que los emuladores estén listos y abre `http://127.0.0.1:8080/?emuladores=1` en una ventana normal y otra de incógnito. Crea una sala, invita al ID de la otra ventana y comprueba muñecos, presencia, chat, decoración y fondo. El parámetro es obligatorio para usar los emuladores: sin él se usa Firebase real. La interfaz de los emuladores está en `http://127.0.0.1:4000`.

Las cuentas y datos de prueba son temporales. Para detener los procesos, pulsa Ctrl+C en cada terminal. Los recursos externos, como el SDK cargado desde Google, requieren internet.

La aplicación usa Firebase Authentication anónima para asociar cada muñeco y presencia al UID de Firebase. Según confirmó la persona administradora, el proveedor anónimo y las reglas se han publicado en Firebase. Las reglas de [database.rules.json](./database.rules.json) se probaron en el simulador y el emulador, pero no se ha comparado desde aquí su contenido con las reglas reales publicadas. La presencia del archivo en el repositorio no actualiza Firebase automáticamente.

La batería automática se ejecuta con `npm.cmd test` y usa emuladores independientes. Requisitos, alcance y decisiones están en [DOCUMENTACION.md](./DOCUMENTACION.md).

## Referencia para futuros cambios de reglas

1. En Firebase Console, selecciona el proyecto `cozyroom-5f36e`. En Authentication > Sign-in method, habilita el proveedor Anónimo. Revisa los dominios autorizados si es necesario.
2. Antes de modificar reglas, guarda una copia de las reglas actuales y comprueba que esta instancia de Realtime Database no atiende a otras aplicaciones. Las reglas propuestas deniegan todas las rutas no indicadas y podrían interrumpirlas.
3. Prueba la aplicación y las reglas con el emulador de Realtime Database y Authentication, incluyendo dos identidades diferentes. Comprueba que cada una escribe su propio avatar y presencia, que no puede escribir los de la otra y que chat, objetos, vídeo, fondo y desconexión siguen funcionando.
4. Publica la versión de la aplicación que usa autenticación anónima y verifica que funciona. Después aplica las reglas propuestas desde Realtime Database > Reglas. Las pestañas antiguas sin autenticación dejarán de funcionar con las reglas nuevas y necesitarán recargar. Coordina el cambio con las personas que estén usando la sala.

El cambio de identificador crea un avatar nuevo para cada navegador; no migra automáticamente los avatares guardados con el identificador anterior. El nombre local se conserva. Los avatares antiguos permanecen en la base de datos hasta que se decida cómo limpiarlos.

## Alcance de la protección

La autenticación anónima identifica una sesión de Firebase, pero no verifica la identidad real. Las nuevas reglas limitan el acceso a los miembros invitados; deben publicarse para que se apliquen en la base de datos real.

## Salas privadas por invitación

En **Mis salas**, cada persona puede copiar su ID y enviarlo a quien creó la sala. La creadora escribe un nombre y pulsa **Crear**; después pega el ID de la otra persona y pulsa **Invitar**. La sala aparecerá en el selector de la persona invitada. La creadora también puede consultar los ID autorizados, retirarles el acceso o eliminar la sala desde ese panel.

La identidad es anónima y depende de los datos del navegador: si se borran, se cambia de navegador o dispositivo, habrá que volver a invitar al nuevo ID. La autenticación anónima no permite recuperar la cuenta. Las reglas locales deben publicarse en Firebase Realtime Database junto con la actualización de la web para que esta protección funcione en producción. Las salas antiguas no tienen propietario ni miembros y no serán accesibles con estas reglas; es necesario crear salas nuevas.

La videollamada utiliza Jitsi, un servicio independiente de Firebase: sus permisos no están protegidos por estas reglas. No compartas la dirección de la videollamada con personas ajenas.

## Contenido independiente de cada sala

Cada sala conserva en Firebase su decoración, fondo (incluidas las imágenes personalizadas), vídeo y muñecos. Cada persona puede personalizar su muñeco de forma distinta en cada sala. Los mensajes también pertenecen a la sala y se limpian según se explica más abajo. Los efectos visuales, la selección de sonido y el temporizador se guardan por sala en el navegador de cada persona; no se sincronizan con otras personas ni entre dispositivos. Al cambiar de sala, el temporizador y el sonido quedan pausados.


## Limpieza del chat

Al entrar en una sala, la aplicación intenta borrar el chat anterior. Las reglas solo permiten hacerlo si no hay ninguna presencia registrada, por lo que se conserva mientras haya personas conectadas. El borrado se realiza al volver a entrar, no en el instante en que se marcha la última persona. Tras un cierre inesperado, Firebase puede tardar en detectar la desconexión y retirar la presencia. Hay que publicar las reglas y la aplicación para activar este comportamiento en producción.
