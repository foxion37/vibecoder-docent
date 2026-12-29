**English** | [한국어](CONTRIBUTING.ko.md)

# Contributing

If you find something to fix in Vibecoder Docent or have an idea for it, let us know through an issue or a PR. You can [report a bug](https://github.com/foxion37/vibecoder-docent/issues/new/choose) even if you don't know how to code. The rest of this page covers only what you need if you want to change the code.

## What you need

- Rust stable (edition 2024). The server, CLI, terminal UI and macOS app are all written in Rust.
- Node.js 24. It builds the UI bundle, and some tests run on Node. This is the same version CI uses.
- (Optional) [Bun](https://bun.sh). Used only when changing the relay server (`relay/`).
- (Optional) To get real explanations, install and log in to one of omp, Claude Code or Codex. The automated tests do not call a model.

## Start developing

```sh
npm ci
npm run build              # generate the UI bundle in app/assets/ (committed)
cargo build -p docent      # target/debug/docent
```

Use a separate storage folder and port for development. This leaves your real `~/.docent` and the Docent you have running (4747) untouched.

```sh
DOCENT_HOME=/tmp/docent-dev DOCENT_PEERS= cargo run -p docent -- --no-open --port 4803
```

Open `http://127.0.0.1:4803` in your browser. The UI files (`app/`) are embedded in the executable, so after changing them you need to rebuild and restart the server to see the changes.

Commit `app/assets/`. This is because Docent does not use a CDN at runtime (ADR 0015), and CI rebuilds the output and checks that it matches what was committed. Do not edit `app/assets/docent-markdown.js` by hand. Edit the source, such as `app/markdown.jsx`, then run `npm run build`.

Commonly used environment variables: `DOCENT_HOME`, `DOCENT_PORT`, `DOCENT_HOST`, `DOCENT_PEERS`, `OMP_BIN`, `CLAUDE_BIN`, `CODEX_BIN`. `DOCENT_LANGUAGE` is read only by the design check (`scripts/check-design.mjs`).

## Folders

| Folder | Contents |
| --- | --- |
| `crates/docent` | CLI |
| `crates/docent-server` | Local server and explanation generation |
| `crates/docent-core` | Shared rules and localization |
| `crates/docent-transcripts` | Reading work records from AI tools |
| `crates/docent-tui` | Terminal UI |
| `crates/docent-app` | macOS app |
| `app/` | Web UI and language files (`app/i18n/`) |
| `prompt/` | Explanation rules |
| `relay/` | Relay server for phone connections |

`bin/docent.mjs` and `app/server.mjs` are the Node server from 0.x. They are used only in tests that check whether the results match the Rust server, and they cannot serve the current UI.

## Structure rules

- **The core prompt is `prompt/docent.md`, and the language rules are `prompt/lang/<language>.md`.** Do not use the names of hosts, tools or file paths in them. If you change them, also update `crates/docent-server/tests/data/docent-ko-baseline.md`.
- **Adapters are thin shells.** Keep only frontmatter, installation instructions, and thin extensions or examples in `adapters/<host>/`, and do not copy the prompt body there. `docent install-omp` attaches the core during installation.
- **Docent only explains.** Do not add new paths for editing code, running commands or committing. The model that writes explanations is not given any tools (ADR 0160).
- **UI text goes in `app/i18n/`.** All five files (`ko.json`, `en.json`, `zh-CN.json`, `ja.json`, `es.json`) must have the same keys.
- **Record decisions in `docs/decisions/NNNN-*.md`.** Do not quietly reverse the conclusion of an existing ADR within the document. If it needs to be reversed, write a new ADR.
- **The README is written in English first** (`README.md`), then carried over to `README.ko.md`, `README.zh-CN.md`, `README.ja.md` and `README.es.md`. If you can't write one of those languages, say so in the PR. Internal docs (`docs/`, `CHANGELOG.md`) are written in Korean, in the plain declarative style ("~다"). For guides that users read, use easy sentences.
- **Do not commit secrets or real session records.** Use fake data for screenshots, documentation examples and test values. For device names, use examples such as `my-mac`.
- **Record changes under `Unreleased` in `CHANGELOG.md`.** It follows the [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/) format. Maintainers handle version bumps and tags.

## Tests

These are the same commands that CI (`.github/workflows/ci.yml`) runs.

```sh
cargo test --workspace --no-fail-fast               # macOS, Windows, Linux
npm run build && git diff --exit-code -- app/assets # whether the UI bundle matches what was committed
npm run build:pages
npm run build:demo
node --test tests/*.test.mjs app/*.test.mjs
cd relay && bun test core.test.ts
```

- If you are in a hurry, you can run tests only for what you changed. Example: `cargo test -p docent-core --test i18n`. CI on the PR checks the rest.
- The automated tests do not verify real model calls. If you changed what explanations say, generate some real explanations and write in the PR what you checked.
- When fixing a bug, reproduce it first.
- Do not run a formatter across the whole codebase. Follow the style of the surrounding code.

If you changed the UI (CSS, layout, spacing), run the design check in all five languages. It requires Chrome and is not part of CI. The rules are in `docs/design-check.md`.

```sh
cargo build -p docent
for lang in ko en zh-CN ja es; do
  DOCENT_BIN=target/debug/docent DOCENT_LANGUAGE=$lang npm run check:design
done
npm run check:palette      # when you changed colors
```

If `TYPESAFE_API_KEY` is set, Jev also judges the UI against the same criteria. Without it, all the numeric checks still run.

## PRs

When you open a PR, a checklist is filled in automatically. Start commit messages with `feat:`, `fix:` or `docs:`, and keep each commit to one thing. Report security issues using the method in [SECURITY.md](SECURITY.md), not through a PR or an issue.

## License

This repository is under the MIT license (`LICENSE`). Code you contribute comes in under the same terms. The terms for the fonts and icons distributed with it are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
