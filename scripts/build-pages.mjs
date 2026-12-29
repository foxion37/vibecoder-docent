// Cloudflare Pages 용 정적 휴대폰 화면(dist-pages/)을 만든다. 서버 없이 릴레이(relay) 모드로만 동작한다.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LANGS, SCREEN_FILES, app, csp, ensureAssets, place, renderIndex, root, scriptHashes, version, wordsOf } from "./static-page.mjs";

const out = join(root, "dist-pages");
ensureAssets();

const files = [
  ...SCREEN_FILES,
  ["relay-crypto.mjs", "relay-crypto.mjs"],
  ["relay-transport.mjs", "relay-transport.mjs"],
  ["manifest.webmanifest", "manifest.webmanifest"],
  ["sw.js", "sw.js"],
  ["offline.html", "offline.html"],
];

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "assets"), { recursive: true });
for (const [to, from] of files) cpSync(join(app, from), join(out, to));

// 저장한 언어(없으면 휴대폰 언어)와 주소가 다르면 머리의 스크립트가 페어링 코드(#offer=)까지 그대로 들고 옮긴다.
const move = `(() => { const langs = ${JSON.stringify(LANGS)}, here = document.documentElement.lang; let lang = null; try { lang = localStorage.getItem("docent.lang"); } catch {} if (!langs.includes(lang)) { const tag = (navigator.language || "").toLowerCase(); lang = /^(ko|ja|es)(-|$)/.exec(tag)?.[1] ?? (/^zh(-hans.*|-cn|-sg)?$/.test(tag) ? "zh-CN" : "en"); } if (lang !== here) { document.documentElement.dataset.moving = "1"; location.replace((lang === "en" ? "/" : "/" + lang + "/") + location.search + location.hash); } })();`;

const pages = LANGS.map((lang) => {
  const words = wordsOf(lang);
  const index = renderIndex(lang, words)
    .replace('href="/manifest.webmanifest"', `href="/${place(lang)}manifest.webmanifest"`)
    .replace("<head>", () => `<head>\n  <meta name="docent-mode" content="relay">\n  <script>${move}</script>`);
  if (!index.includes('<meta name="docent-mode" content="relay">') || !index.includes(`href="/${place(lang)}manifest.webmanifest"`)) throw new Error("docent-mode 메타나 manifest 주소가 빠졌다");
  const manifest = { ...JSON.parse(readFileSync(join(app, "manifest.webmanifest"), "utf8")), name: words["app.name"], short_name: words["app.short_name"], description: words["app.description"], lang };
  mkdirSync(join(out, place(lang)), { recursive: true });
  writeFileSync(join(out, place(lang), "index.html"), index);
  writeFileSync(join(out, place(lang), "manifest.webmanifest"), `${JSON.stringify(manifest, null, 2)}\n`);
  return index;
});
writeFileSync(join(out, "version.json"), JSON.stringify({ version }) + "\n");

const hashes = scriptHashes([...pages, readFileSync(join(out, "offline.html"), "utf8")]);
if (hashes.size < 4) throw new Error(`예상한 인라인 스크립트(4개)를 찾지 못했다: ${hashes.size}`);

writeFileSync(join(out, "_headers"), `/*
  Content-Security-Policy: ${csp(hashes, "'self' wss:")}
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer

${LANGS.flatMap((lang) => [`/${place(lang)}`, `/${place(lang)}index.html`]).map((path) => `${path}\n  Cache-Control: no-store\n`).join("\n")}
/version.json
  Cache-Control: no-store
`);
console.log(`dist-pages/ ${LANGS.length} languages, ${files.length + 2} shared files`);
