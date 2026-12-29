// 체험 페이지(ADR 0171)의 데이터(demo/data/<언어>.json)를 만든다. 지어낸 기록(demo/scenario)을 빈 임시 홈에 세션 파일로 쓰고, 진짜 도슨트 서버를 그 홈으로 켜서 응답을 받아 적는다.
// 사용: DOCENT_BIN=target/debug/docent node scripts/record-demo.mjs [언어 ...]
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { hostname, tmpdir, userInfo } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FACTS, sessionId, sentence } from "../demo/scenario/facts.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BIN = resolve(process.env.DOCENT_BIN ?? join(root, "target/debug/docent"));
const LANGS = process.argv.length > 2 ? process.argv.slice(2) : ["en", "ko", "zh-CN", "ja", "es"];
const NOW = Date.now();
const iso = (minutesAgo) => new Date(NOW - minutesAgo * 60000).toISOString();
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const freePort = () => new Promise((done, fail) => {
  const probe = createServer().on("error", fail).listen(0, "127.0.0.1", () => { const { port } = probe.address(); probe.close(() => done(port)); });
});

for (const lang of LANGS) await record(lang);

async function record(lang) {
  const { SESSIONS, TERMS, WORDS } = await import(`../demo/scenario/${lang}.mjs`);
  const home = realpathSync(mkdtempSync(join(tmpdir(), "docent-demo-")));
  const state = join(home, "state");
  mkdirSync(state, { recursive: true });
  writeFileSync(join(state, "config.json"), JSON.stringify({ language: lang }));
  const answers = [];
  const scenes = FACTS.map((fact) => ({ ...fact, ...SESSIONS[fact.id], items: fact.items.map((item, i) => ({ ...item, ...SESSIONS[fact.id].items[i] })) }));
  for (const scene of scenes) writeSession(home, scene, WORDS, TERMS, answers, sentence(lang));
  writeFileSync(join(state, "questions.jsonl"), `${answers.map((row) => JSON.stringify(row)).join("\n")}\n`);
  writeFileSync(join(state, "glossary.json"), JSON.stringify(Object.fromEntries(TERMS.map(([term, easy, heard, means]) => [`${lang}:default:${term.toLowerCase()}`, { term, senses: [{ name: term.slice(0, 20), easy, heard, means, mixup: "" }], known: 9, ts: iso(0) }]))));

  const port = await freePort(), origin = `http://127.0.0.1:${port}`;
  // 이 컴퓨터의 기록, 키, 설정이 섞이지 않게 환경변수를 새로 준다.
  const server = spawn(BIN, ["serve"], { stdio: "ignore", env: { PATH: "/usr/bin:/bin", HOME: home, DOCENT_HOME: state, DOCENT_HOST: "127.0.0.1", DOCENT_PORT: String(port), DOCENT_PEERS: "", DOCENT_NO_KEYRING: "1", TYPESAFE_API_KEY: "", OMP_BIN: "", CLAUDE_BIN: "", CODEX_BIN: "" } });
  const gone = new Promise((done) => { server.once("exit", done); server.once("error", done); });
  try {
    for (let i = 0; ; i++) {
      if (await fetch(`${origin}/api/health`).then((r) => r.ok, () => false)) break;
      if (i > 100 || !server.pid || server.exitCode !== null) throw new Error(`${lang}: 서버가 켜지지 않았다`);
      await pause(200);
    }
    const get = async (path) => { const r = await fetch(origin + path); if (!r.ok) throw new Error(`${lang}: ${path} ${r.status} ${await r.text()}`); return r.json(); };
    const api = {}, keep = async (path) => (api[path] = await get(path));
    const own = new Map(scenes.map((scene) => [sessionId(scene), scene]));
    const sessions = (await get("/api/sessions")).map(({ auto, closed, ...session }) => {
      const scene = own.get(session.id);
      if (!scene) throw new Error(`${lang}: 지어낸 기록이 아닌 세션 ${session.id}`);
      own.delete(session.id);
      return { ...session, provider: scene.ai, host: scene.host, repo: scene.repo, project: scene.repo, cwd: scene.path, home: "~", branch: scene.branch, worktree: scene.worktree ?? null, open: scene.open === true, ...(scene.auto ? { auto: scene.auto } : {}) };
    });
    if (own.size) throw new Error(`${lang}: 목록에 없는 세션 ${[...own.keys()]}`);
    api["/api/sessions"] = sessions;
    await keep("/api/profiles");
    for (const path of ["/api/glossary", "/api/prefetch", "/api/session-prefs", "/api/favorites", "/api/folders", "/api/review/terms", "/api/review/topics"]) await keep(`${path}?profileId=default`);
    for (const term of api["/api/review/terms?profileId=default"].terms) await keep(`/api/review/term?${new URLSearchParams({ key: term.key, profileId: "default" })}`);
    const live = {}, briefs = {}, replies = {};
    for (const scene of scenes) {
      const id = sessionId(scene);
      await keep(`/api/history?${new URLSearchParams({ id, profileId: "default" })}`);
      await keep(`/api/session-model?${new URLSearchParams({ id })}`);
      live[id] = await listen(`${origin}/api/live?${new URLSearchParams({ id, profileId: "default" })}`);
      const [last] = scene.items, end = sentence(lang);
      briefs[id] = last.todo ? { headline: last.gist.split(/(?<=[.。])/)[0], todo: end(last.title), kind: last.kind ?? "check" } : { headline: end(last.title), todo: "", kind: last.question ? "choose" : "none" };
      // 화면이 보내는 질문 대상에는 시각이나 선택지가 붙을 수 있어, 서버가 정한 스레드로 설명을 찾게 한다.
      replies[id] = Object.fromEntries(scene.items.map((item) => {
        const card = live[id].find((event) => event.text === item.said);
        if (!card?.thread) throw new Error(`${lang}: 카드가 없는 항목 ${scene.id} ${item.said}`);
        return [card.thread, { headline: end(item.title), explain: `${item.gist}\n\n${item.detail.replace(/[[\]]/g, "**")}` }];
      }));
    }
    const text = JSON.stringify({ recordedAt: new Date(NOW).toISOString(), api, live, briefs, replies });
    // 이 컴퓨터의 자취(홈, 임시 폴더, 사용자 이름, 기기 이름)가 남으면 쓰지 않는다.
    for (const trace of [home, tmpdir(), userInfo().homedir, userInfo().username, hostname(), hostname().split(".")[0]]) if (text.toLowerCase().includes(trace.toLowerCase())) throw new Error(`${lang}: 데이터에 이 컴퓨터의 자취가 남았다: ${text.slice(Math.max(0, text.toLowerCase().indexOf(trace.toLowerCase()) - 60)).slice(0, 160)}`);
    writeFileSync(join(root, "demo/data", `${lang}.json`), `${JSON.stringify(JSON.parse(text), null, 1)}\n`);
    console.log(`demo/data/${lang}.json ${sessions.length} sessions, ${Object.keys(api).length} responses`);
  } finally {
    server.kill();
    await gone;
    rmSync(home, { recursive: true, force: true });
  }
}

/** Claude Code 모양의 세션 파일 하나와, 이미 받은 설명을 만든다. 항목은 최근 것이 앞이다. */
function writeSession(home, scene, words, terms, answers, end) {
  const dir = join(home, ".claude/projects", `-w-${scene.repo}`), id = sessionId(scene), name = id.split("/")[1];
  mkdirSync(dir, { recursive: true });
  const lines = [], items = [...scene.items].reverse();
  let parent = null;
  const push = (type, message, at) => {
    const uuid = `u${lines.length + 1}`;
    lines.push(JSON.stringify({ parentUuid: parent, isSidechain: false, sessionId: name.replace(".jsonl", ""), cwd: `/work/${scene.repo}`, gitBranch: scene.branch, version: "2.1.0", type, uuid, timestamp: iso(at), message }));
    parent = uuid;
  };
  const bot = (content, at, stop) => push("assistant", { role: "assistant", model: "claude-opus-5-6", ...(stop ? { stop_reason: "end_turn" } : {}), content }, at);
  const user = (content, at) => push("user", { role: "user", content }, at);
  user(scene.request, items[0].at + 6);
  for (const item of items) {
    const tool = `t${lines.length}`;
    if (item.command) { bot([{ type: "tool_use", id: tool, name: "Bash", input: { command: item.said } }], item.at); user([{ type: "tool_result", tool_use_id: tool, content: "ok" }], item.at); }
    else if (item.question) bot([{ type: "tool_use", id: tool, name: "AskUserQuestion", input: { questions: [{ question: item.said, header: words.decide, multiSelect: false, options: item.options.map((label) => ({ label, description: "" })) }] } }], item.at);
    else { bot([{ type: "text", text: item.said }], item.at, true); if (item !== items.at(-1)) user(words.goOn, item.at - 0.5); }
    if (item.fresh || item.question || item.command) continue; // 아직 설명을 받지 않은 카드
    const label = (item.said.match(/^[^\n]*?[.!?。](?=\s|$|[^\s.])/) ?? [item.said.split("\n")[0]])[0];
    answers.push({ sessionId: id, ts: iso(item.at - 0.4), question: words.what, focus: { label, text: item.said }, answer: { headline: end(item.title), explain: `${item.gist}\n\n${item.detail.replace(/[[\]]/g, "**")}`, raw: item.gist }, keywords: (item.terms ?? []).map((n) => ({ term: terms[n][0], gloss: terms[n][1] })) });
  }
  const file = join(dir, name), at = new Date(NOW - items.at(-1).at * 60000);
  writeFileSync(file, `${lines.join("\n")}\n`);
  utimesSync(file, at, at);
}

/** 실시간 연결이 처음에 주는 사건(카드 목록)을 받는다. 1.5초 동안 새 사건이 없으면 다 받은 것이다. */
async function listen(url) {
  const stop = new AbortController(), events = [];
  let timer = setTimeout(() => stop.abort(), 8000), buffer = "";
  try {
    const response = await fetch(url, { signal: stop.signal, headers: { accept: "text/event-stream" } });
    const text = new TextDecoder();
    for await (const chunk of response.body) {
      buffer += text.decode(chunk, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop();
      for (const part of parts) { const data = part.split("\n").filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("\n"); if (data) events.push(JSON.parse(data)); }
      clearTimeout(timer); timer = setTimeout(() => stop.abort(), 1500);
    }
  } catch (error) { if (!stop.signal.aborted) throw error; }
  clearTimeout(timer);
  if (!events.length) throw new Error(`사건이 없다: ${url}`);
  return events;
}
