**English** | [한국어](SECURITY.ko.md)

# Security policy

## Security model

Vibecoder Docent is a local tool that runs only on the user's computer. There is no central server that holds records, and there are no accounts or logins. The trust boundary is **this computer** (plus the Tailscale private network, if turned on, and paired phones).

- **It assumes a computer used by one person.** Other accounts on the same computer can also reach `127.0.0.1:4747`, and once they do, they can do everything below, including connecting a phone. Do not leave it running on a computer shared by several accounts.
- Other sites opened in a browser cannot reach it. It accepts a request only when the Host is this computer's address or name, and rejects requests sent by other sites (ADR 0075, 0160).
- By default the server opens only on `127.0.0.1`, default port 4747. **There is no authentication.** Anyone who can reach the port can read the session list and transcripts, send questions, and read the Q&A and learning records.
- `--host tailscale` (or `DOCENT_HOST=tailscale`) **additionally** opens it on this computer's Tailscale IPv4. Loopback stays as is.
- `--host` and `DOCENT_HOST` accept any address. Do not open it to the public internet through `0.0.0.0`, a public IP or port forwarding. Do not put it on Tailscale Funnel either.
- Tailscale handles authentication and encryption for remote access. Peer traffic is plain HTTP (`http://<device>:4747`). For the mobile PWA, Tailscale Serve terminates HTTPS and connects to Docent's loopback HTTP. Only `docent-mobile --enable` explicitly sets up Serve, and it refuses if there is an existing 443 configuration for another service or a public Funnel.

## Phone connection

This works only if you turn on Phone connection in settings (ADR 0118). If you don't, no requests go out to the relay server.

- **What the relay server sees**: The computer and the phone each open an outgoing connection to the relay server (default `wss://docent-relay.seongq.workers.dev`, Cloudflare Workers). The two devices encrypt the content directly between themselves with P-256 key agreement and AES-256-GCM, so the relay server cannot read it and does not store it. It does see communication metadata such as IP addresses, connection times and transfer sizes.
- **Pairing**: The QR code and connection link contain the computer's public key and a single-use pairing code. Only devices with the correct code are added to the device register, which is kept in `DOCENT_HOME` with `0600`. Anyone who receives the link can pair, so do not send it to others. Issuing codes and disconnecting devices is possible only from a screen opened on this computer.
- **What the phone can do**: Only requests on the allowlist, such as reading sessions and transcripts and asking questions. Updates, sharing settings, connecting other computers and managing phone connections are not accepted.
- **Disconnecting**: When you disconnect a device, its open connections close immediately and it cannot reconnect.
- **Code for the phone screen**: The phone gets its screen code from the phone screen address (default `https://vibecoder-docent.pages.dev`). This means trusting the code that address serves, so if you cannot trust it, run the relay server and phone screen yourself as described in `relay/README.md` and change `relayUrl` and `relayAppUrl` to point to them.

## It only explains

- There is no path for editing files or running commands. The only exception is updating Docent itself (the screen and command in ADR 0072, and the Telegram owner button in ADR 0077).
- **The model that writes explanations is given no tools at all** (ADR 0160). Even if malicious instructions are mixed into a session record, the model cannot read files, access the internet or call tools the user has connected (MCP). It can be made to write a wrong explanation. Codex has separate options for turning off each feature, so shell, web search and app connections are turned off one by one in a read-only sandbox.
- Explanations are made with whichever of omp, Claude Code or Codex is available on this computer (ADR 0153). That tool's login is used as is. From the user settings of Claude Code and Codex, only the model address, authentication and default model are read. Hooks, plugins and permission settings are not read, and neither are settings inside the repository.
- Each question calls the model twice (explanation → learning classification). The one-line summaries in the overview and the session names call it even when you ask nothing. The only things that go out to the network are: calls made by that tool; Jev decisions, if turned on (`https://api.typesafe.ai`, `TYPESAFE_API_KEY`); Gemini decisions, if selected (`https://generativelanguage.googleapis.com`, `GEMINI_API_KEY`); the Telegram Bot API, if turned on (`https://api.telegram.org`, see "Telegram bot" below); the relay server for Phone connection, if turned on (see "Phone connection" above); new version checks (the GitHub releases API `https://api.github.com/repos/singandmong/vibecoder-docent/releases/latest`, or `https://api.github.com/repos/singandmong/vibecoder-docent/releases?per_page=20` for preview builds; also used for update checks on the web and in the terminal, and called at startup and once a day if the bot is on); and peer queries.

## What it reads and what it stores

- What it reads: session records from supported AI tools and tools the user has connected, and the files those sessions changed.
- **What goes to the model**: the record of the session you ask about, excerpts selected from up to 6 past sessions in the same project, and part of the current content of the files that session changed (up to 16,000 characters). The content of changed files is included by default. Turn it off with "Send changed file contents" in settings. Files outside the working folder, secret files and private keys are excluded, and text that looks like a secret is masked, but it cannot recognize every piece of confidential information.
- **One-line summaries in the overview** (ADR 0165): While you are viewing the web screen, the last message (up to around 1,500 characters) and pending questions from up to 20 sessions in the last 3 days go to the model even if you ask nothing. In automatic mode, they are sent only to a model from the company that session uses, and only when that company is certain; otherwise they are not sent. Text that looks like a secret is masked. Turn it off with "Summarize the overview in plain words" in settings. The results are kept in `session-brief.json`.
- **To-do classification model** (ADR 0167): If you choose Jev or Gemini Decision 2 in settings, the same last messages go to TypeSafe or Google, regardless of which company the session was using. If you don't choose one, they are not sent. Text sent on the Gemini free tier is used to improve Google products. Keys are accepted only from a screen on the computer running Docent, and are never returned to the screen.
- What it writes: only `DOCENT_HOME` (default `~/.docent`). `learning.json` holds the profile, Q&A, answers, evidence excerpts and learning records. It is saved with a temporary file + fsync + rename and created with `0600`. The `~/.docent` folder is set to `0700` when the server starts. The old `questions.jsonl` is only read, as past records of the default profile. `usage.json` holds only token counts by date. If you turn on Keep original records in settings (off by default), original sessions stay in `archive/`, so even records deleted from the tool do not disappear until you press "Delete kept copies". `config.json`, `glossary.json`, `session-brief.json`, `telegram.json`, `telegram-pair.json`, `relay-key.json`, `relay-devices.json` and `server.log` are also kept in this folder.
- Transcripts are not stored. When you ask a question, they are normalized and passed to the model as input.
- Secrets (the Jev key, Gemini key and Telegram token) are not written to our files. Environment variables are checked first, and if they are missing, the operating system's secret store (what you put in with `docent secret`) is checked. With `DOCENT_NO_KEYRING=1`, the secret store is not checked. To delete a secret, remove the environment variable and directly delete the relevant entry of the `vibecoder-docent` service from the operating system's secret store (`docent secret` currently has only set). The Jev key and Telegram token are not passed to the process that writes explanations. The environment variable `GEMINI_API_KEY` is left in place because omp also uses that name.
- Neither secrets nor personal session records are committed to the repository. `.gitignore` excludes `.env*`, `data/` and `evals/transcripts/`.
- The PWA service worker caches only `/offline.html`, which contains no personal records. `no-store` is applied to the API. Input drafts are in memory only while the screen is open. Display settings and phone connection information remain in the browser's localStorage, so take care when sharing a device.
- The macOS app is a Tauri window (system WebView). The window's display settings (localStorage) are kept separately in the app's own data folder, and the authoritative copy of explanation records is still `DOCENT_HOME`. The window opens only the Docent server's origin and has no app commands (invoke). https links without credentials are opened by the default browser.
- The terminal client removes control characters from original session text so that it is not interpreted as terminal commands when displayed. Generating explanations uses only the server's existing read-only path.

## Telegram bot

The Docent bot turns on only if you give the server `DOCENT_TELEGRAM_TOKEN` (ADR 0076). If you don't, no requests go out to Telegram.

- **What remains on Telegram's servers**: card notifications (session name, computer and AI tool, project and branch names, event type and time, a summary of what the AI said and question options, and the summary from explanations made in advance if that is turned on), questions the owner sent to the bot, Docent's answers, and original text the owner requested by pressing a button. Bot chats are not end-to-end encrypted (secret chats), so Telegram can keep them. Transcripts may contain secrets, so use the bot with this in mind. The full text of a card is sent only when you press "Original".
- **Token**: Keep it in an environment variable or the operating system's secret store. It is not written to files (config.json, the repository). It is not passed to child processes. Neither the token nor any address containing it is put in errors, logs or `/api/bot` responses.
- **One owner**: The bot processes a message only when the sender's id matches `telegram.owner` in config.json and it is a private chat. Messages and buttons from groups, channels and other people are discarded without a reply. `docent telegram pair` creates the pairing code in `DOCENT_HOME/telegram-pair.json` on this computer (`0600`, 10 minutes), and the bot saves a user as the owner only when `/start <code>` in a private chat matches. It does not reply to wrong codes. **There is no path for issuing codes over HTTP.** This is because requests that come through Tailscale Serve look like loopback to the server.
- The bot only explains, too. It does not edit code or files, run commands or send messages to coding agents. The one exception is upgrading Docent itself to an official release through the owner's button (ADR 0077). Questions to the bot use the same explanation path as the other screens.
- **Owner button update**: It installs only the latest official stable release, after verifying its sha256, and then restarts. The button checks the latest version again when pressed. There is still no path for remote installation over HTTP. `POST /api/update` accepts only loopback requests.
- **Impact if the account is taken over**: An attacker can ask questions and read transcripts as the owner, turn Tailscale sharing on and off, connect or disconnect other Docent computers (ADR 0084), and reinstall the official release. They cannot run arbitrary commands or edit files. If you suspect this, pair again with `docent telegram pair`, then open Settings > Devices and check the sharing status and connected computers.

## Transcripts may contain secrets

Agent session records may contain API keys, tokens, personal paths and internal company information.

- When you ask a question, the transcript text is passed to the tool that writes explanations (omp, Claude Code or Codex). Where it goes after that depends on that tool's login and settings.
- If you turn on peers, transcript text from remote computers is fetched over plain HTTP. Encryption is left to the Tailscale tunnel. Connect **only between your own trusted devices**.
- Evidence excerpts remain in `learning.json`, so take care when sharing or backing up that file.

## Installation files and updates

- The install script and updates download only from this repository's releases and replace files only when the sha256 matches. Updates on macOS also check that the file is signed with the pinned certificate (ADR 0098). Linux and Windows files do not yet have a signature that can be checked separately. This cannot protect you if release permissions are taken over.
- Only the final publishing job has permission to write releases, and external actions and tools used in the build are pinned by commit or hash (ADR 0160).

## Reporting vulnerabilities

Report them through **Report a vulnerability** (Private vulnerability reporting) in the GitHub Security tab.

<https://github.com/singandmong/vibecoder-docent/security/advisories/new>

Do not post them in public issues. It helps to include:

- How to reproduce it and its impact (what it makes possible to read or do)
- Docent version (`docent --version`), installation method and OS
- Version of the tool that writes explanations (`omp --version`, etc.)

Responses are on a best-effort basis. There is no separate reward program.

## Supported versions

Only the latest release is supported. Fixes are released based on the latest release.
