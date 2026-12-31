// docent.seongq.com(dist-demo/)을 만든다. / 는 소개 페이지(ADR 0174), /demo/ 는 체험 페이지(ADR 0171)다. 체험 페이지는 앱 화면 그대로에 지어낸 기록과 브라우저 안 가짜 서버를 끼운 정적 파일이고 서버와 통신이 없다.
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TEXT } from "../demo/text.mjs";
import { TEXT as HOME } from "../landing/text.mjs";
import { landingChars } from "./landing-font.mjs";
import { LANGS, SCREEN_FILES, app, csp, ensureAssets, escapeHtml, place, renderIndex, root, scriptHashes, version } from "./static-page.mjs";

const out = join(root, "dist-demo");
const ORIGIN = process.env.DEMO_ORIGIN ?? "https://docent.seongq.com";
const NAMES = { en: "English", ko: "한국어", "zh-CN": "简体中文", ja: "日本語", es: "Español" };
// 체험판은 언어마다 한 벌: 영어는 /demo/, 나머지는 /demo/<언어>/
const demoPlace = (lang) => `demo/${place(lang)}`;
ensureAssets();

rmSync(out, { recursive: true, force: true });
for (const dir of ["assets", "demo/data"]) mkdirSync(join(out, dir), { recursive: true });
for (const [to, from] of SCREEN_FILES) cpSync(join(app, from), join(out, to));
for (const file of ["server.mjs", "page.mjs", "text.mjs", "bar.css"]) cpSync(join(root, "demo", file), join(out, "demo", file));
for (const lang of LANGS) {
  cpSync(join(root, `demo/data/${lang}.json`), join(out, `demo/data/${lang}.json`));
  cpSync(join(root, `demo/preview/${lang}.jpg`), join(out, `assets/preview-${lang}.jpg`));
}

// 체험판의 첫 주소(/demo/)만 고른 언어나 브라우저 언어로 옮긴다. 언어가 적힌 주소는 공유한 그대로 연다.
const move = `(() => { if (location.pathname !== "/demo/") return; const langs = ${JSON.stringify(LANGS)}; let lang = null; try { lang = localStorage.getItem("docent.lang"); } catch {} if (!langs.includes(lang)) { const tag = (navigator.language || "").toLowerCase(); lang = /^(ko|ja|es)(-|$)/.exec(tag)?.[1] ?? (/^zh(-hans.*|-cn|-sg)?$/.test(tag) ? "zh-CN" : "en"); } if (lang !== "en") location.replace("/demo/" + lang + "/" + location.search + location.hash); })();`;

/** 한 번만 나와야 하는 자리를 바꾼다. 앱 화면이 바뀌어 자리가 사라지면 빌드를 멈춘다. */
const swap = (html, from, to) => {
  if (html.split(from).length !== 2) throw new Error(`index.html 에 하나여야 할 자리가 ${html.split(from).length - 1}개다: ${from}`);
  return html.replace(from, () => to);
};
const pages = LANGS.map((lang) => {
  const text = TEXT[lang], url = `${ORIGIN}/${demoPlace(lang)}`, meta = (kind, name, content) => `<meta ${kind}="${name}" content="${escapeHtml(content)}">`;
  const head = [
    `<script>${move}</script>`,
    meta("name", "description", text.description),
    `<link rel="canonical" href="${url}">`,
    ...LANGS.map((other) => `<link rel="alternate" hreflang="${other}" href="${ORIGIN}/${demoPlace(other)}">`),
    `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/demo/">`,
    meta("property", "og:type", "website"), meta("property", "og:url", url), meta("property", "og:title", text.title), meta("property", "og:description", text.description),
    meta("property", "og:image", `${ORIGIN}/assets/preview-${lang}.jpg`), meta("name", "twitter:card", "summary_large_image"),
    `<link rel="stylesheet" href="/demo/bar.css">`,
    ...["/demo/server.mjs", "/demo/text.mjs"].map((path) => `<link rel="modulepreload" href="${path}">`),
    `<link rel="preload" href="/demo/data/${lang}.json" as="fetch" crossorigin>`,
    `<script type="module" src="/demo/page.mjs"></script>`,
  ].join("\n");
  const options = LANGS.map((other) => `<option value="${other}" lang="${other}"${other === lang ? " selected" : ""}>${NAMES[other]}</option>`).join("");
  const bar = `<div id="demoBar" data-version="${version}"><span class="demo-note">${escapeHtml(text.note)}</span><span class="demo-note short">${escapeHtml(text.short)}</span><select aria-label="${escapeHtml(text.language)}">${options}</select><a href="${text.href}" target="_blank" rel="noopener">${escapeHtml(text.install)}</a></div>`;
  let html = renderIndex(lang);
  html = swap(html, '<link rel="manifest" href="/manifest.webmanifest" />\n', "");
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(text.title)}</title>`);
  html = swap(html, "</head>", `${head}\n</head>`);
  html = html.replace(/<body[^>]*>/, (tag) => `${tag}\n${bar}`);
  if (!html.includes(bar)) throw new Error("index.html 에 body 가 없다");
  // 영어는 /demo/en/ 에도 둔다. /demo/ 는 브라우저 언어로 옮기므로, 영어로 공유한 주소가 따로 있어야 한다.
  for (const dir of new Set([demoPlace(lang), `demo/${lang}/`])) {
    mkdirSync(join(out, dir), { recursive: true });
    writeFileSync(join(out, dir, "index.html"), html);
  }
  return html;
});
// 소개 페이지. 언어마다 한 벌: 영어는 /, 한국어는 /ko/ (ADR 0175). 화면(windows.*)은 scripts/record-landing.mjs 가 체험판에서 옮겨 적은 것이다.
const landing = (file) => readFileSync(join(root, "landing", file), "utf8");
const WINDOWS = JSON.parse(landing("windows.json")), HOME_LANGS = Object.keys(HOME);
const DMG = `https://github.com/foxion37/vibecoder-docent/releases/download/v${version}/Vibecoder-Docent-${version}-macos-universal.dmg`;
const PART = { need: "screen", ask: "keys", words: "board", check: "battery", who: "tub" }; // 움직임을 끈 사람에게 보여 줄 그림
// 첫 주소(/)만 고른 언어나 브라우저 언어로 옮긴다. 고른 언어는 체험판과 함께 쓴다.
// 두 소개 페이지 사이를 오가는 길은 언어 링크뿐이다. 그 길로 왔으면 고른 것으로 보고 기억한다(새 탭으로 열어도 된다).
const homeMove = `(() => { const path = location.pathname, from = document.referrer.startsWith(location.origin + "/") ? new URL(document.referrer).pathname : "", keep = (lang) => { try { localStorage.setItem("docent.lang", lang); } catch {} }; if (path === "/ko/") { if (from === "/") keep("ko"); return; } if (path !== "/") return; if (from === "/ko/") { keep("en"); return; } let lang = null; try { lang = localStorage.getItem("docent.lang"); } catch {} if (lang ? lang === "ko" : /^ko(-|$)/i.test(navigator.language || "")) location.replace("/ko/" + location.search + location.hash); })();`;
// 그림과 글꼴은 내용으로 만든 이름의 폴더에 둔다. 브라우저가 몇 시간씩 옛 파일을 쓰므로, 같은 주소에 두면 새 코드에 옛 그림이 섞인다
const ART = ["img", "fonts"], stamp = createHash("sha256");
for (const dir of ART) for (const file of readdirSync(join(root, "landing", dir)).sort()) stamp.update(file).update(readFileSync(join(root, "landing", dir, file)));
const STAMP = stamp.digest("hex").slice(0, 10);
for (const dir of ART) cpSync(join(root, "landing", dir), join(out, "landing", STAMP, dir), { recursive: true });
const homes = Object.fromEntries(HOME_LANGS.map((lang) => {
  const text = HOME[lang], e = escapeHtml, other = HOME_LANGS.find((l) => l !== lang), url = `${ORIGIN}/${place(lang)}`, tail = lang === "en" ? "" : `-${lang}`, demo = lang === "en" ? "/demo/" : `/demo/${lang}/`;
  cpSync(join(root, `landing/preview${tail}.jpg`), join(out, `landing/preview${tail}.jpg`));
  const scenes = Object.entries(text.scenes).map(([id, s]) => [
    `<section class="scene" data-s="${id}"><h2>${s.h.map((line) => `<span>${e(line)}</span>`).join(" ")}</h2>`, `<p>${e(s.p)}</p>`,
    s.facts && `<ul class="facts">${s.facts.map((f, n) => `<li style="--n:${n}">${Array.isArray(f) ? `<b>${e(f[0])}</b> ${e(f[1])}` : e(f)}</li>`).join("")}</ul>`,
    s.sr && `<span class="sr">${e(s.sr)}</span>`,
    PART[id] && `<img class="still" loading="lazy" src="/landing/img/${PART[id]}.webp" alt="${e(s.alt)}">`,
    id === "try" && `<div class="btns"><a class="btn go" href="${demo}">${e(text.open)}</a><a class="btn" href="${DMG}">${e(text.mac)}</a></div>
  <div class="links"><a class="txt" href="${e(text.installUrl)}">${e(text.install)}</a><a class="txt" href="https://github.com/foxion37/vibecoder-docent">GitHub</a></div>`,
    s.note && `<p class="note">${e(s.note)}</p>`,
  ].filter(Boolean).join("\n  ") + "</section>").join("\n");
  const windows = Object.entries(WINDOWS[lang]).map(([name, w]) => `<template data-win="${name}" data-w="${w.w}" data-h="${w.h}" data-bg="${w.bg}">${w.html}</template>`).join("\n");
  const said = { title: text.title, docent: text.docent, description: text.description, records: text.records, talks: text.talks };
  const script = [["/*LAYOUT*/", JSON.stringify(JSON.parse(landing("layout.json")))], ["/*TEXT*/", JSON.stringify(said).replace(/</g, "\\u003c")], ["/*HERO*/", landing("hero.js")]].reduce((js, [from, to]) => swap(js, from, to), landing("page.js"));
  const meta = (kind, name, content) => `<meta ${kind}="${name}" content="${e(content)}">`;
  let html = [
    ["<!--HEAD-->", [`<script>${homeMove}</script>`, '<link rel="icon" type="image/svg+xml" href="/favicon.svg">', '<meta name="theme-color" content="#ece7f5">', `<link rel="canonical" href="${url}">`,
      ...HOME_LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${ORIGIN}/${place(l)}">`), `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">`,
      meta("property", "og:type", "website"), meta("property", "og:url", url), meta("property", "og:title", text.title), meta("property", "og:description", text.description),
      meta("property", "og:image", `${ORIGIN}/landing/preview${tail}.jpg`), meta("name", "twitter:card", "summary_large_image")].join("\n")],
    ["<!--SCENES-->", scenes], ["/*APP*/", landing("windows.css")], ["<!--WINDOWS-->", windows], ["/*JS*/", script],
  ].reduce((page, [from, to]) => swap(page, from, to), landing("template.html"));
  const fill = { ...text, LANG: lang, OTHER: other, OTHER_URL: `/${place(other)}`, DEMO: demo, DMG, FONT: tail, STILL: tail };
  html = html.replace(/\{\{(\w+)\}\}/g, (all, key) => { if (typeof fill[key] !== "string") throw new Error(`소개 페이지에 채울 글이 없다: ${all}`); return e(fill[key]); }).replace(/\/landing\/(?=(?:img|fonts)\/)/g, `/landing/${STAMP}/`);
  for (const [, file] of html.matchAll(/["(](\/landing\/[\w./-]+\.\w+)/g)) if (!existsSync(join(out, file))) throw new Error(`소개 페이지가 부르는 파일이 없다: ${file}`);
  // 글꼴은 이 페이지에 나오는 글자만 담는다. 없는 글자가 생기면 다른 글꼴로 섞여 나오므로 빌드를 멈춘다
  const glyphs = new Set(landing(`fonts/docent-ui${tail}.txt`)), odd = [...new Set(landingChars(lang))].filter((ch) => !glyphs.has(ch));
  if (odd.length) throw new Error(`소개 페이지 글꼴(${lang})에 없는 글자: ${odd.join(" ")}\nnode scripts/landing-font.mjs 로 글꼴을 다시 만든다.`);
  mkdirSync(join(out, place(lang)), { recursive: true });
  writeFileSync(join(out, place(lang), "index.html"), html);
  return [lang, html];
}));
pages.push(...Object.values(homes));
// 방문 수를 세는 Cloudflare 스크립트만 더 허용한다(ADR 0172). 결과는 같은 주소의 /cdn-cgi/rum 으로 간다.
writeFileSync(join(out, "_headers"), `/*
  Content-Security-Policy: ${csp(scriptHashes(pages), "'self'", "https://static.cloudflareinsights.com")}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`);
// 체험판이 첫 주소에 있을 때 공유된 언어 주소를 넘긴다. 소개 페이지가 있는 언어는 빼고, 나중에 그 주소를 쓸 수 있게 임시(302)로 둔다.
writeFileSync(join(out, "_redirects"), LANGS.filter((lang) => lang === "en" || !HOME_LANGS.includes(lang)).flatMap((lang) => [`/${lang} /demo/${lang}/ 302`, `/${lang}/ /demo/${lang}/ 302`]).join("\n") + "\n");
console.log(`dist-demo/ ${LANGS.length} languages, ${ORIGIN}`);
