// 서버 없이 여는 정적 화면의 공통 부분. 휴대폰 화면(build-pages.mjs)과 체험 페이지(build-demo.mjs)가 함께 쓴다.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const app = join(root, "app");
export const LANGS = ["en", "ko", "zh-CN", "ja", "es"];
/** 언어마다 한 벌(ADR 0168). 영어는 `/`, 나머지는 `/<언어>/`. */
export const place = (lang) => (lang === "en" ? "" : `${lang}/`);
export const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
export const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
export const wordsOf = (lang) => JSON.parse(readFileSync(join(app, `i18n/${lang}.json`), "utf8"));

// 화면이 불러오는 파일(crates/docent-server/src/assets.rs 의 STATIC_ASSETS 와 /favicon.svg). [배포 경로, app/ 안 파일]
export const SCREEN_FILES = [
  ["assets/docent-markdown.js", "assets/docent-markdown.js"],
  ["assets/docent-markdown.css", "assets/docent-markdown.css"],
  ["assets/PretendardVariable.woff2", "assets/PretendardVariable.woff2"],
  ["assets/Pretendard-LICENSE.txt", "assets/Pretendard-LICENSE.txt"],
  ["mobile.css", "mobile.css"],
  ["mobile.mjs", "mobile.mjs"],
  ["conversations.mjs", "conversations.mjs"],
  ["transport.mjs", "transport.mjs"],
  ["session-client.mjs", "session-client.mjs"],
  ["session-view.mjs", "session-view.mjs"],
  ["app-icon-192.png", "assets/app-icon-192.png"],
  ["app-icon-512.png", "assets/app-icon-512.png"],
  ["favicon.svg", "favicon.svg"],
];

export function ensureAssets() {
  if (!existsSync(join(app, "assets/docent-markdown.js")) || !existsSync(join(app, "assets/PretendardVariable.woff2"))) {
    execFileSync(process.execPath, [join(app, "build.mjs")], { stdio: "inherit" });
  }
}

/** routes.rs 의 render_index 와 같은 치환. */
export function renderIndex(lang, words = wordsOf(lang)) {
  const catalog = JSON.stringify(Object.fromEntries(Object.entries(words).sort(([a], [b]) => (a < b ? -1 : 1)))).replace(/</g, "\\u003c");
  const index = readFileSync(join(app, "index.html"), "utf8")
    .replace(/\{\{t:([^}]*)\}\}/g, (_, key) => escapeHtml(words[key] ?? key))
    .replaceAll("__DOCENT_VERSION__", version)
    .replaceAll("__DOCENT_RELEASE__", version)
    .replaceAll("__DOCENT_LANG__", lang)
    .replaceAll("__DOCENT_I18N__", () => catalog);
  if (/\{\{t:|__DOCENT_/.test(index)) throw new Error("index.html 에 치환되지 않은 자리표시가 남았다");
  return index;
}

/** 인라인 <script>(application/json 제외)의 SHA-256 해시. unsafe-inline 없이 CSP 를 잠근다. */
export function scriptHashes(pages) {
  const hashes = new Set();
  for (const html of pages) {
    for (const match of html.matchAll(/<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/g)) {
      const attrs = match[1] ?? "";
      if (/type\s*=\s*["']application\/json["']/i.test(attrs) || /\bsrc\s*=/i.test(attrs)) continue;
      hashes.add(`'sha256-${createHash("sha256").update(match[2], "utf8").digest("base64")}'`);
    }
  }
  return hashes;
}

export const csp = (hashes, connect, scripts = "") => `default-src 'self'; script-src 'self' ${[...hashes, scripts].join(" ").trim()}; connect-src ${connect}; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'`;
