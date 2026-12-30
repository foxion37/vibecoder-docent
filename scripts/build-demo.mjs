// 체험 페이지(dist-demo/)를 만든다(ADR 0171). 앱 화면 그대로에 지어낸 기록과 브라우저 안 가짜 서버를 끼운 정적 파일이다. 서버와 통신이 없다.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TEXT } from "../demo/text.mjs";
import { LANGS, SCREEN_FILES, app, csp, ensureAssets, escapeHtml, place, renderIndex, root, scriptHashes, version } from "./static-page.mjs";

const out = join(root, "dist-demo");
const ORIGIN = process.env.DEMO_ORIGIN ?? "https://docent.seongq.com";
const NAMES = { en: "English", ko: "한국어", "zh-CN": "简体中文", ja: "日本語", es: "Español" };
ensureAssets();

rmSync(out, { recursive: true, force: true });
for (const dir of ["assets", "demo/data"]) mkdirSync(join(out, dir), { recursive: true });
for (const [to, from] of SCREEN_FILES) cpSync(join(app, from), join(out, to));
for (const file of ["server.mjs", "page.mjs", "text.mjs", "bar.css"]) cpSync(join(root, "demo", file), join(out, "demo", file));
for (const lang of LANGS) {
  cpSync(join(root, `demo/data/${lang}.json`), join(out, `demo/data/${lang}.json`));
  cpSync(join(root, `demo/preview/${lang}.jpg`), join(out, `assets/preview-${lang}.jpg`));
}

// 첫 주소(/)만 고른 언어나 브라우저 언어로 옮긴다. 언어가 적힌 주소는 공유한 그대로 연다.
const move = `(() => { if (location.pathname !== "/") return; const langs = ${JSON.stringify(LANGS)}; let lang = null; try { lang = localStorage.getItem("docent.lang"); } catch {} if (!langs.includes(lang)) { const tag = (navigator.language || "").toLowerCase(); lang = /^(ko|ja|es)(-|$)/.exec(tag)?.[1] ?? (/^zh(-hans.*|-cn|-sg)?$/.test(tag) ? "zh-CN" : "en"); } if (lang !== "en") location.replace("/" + lang + "/" + location.search + location.hash); })();`;

/** 한 번만 나와야 하는 자리를 바꾼다. 앱 화면이 바뀌어 자리가 사라지면 빌드를 멈춘다. */
const swap = (html, from, to) => {
  if (html.split(from).length !== 2) throw new Error(`index.html 에 하나여야 할 자리가 ${html.split(from).length - 1}개다: ${from}`);
  return html.replace(from, () => to);
};
const pages = LANGS.map((lang) => {
  const text = TEXT[lang], url = `${ORIGIN}/${place(lang)}`, meta = (kind, name, content) => `<meta ${kind}="${name}" content="${escapeHtml(content)}">`;
  const head = [
    `<script>${move}</script>`,
    meta("name", "description", text.description),
    `<link rel="canonical" href="${url}">`,
    ...LANGS.map((other) => `<link rel="alternate" hreflang="${other}" href="${ORIGIN}/${place(other)}">`),
    `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">`,
    meta("property", "og:type", "website"), meta("property", "og:url", url), meta("property", "og:title", text.title), meta("property", "og:description", text.description),
    meta("property", "og:image", `${ORIGIN}/assets/preview-${lang}.jpg`), meta("name", "twitter:card", "summary_large_image"),
    `<link rel="stylesheet" href="/demo/bar.css">`,
    ...["/demo/server.mjs", "/demo/text.mjs"].map((path) => `<link rel="modulepreload" href="${path}">`),
    `<link rel="preload" href="/demo/data/${lang}.json" as="fetch" crossorigin>`,
    `<script type="module" src="/demo/page.mjs"></script>`,
  ].join("\n");
  const options = LANGS.map((other) => `<option value="${other}" lang="${other}"${other === lang ? " selected" : ""}>${NAMES[other]}</option>`).join("");
  const bar = `<div id="demoBar" data-version="${version}"><span class="demo-badge">${escapeHtml(text.badge)}</span><span class="demo-note">${escapeHtml(text.note)}</span><span class="demo-note short">${escapeHtml(text.short)}</span><select aria-label="${escapeHtml(text.language)}">${options}</select><a href="${text.href}" target="_blank" rel="noopener">${escapeHtml(text.install)}</a></div>`;
  let html = renderIndex(lang);
  html = swap(html, '<link rel="manifest" href="/manifest.webmanifest" />\n', "");
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(text.title)}</title>`);
  html = swap(html, "</head>", `${head}\n</head>`);
  html = html.replace(/<body[^>]*>/, (tag) => `${tag}\n${bar}`);
  if (!html.includes(bar)) throw new Error("index.html 에 body 가 없다");
  mkdirSync(join(out, place(lang)), { recursive: true });
  writeFileSync(join(out, place(lang), "index.html"), html);
  return html;
});
// 방문 수를 세는 Cloudflare 스크립트만 더 허용한다(ADR 0172). 결과는 같은 주소의 /cdn-cgi/rum 으로 간다.
writeFileSync(join(out, "_headers"), `/*
  Content-Security-Policy: ${csp(scriptHashes(pages), "'self'", "https://static.cloudflareinsights.com")}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`);
// 영어는 / 에 있다. 다른 언어처럼 /en/ 으로 들어와도 연다.
writeFileSync(join(out, "_redirects"), "/en / 301\n/en/ / 301\n");
console.log(`dist-demo/ ${LANGS.length} languages, ${ORIGIN}`);
