// 체험 페이지의 첫 스크립트(ADR 0171). 앱의 스크립트보다 먼저 실행되어 /api/ 요청을 가짜 서버로 돌린다. 앱 코드는 고치지 않는다.
import { actionOf } from "/conversations.mjs";
import { createDemoServer, rebase } from "/demo/server.mjs";
import { TEXT } from "/demo/text.mjs";

const lang = document.documentElement.lang, bar = document.querySelector("#demoBar");
const network = globalThis.fetch.bind(globalThis);
const server = network(`/demo/data/${lang}.json`).then(async (response) => {
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return createDemoServer(rebase(await response.text()), TEXT[lang], { lang, version: bar.dataset.version, whole: JSON.parse(document.querySelector("#i18n").textContent)["conv.all"], actionOf });
});
globalThis.fetch = async (input, init) => {
	const url = new URL(input instanceof Request ? input.url : input, location.href);
	return url.origin === location.origin && url.pathname.startsWith("/api/") ? (await server)(url, init) : network(input, init);
};
// 이 컴퓨터, 모델, 설치된 서버가 있어야 하는 설정은 숨긴다. 방향 키로 탭을 옮길 때도 건너뛰게 hidden 을 함께 둔다(CSS 는 bar.css).
for (const node of document.querySelectorAll("[data-pc-only], #tabDocent, #tabLink")) node.hidden = true;
// 오프라인 화면(서비스 워커)은 두지 않는다.
if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new Error("demo"));
// 설치 안내와 처음 둘러보기는 띄우지 않는다. 둘러보기는 설정에서 볼 수 있다.
for (const key of ["welcomeDone", "stepsGuideDone"]) try { localStorage.setItem(`docent.${key}`, "1"); } catch {}
bar.querySelector("select").onchange = (event) => {
	const next = event.target.value;
	try { localStorage.setItem("docent.lang", next); } catch {}
	location.href = next === "en" ? "/demo/" : `/demo/${next}/`;
};
