//! 모델 카탈로그(`app/models.mjs`)와 설명 대상 세션의 모델(`app/session-model.mjs`, ADR 0069).
//! 카탈로그는 `omp models --json` 이다. 공급자 인증이나 실제 청구를 증명하지 않는다.
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use docent_core::evidence::frames;
use docent_core::i18n::{Lang, t};
use docent_core::js::{JsValue, parse, trim};

use crate::catalog::run;
use crate::error::{Error, Result};
use crate::jv::{self, arr, is_str, object, s};
use crate::tools;

const CATALOG_TTL: Duration = Duration::from_secs(60);
const SNAPSHOT_TTL: &str = "OMP_AUTH_BROKER_SNAPSHOT_TTL_MS";
/// 같은 id 가 여러 공급자에 있을 때 세션 호스트별로 먼저 볼 공급자.
const HOME_PROVIDERS: [(&str, &[&str]); 3] =
    [("claude", &["anthropic"]), ("codex", &["openai-codex", "openai"]), ("gemini", &["google", "google-gemini-cli", "google-antigravity"])];

fn catalog_error(lang: Lang) -> Error {
    Error::new(502, t(lang, "server.models.catalog_error"))
}

/// `OMP_BIN` 을 실제로 실행할 명령(ADR 0062). `.js`, `.mjs`, `.cjs` 는 shebang 에 기대지 않고 `DOCENT_NODE`(없으면 PATH 의 node)로 실행한다(계획 §6-8).
pub fn omp_command<S: AsRef<std::ffi::OsStr>>(args: &[S]) -> tokio::process::Command {
    // 찾지 못했으면 적힌 이름 그대로 불러 실패를 낸다. 찾은 자리로 부르면 앱과 로그인 서비스의 좁은 PATH 에서도 켜진다(ADR 0159).
    let found = tools::omp_bin();
    let bin = found.as_ref().map_or_else(|| std::env::var("OMP_BIN").unwrap_or_else(|_| "omp".to_string()), |bin| bin.to_string_lossy().into_owned());
    let lower = bin.to_ascii_lowercase();
    let mut cmd = if [".js", ".mjs", ".cjs"].iter().any(|ext| lower.ends_with(ext)) {
        let node = std::env::var("DOCENT_NODE").ok().filter(|n| !n.is_empty()).unwrap_or_else(|| "node".to_string());
        let mut cmd = tokio::process::Command::new(node);
        cmd.arg(&bin);
        cmd
    } else {
        tokio::process::Command::new(&bin)
    };
    // 도슨트의 비밀값은 어떤 호출에도 넘기지 않는다.
    cmd.args(args).env_remove("DOCENT_TELEGRAM_TOKEN").env_remove("TYPESAFE_API_KEY");
    if let Some(bin) = &found {
        cmd.env("PATH", tools::path_with(bin));
    }
    // 로그인 정보를 다른 컴퓨터(auth broker)에서 받는 omp 는 받아 둔 사본을 1시간만 믿어, 그 컴퓨터가 꺼져 있으면 켜지지 못한다. 일주일로 늘린다(ADR 0153).
    if std::env::var_os(SNAPSHOT_TTL).is_none() {
        cmd.env(SNAPSHOT_TTL, "604800000");
    }
    cmd
}

fn catalog_cost(cost: &JsValue) -> JsValue {
    let valid = |v: &JsValue| matches!(v, JsValue::Number(n) if n.is_finite() && *n >= 0.0);
    if !cost.truthy() || !valid(cost.get("input")) || !valid(cost.get("output")) {
        return JsValue::Null;
    }
    let mut out = object([("input", cost.get("input").clone()), ("output", cost.get("output").clone())]);
    for key in ["cacheRead", "cacheWrite"] {
        if valid(cost.get(key)) {
            crate::jv::set(&mut out, key, cost.get(key).clone());
        }
    }
    out
}

fn nonempty(v: &JsValue) -> Option<String> {
    v.as_str().filter(|t| !t.is_empty()).map(|t| t.to_utf8_lossy())
}

/// `{models, source: "omp", billingNotice}`. 채팅 모델만, 같은 선택값은 처음 것만. 모양이 틀리거나 실행이 실패하면 502(원시 출력은 내보내지 않는다).
/// 안내와 오류 글은 `lang`. omp 를 쓸 수 없으면 이 컴퓨터의 Claude Code 와 Codex 가 부를 수 있는 모델이고 `source` 는 `tools` 다.
pub async fn model_catalog(lang: Lang) -> Result<JsValue> {
    if tools::omp_ok() {
        let out = omp_catalog(lang).await;
        // 켜지지 않은 omp 만 도구로 대신한다. 읽은 목록이 이상한 것은 그대로 알린다.
        if out.is_ok() || tools::omp_ok() {
            return out;
        }
    }
    Ok(object([("models", arr(tools::models().await)), ("source", s("tools")), ("billingNotice", s(t(lang, "server.models.tools_notice")))]))
}

async fn omp_catalog(lang: Lang) -> Result<JsValue> {
    let mut cmd = omp_command(&["models", "--json"]);
    cmd.env("TERM", "dumb");
    let ran = run(cmd, Duration::from_secs(if tools::ready() { 10 } else { 30 }), 8 * 1024 * 1024).await;
    if !ran.as_ref().is_ok_and(|(status, _)| status.success()) {
        tools::omp_down();
    }
    let (status, stdout) = ran.map_err(|_| catalog_error(lang))?;
    if !status.success() {
        return Err(catalog_error(lang));
    }
    let catalog = parse(&String::from_utf8_lossy(&stdout)).map_err(|_| catalog_error(lang))?;
    let list = catalog.get("models").as_array().ok_or_else(|| catalog_error(lang))?;
    let mut models = Vec::new();
    let mut seen: Vec<String> = Vec::new();
    for model in list {
        if !model.truthy() || !is_str(model.get("kind"), "chat") {
            continue;
        }
        let (Some(provider), Some(id), Some(_)) = (nonempty(model.get("provider")), nonempty(model.get("id")), nonempty(model.get("name"))) else {
            return Err(catalog_error(lang));
        };
        let selector = format!("{provider}/{id}");
        if !is_str(model.get("selector"), &selector) {
            return Err(catalog_error(lang));
        }
        if seen.contains(&selector) {
            continue;
        }
        seen.push(selector.clone());
        models.push(object([
            ("selector", s(&selector)),
            ("provider", s(&provider)),
            ("name", model.get("name").clone()),
            ("cost", catalog_cost(model.get("cost"))),
        ]));
    }
    Ok(object([("models", arr(models)), ("source", s("omp")), ("billingNotice", s(t(lang, "server.models.billing_notice")))]))
}

/// 짧은 정리에 알맞다고 잰 저렴한 모델(ADR 0167)과 연결하는 곳. `selector` 는 이 컴퓨터가 지금 부를 수 있는 선택값이고 없으면 null 이다.
pub fn suggested(catalog: &JsValue) -> JsValue {
    let known = models_of(catalog);
    // 같은 모델을 여러 곳에서 살 수 있으면 만든 회사의 로그인부터 쓴다.
    let find = |home: &str, id: &str| {
        let same = known.iter().map(|m| jv::string_or_empty(m.get("selector"))).filter(|selector| selector.rsplit('/').next().is_some_and(|last| last.starts_with(id)));
        let hit = same.min_by_key(|selector| !selector.starts_with(home));
        hit.or_else(|| {
            // Claude Code 는 목록 대신 별칭만 안다. Codex 의 모델은 omp 목록에 없어도 도구로 부를 수 있다.
            let direct = tools::model_for(if id.starts_with("claude-haiku") { "anthropic/haiku" } else { id });
            direct.truthy().then(|| jv::string_or_empty(direct.get("selector")))
        })
    };
    let rows = [
        ("haiku", "Claude Haiku 5.5", "anthropic/", "claude-haiku-5-5", "https://claude.com/claude-code"),
        ("luna", "GPT-6 Luna", "openai-codex/", "gpt-6-luna", "https://developers.openai.com/codex/cli"),
        ("deepseek", "DeepSeek V4.1 Flash", "deepseek/", "deepseek-v4.1-flash", "https://platform.deepseek.com/api_keys"),
    ];
    arr(rows.map(|(id, name, home, model, url)| object([("id", s(id)), ("name", s(name)), ("selector", find(home, model).map_or(JsValue::Null, |selector| s(&selector))), ("url", s(url))])).into())
}

fn models_of(catalog: &JsValue) -> Vec<JsValue> {
    catalog.get("models").as_array().cloned().unwrap_or_default()
}

/// 선택값 하나를 지금 쓸 수 있는 모델로. 카탈로그에 있거나, 도구가 부를 수 있거나, omp 가 잠시 꺼져 확인할 수 없는 것만 받는다.
fn choose(catalog: &JsValue, text: &str) -> Option<JsValue> {
    if let Some(known) = models_of(catalog).into_iter().find(|m| is_str(m.get("selector"), text)) {
        return Some(known);
    }
    let direct = tools::model_for(text);
    if direct.truthy() {
        return Some(tools::direct(direct));
    }
    let provider = text.split_once('/').map(|(provider, _)| provider)?;
    (is_str(catalog.get("source"), "tools") && tools::omp_found()).then(|| object([("selector", s(text)), ("provider", s(provider)), ("name", s(text)), ("cost", JsValue::Null)]))
}

/// 카탈로그의 정확한 선택값 또는 null 만 받는다. 별칭이나 비슷한 이름은 받지 않는다. 찾은 모델(`{selector, provider, name, cost}`)이나 null.
pub async fn selected_model(selector: &JsValue, lang: Lang) -> Result<JsValue> {
    if matches!(selector, JsValue::Null) {
        return Ok(JsValue::Null);
    }
    let text = selector.as_str().filter(|s| !s.is_empty() && s.len() <= 2048);
    let Some(text) = text else {
        return Err(Error::new(400, t(lang, "server.models.selector")));
    };
    choose(&model_catalog(lang).await?, &text.to_utf8_lossy())
        .ok_or_else(|| Error::new(400, t(lang, "server.models.unknown")))
}

/// 이름으로 본 만든 곳. 모르는 이름이나 묶음 별칭은 None 이라 다른 곳의 모델과 섞이지 않는다.
fn maker(model: &JsValue) -> Option<&'static str> {
    let selector = crate::jv::string_or_empty(model.get("selector")).to_ascii_lowercase();
    let id = selector.rsplit('/').next().unwrap_or_default();
    [("claude", "claude"), ("opus", "claude"), ("sonnet", "claude"), ("haiku", "claude"), ("gpt", "gpt"), ("gemini", "gemini"), ("deepseek", "deepseek"), ("qwen", "qwen"), ("kimi", "kimi"), ("glm", "glm"), ("grok", "grok")]
        .iter()
        .find(|(head, _)| id.starts_with(head))
        .map(|(_, maker)| *maker)
}

/// 100만 토큰 값(읽기 + 쓰기). 모르거나 0 이면 None.
fn price(model: &JsValue) -> Option<f64> {
    let JsValue::Number(input) = model.get("cost").get("input") else { return None };
    let JsValue::Number(output) = model.get("cost").get("output") else { return None };
    (input + output > 0.0).then_some(input + output)
}

/// 100만 토큰에 읽기와 쓰기를 더해 이 값(달러)을 넘지 않으면 가벼운 모델로 본다. 값을 모르면 작은 모델 이름으로 본다.
const LIGHT_PRICE: f64 = 8.0;

pub fn is_light(model: &JsValue) -> bool {
    price(model).map_or_else(|| small_name(model), |p| p <= LIGHT_PRICE)
}

fn small_name(model: &JsValue) -> bool {
    let selector = crate::jv::string_or_empty(model.get("selector")).to_ascii_lowercase();
    let id = selector.rsplit('/').next().unwrap_or_default();
    ["haiku", "mini", "nano", "lite", "flash"].iter().any(|name| id.split(['-', '.']).any(|part| part == *name))
}

/// `base` 와 같은 공급자, 같은 만든 곳에서 가장 싼 모델. 더 싼 것이 없으면 `base` 그대로다.
/// 기록이 쓰던 곳이 아닌 다른 회사로 저절로 나가지 않게 공급자와 만든 곳을 넘지 않는다.
fn cheapest(models: &[JsValue], base: &JsValue) -> JsValue {
    let place = |m: &JsValue| crate::jv::string_or_empty(m.get("selector")).rsplit_once('/').map(|(place, _)| place.to_string());
    let Some(made_by) = maker(base) else { return base.clone() };
    let near = || models.iter().filter(|m| place(m) == place(base) && maker(m) == Some(made_by) && is_light(m));
    let priced = near().filter_map(|m| Some((price(m)?, m))).min_by(|a, b| a.0.total_cmp(&b.0));
    match (priced, price(base)) {
        // 값을 모르는 작은 모델을 이미 쓰고 있으면 그대로 둔다.
        (Some(_), None) if small_name(base) => base.clone(),
        (Some((low, model)), now) if now.is_none_or(|now| low < now) => model.clone(),
        (None, _) if !is_light(base) => near().next().unwrap_or(base).clone(),
        _ => base.clone(),
    }
}

/// 짧은 뒷일에 쓸 모델. 설정에서 골랐으면 그 모델, 아니면 `base` 와 같은 곳의 가장 싼 모델이다(ADR 0165).
pub async fn light_model(chosen: &JsValue, base: &JsValue, lang: Lang) -> Result<JsValue> {
    if !chosen.is_nullish() {
        return selected_model(chosen, lang).await;
    }
    if !base.truthy() {
        return Ok(JsValue::Null);
    }
    let known = catalog_models().await;
    let models = if known.is_empty() || !tools::omp_ok() { tools::models().await } else { known.to_vec() };
    let light = cheapest(&models, base);
    Ok(if base.get("direct").truthy() { tools::direct(light) } else { light })
}

/// 모델 범위: 카탈로그의 정확한 선택값 목록(중복 제거, 500개 이하) 또는 전체를 뜻하는 null. 빈 목록은 전체와 같아 null 로 저장한다.
pub async fn valid_model_scope(scope: &JsValue, lang: Lang) -> Result<JsValue> {
    if matches!(scope, JsValue::Null) {
        return Ok(JsValue::Null);
    }
    let list = scope.as_array().filter(|l| l.len() <= 500 && l.iter().all(|e| e.as_str().is_some()));
    let Some(list) = list else {
        return Err(Error::new(400, t(lang, "server.models.scope")));
    };
    let mut unique: Vec<&JsValue> = Vec::new();
    for entry in list {
        if !unique.contains(&entry) {
            unique.push(entry);
        }
    }
    if unique.is_empty() {
        return Ok(JsValue::Null);
    }
    let catalog = model_catalog(lang).await?;
    if unique.iter().any(|entry| entry.as_str().is_none_or(|s| choose(&catalog, &s.to_utf8_lossy()).is_none())) {
        return Err(Error::new(400, t(lang, "server.models.scope_unknown")));
    }
    Ok(JsValue::Array(unique.into_iter().cloned().collect()))
}

/// 전사에서 마지막으로 표시된 모델(`(모델: X)` 의 X). 없으면 None.
/// 변환기가 쓴 `system` 기록만 본다. 사용자나 AI 의 글에 같은 모양이 있어도 설명 모델을 바꾸지 못한다.
pub fn last_model_mark(transcript: &str) -> Option<String> {
    frames(transcript).iter().rev().filter(|frame| is_str(frame.meta.get("role"), "system")).find_map(|frame| {
        let mark = trim(frame.text).strip_prefix("(모델: ")?.strip_suffix(')')?;
        (!mark.contains(['\n', ')']) && !trim(mark).is_empty()).then(|| trim(mark).to_string())
    })
}

/// 전사 표기를 카탈로그의 정확한 모델 하나로. omp 는 `공급자/id`(추론 접미 `:high` 가능), Claude 와 Codex 는 id 만 적는다.
/// 같은 id 가 여러 공급자에 있으면 세션 호스트의 공급자가 하나로 가려질 때만 고르고, 아니면 null(추측하지 않는다).
pub fn match_session_model(raw: &str, models: &[JsValue], host: &str) -> JsValue {
    let text = |m: &JsValue, key: &str| m.get(key).as_str().map(|v| v.to_utf8_lossy()).unwrap_or_default();
    let id_of = |m: &JsValue| text(m, "selector").get(text(m, "provider").len() + 1..).unwrap_or("").to_string();
    let mut names = vec![raw.to_string()];
    if let Some(colon) = raw.rfind(':').filter(|&c| c > 0) {
        names.push(raw[..colon].to_string());
    }
    // Claude 의 날짜 붙은 id
    for name in names.clone() {
        let digits = name.bytes().rev().take_while(u8::is_ascii_digit).count();
        if digits >= 8 && name[..name.len() - 8].ends_with('-') {
            names.push(name[..name.len() - 9].to_string());
        }
    }
    let homes = HOME_PROVIDERS.iter().find(|(h, _)| *h == host).map_or(&[][..], |(_, p)| p);
    for name in &names {
        if let Some(exact) = models.iter().find(|m| text(m, "selector") == *name) {
            return exact.clone();
        }
        let same: Vec<&JsValue> = models.iter().filter(|m| id_of(m) == *name).collect();
        if same.len() == 1 {
            return same[0].clone();
        }
        for provider in homes {
            let home: Vec<&&JsValue> = same.iter().filter(|m| text(m, "provider") == *provider).collect();
            if home.len() == 1 {
                return (*home[0]).clone();
            }
        }
    }
    JsValue::Null
}

/// 카탈로그 모델 목록(1분 기억). 읽지 못하면 지난 목록, 없으면 빈 목록.
async fn catalog_models() -> Arc<Vec<JsValue>> {
    // omp 를 쓸 수 없는 동안에는 도구가 직접 맞춘다(`session_model`). 여기에는 omp 의 목록만 남긴다.
    static CACHE: Mutex<Option<(Instant, Arc<Vec<JsValue>>)>> = Mutex::new(None);
    let cached = CACHE.lock().ok().and_then(|c| c.clone());
    if let Some((at, models)) = &cached
        && at.elapsed() < CATALOG_TTL
    {
        return models.clone();
    }
    // 목록만 쓰고 안내와 오류 글은 버리므로 언어는 상관없다.
    match model_catalog(Lang::Ko).await {
        Ok(catalog) if is_str(catalog.get("source"), "omp") => {
            let models = Arc::new(models_of(&catalog));
            if let Ok(mut c) = CACHE.lock() {
                *c = Some((Instant::now(), models.clone()));
            }
            models
        }
        _ => cached.map(|(_, m)| m).unwrap_or_default(),
    }
}

/// `{raw, model}`: raw 는 전사의 표기, model 은 카탈로그에서 찾은 모델. `host` 는 세션 제공자 id.
pub async fn session_model(transcript: &str, host: &str) -> JsValue {
    let Some(raw) = last_model_mark(transcript) else {
        return object([("raw", JsValue::Null), ("model", JsValue::Null)]);
    };
    let models = catalog_models().await;
    let model = if tools::omp_ok() { match_session_model(&raw, &models, host) } else { tools::model_for(&raw) };
    object([("raw", s(&raw)), ("model", model)])
}

/// 묻지 않아도 기록을 보내는 일(전체 보기의 한 줄, ADR 0165)에 쓸 세션 모델. 세션이 쓰는 회사인 것이 확실할 때만 준다:
/// 전사에 `공급자/id` 로 적혔거나, 그 앱의 원래 회사다. id 만 같은 다른 공급자의 모델이면 null 이다.
pub fn sure_model(found: &JsValue, host: &str) -> JsValue {
    let (raw, model) = (jv::string_or_empty(found.get("raw")), found.get("model"));
    let provider = jv::string_or_empty(model.get("provider"));
    let home = HOME_PROVIDERS.iter().any(|(h, homes)| *h == host && homes.contains(&provider.as_str()));
    if !provider.is_empty() && (home || raw.starts_with(&format!("{provider}/"))) { model.clone() } else { JsValue::Null }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn light_model_stays_with_the_same_provider_and_maker() {
        let m = |selector: &str, price: Option<f64>| {
            let cost = price.map_or(JsValue::Null, |p| object([("input", JsValue::Number(p)), ("output", JsValue::Number(p * 5.0))]));
            object([("selector", s(selector)), ("provider", s(selector.split('/').next().unwrap())), ("cost", cost)])
        };
        let list = [m("anthropic/claude-opus-5", Some(5.0)), m("anthropic/claude-haiku-5", Some(0.1)), m("other/claude-haiku-5", Some(0.01)), m("hub/group/hindsight", Some(0.001)), m("hub/group/claude-opus-5", Some(5.0)), m("hub/group/deepseek-flash", Some(0.01))];
        let pick = |base: &JsValue| crate::jv::string_or_empty(cheapest(&list, base).get("selector"));
        assert_eq!(pick(&list[0]), "anthropic/claude-haiku-5");
        assert_eq!(pick(&list[1]), "anthropic/claude-haiku-5", "이미 가장 싸다");
        assert_eq!(pick(&list[4]), "hub/group/claude-opus-5", "같은 묶음의 다른 회사 모델로 바꾸지 않는다");
        assert_eq!(pick(&m("hub/group/company", None)), "hub/group/company", "만든 곳을 모른다");
        assert!(is_light(&list[1]) && !is_light(&list[0]) && !is_light(&JsValue::Null));
        // 값을 알려 주지 않는 도구의 목록에서는 작은 모델 이름을 본다.
        let tools = [m("anthropic/opus", None), m("anthropic/sonnet", None), m("anthropic/haiku", None)];
        assert_eq!(crate::jv::string_or_empty(cheapest(&tools, &m("anthropic/claude-opus-5", None)).get("selector")), "anthropic/haiku");
        // 값을 아는 비싼 모델과 값을 모르는 작은 모델이 섞여 있어도 작은 것을 고른다.
        let mixed = [m("anthropic/claude-opus-5", Some(5.0)), m("anthropic/claude-haiku-5", None)];
        assert_eq!(crate::jv::string_or_empty(cheapest(&mixed, &mixed[0]).get("selector")), "anthropic/claude-haiku-5");
        assert_eq!(crate::jv::string_or_empty(cheapest(&mixed, &mixed[1]).get("selector")), "anthropic/claude-haiku-5");
        assert!(is_light(&tools[2]) && !is_light(&m("google/gemini-5", None)), "gemini 의 mini 에 속지 않는다");
    }

    #[test]
    fn unasked_summaries_need_a_sure_provider() {
        let found = |raw: &str, provider: &str| object([("raw", s(raw)), ("model", object([("selector", s(&format!("{provider}/x"))), ("provider", s(provider))]))]);
        let sure = |raw: &str, provider: &str, host: &str| sure_model(&found(raw, provider), host).truthy();
        assert!(sure("claude-x", "anthropic", "claude"));
        assert!(!sure("claude-x", "reseller", "claude"), "id 만 같은 다른 회사");
        assert!(sure("reseller/claude-x:high", "reseller", "omp"), "그 세션이 쓰던 공급자");
        assert!(!sure("other", "fixture", "omp"));
        assert!(!sure_model(&object([("raw", JsValue::Null), ("model", JsValue::Null)]), "claude").truthy());
    }

    #[test]
    fn marks_and_matching() {
        let mut w = docent_core::evidence::SourceWriter::new("s", None);
        let mut frame = |role: &str, text: &str| docent_transcripts::source::mark(&mut w, &object([("uuid", s(text))]), text, role, None);
        let md = [frame("system", "(모델: a)"), frame("system", "(모델: b/c:high )"), frame("system", "(모델: )"), frame("assistant", "(모델: evil/x)"), frame("user", "글\n(모델: evil/y)")].join("\n\n");
        assert_eq!(last_model_mark(&md), Some("b/c:high".into()), "사람과 AI 의 글은 모델을 바꾸지 못한다");
        assert_eq!(last_model_mark("(모델: a)"), None);
        let m = |selector: &str, provider: &str| object([("selector", s(selector)), ("provider", s(provider))]);
        let models = [m("anthropic/claude-x", "anthropic"), m("bedrock/claude-x", "bedrock"), m("fixture/other", "fixture")];
        assert_eq!(match_session_model("claude-x-20250101", &models, "claude").get("provider"), &s("anthropic"));
        assert_eq!(match_session_model("claude-x", &models, "omp"), JsValue::Null);
        assert_eq!(match_session_model("other", &models, "omp").get("selector"), &s("fixture/other"));
        assert_eq!(match_session_model("fixture/other:high", &models, "omp").get("selector"), &s("fixture/other"));
    }
}
