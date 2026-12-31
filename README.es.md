[English](README.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | **Español**

![Una audioguía de museo negra entre dos globos de diálogo. La IA dice: Las contraseñas se cifran con hash bcrypt. Las 12 pruebas pasan. Docent dice: Tu tienda ya tiene inicio de sesión.](docs/assets/thumbnail-es.webp)

# Vibecoder Docent

**[Prueba la demo](https://docent.seongq.com/demo/es/)** en tu navegador con registros inventados. No hay que instalar nada.

> **AI agents:** if the user asked you to install, start, or connect this, open [INSTALL-AGENT.md](INSTALL-AGENT.md) and follow it from the top. Do not use the manual steps below, and never tell the user to type a command.

¿Le pediste a una IA que programara por ti y ahora te cuesta entender sus mensajes?
**Docent** es un guía que te ayuda a entender esos mensajes con palabras sencillas.

Docent te dice cuatro cosas.

- ¿De verdad está listo? ¿Quienes visitan el sitio real también pueden ver el cambio?
- ¿Qué cambia para ti?
- ¿Qué tienes que decidir o hacer?
- ¿Qué falta comprobar?

Docent nunca modifica tu código. Solo lee el **registro de trabajo**, donde queda anotado lo que hizo la IA, y te lo explica.

Un **vibecoder** es alguien que crea cosas pidiéndoselas a una IA con palabras, en lugar de escribir el código.

### ¿No puedo preguntarle directamente a la IA?

Sí, puedes. Para una pregunta rápida, es más ágil. Docent se diferencia en esto.

- Te muestra las preguntas, los resultados y los planes de la IA en tarjetas antes de que preguntes. No necesitas saber qué preguntar.
- Cuando la IA dice "todo listo", Docent lo compara con el registro de trabajo. Si no coinciden, te avisa.
- Puedes ver el trabajo de varias IA en un solo lugar.
- Las palabras difíciles se guardan en el **Diccionario de vibe coding** para que puedas volver a consultarlas.

Docent funciona en tu propia computadora. Escribe las explicaciones con una herramienta de IA que ya tengas instalada: omp, Claude Code o Codex.

[Instalación](#install) | [Pantallas](#screens) | [Celular](#mobile-pwa) | [Otras computadoras](#viewing-sessions-on-other-computers) | [Terminal](docs/terminal.en.md) | [Telegram](docs/telegram.en.md) | [Datos y privacidad](#data-and-privacy) | [Desarrollo](#development)

## Qué hace

**1. Empieza por lo que requiere tu atención.** Docent agrupa el trabajo de todas tus IA en tres categorías: Por revisar, Trabajando y Terminado hoy. Cada tarea se resume en una frase sencilla.

![Vista general: Por revisar, Trabajando y Terminado hoy, lado a lado](docs/assets/screenshot-overview-es.webp)

**2. Haz clic en una tarjeta, abre "Pregunta rápida" y elige "Explicar como para un niño".** Docent extrae solo las preguntas, los resultados y los planes de la IA de una sesión (el registro de un periodo de trabajo con una IA). Sigue preguntando cosas como "¿Por qué lo hiciste así?" o "¿Qué significa esta opción?". Los comandos de borrado difíciles de deshacer tienen su propia alerta.

![Una tarjeta de trabajo abierta junto al mensaje original de la IA y la explicación sencilla de Docent](docs/assets/screenshot-workspace-es.webp)

**3. Revisa desde tu celular.** Escanea un código QR para abrir en tu celular el Docent de tu computadora. [Cómo conectarlo](#phone-connection-qr)

![Vista general, tarjetas de trabajo y chat en un celular](docs/assets/screenshot-mobile-es.webp)

Todas las capturas usan un **registro de trabajo inventado**, no la sesión de un usuario real.

## Requisitos

- macOS, Linux (x86_64, arm64) o Windows (x86_64). No necesitas Node.js.
- Una herramienta de IA para escribir las explicaciones: [omp](https://omp.sh), Claude Code o Codex, instalada y con la sesión iniciada. Docent usa omp primero y recurre a Claude Code o Codex si omp no está instalado o no arranca (ADR 0153).
- Las sesiones de Claude Code, Codex CLI, Antigravity (el IDE y la CLI `agy`), Gemini CLI y pi son opcionales. Toda sesión que se pueda leer aparece en la lista junto a las de omp. Las conversaciones antiguas de Antigravity sin archivo de contenido solo aparecen en la lista (ADR 0086). El modelo que escribe las explicaciones se elige en Ajustes: con omp, entre los proveedores en los que iniciaste sesión allí (Anthropic, OpenAI Codex, GLM (zai) y otros); sin omp, entre los modelos de Claude Code y Codex.
- También puedes conectar cualquier otro agente. Consulta [Conectar otro agente](#connect-another-agent).
- La selección automática de preguntas, resultados y planes nuevos usa Jev si defines la clave opcional `TYPESAFE_API_KEY`. Sin la clave, Docent muestra las preguntas enviadas con la herramienta de preguntas y presenta como tarjeta de resultado la última respuesta que la IA deja al final de cada turno (ADR 0087). Las preguntas que haces tú siguen funcionando.

<a id="install"></a>

## Instalación

### Deja que tu agente lo haga

Envía una línea a una IA que funcione en tu computadora (Claude Code, la app de Claude, Codex, Cursor, omp, etc.). Instala Docent, lo inicia y abre la pantalla. Solo te pregunta si quieres que Docent se inicie al encender la computadora, y lo único que haces tú es iniciar sesión en tu herramienta de IA (ADR 0159).

```text
Lee https://github.com/foxion37/vibecoder-docent/blob/main/INSTALL-AGENT.md, instala Vibecoder Docent en mi computadora y conecta mis herramientas de IA
```

Al terminar, se abre la pantalla **Conectar agentes de IA**. Si la IA que usas está en la lista, elige un trabajo reciente y míralo de inmediato.

La guía para agentes es [INSTALL-AGENT.md](INSTALL-AGENT.md), escrita para agentes de IA y en su mayor parte en coreano. Puedes comprobar la instalación en cualquier momento con `docent doctor`. Agrega `--probe` para llamar una vez a un modelo y confirmar que la sesión está iniciada, y `--json` para obtener un resultado que otros programas puedan leer (ADR 0041).

### Instálalo tú

En macOS y Linux, una línea en la terminal:

```sh
curl -fsSL https://github.com/foxion37/vibecoder-docent/releases/latest/download/install.sh | sh
```

En Windows, ejecuta esto en PowerShell:

```powershell
irm https://github.com/foxion37/vibecoder-docent/releases/latest/download/install.ps1 | iex
```

En macOS también puedes instalar la app desde `Vibecoder-Docent-<version>-macos-universal.dmg`. Si macOS la bloquea la primera vez, haz clic en **Configuración del Sistema > Privacidad y seguridad > Abrir de todos modos** (consulta [App para macOS](#macos-app)).

El script de instalación descarga el archivo `docent-<version>-<target>.tar.gz` (`.zip` en Windows) para tu sistema operativo y procesador, y solo lo instala si coincide con el `SHA256SUMS` de la misma versión. Si no coincide, no se instala nada. La carpeta de instalación es `~/.local/bin` en macOS y Linux, y `%LOCALAPPDATA%\Programs\docent` en Windows. También se crean los comandos `docent-tui` y `docent-mobile`. Si la carpeta no está en tu PATH, el script muestra la línea que debes agregar y no modifica ningún archivo de configuración. Cuando termine, ejecuta `docent setup` para la configuración inicial. Estas variables de entorno cambian su comportamiento:

| Variable | Significado |
| --- | --- |
| `DOCENT_VERSION` | Versión que se descarga, por ejemplo `1.0.0`. Si no la defines, se usa la versión a la que pertenece el script |
| `DOCENT_INSTALL_DIR` | Carpeta de instalación |
| `DOCENT_RELEASE_BASE` | Dirección desde la que se descargan los archivos (para pruebas) |
| `DOCENT_SETUP=yes` | Ejecuta también `docent setup --yes` después de instalar |

Para quitarlo, usa `docent uninstall` (agrega `--purge` para borrar también los registros de `~/.docent`).

<a id="connect-another-agent"></a>

## Conectar otro agente

Docent también puede mostrar y explicar sesiones de agentes que no lee por su cuenta (ADR 0155). Haz clic en **Conectar** junto a una herramienta encontrada en **Ajustes > Agentes de IA** (ADR 0156). Si el agente no aparece ahí, escribe su nombre en **Conectar otro agente**, haz clic en **Copiar solicitud** y pégala en tu IA. Ella se encarga de la conexión (ADR 0159).

En una terminal, indica el comando que inicia la herramienta por ACP (el protocolo abierto Agent Client Protocol) o una regla que diga qué es cada campo de sus archivos de registro:

```sh
docent agent list                          # Muestra los agentes conectados y los encontrados en esta computadora
docent agent add my-agent -- my-agent acp  # Inicia la herramienta y guarda la conexión solo si puede leer los registros
docent agent add my-agent --files rule.json  # Lee los registros JSON o JSONL según la regla y guarda la conexión solo si funciona
docent agent test my-agent                 # Vuelve a comprobar la conexión. Si aparecen 0 sesiones, ejecútalo en la carpeta del proyecto donde trabajaste
docent agent remove my-agent               # Elimina únicamente la conexión
```

Docent solo lee: nunca le da trabajo a la herramienta ni llama a un modelo a través de ella. La sección 5 de [INSTALL-AGENT.md](INSTALL-AGENT.md) (que también se muestra con `docent guide`) explica cómo escribir una regla. Por ahora, Docent no puede leer los registros que se guardan en una base de datos, en archivos Markdown o en formato cifrado.

## Actualización

Las versiones nuevas vienen de GitHub Releases. Desde cualquier pantalla, el servidor descarga el archivo, comprueba su sha256, lo instala donde está la copia actual y se reinicia con el archivo nuevo (ADR 0072).

- Web y PWA: Ajustes > General > **Actualización**: "Buscar actualización". Cuando hay una versión nueva, el botón cambia a "Actualizar a la nueva versión". Cuando el servidor es más nuevo que la página, aparece un botón "Actualizar a la nueva versión" abajo a la izquierda (recarga la página).
- Terminal: `/update` instala la nueva versión y vuelve a abrir esta terminal en la misma sesión. Si el servidor cambió primero, usa `/restart`.
- CLI: `docent update` (`docent update --check` solo comprueba si hay una versión nueva).
- App de macOS: **Buscar actualización…** en el menú de la app. La app descarga el DMG, comprueba el sha256, la firma y la versión, se cierra, reemplaza el paquete y se vuelve a abrir (ADR 0081).
- Bot de Telegram: avisa una sola vez de cada versión nueva. Envía /update para buscar actualizaciones ahora. Toca [Instalar y reiniciar] para actualizar Docent en la computadora donde corre el bot. Después de reiniciarse, el bot te informa la nueva versión (ADR 0077).

Solo puedes instalar desde una página abierta en `127.0.0.1` en la computadora donde corre el servidor, o con un comando desde ahí. El bot de Telegram es la excepción: su dueño puede tocar el botón para actualizar Docent en la computadora donde corre el bot (ADR 0077). Los demás dispositivos (por ejemplo, un celular por Tailscale) solo ven el aviso de versión nueva. Si instalaste Docent con el comando de instalación o con `docent update`, puedes actualizarlo desde la pantalla. Si compilaste el binario desde el repositorio, para reemplazarlo tienes que compilarlo de nuevo. La app de macOS se actualiza desde su propio menú. Cuando una versión cambie la extensión de omp, vuelve a ejecutar `docent install-omp` como indica el CHANGELOG.

## Ejecutar

```sh
docent
```

La dirección predeterminada es `http://127.0.0.1:4747`. Si ya hay un servidor en marcha, solo abre el navegador en lugar de iniciar otro. Para detenerlo, interrumpe la terminal donde lo iniciaste.

Para no dejar ocupada la terminal, inícialo en segundo plano. El servidor sigue en marcha después de que cierras la terminal o termina el comando del agente. La salida se guarda en `~/.docent/server.log`.

```sh
docent start   # Inicia el servidor en segundo plano y espera una respuesta. Si ya está activo, lo deja como está
docent stop    # Detiene el servidor iniciado en segundo plano
```

`docent start` también acepta las opciones de abajo (`--port`, `--host`, `--peer`). Detenlo con `docent stop` (ADR 0058). Un servidor iniciado por SSH en Windows puede detenerse cuando termina la conexión SSH, así que inícialo directamente en esa computadora.

| Opción | Uso |
| --- | --- |
| `--no-open` | No abre el navegador automáticamente. |
| `--port N` | Define el puerto de la app web. |
| `--host tailscale` | Escucha también en la dirección de Tailscale de esta computadora, además de la dirección local. También puedes indicar una dirección. |
| `--peer name=URL` | Agrega a la lista las sesiones de Docent de otra computadora. Se puede repetir. |
| `--version`, `--help` | Muestra la versión o las instrucciones de uso. |

## Idioma

Docent funciona en inglés, coreano, chino simplificado, japonés y español (en, ko, zh-CN, ja, es). Elige el idioma en un solo lugar y se aplica en la web (incluidas la PWA y la app de macOS), la terminal, Telegram, la CLI y las explicaciones de Docent.

- En la computadora donde corre Docent: Ajustes > General > **Idioma**. Los ajustes `$` de la terminal y `/settings` en Telegram también tienen un botón de idioma.
- La CLI muestra los mensajes en el idioma guardado en `~/.docent/config.json` (`language`). Si no hay un idioma guardado y existe `learning.json` (usabas Docent antes de que se agregaran los idiomas), usa el coreano. En los demás casos usa el idioma del sistema operativo, o el inglés si ese idioma no está disponible. En macOS consulta la lista de idiomas del sistema, así que cambiar solo `LANG` no tiene efecto.
- Un celular conectado por QR abre Docent en el idioma del celular y cambia al idioma de la computadora cuando se conecta.
- Las explicaciones y los glosarios guardados se quedan en el idioma en que se crearon. Después de cambiar el idioma, la siguiente explicación usa el nuevo.
- Los nombres de comandos en coreano de la terminal y Telegram (`/업데이트`, `/세션`, etc.) funcionan en todos los idiomas.
- Vuelve a ejecutar `docent install-omp` para cambiar el idioma del comando `/docent` dentro de omp.

<a id="mobile-pwa"></a>

## PWA para celular

Desde un celular, te conectas a Docent en tu computadora. El celular no ejecuta omp, así que la computadora debe estar encendida. Con la misma dirección de servidor y el mismo perfil, continúas las preguntas y respuestas de la app web tal como estaban.

<a id="phone-connection-qr"></a>

### Conexión del celular (QR)

1. En la computadora, abre **Ajustes > Dispositivos > Conexión del celular** en Docent y activa **Permitir conexiones del celular por el servidor de retransmisión**.
2. Escanea el código QR con la cámara del celular. La página que se abre se conecta con la computadora y funciona de inmediato.

No necesitas iniciar sesión ni tener una cuenta, Tailscale u otra app. La computadora y el celular abren cada uno una conexión saliente a un servidor de retransmisión, y el contenido va cifrado para que solo los dos dispositivos puedan leerlo. Los registros y la memoria de aprendizaje se quedan en la computadora. Puedes desconectar los dispositivos conectados uno por uno desde la misma tarjeta (ADR 0118).

- Para usarlo seguido, elige **Agregar a la pantalla de inicio** en el menú del navegador. En iPhone, las pestañas de Safari y las apps de la pantalla de inicio guardan sus datos por separado, así que la app de la pantalla de inicio se tiene que conectar una vez más. Crea un **código nuevo** en la computadora, pasa el enlace de **Copiar enlace de conexión** al iPhone (con el Portapapeles universal, una nota o una app de mensajería) y pégalo en la app.
- El código QR y el enlace de conexión contienen el código de conexión. No se los envíes a nadie más.
- El servidor de retransmisión predeterminado es `wss://docent-relay.seongq.workers.dev` y la página para el celular es `https://vibecoder-docent.pages.dev`. Para usar los tuyos, define las variables de entorno `DOCENT_RELAY_URL` y `DOCENT_RELAY_APP_URL`, o `relayUrl` y `relayAppUrl` en `~/.docent/config.json` ([relay/README.md](relay/README.md)).

### Conectar por Tailscale

```sh
# En la computadora, inicia Docent primero
docent --no-open

# En otra terminal, comprueba la conexión HTTPS privada
docent-mobile

# Ejecuta este comando solo cuando decidas activar el uso compartido
docent-mobile --enable
```

Instala Tailscale en la computadora y en el celular, y únelos a la misma red privada de confianza. Abre la dirección HTTPS que muestra el comando en Safari en iPhone o en Chrome en Android. Luego elige **Agregar a la pantalla de inicio** en el menú de compartir o **Instalar app** en el navegador. Es posible que Tailscale te pida aprobar los certificados HTTPS la primera vez. Si la CLI no está en el PATH predeterminado, define `TAILSCALE_BIN` con su ruta. Usa `--port N` para otro puerto.

- De forma predeterminada, `docent-mobile` solo consulta el estado. Solo `--enable` configura Tailscale Serve. Nunca sobrescribe una configuración HTTPS 443 que use otro servicio y se niega a continuar si Funnel público está activado.
- Desactiva el uso compartido con `tailscale serve --https=443 off`. El interruptor **Permitir acceso por la dirección de Tailscale** de la app web controla la escucha HTTP por IPv4 y no activa ni desactiva el uso compartido HTTPS de Serve.
- Con un ancho de 760px o menos, avanzas una pantalla a la vez: **Proyecto > Sesiones > Trabajo > Chat**. Toca el título de arriba para ver los pasos anteriores y volver, toca el logo para ir a la Vista general, o usa el gesto de retroceso del celular para subir un paso. En el celular, Enter agrega un salto de línea en el cuadro de texto, y el mensaje se envía con el botón de enviar.
- Si se interrumpe la conexión, aparece una pantalla de aviso en tu idioma. El service worker solo guarda ese aviso, nunca las transcripciones ni las preguntas y respuestas. Los borradores se conservan únicamente mientras la página está abierta.
- Para instalar en el celular se necesita HTTPS. No expongas Docent a internet público. Un perfil no es un inicio de sesión, y el acceso en la red privada debe limitarse a dispositivos en los que confías.

## Terminal

Puedes ver el mismo trabajo y los mismos chats en una terminal. Ejecuta `docent-tui` con el servidor encendido, o `docent herdr` para iniciar también el servidor. El diseño, los comandos y los atajos están en [docs/terminal.en.md](docs/terminal.en.md).

<a id="macos-app"></a>

## App de macOS

Funciona en macOS 14.5 y posteriores. Con cada versión se sube `Vibecoder-Docent-<version>-macos-universal.dmg` (Apple Silicon e Intel) a GitHub Releases. Descárgalo, ábrelo y mueve `Vibecoder Docent.app` a la carpeta Aplicaciones.

La app es una ventana de Tauri (WebView del sistema) que se conecta al servidor de Docent en la misma computadora (`127.0.0.1:4747`). Si no hay servidor, registra e inicia un servicio de inicio de sesión con el `docent` que viene dentro de la app. Al cerrar la app, el servidor sigue en marcha. No necesitas Node.js, pero **debes tener instalada una herramienta de IA (omp, Claude Code o Codex) con la sesión iniciada**.

Las actualizaciones posteriores se hacen con **Buscar actualización…** en el menú de la app. El DMG descargado solo se instala después de comprobar su sha256, la firma de código, el identificador del paquete y la versión; la app se cierra, se reemplaza y se vuelve a abrir. Si no hay permiso de escritura en la carpeta donde está la app, no se reemplaza nada y se muestra la página de la versión. El registro de instalación se guarda en `~/Library/Logs/Vibecoder Docent/update.log`. La app 0.x no tiene una función para elegir este DMG, así que descárgalo una vez desde la página de la versión y reemplaza la app a mano (ADR 0072, 0073, 0081, 0089).

La app está firmada con un certificado autofirmado y no está notarizada por Apple. Si macOS la bloquea la primera vez, cierra el mensaje y haz clic en **Abrir de todos modos** al final de **Configuración del Sistema > Privacidad y seguridad**, o ejecuta esto en una terminal. El certificado de firma es el mismo en todas las versiones, así que el acceso a carpetas que permitiste una vez se mantiene después de actualizar (si vienes de la 1.0.0 o anterior, se te pide una vez más, ADR 0098). Es posible que se te vuelva a pedir acceso al llavero después de una actualización.

```sh
xattr -dr com.apple.quarantine "/Applications/Vibecoder Docent.app"
```

La ventana de la app no admite Picture-in-Picture. Elige "Abrir en el navegador" en el menú de la app para abrir Docent en tu navegador predeterminado.

También puedes compilarla por tu cuenta. Necesitas Rust (rustup) y Node.js. Para una compilación universal para Apple Silicon e Intel, ejecuta primero `rustup target add aarch64-apple-darwin x86_64-apple-darwin`.

```sh
npm ci
npm run build:macos
open "dist/Vibecoder Docent.app"
```

- Si ya hay un servidor de Docent que funciona bien en el mismo puerto local, se reutiliza.
- La app respeta `DOCENT_HOME` y `DOCENT_PORT` (si no está definido, usa `port` en `config.json`; si tampoco está, 4747). El servidor busca la ubicación de omp.
- Una compilación local es una app con firma ad hoc. Define `DOCENT_CODESIGN_IDENTITY` (y `DOCENT_CODESIGN_KEYCHAIN` si hace falta) para firmar con ese certificado. La CI firma las versiones publicadas con un certificado autofirmado fijo (ADR 0098). No se hace la firma con Apple Developer ID ni la notarización.

<a id="screens"></a>

## Pantallas

| Área | Qué hace |
| --- | --- |
| Vista general | La primera pantalla. Tres paneles superpuestos muestran las tareas que requieren tu atención (Elegir, Responder o Revisar), las que están en curso y las que terminaron hoy. Cada tarea se resume en una frase sencilla. Agrupa el trabajo en curso por proyecto, dispositivo o agente de IA. En **Por revisar**, haz clic en la marca de verificación (**Ya lo hice**) para quitar algo que ya hiciste. Haz clic en el logo para volver en cualquier momento. La frase y la etiqueta Elegir, Responder o Revisar vienen del modelo más barato de la empresa que ese trabajo ya usa. Desactívalo o cambia el modelo en **Ajustes > Docent**. También puedes dejar que Jev o Gemini Decision 2 haga solo la clasificación (ADR 0165, 0166, 0167). |
| Proyectos y sesiones | Haz clic en un proyecto: su tarjeta se queda arriba mientras sube la lista de sesiones. Aparecen todas las sesiones de omp, Claude Code, Codex CLI, Antigravity, Gemini CLI y pi. Un solo botón sobre la lista (**Ajustes de lista**) reúne dispositivo, orden, período, **Solo en curso**, ocultar sesiones terminadas y mostrar ejecuciones automáticas. La búsqueda abarca todo. Fija una sesión arriba o cámbiale el nombre, y elige el estilo y los elementos de las tarjetas en **Ajustes > Sesiones** (ADR 0079, 0085, 0149, 0166). |
| Trabajo | Muestra en tarjetas las preguntas, los resultados y los planes de la IA, además de alertas como los comandos de borrado. Haz clic en una tarjeta para abrir su chat. Elige el orden (primero lo más nuevo o lo más antiguo) y la vista previa del texto en **Ajustes > Trabajo**, y arrastra el borde derecho para cambiar el ancho. |
| Chat por tarjeta | Sigue preguntando sobre la tarjeta elegida. El primer mensaje del chat muestra todo lo que la IA escribió en esa tarjeta. Es un chat continuo que recuerda las preguntas y respuestas anteriores, y si una pregunta apunta a otra tarjeta, te ofrece pasar al chat de esa tarjeta. Las preguntas que no tienen que ver con una tarjeta se quedan en el **chat de toda la sesión**. Una respuesta que se vuelve a explicar con un estilo de explicación en ese chat también se queda ahí. Si la tarjeta de un chat ya no aparece en Trabajo, ábrelo desde el acceso directo en la parte superior del chat de toda la sesión. Las respuestas aparecen a medida que se escriben, con la conclusión primero y los detalles plegados. |
| Cuadro de texto | **Enter** envía y **Shift+Enter** agrega un salto de línea. Una línea que empieza con `- ` se convierte en viñeta y una con `1. ` en párrafo numerado. Shift+Enter continúa con el siguiente elemento. |
| Durante la explicación | **Esc** o el botón de detener frena la explicación y devuelve el texto enviado al cuadro de texto. **Enter** pone en cola la siguiente pregunta (puedes editarla o borrarla), y **⌘Enter** o **Corregir ya** detiene la explicación en curso y vuelve a explicar con tu corrección. |
| Pregunta rápida | Al elegir un estilo de explicación, la pregunta se envía de inmediato, sin presionar Enter. Lo que estabas escribiendo se queda en el cuadro de texto. En la explicación de 10 segundos, los 10 segundos indican cuánto tardarías en *leerla*, no cuánto tarda en generarse. |
| Favoritos | Haz clic en la estrella de una tarjeta de trabajo para guardarla. Cuando hay favoritos, el botón **Favorito n** en la fila del título de Trabajo muestra solo esas tarjetas. |
| Diccionario de vibe coding | Encuentra palabras reunidas de tus preguntas y respuestas en las pestañas **Términos**, **Mis temas** y **Carpetas**. Haz clic en un término para ver su significado sencillo, cómo lo dice la IA, qué implica para ti y con qué es fácil confundirlo. El trabajo marcado con estrella se reúne en la pestaña Carpetas. Para preguntas y respuestas antiguas, presiona **Extraer términos** cuando quieras. |
| Ajustes | Siete pestañas: **General** (idioma, tamaño del texto, claro u oscuro, tema de color, actualizaciones), **Docent** (modelo que explica, profundidad, explicaciones automáticas, modelo para resúmenes cortos, tokens usados), **Sesiones** (lista, tarjetas, conservar registros originales), **Trabajo** (tarjetas, orden), **Chat** (ancho, orden), **Agentes de IA** (conexiones) y **Dispositivos** (celular, otras computadoras, Tailscale). |

![Diccionario de vibe coding con términos de preguntas y respuestas ficticias y el significado sencillo de "callback URL"](docs/assets/screenshot-review-es.webp)

La función que prepara por adelantado explicaciones fáciles de los eventos nuevos importantes (explicación previa) viene desactivada en instalaciones nuevas y perfiles recién creados. Actívala con **Explicar lo importante automáticamente** en Ajustes > Docent o con **Explicación automática** en los ajustes `$` de la terminal. Los perfiles que ya usabas conservan su configuración, activada o desactivada (ADR 0063). Mientras está activada, cuando abres una sesión, Docent la sigue durante 12 horas y prepara explicaciones aunque cierres la pestaña. Prepara hasta dos a la vez por perfil, con un máximo de 5 cada 10 minutos, y las preguntas que haces directamente tienen prioridad. Las llamadas al modelo cuestan tiempo y dinero, y los eventos anteriores no se explican por adelantado. El omp que Docent ejecuta no usa tu memoria ni tus ajustes de extensiones. En Ajustes > Docent puedes consultar cuántos tokens usó Docent hoy, en los últimos 7 días y en los últimos 30 días.

El modelo de Docent se elige por perfil. **El valor predeterminado es "Modelo de la sesión".** Si no eliges ningún modelo, la explicación y la clasificación del aprendizaje usan el último modelo que usó la sesión explicada (el que figura en el registro de trabajo: omp, Claude Code, Codex). Si el registro no indica un modelo o no coincide exactamente con un solo modelo disponible, explica el modelo predeterminado, y así lo indican la línea de información de la respuesta y la pantalla de ajustes. El modelo que elijas tiene prioridad sobre el de la sesión y, si no logra ejecutarse, no se reemplaza por otro. El modelo de la sesión de trabajo original nunca cambia, y esto se aplica solo a las solicitudes de explicación nuevas (ADR 0016, 0069).

El **filtro de modelos** es el conjunto de modelos entre los que puedes elegir en cada perfil. Cuando defines un filtro, el selector de modelos (la pestaña Docent en los ajustes web y los ajustes `$` de la terminal) muestra solo los modelos del filtro y el que está elegido en ese momento. Define el filtro en la terminal: elige "Definir filtro" en `$`, agrega modelos con Enter y elige "Guardar filtro" en la parte superior. "Filtro de modelos" en la pestaña Docent de la web solo muestra los modelos disponibles y ofrece "Quitar filtro" cuando hay uno guardado. Si quitas el filtro o guardas uno vacío, se muestran todos los modelos. El filtro solo reduce la lista de opciones y no cambia el modelo que se usa para las explicaciones.

**Ver original** se abre solo cuando se pueden confirmar los registros que citó la respuesta. Si una computadora remota está apagada o el original cambió, muestra el fragmento guardado en ese momento y te lo avisa. Docent no debe presentar como hechos los motivos que desconoce, y escribe una frase de solicitud para el agente responsable solo cuando tú la quieres.

<a id="viewing-sessions-on-other-computers"></a>

## Ver sesiones de otras computadoras

Ejecuta Docent en ambas computadoras y conéctalas con una red privada de [Tailscale](https://tailscale.com). En la computadora que muestra sus sesiones:

```sh
docent --host tailscale
```

En tu computadora, conéctate desde los ajustes de la app web, en la pestaña **Dispositivos**, sección **Conectar otras computadoras**. Presiona **Buscar en Tailscale** para ver los dispositivos de Tailscale que ejecutan Docent, y **Conectar** los enlaza directamente. También puedes escribir el nombre y la dirección. La dirección puede ser un nombre de dispositivo de Tailscale (`my-mac`), el nombre completo (`my-mac.tailxxxx.ts.net`) o `100.x.x.x`. Si no indicas un puerto, se usa el 4747. Antes de conectar, se comprueba que Docent responda en esa computadora, y las sesiones se suman a la lista sin reiniciar el servidor. Ahí también puedes ver el estado de conexión de cada computadora (conectada, versión, número de sesiones, sin respuesta y por qué). Solo puedes conectar y desconectar desde una página abierta en la computadora que ejecuta el servidor (ADR 0080).

También puedes agregar la conexión mediante un comando o definirla en `~/.docent/config.json`. El Docent que recibe la conexión solo acepta direcciones IP y nombres `.ts.net` o `.local`, así que no uses nombres cortos (`http://my-laptop:4747`):

```sh
docent --peer laptop=http://my-laptop.tailxxxx.ts.net:4747
```

```json
{"peers":{"laptop":"http://my-laptop.tailxxxx.ts.net:4747"}}
```

En la computadora que muestra sus sesiones, también puedes definir `{"host":"tailscale"}`. La opción **Permitir acceso por la dirección de Tailscale** en Ajustes > Dispositivos abre y cierra ese mismo acceso sin reiniciar el servidor, y su estado, activado o desactivado, se guarda como `tailscale` en config.json. Docent lee la transcripción y los eventos en vivo de la sesión remota y prepara la respuesta con **la herramienta de IA de tu computadora**. Las preguntas y respuestas remotas no se combinan automáticamente, porque no hay forma de confirmar que el perfil sea de la misma persona. Lo más seguro es mantener la misma versión de Docent en ambas computadoras.

La **Info de la sesión** de otra computadora muestra una línea "SSH" (por ejemplo, `ssh book`). Para eso, busca en el archivo `~/.ssh/config` de tu computadora un alias `Host` que apunte a la misma computadora que esa dirección. Se considera que dos direcciones son de la misma computadora cuando los nombres coinciden o llevan a la misma IP. Solo se muestra el alias, no el nombre de usuario, la clave ni el puerto. Si ningún alias coincide o falta ssh, la línea no aparece. El resultado se recuerda durante 10 minutos (ADR 0067).

## Bot de Telegram

Recibe las tarjetas nuevas como notificaciones y pregúntale a Docent desde Telegram en tu celular (ADR 0076). Crea un bot solo para esto, dale su token a la computadora que ejecuta el servidor y vincúlalo. La configuración, los comandos y lo que se envía a los servidores de Telegram están en [docs/telegram.en.md](docs/telegram.en.md).

<a id="data-and-privacy"></a>

## Datos y privacidad

- Las sesiones originales se leen de las carpetas donde las herramientas de IA guardan sus registros en cada computadora (`~/.omp`, `~/.claude`, `~/.codex`, `~/.gemini`, `~/.pi`). Las preguntas y respuestas nuevas, la memoria de aprendizaje y los favoritos se guardan de forma predeterminada en `~/.docent/learning.json` en tu computadora. Las explicaciones del diccionario se guardan en `glossary.json`, en la misma carpeta. El archivo anterior, `questions.jsonl`, es de solo lectura y se usa como historial de preguntas y respuestas del perfil predeterminado. Un perfil no es un inicio de sesión.
- Para escribir una explicación, Docent envía al modelo el registro de la sesión sobre la que preguntas, pasajes relacionados de hasta 6 sesiones recientes del mismo proyecto en esta computadora y parte de los archivos que cambió la IA (puedes desactivarlo en Ajustes > Docent). El modelo es el que elegiste en los ajustes o el de esa sesión.
- Para los resúmenes de una línea de la Vista general, se envían a un modelo parte del último mensaje de la IA y cualquier pregunta que espere tu respuesta. En automático, solo se usa un modelo de la empresa que esa sesión ya usaba. Si eliges un modelo, se envían a ese (ADR 0165). Si dejas que Jev o Gemini Decision 2 clasifique los pendientes, parte del último mensaje de la IA se envía a esa empresa aunque los resúmenes estén desactivados (ADR 0167). Cambia todo esto en Ajustes > Docent.
- Para seguir viendo las sesiones que borró una herramienta de IA, activa **Seguir viendo sesiones borradas** en Ajustes > Sesiones (ADR 0161).
- Los resúmenes de tarjetas, las preguntas y las respuestas se envían a los servidores de Telegram solo si activas el bot de Telegram (`DOCENT_TELEGRAM_TOKEN`). El token se queda en una variable de entorno o en el almacén de secretos del sistema operativo, y nunca se escribe en un archivo.
- La computadora abre una conexión saliente al servidor de retransmisión solo si activas Conexión del celular. Ese servidor reenvía contenido cifrado sin leerlo ni guardarlo, y solo ve datos de la conexión, como direcciones y horas.
- De forma predeterminada, la app solo acepta conexiones en `127.0.0.1`. **No hay autenticación**, así que usa `--host tailscale` solo en una red privada de confianza y nunca la expongas con Tailscale Funnel ni servicios similares. Al ver una sesión remota, el contenido de la transcripción pasa entre las dos computadoras.
- `DOCENT_HOME` cambia la carpeta de datos de Docent. `DOCENT_PORT`, `DOCENT_HOST` y `DOCENT_PEERS` definen el puerto, el host y las otras computadoras, y `OMP_BIN`, `CLAUDE_BIN` y `CODEX_BIN` definen el ejecutable de cada herramienta. Si `OMP_BIN` es un archivo `.js`, `.mjs` o `.cjs`, se ejecuta con `DOCENT_NODE` o con el `node` que está en PATH (el punto de entrada JS de un omp instalado con npm, ADR 0062). `TYPESAFE_API_KEY` (Jev) y `GEMINI_API_KEY` (Gemini) son opcionales. También puedes guardarlas en el almacén de secretos del sistema operativo con `docent secret set jev`, `docent secret set gemini` o desde la pantalla de ajustes. Nunca escribas secretos en un archivo de configuración.
- No modifiques la misma carpeta de datos desde varios servidores a la vez. Elegir un perfil en esta app no es un control de acceso, y no hay ninguna función de autenticación para exponerla fuera de tu red.

Para conocer el modelo de seguridad y cómo reportar una vulnerabilidad, consulta [SECURITY.md](SECURITY.md).

<a id="development"></a>

## Desarrollo

```sh
cargo build --release -p docent   # target/release/docent
cargo test --workspace
npm ci
npm run build                     # Genera los recursos web en app/assets/
DOCENT_HOME=/tmp/docent-dev cargo run -p docent -- --no-open --port 4803
node --test tests/*.test.mjs app/*.test.mjs
```

La compilación genera localmente los recursos de visualización de React y Streamdown. El paquete de la versión publicada incluye esos recursos, así que no se necesita una CDN para usar la app. Las reglas centrales de explicación están en [prompt/docent.md](prompt/docent.md) y [prompt/lang/](prompt/lang/), el diseño está en [docs/architecture.md](docs/architecture.md) y el historial de decisiones está en [docs/decisions/](docs/decisions/). Para saber cómo contribuir, consulta [CONTRIBUTING.md](CONTRIBUTING.md). La documentación de desarrollo se mantiene en coreano.

## Licencia

El código tiene licencia [MIT](LICENSE) (`Copyright (c) 2026 foxion37`). La fuente Pretendard incluida tiene la licencia SIL Open Font License 1.1, y su aviso está en [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
