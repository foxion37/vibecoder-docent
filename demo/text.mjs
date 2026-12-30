// 체험 페이지에만 나오는 글(ADR 0171). 앱의 화면 글은 app/i18n 에 있다.
// badge/note(좁으면 short)/install/language: 맨 위 띠, title/description: 링크 미리보기, answer: 새 질문에 하는 답, blocked: 체험판에서 못 하는 일.
const REPO = "https://github.com/foxion37/vibecoder-docent";
export const TEXT = {
	en: {
		note: "This is a demo. These records are made up, so tap around freely.", short: "Demo, made-up records", install: "Install", language: "Language", href: REPO,
		title: "Vibecoder Docent demo", description: "Translates what your AI says into plain, easy words. Try it with made-up records, no install needed.",
		answer: { headline: "This demo can't answer new questions.", explain: `The records and explanations here were written ahead of time. Once installed, Docent reads what your own AI did and answers right here.\n\n[Install Docent](${REPO})` },
		blocked: "This isn't available in the demo.",
	},
	ko: {
		note: "체험판이에요. 지어낸 기록이니 마음껏 눌러 보세요.", short: "체험판, 지어낸 기록", install: "설치하기", language: "언어", href: `${REPO}/blob/main/README.ko.md`,
		title: "바이브코더 도슨트 체험판", description: "AI가 출력한 말을 쉽게 번역해 줘요. 설치하지 않고 지어낸 기록으로 눌러 보세요.",
		answer: { headline: "체험판은 새 질문에 답하지 못해요.", explain: `여기 있는 기록과 설명은 미리 써 둔 예시예요. 설치하면 내 AI가 한 일을 읽고 이 자리에서 답해요.\n\n[도슨트 설치하기](${REPO}/blob/main/README.ko.md)` },
		blocked: "체험판에서는 쓸 수 없어요.",
	},
	"zh-CN": {
		note: "这是体验版。记录都是虚构的，随便点点看。", short: "体验版，虚构记录", install: "安装", language: "语言", href: `${REPO}/blob/main/README.zh-CN.md`,
		title: "Vibecoder Docent 体验版", description: "把 AI 说的话翻译成简单易懂的话。无需安装，用虚构的记录试试看。",
		answer: { headline: "体验版无法回答新问题。", explain: `这里的记录和讲解都是提前写好的示例。安装 Docent 后，它会读取你的 AI 做过的事，并在这里回答。\n\n[安装 Docent](${REPO}/blob/main/README.zh-CN.md)` },
		blocked: "体验版不支持此功能。",
	},
	ja: {
		note: "これは体験版です。記録はすべて架空なので自由に押してみてください。", short: "体験版、架空の記録", install: "インストール", language: "言語", href: `${REPO}/blob/main/README.ja.md`,
		title: "Vibecoder Docent 体験版", description: "AIの言葉をやさしく翻訳します。インストールせずに、架空の記録で試せます。",
		answer: { headline: "体験版では新しい質問に答えられません。", explain: `ここにある記録と説明は、あらかじめ用意した例です。インストールすると、あなたのAIがしたことを読んで、ここで答えます。\n\n[ドーセントをインストール](${REPO}/blob/main/README.ja.md)` },
		blocked: "体験版では使えません。",
	},
	es: {
		note: "Esta es una demo. Los registros son inventados, toca lo que quieras.", short: "Demo, datos inventados", install: "Instalar", language: "Idioma", href: `${REPO}/blob/main/README.es.md`,
		title: "Demo de Vibecoder Docent", description: "Traduce lo que dice tu IA a palabras sencillas. Pruébalo con registros inventados, sin instalar nada.",
		answer: { headline: "Esta demo no puede responder preguntas nuevas.", explain: `Los registros y las explicaciones de aquí se escribieron de antemano. Al instalarlo, Docent lee lo que hizo tu IA y responde aquí mismo.\n\n[Instalar Docent](${REPO}/blob/main/README.es.md)` },
		blocked: "No está disponible en la demo.",
	},
};
