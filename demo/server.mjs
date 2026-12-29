// 체험 페이지의 가짜 도슨트 서버(ADR 0171). 화면의 /api/ 요청을 브라우저 안에서 답한다. 밖으로 나가는 요청은 없고, 바꾼 것은 새로고침하면 사라진다.
const STAMP = /\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z/g;
/** 받아 둔 응답의 시각을 지금 기준으로 옮긴다. "3분 전"이 언제 열어도 3분 전이다. */
export function rebase(text, now = Date.now()) {
	const shift = now - Date.parse(JSON.parse(text).recordedAt);
	const data = JSON.parse(text.replace(STAMP, (at) => new Date(Date.parse(at) + shift).toISOString()));
	// 자정이 막 지났을 때도 "오늘 끝난 일"이 비지 않게, 끝난 작업은 오늘 안으로 당긴다.
	const midnight = new Date(now).setHours(0, 0, 0, 0), done = data.api["/api/sessions"].filter((session) => !session.open).sort((a, b) => b.updated.localeCompare(a.updated));
	if (!done.some((session) => Date.parse(session.updated) < midnight)) return data;
	done.forEach((session, i) => {
		// 카드와 지난 문답의 시각도 같은 만큼 옮긴다.
		const move = now - ((now - midnight) * (i + 1)) / (done.length + 1) - Date.parse(session.updated);
		const moved = (value) => JSON.parse(JSON.stringify(value).replace(STAMP, (at) => new Date(Date.parse(at) + move).toISOString()));
		session.updated = moved(session.updated);
		data.live[session.id] = moved(data.live[session.id]);
		for (const path of Object.keys(data.api)) if (path.startsWith("/api/history?") && new URLSearchParams(path.split("?")[1]).get("id") === session.id) data.api[path] = moved(data.api[path]);
	});
	return data;
}
const keyOf = (url) => { const query = new URLSearchParams(url.search); query.sort(); return `${url.pathname}?${query}`; };
const wait = (ms, signal) => new Promise((done, fail) => {
	const stop = () => fail(new DOMException("Aborted", "AbortError"));
	if (signal?.aborted) return stop();
	setTimeout(done, ms);
	signal?.addEventListener("abort", stop, { once: true });
});

/** @param data rebase 한 demo/data/<언어>.json, @param words demo/text.mjs 의 한 언어, @param whole 세션 전체 대화의 이름, @param actionOf 앱이 만든 요청문인지 가리는 app/conversations.mjs 의 함수 */
export function createDemoServer(data, words, { lang, version, whole, actionOf, pace = 1 }) {
	const api = new Map(Object.entries(data.api).map(([path, body]) => [keyOf(new URL(path, "http://demo")), body]));
	const read = (path) => api.get(keyOf(new URL(path, "http://demo")));
	const folders = read("/api/folders?profileId=default").folders, favorites = read("/api/favorites?profileId=default"), prefs = read("/api/session-prefs?profileId=default"), profiles = read("/api/profiles");
	const threadOf = (id, text) => data.live[id]?.find((event) => event.focus?.text === text)?.thread ?? "";
	const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
	const missing = () => json({ error: words.blocked }, 404);
	const encoder = new TextEncoder();

	/** 카드 목록을 주고 연결을 열어 둔다. 화면이 끊을 때 닫힌다. */
	const live = (id, signal) => new Response(new ReadableStream({
		start(controller) {
			for (const event of data.live[id] ?? []) controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
			signal?.addEventListener("abort", () => controller.error(new DOMException("Aborted", "AbortError")), { once: true });
		},
	}), { headers: { "content-type": "text/event-stream" } });

	/** 바로 질문(쉽게, 10초)은 그 카드에 써 둔 설명으로, 직접 쓴 질문은 체험판이라는 답으로 답한다. 카드 제목(title)은 그대로 둔다. */
	function ask(body, signal) {
		const thread = body.focus ? threadOf(body.id, body.focus.text) : "", scene = data.replies[body.id]?.[thread];
		const { headline, explain } = (actionOf(body.question) && scene) || words.answer;
		const answer = { requestId: body.requestId, question: body.question, ...(body.focus ? { focus: body.focus } : {}), thread, ...(scene ? { title: scene.headline } : {}), headline, explain, raw: explain, keywords: [], details: [], citations: [], ts: new Date().toISOString() };
		return new Response(new ReadableStream({
			async start(controller) {
				const send = (event) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
				try {
					send({ type: "stage", stage: "explaining" });
					await wait(500 * pace, signal);
					// 글자 묶음으로 흘려 보낸다. 자소가 깨지지 않게 코드 포인트로 자른다.
					const letters = [...`${headline}\n\n${explain}`];
					for (let i = 0; i < letters.length; i += 12) { send({ type: "delta", text: letters.slice(i, i + 12).join("") }); await wait(30 * pace, signal); }
					read(`/api/history?${new URLSearchParams({ id: body.id, profileId: "default" })}`)?.push({ sessionId: body.id, ts: answer.ts, question: body.question, focus: body.focus, thread: answer.thread, answer, ...answer });
					send({ type: "answer", answer });
					controller.close();
				} catch (error) { controller.error(error); }
			},
		}), { headers: { "content-type": "application/x-ndjson" } });
	}

	function change(method, path, body) {
		if (path === "/api/language") return json({ language: body.language });
		if (path === "/api/favorites") {
			const thread = body.focus ? threadOf(body.id, body.focus.text) : "", at = favorites.findIndex((row) => row.sessionId === body.id && row.thread === thread);
			if (at >= 0) favorites.splice(at, 1);
			if (body.favorite) favorites.push({ sessionId: body.id, label: body.focus?.label ?? whole, text: body.focus?.text ?? "", ts: new Date().toISOString(), thread });
			return json({ favorite: body.favorite });
		}
		if (path === "/api/session-prefs") {
			const at = prefs.findIndex((row) => row.sessionId === body.id), next = { ...prefs[at], sessionId: body.id };
			for (const key of ["name", "pinned"]) if (key in body) { if (body[key]) next[key] = body[key]; else delete next[key]; }
			if (at >= 0) prefs.splice(at, 1);
			if (next.name || next.pinned) prefs.push(next);
			return json(next);
		}
		const [, kind, id, items] = /^\/api\/(folders|profiles)(?:\/([^/]+))?(\/items)?$/.exec(path) ?? [];
		if (kind === "profiles" && id && method === "PATCH") {
			const profile = profiles.find((row) => row.id === decodeURIComponent(id));
			return profile ? json(Object.assign(profile, body)) : missing();
		}
		if (kind !== "folders") return missing();
		if (!id) {
			if (folders.some((row) => row.name === body.name)) return json({ error: "" }, 409);
			const ts = new Date().toISOString(), folder = { id: crypto.randomUUID(), name: body.name, items: [], createdAt: ts, updatedAt: ts };
			folders.push(folder);
			return json(folder);
		}
		const at = folders.findIndex((row) => row.id === decodeURIComponent(id)), folder = folders[at];
		if (!folder) return missing();
		if (method === "DELETE") { folders.splice(at, 1); return json({ deleted: true }); }
		if (items) {
			folder.items = folder.items.filter((item) => item.kind !== body.kind || item.key !== body.key);
			if (body.on) folder.items.push({ kind: body.kind, key: body.key });
		} else {
			if (folders.some((row) => row !== folder && row.name === body.name)) return json({ error: "" }, 409);
			folder.name = body.name;
		}
		return json(folder);
	}

	return async (input, init = {}) => {
		const url = new URL(input), method = init.method ?? "GET", id = url.searchParams.get("id"), path = url.pathname;
		const body = init.body ? JSON.parse(init.body) : {};
		if (path === "/api/ask") return ask(body, init.signal);
		if (path === "/api/ask/cancel") return json({ cancelled: true });
		if (method !== "GET") return change(method, path, body);
		if (path === "/api/live") return live(id, init.signal);
		if (path === "/api/jobs") return json([]);
		if (path === "/api/health") return json({ version, release: version, language: lang });
		if (path === "/api/session-brief") return json(data.briefs[id] ?? null);
		if (path === "/api/favorites" && id) return json(favorites.filter((row) => row.sessionId === id));
		const found = api.get(keyOf(url));
		return found === undefined ? missing() : json(found);
	};
}
