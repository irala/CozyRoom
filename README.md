# CozyRoom 🧸

CozyRoom es una habitación virtual compartida para pasar un rato en compañía: conversar, personalizar muñecos, decorar el espacio y disfrutar de música o una videollamada.

## Entrar y compartir una sala

1. Abre [CozyRoom](https://irala.github.io/CozyRoom/).
2. Elige tu nickname cuando se solicite. Puedes cambiarlo después desde el vestidor.
3. Abre **Mis salas** y crea una sala con un nombre, o elige una sala a la que te hayan invitado.
4. Para invitar a alguien, pídele que copie su ID desde **Mis salas**; pégalo en el apartado **Invitar a una persona** de tu sala y pulsa **Invitar**.

> Las invitaciones dependen de la identidad anónima del navegador y de las reglas de Firebase publicadas. Consulta [FIREBASE.md](./FIREBASE.md) para conocer los límites y la configuración.

## Qué puedes hacer

- **Muñeco:** personaliza su aspecto, accesorios y estado desde el vestidor; arrastra el dibujo para moverlo.
- **Chat:** envía mensajes y emojis a las personas de la sala.
- **Cositas:** añade objetos decorativos o sube una foto como objeto compartido.
- **Ambiente:** cambia el fondo y usa los controles de sonido ambiental.
- **Música y vídeo:** elige contenido en el reproductor de YouTube.
- **Videollamada:** únete a una llamada de Jitsi desde la habitación.

En móvil, los botones inferiores permiten abrir los paneles de la habitación.

## Ejecutar el proyecto en local

El proyecto es una página estática. Descarga o clona el repositorio y abre `index.html` en un navegador moderno. También puedes servir la carpeta con un servidor web local.

La conexión en tiempo real depende de Firebase; YouTube, Jitsi, las fuentes y otros recursos se cargan desde servicios externos y necesitan conexión a internet. El navegador puede solicitar permisos para cámara y micrófono o bloquear la reproducción automática.

Para ejecutar las pruebas automáticas con los emuladores, instala las dependencias con `npm.cmd install` y ejecuta `npm.cmd test`. Consulta la [documentación del proyecto](./DOCUMENTACION.md) y la [guía de Firebase](./FIREBASE.md) para requisitos, cobertura y configuración local.

## Datos y privacidad

El chat, los avatares y los objetos compartidos, incluidas las fotos subidas, se envían a Firebase. El nickname se guarda en el navegador y la versión local preparada usa una identidad anónima de Firebase.

Las salas no deben considerarse privadas solo por tener un código: es necesario revisar las reglas de Firebase y configurar los controles de acceso adecuados. Comparte únicamente contenido que las personas de la sala estén de acuerdo en compartir.

## Estado y mejoras pendientes

La versión publicada puede ir por detrás de los cambios locales. El vestidor permite editar únicamente el muñeco propio desde la interfaz y se muestran avisos si fallan escrituras compartidas. Estas restricciones de interfaz no sustituyen los permisos de Firebase.

Las salas se crean y gestionan por invitación mediante el ID de cada persona. El chat se limpia al volver a entrar en una sala vacía. Para activar estos cambios en producción también hay que publicar las reglas de [Firebase](./FIREBASE.md).

Cada sala conserva sus propios muñecos, decoración, fondo y vídeo. Los efectos, el sonido seleccionado y el temporizador son locales al navegador y se guardan por sala.

Entre las mejoras identificadas están:

- Verificar con dos identidades independientes los flujos en producción y contrastar las reglas publicadas con [FIREBASE.md](./FIREBASE.md).
- Mejorar la presencia cuando una persona abre varias pestañas y la estabilidad del arrastre.
- Probar y pulir la experiencia táctil y la accesibilidad en móviles reales.
- Mejorar los controles de audio y definir límites y limpieza para fotos.
