# CozyRoom: funcionamiento y decisiones

## Propósito y estado

CozyRoom es una habitación virtual compartida: permite conversar, mover y vestir muñecos, decorar con objetos y fotos, cambiar el fondo y compartir un vídeo. También integra sonidos ambientales y videollamadas mediante servicios externos.

La aplicación con autenticación anónima está publicada en GitHub Pages. El 29 de noviembre de 2026 se comprobó que carga el SDK de autenticación y muestra conexión activa. Según confirmó la persona administradora, la autenticación anónima está habilitada y las reglas se han publicado en Realtime Database. Las reglas de [database.rules.json](./database.rules.json) se probaron en el simulador y el emulador; no se ha comparado desde este entorno su contenido con las reglas efectivamente publicadas. Queda pendiente verificar en producción los flujos completos con dos identidades independientes.

## Piezas del proyecto

| Archivo | Función |
| --- | --- |
| [index.html](./index.html) | Página y lógica de la habitación, Firebase y servicios externos. |
| [database.rules.json](./database.rules.json) | Reglas propuestas para Realtime Database. Guardarlas aquí no las aplica en Firebase. |
| [firebase.json](./firebase.json) | Configuración de los emuladores para pruebas interactivas. |
| [firebase.test.json](./firebase.test.json) | Configuración de emuladores separados para la batería automática. |
| [servidor-local.cjs](./servidor-local.cjs) | Servidor que entrega la página en el propio equipo. |
| [tests/firebase.test.cjs](./tests/firebase.test.cjs) | Pruebas automáticas de permisos y datos en los emuladores. |
| [tests/interfaz.test.cjs](./tests/interfaz.test.cjs) | Prueba de navegador con dos sesiones independientes. |
| [FIREBASE.md](./FIREBASE.md) | Arranque de emuladores y pasos para desplegar. |

## Salas e identidad

El código de sala se normaliza y se utiliza para acceder a `rooms/{sala}`. Las personas de la misma sala comparten sus datos. El código es un identificador, no una contraseña.

Firebase Authentication crea una cuenta anónima y proporciona un UID. El muñeco y la presencia se guardan bajo ese UID: así las reglas pueden comparar la identidad verificada por Firebase con la ruta solicitada. El nombre visible es independiente del UID y se conserva en el almacenamiento del navegador. El identificador antiguo generado en el navegador no acreditaba quién era la persona ante Firebase; se conserva como identidad local provisional antes del inicio de sesión, pero no se utiliza como prueba de propiedad tras autenticar.

Una cuenta anónima no confirma la identidad real de nadie. Si se borran los datos del navegador o cambia el perfil, puede crearse otra cuenta y otro muñeco. Los avatares creados con el identificador anterior no se migran automáticamente. No se ha comprobado una migración en producción.

## Vestidor y datos compartidos

El vestidor muestra y modifica solo el muñeco propio. El botón del muñeco ajeno está deshabilitado y el guardado comprueba también el UID en el cliente. Esto evita la edición accidental desde la interfaz; la protección frente a peticiones directas depende de las reglas de Firebase.

En la propuesta de reglas:

- Las personas autenticadas pueden leer el contenido de cualquier sala cuya ruta conozcan.
- Cada UID puede escribir o eliminar únicamente su avatar y su presencia. Si existen, deben contener un `id` igual al UID de la ruta.
- Los mensajes nuevos deben llevar el UID del remitente autenticado y los campos obligatorios; el texto está limitado a 2.000 caracteres. Estas reglas no permiten editar ni borrar mensajes existentes.
- Decoración, vídeo y fondo pueden ser modificados por cualquier persona autenticada. La decoración incluye fotos, por lo que la regla no restringe su modificación al propietario.
- Las rutas no previstas y las escrituras generales sobre una sala están denegadas.

Los permisos de escritura se definen en las rutas concretas para que una concesión en una ruta superior no anule las restricciones inferiores. Autenticarse anónimamente no equivale a tener permiso de entrada específico a una sala: siguen pendientes un diseño de acceso, límites de tamaño y medidas frente a abusos.

## Presencia, sincronización y errores

La conexión a Firebase registra la presencia y programa su retirada al desconectarse. La aplicación escucha la presencia y los avatares para actualizar la vista. El uso de varias pestañas con una misma identidad puede producir conflictos de presencia; sigue pendiente mejorarlo. Los datos de chat se consultan mostrando los últimos 50 mensajes, lo que no elimina los anteriores de la base de datos.

Se muestra un aviso cuando se detecta un fallo al guardar el muñeco, una foto u objeto, un mensaje, el vídeo o el fondo. Si un mensaje no se puede enviar, el texto se mantiene o se recupera en el campo de escritura. Algunos cambios se muestran primero en pantalla y pueden no haberse guardado si aparece un aviso; un aviso no equivale a una confirmación de guardado. Las escrituras pendientes de Firebase pueden tardar en resolverse cuando se interrumpe la conexión.

## Pruebas automáticas

En Windows, desde la carpeta del proyecto:

```powershell
npm.cmd install
npm.cmd test
```

Se necesitan Node.js, Java y Microsoft Edge instalado. La instalación inicial descarga dependencias y el emulador. La prueba de navegador necesita conexión a internet para descargar los recursos externos de la página, incluido el SDK de Firebase. El comando inicia y detiene emuladores de Authentication y Realtime Database, con un proyecto de demostración y puertos separados de la prueba interactiva. Las pruebas rechazan ejecutarse si no detectan esos emuladores.

Las pruebas de reglas usan dos identidades y comprueban lecturas, propiedad y validación de avatar y presencia, suplantación y validación del chat, datos compartidos y rutas denegadas. La prueba de navegador abre dos contextos, comprueba la presencia y que no se pueda seleccionar el muñeco ajeno, cambia un nombre, envía un mensaje y añade un objeto para observar su sincronización.

La última ejecución local terminó con **9 pruebas correctas**. Son pruebas de integración con emuladores y navegador, no una certificación de Firebase en producción. No cubren todos los dispositivos, desconexiones y reconexiones, varias pestañas con la misma cuenta, fotos, audio, vídeo, Jitsi, accesibilidad ni experiencia táctil. Las reglas de fondo y vídeo se comprueban por API, no mediante interacción visual.

Para una prueba interactiva adicional, consulta [FIREBASE.md](./FIREBASE.md). `?emuladores=1` conecta a los emuladores locales habituales; `?emuladores=pruebas` se reserva a la batería automática. Sin ese parámetro la aplicación intenta usar Firebase real. Ambos modos de emulación solo se permiten desde localhost o 127.0.0.1 y usan el proyecto `demo-cozyroom`.

## Comprobaciones y futuras publicaciones

1. Antes de modificar reglas nuevamente, guardar una copia de las reglas reales existentes y comprobar si otras aplicaciones usan esa base de datos.
2. Ejecutar `npm.cmd test` y revisar los casos pendientes que sean necesarios para el uso previsto.
3. Coordinar cualquier cambio de aplicación y reglas para evitar incompatibilidades. Las pestañas de versiones anteriores pueden necesitar recargar.
4. Verificar las operaciones reales con dos usuarios, sin datos sensibles, y conservar un procedimiento de vuelta atrás con las reglas anteriores. Publicar las reglas cambia de inmediato la base de datos real.

El procedimiento detallado está en [FIREBASE.md](./FIREBASE.md). Quedan pendientes la verificación de las salas privadas en producción, la presencia en varias pestañas, la estabilidad del arrastre, pruebas táctiles y de accesibilidad, controles de audio y límites para fotos.
