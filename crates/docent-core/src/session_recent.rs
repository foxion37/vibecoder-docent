//! 세션 목록의 "최근 작업" 한 줄(`app/session-recent.mjs`). 모델을 부르지 않고 전사 꼬리에서 고른다.
//! 에이전트의 마지막 답은 보통 결론부터 쓰므로 그 첫 문장을 쓰고, 답 글이 없으면 마지막 사용자 요청을 쓴다.
use std::sync::LazyLock;

use fancy_regex::Regex;

use crate::js::{JS_WS_CLASS, JsValue, collapse_whitespace, parse, prefix16, stringify, trim, utf16_len};
use crate::session_view::text_of;

const MAX: usize = 160;

fn regex(pattern: &str) -> Regex {
    Regex::new(pattern).expect("valid regex")
}

static RULE: LazyLock<Regex> =
    LazyLock::new(|| regex(&format!(r"^(?:[-*_=][{JS_WS_CLASS}]*){{3,}}$")));
static MARKS: LazyLock<Regex> = LazyLock::new(|| {
    regex(&format!(
        r"^(?:#{{1,6}}[{ws}]+|>[{ws}]*|[-*+][{ws}]+|[0-9]+[.)][{ws}]+)+",
        ws = JS_WS_CLASS
    ))
});
static LINK: LazyLock<Regex> = LazyLock::new(|| regex(r"\[([^\]]*)\]\([^)]*\)"));
static EMPHASIS: LazyLock<Regex> = LazyLock::new(|| regex(r"\*\*|__|`"));
static SENTENCE_END: LazyLock<Regex> =
    LazyLock::new(|| regex(&format!(r#"[.!?](?=[{JS_WS_CLASS}]|$)|[。！？](?![。！？」』）】》〉〕］”’"')\]])"#)));

/// Markdown 답에서 화면 한 줄에 쓸 첫 문장. 코드 블록, 표, 구분선은 건너뛴다.
pub fn first_sentence(text: &str) -> String {
    let mut fenced = false;
    for raw in text.split('\n') {
        let line = trim(raw);
        if line.starts_with("```") || line.starts_with("~~~") {
            fenced = !fenced;
            continue;
        }
        if fenced
            || line.is_empty()
            || line.starts_with('|')
            || line.starts_with('<')
            || RULE.is_match(line).unwrap_or(false)
        {
            continue;
        }
        let stripped = MARKS.replace(line, "");
        let linked = LINK.replace_all(&stripped, "$1");
        let plain = collapse_whitespace(&EMPHASIS.replace_all(&linked, ""));
        if plain.is_empty() {
            continue;
        }
        let sentence = match SENTENCE_END.find(&plain).ok().flatten() {
            Some(m) => &plain[..m.end()],
            None => &plain,
        };
        return if utf16_len(sentence) > MAX {
            format!("{}…", prefix16(sentence, MAX - 1))
        } else {
            sentence.to_string()
        };
    }
    String::new()
}

/// 정규화된 이벤트(`{kind, text}`) 목록에서 최근 작업 한 줄. 없으면 "".
pub fn recent_line(events: &[JsValue]) -> String {
    for kind in ["assistant", "user"] {
        for ev in events.iter().rev() {
            if !ev.get("kind").as_str().is_some_and(|k| k.eq_str(kind)) {
                continue;
            }
            let line = first_sentence(&text_of(ev.get("text")));
            if !line.is_empty() {
                return line;
            }
        }
    }
    String::new()
}

/// 사건이 없어도 질문이 끝난 것을 알려 주는 기록: 도구 결과, 멈춤, 차례 끝, 세션 닫힘.
const TALK: [&str; 8] = ["\"role\"", "\"tool_result\"", "\"function_call_output\"", "\"custom_tool_call_output\"", "\"toolResult\"", "\"turn_aborted\"", "\"task_complete\"", "\"session_exit\""];
const SETTLED: [&str; 3] = ["success", "cancelled", "error"];

/// 사용자의 대답을 기다리는 질문. 질문 도구는 대답이 와야 다음 기록이 붙으므로, 맨 끝 대화 기록이 질문이면 기다리는 중이다.
/// 토큰 수나 표시 상태처럼 대화가 아닌 기록은 건너뛴다. 끝났는지 알 수 없는 기록은 기다린다고 보지 않는다.
/// `events` 는 기록 한 줄을 정규화한 사건으로 바꾼다. 글을 줄이기 전에 비밀값을 가리는 일은 부른 쪽이 한다.
/// 둘째 값은 고를 선택지가 있는지다. 질문이 없으면 빈 글이다.
pub fn waiting_question(tail: &str, events: impl Fn(&str) -> Vec<JsValue>) -> (String, bool) {
    for entry in tail.lines().rev().filter(|l| !l.trim().is_empty()).take(40) {
        let (mut rewritten, mut settled) = (None, false);
        if entry.contains("\"$set\"") || entry.contains("\"toolCalls\"") {
            // Gemini 는 질문과 그 결과를 같은 기록에 두고, 대화 전체를 한 기록으로 다시 쓰기도 한다. 다시 썼으면 마지막 기록만 본다.
            let record = parse(entry).unwrap_or_default();
            let set = record.get("$set");
            let last = match set.get("messages").as_array() {
                Some(all) if all.is_empty() => break,
                Some(all) => all.last(),
                None if set.as_object().is_some() => continue,
                None => None,
            };
            let calls = last.unwrap_or(&record).get("toolCalls").as_array();
            settled = calls.into_iter().flatten().any(|call| call.get("name").as_str().is_some_and(|n| n.eq_str("ask_user")) && call.get("status").as_str().is_some_and(|s| SETTLED.iter().any(|done| s.eq_str(done))));
            rewritten = last.and_then(stringify);
        }
        let entry = rewritten.as_deref().unwrap_or(entry);
        let seen = events(entry);
        // 한 번에 여러 질문을 하면 고를 것이 있는 질문을 앞세운다.
        let questions = || seen.iter().filter(|ev| ev.get("kind").as_str().is_some_and(|k| k.eq_str("question")));
        let choice = questions().find(|ev| ev.get("options").as_array().is_some_and(|all| !all.is_empty()));
        // 고를 것만 있고 묻는 글이 없는 칸이면 다른 질문의 글을 쓴다.
        let asked = choice.into_iter().chain(questions()).map(|ev| first_sentence(&text_of(ev.get("text")))).find(|text| !text.is_empty()).map(|text| (text, choice.is_some()));
        if let Some(question) = asked.filter(|_| !settled) {
            return question;
        }
        if settled || !seen.is_empty() || TALK.iter().any(|talk| entry.contains(talk)) {
            break;
        }
    }
    (String::new(), false)
}
