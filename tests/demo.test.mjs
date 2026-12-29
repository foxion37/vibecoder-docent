// 체험 페이지의 가짜 서버(ADR 0171)를 앱이 쓰는 HttpTransport 로 부른다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { EXPLAIN_ACTIONS, actionOf } from "../app/conversations.mjs";
import { HttpTransport } from "../app/transport.mjs";
import { createDemoServer, rebase } from "../demo/server.mjs";
import { TEXT } from "../demo/text.mjs";

const LANGS = ["en", "ko", "zh-CN", "ja", "es"];
const source = (lang) => readFileSync(new URL(`../demo/data/${lang}.json`, import.meta.url), "utf8");
const open = (lang = "ko", now) => {
	const data = rebase(source(lang), now);
	return { data, api: new HttpTransport("http://demo", createDemoServer(data, TEXT[lang], { lang, version: "0.0.0", whole: "whole", actionOf, pace: 0 })) };
};
const post = (api, path, body, method = "POST") => api.json(path, { method, body });

test("every language carries the same sessions, cards and page text", () => {
	const shape = (lang) => { const data = JSON.parse(source(lang)); return data.api["/api/sessions"].map((s) => [s.id, s.host, s.provider, data.live[s.id].filter((e) => e.thread).length]).sort(); };
	for (const lang of LANGS) {
		assert.deepEqual(shape(lang), shape("en"), lang);
		assert.deepEqual(Object.keys(TEXT[lang]), Object.keys(TEXT.en), lang);
	}
});

test("the recorded data names only the made-up computers and folders", () => {
	for (const lang of LANGS) {
		const text = source(lang), { api } = JSON.parse(text);
		assert.doesNotMatch(text, /\/Users\/|\/home\/|\/var\/folders|\/tmp\/|\.claude\//, lang);
		assert.deepEqual([...new Set(api["/api/sessions"].map((s) => s.host))].sort(), ["my-mac", "my-mini"], lang);
	}
});

test("times follow the visitor's clock and finished work stays in today", () => {
	const minutes = (now, session) => Math.round((now - Date.parse(session.updated)) / 60000);
	const noon = new Date(2027, 2, 3, 12).getTime(), sessions = open("ko", noon).data.api["/api/sessions"];
	assert.equal(minutes(noon, sessions.find((s) => s.id.endsWith("01.jsonl"))), 3);
	assert.equal(minutes(noon, sessions.find((s) => s.id.endsWith("14.jsonl"))), 240);
	const order = (data) => data.api["/api/sessions"].filter((s) => !s.open).sort((a, b) => b.updated.localeCompare(a.updated)).map((s) => s.id);
	for (const late of [new Date(2027, 2, 3, 0, 20), new Date(2027, 2, 3, 1, 40)]) {
		const { data } = open("ko", late.getTime()), done = data.api["/api/sessions"].filter((s) => !s.open);
		assert.equal(done.length, 3);
		assert.deepEqual(order(data), order(open("ko", noon).data));
		for (const s of done) {
			assert.equal(new Date(s.updated).getDate(), late.getDate());
			assert.equal(data.live[s.id].findLast((event) => event.thread).ts, s.updated);
		}
	}
});

test("a quick question on any card gets its prepared explanation", async () => {
	const { data, api } = open();
	for (const [id, events] of Object.entries(data.live)) {
		for (const { focus, thread } of events.filter((event) => event.thread)) {
			const done = await api.ask({ id, profileId: "default", requestId: "r", question: EXPLAIN_ACTIONS[0].prompt, focus }, undefined, () => {});
			assert.equal(done.answer.thread, thread);
			assert.equal(done.answer.headline, data.replies[id][thread].headline);
		}
	}
});

test("a typed question says it is a demo, keeps the card title and stays in the history", async () => {
	const { data, api } = open("en"), [id, events] = Object.entries(data.live).find(([key]) => key.endsWith("01.jsonl")), { focus, thread } = events[0];
	const before = (await api.history(id, "default")).length, seen = [];
	const { answer } = await api.ask({ id, profileId: "default", requestId: "r", question: "Can I undo this?", focus }, undefined, (event) => seen.push(event));
	assert.equal(answer.headline, TEXT.en.answer.headline);
	assert.equal(answer.title, data.replies[id][thread].headline);
	assert.equal(seen.filter((e) => e.type === "delta").map((e) => e.text).join(""), `${answer.headline}\n\n${answer.explain}`);
	const after = await api.history(id, "default");
	assert.equal(after.length, before + 1);
	assert.equal(after.at(-1).question, "Can I undo this?");
	const whole = await api.ask({ id, profileId: "default", requestId: "r2", question: "What happened today?" }, undefined, () => {});
	assert.deepEqual([whole.answer.thread, whole.answer.title], ["", undefined]);
});

test("stopping a question ends its stream", async () => {
	const { data, api } = open(), id = Object.keys(data.live)[0], stop = new AbortController();
	await assert.rejects(api.ask({ id, profileId: "default", requestId: "r", question: "?" }, stop.signal, () => stop.abort()), { name: "AbortError" });
});

test("the live connection gives the cards and closes only when the screen leaves", async () => {
	const { data, api } = open(), id = Object.keys(data.live)[0], stop = new AbortController(), seen = [];
	const ended = api.events(id, "default", stop.signal, (event) => seen.push(event)).catch((error) => error.name);
	await new Promise((done) => setTimeout(done, 20));
	assert.deepEqual(seen, data.live[id]);
	assert.equal(await Promise.race([ended, "open"]), "open");
	stop.abort();
	assert.equal(await ended, "AbortError");
});

test("folders, favorites, names and settings change for this visit only", async () => {
	const { data, api } = open(), id = Object.keys(data.live)[0], q = "?profileId=default";
	const folder = await post(api, "/api/folders", { profileId: "default", name: "a" });
	await assert.rejects(post(api, "/api/folders", { profileId: "default", name: "a" }), { status: 409 });
	await post(api, `/api/folders/${folder.id}/items`, { profileId: "default", kind: "term", key: "api", on: true });
	await post(api, `/api/folders/${folder.id}`, { profileId: "default", name: "b" }, "PATCH");
	assert.deepEqual((await api.json(`/api/folders${q}`)).folders.map((f) => [f.name, f.items]), [["b", [{ kind: "term", key: "api" }]]]);
	await api.json(`/api/folders/${folder.id}${q}`, { method: "DELETE" });
	assert.deepEqual((await api.json(`/api/folders${q}`)).folders, []);

	const { focus, thread } = data.live[id].find((event) => event.thread);
	await api.setFavorite(id, "default", true, focus);
	assert.deepEqual((await api.favorites(id, "default")).map((f) => f.thread), [thread]);
	await api.setFavorite(id, "default", false, focus);
	assert.deepEqual(await api.favorites(id, "default"), []);

	await api.setFavorite(id, "default", true, null);
	assert.deepEqual((await api.favorites(id, "default")).map((f) => [f.thread, f.label]), [["", "whole"]]);

	await post(api, "/api/session-prefs", { profileId: "default", id, name: "mine", pinned: true });
	await post(api, "/api/session-prefs", { profileId: "default", id, pinned: false });
	assert.deepEqual(await api.json(`/api/session-prefs${q}`), [{ sessionId: id, name: "mine" }]);
	assert.equal((await api.updateProfile("default", { autoExplain: true })).autoExplain, true);
	assert.deepEqual((await open().api.json(`/api/session-prefs${q}`)), []);
});

test("anything the demo cannot do answers in the page's language", async () => {
	for (const lang of LANGS) await assert.rejects(open(lang).api.json("/api/models"), { status: 404, message: TEXT[lang].blocked });
});
