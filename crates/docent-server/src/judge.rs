//! 전체 보기의 할 일 종류를 판정 전용 모델로 고른다(ADR 0167). 이런 모델은 정해 준 답 가운데 하나를 고를 뿐 문장을 쓰지 못한다.
//! 쉬운 한 줄은 짧은 정리 모델이 쓴다(`brief`). 사용자가 직접 고르고 키를 넣었을 때만 부른다.
use std::sync::{Arc, OnceLock, PoisonError, RwLock};
use std::time::Duration;

use docent_core::i18n::{Lang, t};
use docent_core::js::{JsObject, JsStr, JsValue, parse, stringify};

use crate::brief::{self, KINDS};
use crate::error::{Error, Result};
use crate::jev::Jev;
use crate::jv::{object, s};
use crate::secret::{GEMINI_KEY, JEV_KEY, SecretStore};
use crate::settings::Env;

const GEMINI_URL: &str = "https://generativelanguage.googleapis.com/v1beta/decisions";
const GEMINI_MODEL: &str = "gemini-decision-2";
const TIMEOUT: Duration = Duration::from_millis(8000);

/// 고를 수 있는 판정 모델. `key` 는 환경변수와 비밀 저장소의 이름, `page` 는 가입하고 키를 만드는 곳이다.
struct Judge {
    id: &'static str,
    name: &'static str,
    key: &'static str,
    page: &'static str,
}

const JUDGES: [Judge; 2] = [
    Judge { id: "jev", name: "Jev 1.16", key: JEV_KEY, page: "https://console.typesafe.ai/keys" },
    Judge { id: "gemini", name: "Gemini Decision 2", key: GEMINI_KEY, page: "https://aistudio.google.com/apikey" },
];

/// 프로필의 `judge` 값. 모르는 값은 None 이다.
pub fn known(value: &JsValue) -> Option<&'static str> {
    JUDGES.iter().find(|judge| crate::jv::is_str(value, judge.id)).map(|judge| judge.id)
}

pub struct Judges {
    jev: Arc<Jev>,
    gemini: RwLock<Option<String>>,
    gemini_url: String,
    client: reqwest::Client,
    /// 키를 저장할 곳. 쓰면 안 되는 환경이면 비어 있다.
    store: OnceLock<Arc<dyn SecretStore>>,
    /// 두 창이 함께 넣어도 지금 쓰는 키와 저장한 키가 같게 한 번에 하나씩 한다.
    entry: tokio::sync::Mutex<()>,
}

impl Judges {
    pub fn new(jev: Arc<Jev>, gemini_url: String) -> Self {
        let client = reqwest::Client::builder().redirect(reqwest::redirect::Policy::none()).no_proxy().timeout(TIMEOUT).build().expect("http client");
        Self { jev, gemini: RwLock::default(), gemini_url, client, store: OnceLock::new(), entry: tokio::sync::Mutex::default() }
    }

    /// 시험이 가짜 서버를 두는 주소. 평소에는 Google 의 주소다.
    pub fn url_from(env: Env) -> String {
        env("DOCENT_GEMINI_DECISIONS_URL").unwrap_or_else(|| GEMINI_URL.to_string())
    }

    pub fn jev(&self) -> &Jev {
        &self.jev
    }

    pub fn set_store(&self, store: Arc<dyn SecretStore>) {
        let _ = self.store.set(store);
    }

    /// 키를 넣는다. 빈 글은 키가 아니다.
    pub fn set_key(&self, id: &str, key: String) {
        if id == "jev" {
            self.jev.set_key(key);
        } else if !key.is_empty() {
            *self.gemini.write().unwrap_or_else(PoisonError::into_inner) = Some(key);
        }
    }

    /// 비어 있을 때만 넣는다. 넣었으면 참.
    pub fn fill_key(&self, id: &str, key: String) -> bool {
        if id == "jev" {
            return self.jev.fill_key(key);
        }
        let mut slot = self.gemini.write().unwrap_or_else(PoisonError::into_inner);
        let empty = slot.is_none() && !key.is_empty();
        if empty {
            *slot = Some(key);
        }
        empty
    }

    fn gemini_key(&self) -> Option<String> {
        self.gemini.read().unwrap_or_else(PoisonError::into_inner).clone()
    }

    pub fn ready(&self, id: &str) -> bool {
        if id == "jev" { self.jev.enabled() } else { self.gemini_key().is_some() }
    }

    /// 설정 화면의 목록: 이름, 키가 있는지, 키를 만드는 곳. 키는 내보내지 않는다.
    pub fn list(&self) -> JsValue {
        crate::jv::arr(JUDGES.iter().map(|j| object([("id", s(j.id)), ("name", s(j.name)), ("ready", JsValue::Bool(self.ready(j.id))), ("url", s(j.page))])).collect())
    }

    /// 에이전트의 마지막 말에서 사용자가 할 일의 종류. 키가 없거나 실패하면 None.
    pub async fn kind(&self, id: &str, said: &str) -> Option<&'static str> {
        let answers = match id {
            "jev" => self.jev.judge_kind(&JsStr::from(said), &question()).await,
            _ => self.gemini(&self.gemini_key()?, said).await.ok(),
        }?;
        kind_of(&answers)
    }

    /// 실패는 HTTP 상태, 연결이나 읽기 실패면 None.
    async fn gemini(&self, key: &str, said: &str) -> std::result::Result<JsValue, Option<u16>> {
        let body = object([("model", s(GEMINI_MODEL)), ("input", s(said)), ("questions", question())]);
        let request = self.client.post(&self.gemini_url).header("x-goog-api-key", key).header("content-type", "application/json");
        let res = request.body(stringify(&body).unwrap_or_default()).send().await.map_err(|_| None)?;
        if !res.status().is_success() {
            return Err(Some(res.status().as_u16()));
        }
        let out = parse(&res.text().await.map_err(|_| None)?).map_err(|_| None)?;
        Ok(out.get("answers").clone())
    }

    /// 화면에서 받은 키를 한 번 불러 본 뒤 쓰고 저장한다. `saved` 가 거짓이면 이번에 켜 있는 동안만 쓴다. 키는 응답과 오류에 넣지 않는다.
    pub async fn accept_key(&self, id: &JsValue, key: &JsValue, lang: Lang) -> Result<JsValue> {
        let judge = JUDGES.iter().find(|judge| crate::jv::is_str(id, judge.id)).ok_or_else(|| Error::new(400, t(lang, "server.judge.unknown")))?;
        let key = key.as_str().map(|key| key.to_utf8_lossy().trim().to_string()).filter(|key| (8..=512).contains(&key.len()) && key.bytes().all(|b| b.is_ascii_graphic()));
        let key = key.ok_or_else(|| Error::new(400, t(lang, "server.judge.key_shape")))?;
        let tried = match judge.id {
            "jev" => self.jev.try_kind(&key, &JsStr::from("ok"), &question()).await,
            _ => self.gemini(&key, "ok").await,
        };
        // 쓸 수 있는 답까지 와야 연결된 것이다.
        let tried = tried.and_then(|answers| kind_of(&answers).ok_or(None));
        tried.map_err(|status| match status {
            Some(400 | 401 | 403) => Error::new(400, t(lang, "server.judge.key_refused")),
            Some(402 | 429) => Error::new(502, t(lang, "server.judge.key_limit")),
            _ => Error::new(502, t(lang, "server.judge.unreachable")),
        })?;
        let _entry = self.entry.lock().await;
        self.set_key(judge.id, key.clone());
        let saved = match self.store.get().cloned() {
            // 키체인 허용 창에 답할 때까지 기다린다. 끝나기 전에 답하면 저장했는지 틀리게 알린다.
            Some(store) => tokio::task::spawn_blocking(move || store.store(judge.key, &key).is_ok()).await.unwrap_or(false),
            None => false,
        };
        Ok(object([("saved", JsValue::Bool(saved)), ("judges", self.list())]))
    }
}

/// 답에서 고른 종류. 모르는 말이면 None.
fn kind_of(answers: &JsValue) -> Option<&'static str> {
    brief::known_kind(answers.get("kind").get("choice"))
}

/// 두 서비스가 같은 모양으로 받는 고르기 질문.
fn question() -> JsValue {
    let mut criteria = JsObject::new();
    for (kind, meaning) in KINDS {
        criteria.set(kind, s(meaning));
    }
    object([("kind", object([("type", s("choice")), ("instructions", s(brief::KIND_QUESTION)), ("criteria", JsValue::Object(criteria))]))])
}

#[cfg(test)]
mod tests {
    use std::sync::Mutex;

    use axum::http::{HeaderMap, StatusCode};
    use axum::routing::post;
    use tokio::net::TcpListener;

    use super::*;

    struct Fake(Mutex<Vec<(String, String)>>);

    impl SecretStore for Fake {
        fn read(&self, _: &str) -> std::result::Result<Option<String>, String> {
            Ok(None)
        }

        fn store(&self, name: &str, value: &str) -> std::result::Result<(), String> {
            self.0.lock().unwrap().push((name.into(), value.into()));
            Ok(())
        }
    }

    /// 키가 `good-key-1` 일 때만 받고, 입력에 "골라" 가 있으면 choose, "ok" 면 none, 아니면 모르는 말로 답하는 가짜 서버.
    async fn judges() -> Judges {
        let app = axum::Router::new().route(
            "/",
            post(|headers: HeaderMap, body: String| async move {
                if headers.get("x-goog-api-key").is_none_or(|key| key != "good-key-1") {
                    return (StatusCode::BAD_REQUEST, r#"{"error":{"message":"API key not valid: secret-echo"}}"#.to_string());
                }
                let input = parse(&body).unwrap();
                assert!(input.get("questions").get("kind").get("criteria").get("none").as_str().is_some());
                let kind = match crate::jv::string_or_empty(input.get("input")) {
                    said if said.contains("골라") => "choose",
                    said if said == "ok" => "none",
                    _ => "sometimes",
                };
                (StatusCode::OK, format!(r#"{{"answers":{{"kind":{{"type":"choice","choice":"{kind}"}}}}}}"#))
            }),
        );
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let url = format!("http://{}/", listener.local_addr().unwrap());
        tokio::spawn(async move { axum::serve(listener, app).await });
        Judges::new(Arc::new(Jev::new(crate::jev::JevConfig::from_env(&|_| None))), url)
    }

    #[tokio::test]
    async fn a_key_is_tried_before_it_is_kept() {
        let judges = judges().await;
        let vault = Arc::new(Fake(Mutex::default()));
        judges.set_store(vault.clone());
        let accept = |id: &str, key: &str| {
            let (id, key) = (s(id), s(key));
            let judges = &judges;
            async move { judges.accept_key(&id, &key, Lang::Ko).await }
        };
        assert_eq!(judges.kind("gemini", "골라 주세요").await, None, "키가 없다");
        for (id, key) in [("gemini", "wrong-key-1"), ("gemini", "두 줄\n키"), ("gemini", ""), ("other", "good-key-1")] {
            let failed = accept(id, key).await.unwrap_err();
            assert_eq!(failed.status, 400);
            assert!(!failed.message.contains("wrong-key") && !failed.message.contains("secret-echo"), "{}", failed.message);
        }
        assert!(!judges.ready("gemini") && vault.0.lock().unwrap().is_empty(), "틀린 키는 남기지 않는다");
        let kept = accept("gemini", " good-key-1 ").await.unwrap();
        assert_eq!(kept.get("saved"), &JsValue::Bool(true));
        assert!(!stringify(&kept).unwrap().contains("good-key"), "키를 돌려주지 않는다");
        assert_eq!(*vault.0.lock().unwrap(), [("GEMINI_API_KEY".to_string(), "good-key-1".to_string())]);
        assert!(!judges.fill_key("gemini", "old-key-00".into()), "늦게 읽은 옛 키로 덮지 않는다");
        assert_eq!(judges.kind("gemini", "둘 중 골라 주세요").await, Some("choose"));
        assert_eq!(judges.kind("gemini", "끝났어요").await, None, "모르는 답은 버린다");
    }
}
