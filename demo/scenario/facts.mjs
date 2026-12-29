// 체험 페이지의 지어낸 기록에서 언어와 상관없는 부분(ADR 0171). 글은 <언어>.mjs 에 같은 번호와 같은 순서로 있다.
// at: 몇 분 전, open: 아직 열린 작업, todo/question: 사용자가 할 일, command: AI 가 쓴 명령, fresh: 아직 설명을 받지 않은 카드, terms: <언어>.mjs 의 TERMS 순번.
export const FACTS = [
	{ id: "01", host: "my-mac", ai: "claude", repo: "shop", path: "~/work/shop", branch: "main", open: true, items: [{ at: 3, todo: true, terms: [0,3] }, { at: 30, terms: [1,0] }, { at: 36, command: true }, { at: 44, fresh: true, terms: [1,4] }] },
	{ id: "02", host: "my-mac", ai: "codex", repo: "shop", path: "~/work/shop/.worktrees/cart", branch: "feat/cart", worktree: "cart", open: true, items: [{ at: 1, terms: [4] }, { at: 14, terms: [3] }] },
	{ id: "03", host: "my-mac", ai: "cursor", repo: "shop", path: "~/work/shop/.worktrees/search", branch: "feat/search", worktree: "search", open: true, items: [{ at: 1, terms: [2] }] },
	{ id: "04", host: "my-mac", ai: "omp", repo: "shop", path: "~/work/shop", branch: "main", open: true, items: [{ at: 6, question: true }, { at: 18, terms: [4] }] },
	{ id: "05", host: "my-mac", ai: "omp", repo: "shop", path: "~/work/shop", branch: "main", open: true, auto: "worker", items: [{ at: 20 }] },
	{ id: "06", host: "my-mac", ai: "omp", repo: "shop", path: "~/work/shop", branch: "main", open: true, auto: "worker", items: [{ at: 21, terms: [4] }] },
	{ id: "07", host: "my-mac", ai: "omp", repo: "shop", path: "~/work/shop", branch: "main", open: true, auto: "worker", items: [{ at: 19 }] },
	{ id: "08", host: "my-mini", ai: "omp", repo: "shop", path: "/srv/shop", branch: "main", open: true, items: [{ at: 2, terms: [5,3] }] },
	{ id: "09", host: "my-mac", ai: "claude", repo: "shop-admin", path: "~/work/shop/apps/admin", branch: "main", open: true, items: [{ at: 1, terms: [2] }] },
	{ id: "10", host: "my-mac", ai: "antigravity", repo: "cafe-menu", path: "~/work/cafe-menu", branch: "main", open: true, items: [{ at: 11, todo: true, kind: "type" }] },
	{ id: "11", host: "my-mac", ai: "claude", repo: "cafe-menu", path: "~/work/cafe-menu/.worktrees/hours", branch: "feat/hours", worktree: "hours", items: [{ at: 95 }] },
	{ id: "12", host: "my-mac", ai: "opencode", repo: "travel-notes", path: "~/personal/2026/travel-notes", branch: "main", items: [{ at: 170 }] },
	{ id: "13", host: "my-mini", ai: "codex", repo: "blog", path: "/srv/sites/blog", branch: "release/2.0", open: true, items: [{ at: 1, terms: [3,5] }] },
	{ id: "14", host: "my-mini", ai: "gemini", repo: "blog", path: "/srv/sites/blog/.worktrees/en", branch: "feat/en", worktree: "en", items: [{ at: 240 }] },
];
export const sessionId = ({ id, repo }) => `claude:-w-${repo}/a1111111-0000-4000-8000-0000000000${id}.jsonl`;
/** 제목 조각을 문장으로 닫는다. 물음은 그대로 둔다. */
export const sentence = (lang) => (title) => title + (/[?？]$/.test(title) ? "" : /^(ja|zh)/.test(lang) ? "。" : ".");
