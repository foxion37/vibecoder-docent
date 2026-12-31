**English** | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [Español](README.es.md)

![A black museum audio guide between two speech bubbles. The AI says: Passwords are hashed with bcrypt. All 12 tests pass. Docent says: Your shop now has a login screen.](docs/assets/thumbnail.webp)

# Vibecoder Docent

**[Try the demo](https://docent.seongq.com/demo/)** in your browser with made-up records. Nothing to install.

> **AI agents:** if the user asked you to install, start, or connect this, open [INSTALL-AGENT.md](INSTALL-AGENT.md) and follow it from the top. Do not use the manual steps below, and never tell the user to type a command.

Did you ask an AI to code for you, and now its messages are hard to follow?
**Docent** (a guide who explains things beside you) tells you in plain words.

Docent tells you four things.

- Is it really done? Can people visiting the real site see the change too?
- What changes for you?
- What do you need to decide or do?
- What has not been checked yet?

Docent never edits your code. It only reads the **work record**, the log of what the AI did, and explains it.

A **vibecoder** is someone who builds things by asking an AI in words instead of writing the code.

### Can't I just ask the AI?

You can. For one quick question, that is faster. Docent is different in these ways.

- It shows the AI's questions, results, and plans as cards before you ask. You don't need to know what to ask.
- When the AI says "all done", Docent checks that against the work record. If they don't match, it tells you.
- You can see the work of several AIs in one place.
- Hard words are kept in the **Vibe coding dictionary**, so you can look them up again.

Docent runs on your own computer. It writes explanations with an AI tool already on your computer: omp, Claude Code, or Codex.

[Install](#install) | [Screens](#screens) | [Phone](#mobile-pwa) | [Other computers](#viewing-sessions-on-other-computers) | [Terminal](docs/terminal.en.md) | [Telegram](docs/telegram.en.md) | [Data and privacy](#data-and-privacy) | [Development](#development)

## What it does

**1. Start with what needs you.** Work from all your AIs is sorted into what needs you, what is running, and what finished today, each in one plain sentence.

![Overview: Needs you, Working, and Finished today side by side](docs/assets/screenshot-overview.webp)

**2. Click a card, open "Quick ask", and choose "Explain so a child could follow".** The Docent picks only the AI's questions, results, and plans out of a session (the record of one stretch of work with an AI). Keep asking things like "Why did you do it this way?" or "What does this option mean?". Delete commands that are hard to undo get their own alert.

![A work card opened next to the AI's original message and the Docent's plain explanation](docs/assets/screenshot-workspace.webp)

**3. Check from your phone.** Scan a QR code to open the Docent on your computer from your phone. [How to connect](#phone-connection-qr)

![Overview, work cards, and chat on a phone](docs/assets/screenshot-mobile.webp)

All screenshots use a **made-up work record**, not a real user session.

## Requirements

- macOS, Linux (x86_64, arm64), Windows (x86_64). Node.js is not needed.
- One AI tool to write explanations: [omp](https://omp.sh), Claude Code, or Codex, installed and signed in. The Docent uses omp first, and falls back to Claude Code or Codex when omp is missing or does not start (ADR 0153).
- Sessions from Claude Code, Codex CLI, Antigravity (IDE and the `agy` CLI), Gemini CLI, and pi are optional. Any readable session shows up in the list next to omp sessions. Old Antigravity conversations without a body file appear in the list only (ADR 0086). You choose the explaining model in settings: with omp, from the providers you are signed in to there (Anthropic, OpenAI Codex, GLM (zai), and others); otherwise from Claude Code and Codex models.
- Any other agent can be connected too. See [Connect another agent](#connect-another-agent).
- Automatic picking of new questions, results, and plans uses Jev when the optional `TYPESAFE_API_KEY` is set. Without a key, the Docent shows questions sent through the question tool and the last answer the AI leaves at the end of each turn as result cards (ADR 0087), and manual questions keep working.

## Install

### Let your agent do it

Send one line to an AI that runs on your computer (Claude Code, the Claude app, Codex, Cursor, omp, and so on). It installs the Docent, starts it, and opens the screen. It asks one thing, whether to start the Docent when the computer starts, and the only thing you do yourself is sign in to your AI tool (ADR 0159).

```text
Read https://github.com/foxion37/vibecoder-docent/blob/main/INSTALL-AGENT.md, install Vibecoder Docent for me, and connect my AI tools
```

When it is done, the **Connect AI agents** screen opens. If the AI you use is listed, pick a recent piece of work and look at it right away.

The agent guide is [INSTALL-AGENT.md](INSTALL-AGENT.md), written for AI agents and mostly in Korean. Check the install any time with `docent doctor`. Add `--probe` to call a model once and confirm the sign-in, and `--json` for machine-readable output (ADR 0041).

### Install yourself

On macOS and Linux, one line in a terminal:

```sh
curl -fsSL https://github.com/foxion37/vibecoder-docent/releases/latest/download/install.sh | sh
```

On Windows, run this in PowerShell:

```powershell
irm https://github.com/foxion37/vibecoder-docent/releases/latest/download/install.ps1 | iex
```

On macOS you can also install the app from `Vibecoder-Docent-<version>-macos-universal.dmg`. If macOS blocks it the first time, press **System Settings > Privacy & Security > Open Anyway** (see [macOS app](#macos-app)).

The install script downloads the `docent-<version>-<target>.tar.gz` (`.zip` on Windows) for your OS and CPU, and installs only if it matches `SHA256SUMS` from the same release. If it does not match, nothing is installed. The install location is `~/.local/bin` on macOS and Linux and `%LOCALAPPDATA%\Programs\docent` on Windows, and the `docent-tui` and `docent-mobile` commands are created too. If the folder is not on your PATH, the script prints the line to add and does not edit any config file. When it finishes, run `docent setup` for first-time setup. Environment variables change the behavior:

| Variable | Meaning |
| --- | --- |
| `DOCENT_VERSION` | Version to download, for example `1.0.0`. Defaults to the release the script belongs to |
| `DOCENT_INSTALL_DIR` | Install folder |
| `DOCENT_RELEASE_BASE` | Address to download files from (for testing) |
| `DOCENT_SETUP=yes` | Also run `docent setup --yes` after installing |

To remove it, use `docent uninstall` (add `--purge` to also delete the records in `~/.docent`).

## Connect another agent

The Docent can also list and explain sessions of agents it does not read on its own (ADR 0155). Press **Connect** next to a found tool in **Settings > AI agents** (ADR 0156). For an agent not listed there, type its name under **Connect another agent**, press **Copy request**, and paste it to your AI. It does the connecting (ADR 0159).

In a terminal, give the command that starts the tool over ACP (the open Agent Client Protocol), or a rule that says which field of its record files is what:

```sh
docent agent list                          # connected agents, and ones found on this computer
docent agent add my-agent -- my-agent acp  # starts it, tries to read, saves only if that works
docent agent add my-agent --files rule.json  # reads its record files (JSON, JSONL) by the rule, saves only if that works
docent agent test my-agent                 # checks again. If it shows 0 sessions, run it in the project folder you worked in
docent agent remove my-agent               # removes the connection only
```

The Docent only reads: it never gives the tool work or calls a model through it. Section 5 of [INSTALL-AGENT.md](INSTALL-AGENT.md) (also printed by `docent guide`) shows how to write a rule. Tools that keep their records in a database, in Markdown, or encrypted cannot be read yet.

## Updates

New versions come from GitHub Releases. From any screen, the server downloads the file, checks its sha256, installs it where the current copy lives, and restarts with the new file (ADR 0072).

- Web and PWA: Settings > General > **Updates**: "Check for updates". When there is a new version, the button becomes "Update to new version". When the server is newer than the page, an "Update to new version" button appears at the bottom left (it reloads the page).
- Terminal: `/update` reopens this terminal in the same session on the new version after installing. If the server changed first, use `/restart`.
- CLI: `docent update` (`docent update --check` only checks).
- macOS app: **Check for Updates…** in the app menu. The app downloads the DMG, checks sha256, signature, and version, quits itself, swaps the bundle, and reopens (ADR 0081).
- Telegram bot: announces each new version once. Send /update to check now. Press [Install and restart] to update the Docent on the computer running the bot. The bot reports the new version after restarting (ADR 0077).

Installing works only from a page opened at `127.0.0.1` on the computer running the server, or from a command there. The Telegram bot is the exception: its owner can press the button to update the Docent on the computer running the bot (ADR 0077). Other devices (a phone over Tailscale, for example) only see the new version notice. A Docent installed with the install command or `docent update` can upgrade from the screen. A binary you built from the repository is replaced by building again. The macOS app upgrades from its app menu. When a release changes the omp extension, run `docent install-omp` again as the CHANGELOG says.

## Run

```sh
docent
```

The default address is `http://127.0.0.1:4747`. If a server is already running, it only opens the browser instead of starting another. To stop it, interrupt the terminal you started it in.

To avoid holding the terminal, start it in the background. The server keeps running after you close the terminal or the agent's command ends. Output goes to `~/.docent/server.log`.

```sh
docent start   # start in the background and wait until it responds. Leaves a running server alone
docent stop    # stop a server started in the background
```

`docent start` also takes the options below (`--port`, `--host`, `--peer`). Stop it with `docent stop` (ADR 0058). A server started over SSH on Windows may stop when the SSH connection ends, so start it on that computer directly.

| Option | Use |
| --- | --- |
| `--no-open` | Do not open the browser automatically. |
| `--port N` | Set the web app port. |
| `--host tailscale` | Also listen on this computer's Tailscale address, in addition to the local address. You can also give an address. |
| `--peer name=URL` | Add another computer's Docent sessions to the list. Repeatable. |
| `--version`, `--help` | Show the version or usage. |

## Language

The Docent works in English, Korean, Simplified Chinese, Japanese, and Spanish (en, ko, zh-CN, ja, es). Pick it in one place and the web (including the PWA and the macOS app), the terminal, Telegram, the CLI, and the Docent's explanations all follow.

- On the computer running the Docent: Settings > General > **Language**. The terminal `$` settings and Telegram `/settings` have a Language button too.
- The CLI prints in the language saved in `~/.docent/config.json` (`language`). If no language is saved and `learning.json` exists (you used the Docent before languages were added), it uses Korean. Otherwise it uses the OS language, or English when that language is not supported. On macOS it reads the system language list, so changing `LANG` alone has no effect.
- A phone connected by QR opens in the phone's language and switches to the computer's language once connected.
- Saved explanations and glossaries stay in the language they were made in. After you change the language, the next explanation uses the new one.
- The Korean command names in the terminal and Telegram (`/업데이트`, `/세션`, and so on) work in every language.
- Run `docent install-omp` again to change the language of the `/docent` command inside omp.

## Mobile PWA

On a phone, connect to the Docent on your computer. The phone does not run omp itself, so the computer must be on. With the same server address and profile, you pick up the web app's Q&A as it is.

### Phone connection (QR)

1. On the computer, open **Settings > Devices > Phone connection** in the Docent and turn on **Accept phone connections through the relay server**.
2. Scan the QR code with the phone's camera. The page that opens pairs with the computer and works right away.

No login, account, Tailscale, or extra app is needed. The computer and the phone each open an outbound connection to a relay server, and the content is encrypted so that only the two devices can read it. Records and learning memory stay on the computer. Paired devices can be disconnected one by one from the same card (ADR 0118).

- To use it often, choose **Add to Home Screen** in the browser menu. On iPhone, Safari tabs and home screen apps keep separate storage, so the home screen app pairs once more. Make a **new code** on the computer, move the link from **Copy pairing link** to the iPhone (Universal Clipboard, a note, a messenger), and paste it in the app.
- The QR code and the pairing link contain the pairing code. Do not send them to anyone else.
- The default relay server is `wss://docent-relay.seongq.workers.dev` and the phone page is `https://vibecoder-docent.pages.dev`. To use your own, set the `DOCENT_RELAY_URL` and `DOCENT_RELAY_APP_URL` environment variables or `relayUrl` and `relayAppUrl` in `~/.docent/config.json` ([relay/README.md](relay/README.md)).

### Connect over Tailscale

```sh
# Computer: start the Docent first
docent --no-open

# Another terminal: check the private HTTPS connection
docent-mobile

# Run only when you decide to enable sharing
docent-mobile --enable
```

Install Tailscale on the computer and the phone and join the same trusted private network. Open the HTTPS address the command prints in iPhone Safari or Android Chrome, then choose **Add to Home Screen** in the share menu or **Install app** in the browser. Tailscale may ask you to approve HTTPS certificates the first time. If the CLI is not on the default PATH, set `TAILSCALE_BIN` to its path. Use `--port N` for another port.

- `docent-mobile` only reads status by default. Only `--enable` sets up Tailscale Serve. It never overwrites an HTTPS 443 setup used by another service and refuses if public Funnel is on.
- Turn sharing off with `tailscale serve --https=443 off`. The web app's **Allow access through the Tailscale address** switch is an HTTP IPv4 listener setting and does not turn Serve's HTTPS sharing on or off.
- At 760px and below you go one screen at a time: **Project > Sessions > Work > Chat**. Tap the title at the top to see the earlier steps and go back, tap the logo for the Overview, or use the phone's back gesture to go up one step. On mobile, Enter in the input box adds a line break, and you send with the send button.
- When the connection drops, an offline screen appears (in your language). The service worker stores only the offline notice, never transcripts or Q&A. A draft you are typing lasts only while the page is open.
- Installing on mobile needs HTTPS. Do not expose it to the public internet. A profile is not a login, and access on the private network should be limited to devices you trust.

## Terminal

You can see the same work and chats in a terminal. Run `docent-tui` while the server is on, or `docent herdr` to start the server too. Layout, commands, and shortcuts are in [docs/terminal.en.md](docs/terminal.en.md).

## macOS app

Works on macOS 14.5 and later. Every release uploads `Vibecoder-Docent-<version>-macos-universal.dmg` (Apple Silicon and Intel) to GitHub Releases. Download it, open it, and move `Vibecoder Docent.app` into the Applications folder.

The app is a Tauri window (system WebView) that connects to the Docent server on the same computer (`127.0.0.1:4747`). If there is no server, it registers and starts a login service using the `docent` inside the app. Quitting the app leaves the server running. Node.js is not needed, and **one AI tool (omp, Claude Code, or Codex) must be installed and signed in**.

Later updates use **Check for Updates…** in the app menu. The downloaded DMG is installed only after its sha256, code signature, bundle identifier, and version are checked; the app quits, swaps itself, and reopens. If the folder holding the app is not writable, nothing is replaced and the release page is shown. The install log is kept at `~/Library/Logs/Vibecoder Docent/update.log`. The 0.x app has no feature to pick this DMG, so download the DMG once from the release page and replace it by hand (ADR 0072, 0073, 0081, 0089).

The app is signed with a self-signed certificate and is not Apple notarized. If macOS blocks it the first time, close the message and press **Open Anyway** at the bottom of **System Settings > Privacy & Security**, or run this in a terminal. The signing certificate is the same for every version, so folder access you allowed once stays after updates (coming from 1.0.0 or earlier asks once more, ADR 0098). Keychain access may be asked again after an update.

```sh
xattr -dr com.apple.quarantine "/Applications/Vibecoder Docent.app"
```

Picture-in-Picture is not supported in the app window. Choose "Open in Browser" in the app menu to open the Docent in your default browser.

You can also build it yourself. You need Rust (rustup) and Node.js, and for a universal Apple Silicon and Intel build run `rustup target add aarch64-apple-darwin x86_64-apple-darwin` first.

```sh
npm ci
npm run build:macos
open "dist/Vibecoder Docent.app"
```

- A healthy Docent server on the same local port is reused.
- The app follows `DOCENT_HOME` and `DOCENT_PORT` (otherwise `port` in `config.json`, otherwise 4747). The server finds the omp location.
- A local build is an ad-hoc signed app. Set `DOCENT_CODESIGN_IDENTITY` (and `DOCENT_CODESIGN_KEYCHAIN` if needed) to sign with that certificate. Releases are signed by CI with a fixed self-signed certificate (ADR 0098). Apple Developer ID signing and notarization are not done.

## Screens

| Area | What it does |
| --- | --- |
| Overview | The first screen. Three overlapping sheets show what needs you (Choose, Reply, Check), what is running, and what finished today, each in one plain sentence. Group running work by project, device, or AI agent, and in **Needs you**, click the check mark (**I did this**) to clear something you already did. Click the logo to come back at any time. The sentence and the Choose, Reply, Check label come from the cheapest model of the company that work already uses. Turn it off or change the model in **Settings > Docent**. You can also let Jev or Gemini Decision 2 do only the sorting (ADR 0165, 0166, 0167). |
| Projects and sessions | Click a project and its card stays at the top while its session list slides up. Sessions from omp, Claude Code, Codex CLI, Antigravity, Gemini CLI, and pi all appear. One button above the list (**List settings**) holds device, sort, period, **In progress only**, hide ended sessions, and show automated runs, and search looks everywhere. Pin a session to the top or rename it, and choose the card style and items in **Settings > Sessions** (ADR 0079, 0085, 0149, 0166). |
| Work | Shows the AI's questions, results, and plans, plus alerts such as delete commands, as cards. Click a card to open its chat. Choose the order (newest or oldest first) and the text preview in **Settings > Work**, and drag the right edge to change the width. |
| Chat per card | Keep asking about the selected card. The first message of the chat shows the whole AI output of that card. It is a continuing chat that remembers earlier Q&A, and if a question points at another card it offers to move to that card's chat. Questions unrelated to a card stay in the **whole-session chat**. An answer re-explained with an explanation style in the whole-session chat also stays there. A chat whose card dropped out of Work opens from the shortcut at the top of the whole-session chat. Answers appear as they stream, conclusion first, with the details folded. |
| Input box | **Enter** sends, **Shift+Enter** adds a line break. A line starting with `- ` becomes a bullet and `1. ` a numbered paragraph, and Shift+Enter continues the next item. |
| While explaining | **Esc** or the stop button stops the explanation and returns the sent text to the input box. **Enter** queues the next question (editable and deletable), and **⌘Enter** or **Correct now** stops the running explanation and re-explains with your correction. |
| Quick ask | Choosing an explanation style asks right away, without pressing Enter. Text you were typing stays in the input box, and the 10-second explanation means the *reading amount*, not the generation time. |
| Favorites | Click the star on a work card to save it. When there are favorites, the **Favorite n** button in the Work title row shows only those. |
| Vibe coding dictionary | Find words collected from Q&A in the **Terms**, **My questions**, and **Folders** tabs. Click a term for its plain meaning, how the AI says it, what it means for you, and what it is easy to mix up with. Starred work gathers in the Folders tab. For old Q&A, press **Pick out terms** when you want. |
| Settings | Seven tabs: **General** (language, text size, light or dark, color theme, updates), **Docent** (explaining model, depth, automatic explanations, model for short summaries, tokens used), **Sessions** (list, cards, keeping original records), **Work** (cards, order), **Chat** (width, order), **AI agents** (connections), and **Devices** (phone, other computers, Tailscale). |

![Vibe coding dictionary with terms from made-up Q&A and the plain meaning of "callback URL"](docs/assets/screenshot-review.webp)

The feature that prepares easy explanations of important new events in advance (pre-explanation) is off for new installs and newly created profiles. Turn it on with **Explain key items automatically** in Settings > Docent or **Auto explain** in the terminal `$` settings. Profiles you already used keep their on or off setting (ADR 0063). While on, once you open a session the Docent watches it for 12 hours and prepares even if you close the tab. It runs up to two at a time per profile, at most 5 every 10 minutes, and questions you ask directly come first. Model calls cost time and money, and earlier events are not pre-explained. The omp the Docent calls does not use your memory or extension settings. Settings > Docent shows the tokens the Docent used today, in 7 days, and in 30 days.

The Docent model is chosen per profile. **The default is "Session's model".** If you pick no model, explanation and learning classification use the model the explained session last used (the model noted in the work record: omp, Claude Code, Codex). If the record has no model or it does not match exactly one available model, the default model explains, and the answer's meta line and the settings screen say so. A model you pick takes priority over the session's model, and if it fails to run, no other model is substituted. The model of the original work session is never changed, and this applies only to new explanation requests (ADR 0016, 0069).

The **model scope** is a per-profile range of candidates to choose from. Once you set a scope, the model picker (the Docent tab in web settings, the terminal `$` settings) shows only the models in the scope and the one currently chosen. Set the scope in the terminal: choose "Set scope" in `$`, add models with Enter, and choose "Save scope" at the top. "Model scope" in the web Docent tab only lists the available models, and offers "Clear scope" when a scope is saved. Clearing the scope, or saving an empty one, shows all models. A scope only narrows the candidate list and does not change the model used for explanations.

**View original** opens only when the records the answer quoted can be confirmed. If a remote computer is off or the original changed, it shows the excerpt saved at that time and says so. The Docent must not state unknown reasons as fact, and it writes a request sentence for the responsible agent only when you want one.

## Viewing sessions on other computers

Run the Docent on both computers and connect them with a [Tailscale](https://tailscale.com) private network. On the computer that shows its sessions:

```sh
docent --host tailscale
```

On your computer, connect in the web app settings under the **Devices** tab, **Connect other computers**. Press **Find on Tailscale** to see the Tailscale devices running the Docent, and **Connect** attaches directly. You can also type the name and address yourself. The address can be a Tailscale device name (`my-mac`), the full name (`my-mac.tailxxxx.ts.net`), or `100.x.x.x`, and without a port it is 4747. Before attaching, it checks that the Docent there responds, and the sessions join the list without restarting the server. You can also see each computer's connection state (connected, version, session count, no response and why) there. Attaching and detaching work only from a page opened on the computer running the server (ADR 0080).

You can also attach with a command or write it in `~/.docent/config.json`. The receiving Docent accepts only IPs and `.ts.net` or `.local` names, so do not use short names (`http://my-laptop:4747`):

```sh
docent --peer laptop=http://my-laptop.tailxxxx.ts.net:4747
```

```json
{"peers":{"laptop":"http://my-laptop.tailxxxx.ts.net:4747"}}
```

On the computer that shows its sessions, you can also set `{"host":"tailscale"}`. Turning on **Allow access through the Tailscale address** in Settings > Devices opens and closes the same listener without restarting the server, and the on or off state is saved as `tailscale` in config.json. It reads the remote session's transcript and live events and builds the answer with **your computer's AI tool**. Remote Q&A records are not merged automatically because there is no way to confirm the profile is the same person. It is safer to keep both Docent versions the same.

The **Session info** of another computer's session shows an "SSH" line (for example `ssh book`). It looks in your computer's `~/.ssh/config` for a `Host` alias pointing at the same computer as that peer address. Addresses count as the same computer when the names match or they resolve to the same IP. Only the alias name is shown, not the user name, key, or port. If no alias matches or ssh is missing, the line is absent, and the result is remembered for 10 minutes (ADR 0067).

## Telegram bot

Get new cards as notifications and ask the Docent from Telegram on your phone (ADR 0076). Create a bot just for this, give its token to the computer running the server, and pair it. Setup, commands, and what goes to Telegram's servers are in [docs/telegram.en.md](docs/telegram.en.md).

## Data and privacy

- Original sessions are read from the folders where AI tools keep their records on each computer (`~/.omp`, `~/.claude`, `~/.codex`, `~/.gemini`, `~/.pi`). New Q&A, learning memory, and favorites are saved by default in `~/.docent/learning.json` on your computer. Dictionary explanations are kept in `glossary.json` in the same folder. The older `questions.jsonl` is read only, as the default profile's past Q&A. A profile is not a login.
- To write an explanation, Docent sends the model the record of the session you ask about, plus matching passages from up to 6 recent sessions of the same project on this computer, and part of the files the AI changed (turn this off in Settings > Docent). The model is the one chosen in settings, or the model of that session.
- For the one-line summaries in the Overview, part of the AI's last message and any question waiting for your answer go to a model. On automatic, it is only a model from the company that session already used. If you pick a model yourself, it goes to that one (ADR 0165). If you let Jev or Gemini Decision 2 sort to-dos, part of the AI's last message goes to that company even when the summaries are off (ADR 0167). Change all of this in Settings > Docent.
- To keep viewing sessions an AI tool has deleted, turn on **Keep deleted sessions viewable** in Settings > Sessions (ADR 0161).
- Card summaries, questions, and answers go to Telegram servers only when you turn on the Telegram bot (`DOCENT_TELEGRAM_TOKEN`). The token stays in an environment variable or the operating system's secret store and is never written to a file.
- The computer opens an outbound connection to the relay server only when you turn on Phone connection. The relay forwards encrypted content without reading or storing it, and sees only connection metadata such as addresses and times.
- The app listens only on `127.0.0.1` by default. **There is no authentication**, so use `--host tailscale` only on a trusted private network and never expose it with Tailscale Funnel or similar. Viewing a remote session passes the transcript contents between the two computers.
- `DOCENT_HOME` changes the Docent data folder. `DOCENT_PORT`, `DOCENT_HOST`, and `DOCENT_PEERS` set the port, host, and peers, and `OMP_BIN`, `CLAUDE_BIN`, and `CODEX_BIN` set each tool's executable. If `OMP_BIN` is a `.js`, `.mjs`, or `.cjs` file, it runs with `DOCENT_NODE`, or the `node` on PATH (the JS entry point of an npm-installed omp, ADR 0062). `TYPESAFE_API_KEY` (Jev) and `GEMINI_API_KEY` (Gemini) are optional. You can also put them in the operating system's secret store with `docent secret set jev`, `docent secret set gemini`, or from the settings screen. Never write secrets in a config file.
- Do not edit the same data folder from several servers at once. Choosing a profile in this app is not access control, and there is no authentication feature for exposing it externally.

For the security model and how to report a vulnerability, see [SECURITY.md](SECURITY.md).

## Development

```sh
cargo build --release -p docent   # target/release/docent
cargo test --workspace
npm ci
npm run build                     # web bundle in app/assets/
DOCENT_HOME=/tmp/docent-dev cargo run -p docent -- --no-open --port 4803
node --test tests/*.test.mjs app/*.test.mjs
```

The build produces the React and Streamdown display assets locally. The release package includes the assets, so no CDN is needed at run time. The core explanation rules are in [prompt/docent.md](prompt/docent.md) and [prompt/lang/](prompt/lang/), the design is in [docs/architecture.md](docs/architecture.md), and the decision history is in [docs/decisions/](docs/decisions/). For how to contribute, see [CONTRIBUTING.md](CONTRIBUTING.md). The development docs stay in Korean.

## License

The code is [MIT](LICENSE) (`Copyright (c) 2026 foxion37`). The bundled Pretendard font is under the SIL Open Font License 1.1 and is noticed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
