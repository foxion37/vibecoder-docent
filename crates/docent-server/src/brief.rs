//! 전체 보기의 쉬운 한 줄과 내가 할 일(ADR 0165). 세션의 마지막 말만 짧게 보내고, 그 말이 바뀔 때만 다시 만든다.
//! 모델 호출과 같은 요청 합치기는 `ask`, 여기는 프롬프트, 입력, 파싱, 캐시 파일이다.
use docent_core::evidence::{frames, source_hash};
use docent_core::i18n::Lang;
use docent_core::js::{JsValue, parse, stringify};

use crate::about::clip;
use crate::error::Result;
use crate::jv::{is_str, now_iso, object, s};
use crate::learning::{fill_output_language, strip_fence};
use crate::store::Store;

const TEMPLATE: &str = include_str!("prompts/session-brief.txt");
const FILE: &str = "session-brief.json";
const LINE_MAX: usize = 90;
/// 마지막 말은 결론이 앞에, 남은 일이 뒤에 있는 일이 많아 앞뒤를 보낸다.
const HEAD_MAX: usize = 900;
const TAIL_MAX: usize = 600;
const CACHE_MAX: usize = 400;

pub fn prompt(lang: Lang) -> String {
    fill_output_language(TEMPLATE, lang, "headline 과 todo 는 {언어}로 쓰고 위 예시가 한국어여도 따르지 않는다.")
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Brief {
    pub headline: String,
    pub todo: String,
}

/// 도구 호출 줄 `→ 이름(…)`. 이름에 빈칸이 있는 도구도 있다. 괄호 앞을 띄운 보통 글과 가린다.
fn is_call(text: &str) -> bool {
    text.strip_prefix("→ ").and_then(|rest| rest.split_once('(')).is_some_and(|(name, _)| !name.contains('\n') && !name.ends_with(char::is_whitespace))
}

/// 전사에서 주 에이전트가 마지막으로 한 말. 도구 호출(`→ 이름(…)`)과 하위 에이전트의 글(`  │ `)도 assistant 로 적히므로 뺀다. 없으면 빈 문자열.
pub fn last_said(transcript: &str) -> String {
    let all = frames(transcript);
    let last = all.iter().rev().find(|f| is_str(f.meta.get("role"), "assistant") && !f.text.trim().is_empty() && !is_call(f.text) && !f.text.starts_with("  │ "));
    let text = last.map_or("", |f| f.text.trim());
    let count = text.chars().count();
    if count <= HEAD_MAX + TAIL_MAX {
        return text.to_string();
    }
    let head: String = text.chars().take(HEAD_MAX).collect();
    let tail: String = text.chars().skip(count - TAIL_MAX).collect();
    format!("{head}\n…\n{tail}")
}

/// 모델에 보낼 입력 JSON. 대답을 기다리는 질문이 있으면 그 질문이 지금 상황이다.
pub fn input(said: &str, question: &str) -> String {
    stringify(&object([("said", s(said)), ("question", s(question))])).unwrap_or_default()
}

/// 모델 출력(JSON 객체 하나, 코드 울타리는 허용). 한 줄이 없거나 읽을 수 없으면 None.
pub fn parse_brief(raw: &str) -> Option<Brief> {
    let value = parse(strip_fence(raw)).ok()?;
    let text = |key: &str| clip(&value.get(key).as_str().map(|v| v.to_utf8_lossy()).unwrap_or_default(), LINE_MAX);
    let headline = text("headline");
    (!headline.is_empty()).then(|| Brief { headline, todo: text("todo") })
}

fn cache_key(lang: Lang, id: &str) -> String {
    format!("{}:{id}", lang.tag())
}

async fn read(store: &Store) -> JsValue {
    let bytes = tokio::fs::read(store.home().join(FILE)).await.unwrap_or_default();
    parse(&String::from_utf8_lossy(&bytes)).ok().filter(|v| v.as_object().is_some()).unwrap_or_else(|| object([]))
}

/// 같은 입력으로 만들어 둔 것.
pub async fn lookup(store: &Store, lang: Lang, id: &str, input: &str) -> Option<Brief> {
    let file = read(store).await;
    let entry = file.get(&cache_key(lang, id));
    let text = |key: &str| entry.get(key).as_str().map(|v| v.to_utf8_lossy()).unwrap_or_default();
    is_str(entry.get("source"), &source_hash(input)).then(|| Brief { headline: text("headline"), todo: text("todo") })
}

/// 저장한다. 세션마다 하나만 두고 `CACHE_MAX` 를 넘으면 오래된 것부터 지운다. 호출자가 한 번에 하나씩 부른다.
pub async fn save(store: &Store, lang: Lang, id: &str, input: &str, made: &Brief) -> Result<()> {
    let mut file = read(store).await;
    let map = file.as_object_mut().expect("read gives an object");
    map.set(&cache_key(lang, id), object([("source", s(&source_hash(input))), ("headline", s(&made.headline)), ("todo", s(&made.todo)), ("ts", s(&now_iso()))]));
    if map.len() > CACHE_MAX {
        let mut by_age: Vec<(String, String)> = map.iter().map(|(k, v)| (v.get("ts").as_str().map(|t| t.to_utf8_lossy()).unwrap_or_default(), k.to_utf8_lossy())).collect();
        by_age.sort();
        for (_, key) in by_age.into_iter().take(map.len() - CACHE_MAX) {
            map.remove(&key);
        }
    }
    store.write_json(FILE, &file).await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_headline_and_optional_todo() {
        assert_eq!(parse_brief("```json\n{\"headline\":\" 로그인이  됐어요. \",\"todo\":\"\"}\n```"), Some(Brief { headline: "로그인이 됐어요.".into(), todo: String::new() }));
        assert_eq!(parse_brief(r#"{"todo":"등록해 주세요."}"#), None, "한 줄이 없다");
        assert_eq!(parse_brief("로그인이 됐어요."), None);
        assert_eq!(parse_brief(&format!(r#"{{"headline":"{}"}}"#, "가".repeat(300))).unwrap().headline.chars().count(), LINE_MAX);
    }

    #[test]
    fn last_said_skips_tool_calls_and_subagents() {
        let mut w = docent_core::evidence::SourceWriter::new("s", None);
        let mut frame = |role: &str, text: &str| docent_transcripts::source::mark(&mut w, &object([("uuid", s(text))]), text, role, None);
        let md = [frame("assistant", "로그인이 됐어요."), frame("assistant", "→ Bash(npm test --token abc)"), frame("tool", "⇒ Bash ok"), frame("assistant", "→ Read File(/work/.env)"), frame("assistant", "  │ 하위 에이전트의 말")].join("\n\n");
        assert_eq!(last_said(&md), "로그인이 됐어요.");
        let arrow = frame("assistant", "→ 다음은 배포예요 (선택)");
        assert_eq!(last_said(&format!("{md}\n\n{arrow}")), "→ 다음은 배포예요 (선택)", "보통 글");
        assert_eq!(last_said(""), "");
    }

    #[tokio::test]
    async fn is_made_again_only_when_the_last_words_change() {
        let dir = tempfile::tempdir().unwrap();
        let store = Store::new(dir.path().to_path_buf());
        let made = Brief { headline: "됐어요.".into(), todo: String::new() };
        save(&store, Lang::Ko, "s1", &input("done", ""), &made).await.unwrap();
        assert_eq!(lookup(&store, Lang::Ko, "s1", &input("done", "")).await, Some(made));
        assert_eq!(lookup(&store, Lang::Ko, "s1", &input("done", "배포할까요?")).await, None, "질문이 생겼다");
        assert_eq!(lookup(&store, Lang::En, "s1", &input("done", "")).await, None, "다른 언어");
    }
}
