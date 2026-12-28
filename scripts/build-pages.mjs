// Cloudflare Pages 용 정적 휴대폰 화면(dist-pages/)을 만든다. 서버 없이 릴레이(relay) 모드로만 동작한다.
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = join(root, "app");
const out = join(root, "dist-pages");

if (!existsSync(join(app, "assets/docent-markdown.js")) || !existsSync(join(app, "assets/PretendardVariable.woff2"))) {
  execFileSync(process.execPath, [join(app, "build.mjs")], { stdio: "inherit" });
}

// crates/docent-server/src/assets.rs 의 STATIC_ASSETS 와 /favicon.svg. [배포 경로, app/ 안 파일]
const files = [
  ["assets/docent-markdown.js", "assets/docent-markdown.js"],
  ["assets/docent-markdown.css", "assets/docent-markdown.css"],
  ["assets/PretendardVariable.woff2", "assets/PretendardVariable.woff2"],
  ["assets/Pretendard-LICENSE.txt", "assets/Pretendard-LICENSE.txt"],
  ["mobile.css", "mobile.css"],
  ["mobile.mjs", "mobile.mjs"],
  ["conversations.mjs", "conversations.mjs"],
  ["transport.mjs", "transport.mjs"],
  ["relay-crypto.mjs", "relay-crypto.mjs"],
  ["relay-transport.mjs", "relay-transport.mjs"],
  ["session-client.mjs", "session-client.mjs"],
  ["session-view.mjs", "session-view.mjs"],
  ["manifest.webmanifest", "manifest.webmanifest"],
  ["sw.js", "sw.js"],
  ["offline.html", "offline.html"],
  ["app-icon-192.png", "assets/app-icon-192.png"],
  ["app-icon-512.png", "assets/app-icon-512.png"],
  ["favicon.svg", "favicon.svg"],
];

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "assets"), { recursive: true });
for (const [to, from] of files) cpSync(join(app, from), join(out, to));

// 언어마다 한 벌(ADR 0168). 영어는 `/`, 나머지는 `/<언어>/`. 저장한 언어(없으면 휴대폰 언어)와 주소가 다르면 머리의 스크립트가 페어링 코드(#offer=)까지 그대로 들고 옮긴다.
const LANGS = ["en", "ko", "zh-CN", "ja", "es"];
const place = (lang) => (lang === "en" ? "" : `${lang}/`);
const move = `(() => { const langs = ${JSON.stringify(LANGS)}, here = document.documentElement.lang; let lang = null; try { lang = localStorage.getItem("docent.lang"); } catch {} if (!langs.includes(lang)) { const tag = (navigator.language || "").toLowerCase(); lang = /^(ko|ja|es)(-|$)/.exec(tag)?.[1] ?? (/^zh(-hans.*|-cn|-sg)?$/.test(tag) ? "zh-CN" : "en"); } if (lang !== here) { document.documentElement.dataset.moving = "1"; location.replace((lang === "en" ? "/" : "/" + lang + "/") + location.search + location.hash); } })();`;

// routes.rs 의 render_index, manifest 와 같은 치환.
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const pages = LANGS.map((lang) => {
  const words = JSON.parse(readFileSync(join(app, `i18n/${lang}.json`), "utf8"));
  const catalog = JSON.stringify(Object.fromEntries(Object.entries(words).sort(([a], [b]) => (a < b ? -1 : 1)))).replace(/</g, "\\u003c");
  const index = readFileSync(join(app, "index.html"), "utf8")
    .replace(/\{\{t:([^}]*)\}\}/g, (_, key) => escapeHtml(words[key] ?? key))
    .replaceAll("__DOCENT_VERSION__", version)
    .replaceAll("__DOCENT_RELEASE__", version)
    .replaceAll("__DOCENT_LANG__", lang)
    .replaceAll("__DOCENT_I18N__", () => catalog)
    .replace('href="/manifest.webmanifest"', `href="/${place(lang)}manifest.webmanifest"`)
    .replace("<head>", () => `<head>\n  <meta name="docent-mode" content="relay">\n  <script>${move}</script>`);
  if (/\{\{t:|__DOCENT_/.test(index)) throw new Error("index.html 에 치환되지 않은 자리표시가 남았다");
  if (!index.includes('<meta name="docent-mode" content="relay">') || !index.includes(`href="/${place(lang)}manifest.webmanifest"`)) throw new Error("docent-mode 메타나 manifest 주소가 빠졌다");
  const manifest = { ...JSON.parse(readFileSync(join(app, "manifest.webmanifest"), "utf8")), name: words["app.name"], short_name: words["app.short_name"], description: words["app.description"], lang };
  mkdirSync(join(out, place(lang)), { recursive: true });
  writeFileSync(join(out, place(lang), "index.html"), index);
  writeFileSync(join(out, place(lang), "manifest.webmanifest"), `${JSON.stringify(manifest, null, 2)}\n`);
  return index;
});
writeFileSync(join(out, "version.json"), JSON.stringify({ version }) + "\n");

// index.html 과 offline.html 의 인라인 <script>(application/json 제외)의 SHA-256 해시를 모두 계산해 unsafe-inline 없이 CSP 를 잠근다.
const scriptHashes = new Set();
for (const html of [...pages, readFileSync(join(out, "offline.html"), "utf8")]) {
  for (const match of html.matchAll(/<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/g)) {
    const attrs = match[1] ?? "";
    if (/type\s*=\s*["']application\/json["']/i.test(attrs) || /\bsrc\s*=/i.test(attrs)) continue;
    scriptHashes.add(`'sha256-${createHash("sha256").update(match[2], "utf8").digest("base64")}'`);
  }
}
if (scriptHashes.size < 4) throw new Error(`예상한 인라인 스크립트(4개)를 찾지 못했다: ${scriptHashes.size}`);

writeFileSync(join(out, "_headers"), `/*
  Content-Security-Policy: default-src 'self'; script-src 'self' ${[...scriptHashes].join(" ")}; connect-src 'self' wss:; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer

${LANGS.flatMap((lang) => [`/${place(lang)}`, `/${place(lang)}index.html`]).map((path) => `${path}\n  Cache-Control: no-store\n`).join("\n")}
/version.json
  Cache-Control: no-store
`);
console.log(`dist-pages/ ${LANGS.length} languages, ${files.length + 2} shared files`);
