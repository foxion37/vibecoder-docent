# 구조

```
crates/docent/            CLI 실행 파일 `docent`와 별칭 `docent-tui`, `docent-mobile`. setup, start/stop/restart/open, update, doctor, agent, install-omp, herdr, secret, telegram pair, service, uninstall, mobile, tui (ADR 0041, 0044, 0057, 0072, 0089, 0155, 0159)
crates/docent/src/setup.rs, service.rs, uninstall.rs  첫 설정, 로그인 서비스 등록, 지우기 (ADR 0089)
crates/docent/src/doctor.rs, agent.rs, install_omp.rs  설치 점검, 다른 에이전트 연결, omp 서브에이전트 설치 (ADR 0041, 0155, 0159)
crates/docent/src/herdr.rs, server_process.rs, tui.rs, mobile.rs  Herdr 실행, 백그라운드 서버, 터미널 실행, Tailscale Serve (ADR 0044, 0057, 0059, 0118)
crates/docent/src/secret_cli.rs, telegram.rs, update.rs  비밀값 저장, 텔레그램 페어링, 새 버전 설치 (ADR 0072, 0089)
crates/docent-server/     로컬 서버. HTTP 경로, 설명 요청, 세션 목록, 라이브, 다른 컴퓨터, 릴레이, 텔레그램, 업데이트
crates/docent-server/src/lib.rs, server.rs, share.rs  서버 조립, 듣기와 종료, Tailscale 공유. 프롬프트는 시작 때 임시 폴더에 쓴다 (ADR 0034, 0075)
crates/docent-server/src/http.rs, routes.rs  Host 가드, no-store, 라우트 표. `/api/health`, `/api/sessions`, `/api/ask`, `/api/live`, `/api/review/*` (ADR 0075, 0160)
crates/docent-server/src/catalog.rs  세션 목록: 컴퓨터마다 사람 세션 200개와 자동 실행 30개, Herdr 세션 먼저, Antigravity와 ACP, 기록 규칙 제공자 (ADR 0056, 0060)
crates/docent-server/src/ask.rs  설명 요청: 열기, 합류, 재생, 차례, 설명, 근거, 저장, 학습 분류, 전체 보기 한 줄, 용어 풀이 (ADR 0028, 0029, 0031, 0032, 0050, 0152, 0165, 0167)
crates/docent-server/src/conversation.rs, runner.rs, tools.rs  살아 있는 대화(30분 유휴, 200,000자), omp 실행 정책, Claude Code와 Codex 대체 (ADR 0028, 0153, 0160)
crates/docent-server/src/store.rs, learning.rs, models.rs  learning.json 저장, 프로필과 학습 기억, 모델 카탈로그와 세션 모델 (ADR 0014, 0016, 0030, 0052, 0069)
crates/docent-server/src/live.rs, prefetch.rs, jobs.rs  세션 감시와 과거 재생, 미리 설명 예약, 설명 작업 레지스트리 (ADR 0006, 0029, 0031, 0054)
crates/docent-server/src/brief.rs, judge.rs, code_context.rs  전체 보기의 한 줄과 할 일 종류, 판정 모델, 바꾼 파일 코드 맥락 (ADR 0094, 0165, 0167)
crates/docent-server/src/about.rs, glossary.rs, review.rs, wiki.rs, usage.rs, archive.rs  세션 이름표, 사전 풀이와 목록, 토큰 사용, 원본 보관 (ADR 0104, 0143, 0152, 0161)
crates/docent-server/src/peers.rs, ssh_aliases.rs, acp.rs, files.rs  다른 컴퓨터 제공자, ssh 별칭, ACP 에이전트, 기록 규칙 (ADR 0011, 0067, 0155, 0159)
crates/docent-server/src/update.rs, app_update.rs, secret.rs, settings.rs, machine.rs  새 버전과 macOS 앱 교체, 비밀값, 환경변수, 컴퓨터 이름 (ADR 0072, 0081, 0089, 0098, 0103)
crates/docent-server/src/telegram/  도슨트 봇: Bot API, 롱 폴링, 페어링, 따라가는 세션, 카드 알림, 질문, 설정, 상태 (ADR 0076, 0077, 0084, 0085, 0099)
crates/docent-server/src/relay/  모바일 릴레이: PC 신원, 기기 장부, 종단 암호화, 허용 경로, 연결 워커 (ADR 0118, 0120, 0122)
crates/docent-server/src/assets.rs, error.rs, jv.rs, jev.rs, capacity.rs  웹 자산 허용 목록, 오류, JS 값 도우미, Jev 판정, 동시 작업 수 제한 (ADR 0075)
crates/docent-core/       여러 곳이 함께 쓰는 순수 규칙과 언어팩
crates/docent-core/src/i18n.rs, js/  언어(ko, en, zh-CN, ja, es), 화면 글 카탈로그, 시스템 프롬프트 조립, JS 값과 의미론 호환 (ADR 0095, 계획 §3.1)
crates/docent-core/src/conversations.rs, dialogue.rs, thread.rs, ask_request.rs  대화 목록, 질문 대상, 스레드 식별자, 요청 정규화 (ADR 0022, 0052, 0053, 0068)
crates/docent-core/src/slots.rs, evidence.rs, work_map.rs, related.rs, review.rs, trim.rs  답 읽기, 근거와 인용, 작업 지도, 관련 조각, 용어 규칙, 긴 전사 줄이기 (ADR 0009, 0014, 0017, 0094, 0152)
crates/docent-core/src/depth.rs, live.rs, session_view.rs, session_place.rs, session_recent.rs, herdr.rs, watch.rs, telegram_format.rs  깊이와 thinking, 라이브 선별, 세션 보기 규칙, 자동 실행 판정, 최근 작업 한 줄, Herdr 정렬, 감시 구독, 텔레그램 형식 (ADR 0040, 0051, 0076, 0085, 0162)
crates/docent-transcripts/  AI 도구 세션 파일과 ACP, Antigravity 기록을 전사와 사건 카드로 바꾼다
crates/docent-transcripts/src/omp.rs, claude.rs, codex.rs, gemini.rs  omp와 pi, Claude Code, Codex CLI, Gemini CLI 어댑터 (ADR 0013, 0032, 0054)
crates/docent-transcripts/src/antigravity.rs, acp.rs, alerts.rs, redact.rs  Antigravity SQLite, ACP 변환, 비밀 열람과 삭제 알림, 비밀값 가림 (ADR 0086, 0155, 0162)
crates/docent-transcripts/src/source.rs, work_facts.rs, jsonl.rs, paths.rs, event_text.rs, val.rs  소스 표시, 어댑터 사실, jsonl, 경로, 질문 읽기, 값 접근
crates/docent-tui/        터미널 클라이언트 `docent-tui`. HTTP, SSE, NDJSON, 화면, 선택창, 상태줄, 마우스, Herdr 알림 (ADR 0038, 0039, 0040, 0068, 0070)
crates/docent-tui/src/app.rs, session_client.rs, transport.rs, status.rs, select.rs, input.rs, mouse.rs, markdown.rs, theme.rs, herdr.rs  화면 본체, 요청 상태, HTTP, 상태줄, 선택창, 입력과 마우스, Markdown, 색 테마, Herdr 알림 (ADR 0029, 0043, 0055, 0061)
crates/docent-app/        macOS 앱. Tauri 창이 4747 서버에 붙는다 (ADR 0081, 0098)
crates/docent-app/src/app.rs, policy.rs  Tauri 창, 붙기, 메뉴, 업데이트와 그 판정
app/index.html            웹 화면. 전체 보기, 세션, 작업, 대화, 설정, 바이브코딩 사전
app/conversations.mjs, session-client.mjs, transport.mjs, session-view.mjs  웹이 정적으로 불러오는 공용 규칙과 상태 (ADR 0053, 0055, 0085)
app/mobile.mjs, mobile.css, sw.js, offline.html, manifest.webmanifest  모바일 PWA, 오프라인 안내
app/relay-crypto.mjs, relay-transport.mjs  모바일 릴레이의 브라우저 쪽 종단 암호화와 전송 (ADR 0118)
app/build.mjs, markdown.jsx, markdown-remark.mjs, assets/docent-markdown.js  React와 Streamdown Markdown 묶음 (ADR 0015, 0061)
app/agent-logos.mjs, icons.mjs  에이전트 로고와 Lucide 아이콘 (ADR 0132, 0163)
prompt/docent.md          호스트 중립 코어 프롬프트
prompt/lang/<언어>.md             언어별 말투와 답 언어 규칙 (ADR 0095, 0168)
adapters/omp/             omp 서브에이전트 프론트매터, `/docent` 확장, 설치 안내 (ADR 0002, 0044)
adapters/acp/             ACP를 말하는 도구 개발자용 규칙과 작은 예제 (ADR 0155)
relay/                    휴대폰 연결용 릴레이 서버: Cloudflare Worker, 공용 core, Bun 서버 (ADR 0118, 0122)
scripts/                  화면과 앱 빌드, 디자인과 색 검사, 전사 비교와 패리티 도구, 골든 자료
```

남은 `app/*.mjs`와 `scripts/transcript-*.mjs`는 0.x Node 서버와 전사 adapter를 비교 시험용으로 남긴 것이다(CONTRIBUTING.md:46, `tests/parity-diff.test.mjs`, `tests/omp-fixture.mjs`). 지금 화면과 서버는 위 Rust 모듈과 내장 웹 파일이 맡는다.

## 두 경로

| | 웹앱 (ADR 0005, 기본) | 서브에이전트 (ADR 0002, 배관) |
| --- | --- | --- |
| 사용자 | 브라우저에서 직접 | 메인 에이전트에게 부탁 |
| 코어 전달 | `--system-prompt`로 언어별 프롬프트 파일 경로 | 설치된 agents/vibecoder-docent.md |
| 전사 | 서버가 jsonl 정규화해 대화 입력으로 (처음 한 번 + 이후 새 기록) | `history://<id>` 또는 정규화한 md 경로 |
| 출력 | 평문 → `slots.rs` → 카드 | `{"answer": 평문}` |
| 도구 제한 | 설명도 분류도 도구 없음 (`runner.rs`, ADR 0160) | 프론트매터 `tools:` |

## 세 가지 추가 화면 (ADR 0037)

모바일 PWA, 터미널, macOS 앱도 위 웹앱 경로의 같은 서버를 사용한다. 설명과 분류를 화면별로 구현하지 않는다. 같은 서버와 프로필의 문답을 이어 보며, 서로 다른 서버의 학습 기억을 자동으로 합치지 않는다.

- 모바일은 기존 웹 화면을 760px 이하 단일 화면 탐색으로 표시한다. 서비스 워커는 `/offline.html`만 저장하고 `/api/` 응답은 `no-store`다. HTTPS는 사용자가 명시적으로 설정한 Tailscale Serve를 사용하며 공개 Funnel은 금지한다.
- 터미널은 HTTP와 SSE, NDJSON을 읽는 Rust 클라이언트(`crates/docent-tui`)다. 서버는 별도로 실행한다. `crates/docent-tui/src/app.rs`는 Pi 대화형 모드의 배치(제목과 단축키, 대화, 진행 표시, 가로선 사이 입력창, 두 줄 상태줄)를 그린다. 세션을 고르면 이어서 그 세션의 대화 선택창이 열린다(웹 카드와 같은 제목과 요약 규칙인 `docent_core::conversations::card_display`, 새 카드가 위, 고른 항목의 AI 출력 미리 보기). `@`, `#`, `$`를 입력창 첫 글자로 치면 세션, 대화, 설정 선택창이 열리고(Ctrl+P, Ctrl+T, Ctrl+O, Ctrl+G는 같은 창), `/`는 입력창 아래 명령 목록을 띄운다. `/자세히`는 세부 내용을 펼치고 `/근거`는 `/api/evidence`에서 답변 인용의 현재 원문과 저장 발췌를 읽으며 `/복습`은 `/api/wiki`의 용어 선택창과 관련 문답을 연다. 선택창은 `crates/docent-tui/src/select.rs`로 그리며 맨 위 검색창에 친 글자로 거르고 PgUp/PgDn으로 한 화면씩 움직인다. 설정은 `PATCH /api/profiles/:id`와 `GET /api/models`로 바꾸고 즐겨찾기는 `GET/POST /api/favorites`다 (ADR 0039·0068·0071). 프레임을 쓴 뒤에는 진짜 터미널 커서를 입력창 캐럿이나 선택창 검색창 위치로 옮겨 보이게 해 한글 조합 글자와 후보 창이 그 자리에 붙게 한다(`DOCENT_HARDWARE_CURSOR=0`이면 숨김). 상태줄은 `crates/docent-tui/src/status.rs`의 규칙 표(`docs/terminal-status-line.md`)로 그리며, 즐겨찾기 수는 `GET /api/favorites`, 학습 시간과 문답 수는 문답 기록, 추론 수준은 `crates/docent-core/src/depth.rs`의 `thinking`에서 계산한다 (ADR 0040). 초안과 커서는 프로필, 세션, 스레드, 질문/바로잡기별로 메모리에 보관한다. 답 선택은 읽는 위치만 바꾸며 요청이나 스레드를 만들지 않는다. `crates/docent-tui/src/markdown.rs`는 comrak으로 파싱해 설명과 원문을 그리며, 렌더링 전에 제어 문자를 제거하고 색 코드 외의 터미널 제어를 내보내지 않는다. `crates/docent-tui/src/theme.rs`의 역할별 색상은 OMP `titanium-prompt-focus` 값이며 본문은 터미널 기본 색을 상속하고 NO_COLOR를 존중한다. 터미널 종료는 서버를 끄지 않는다 (ADR 0038). 웹과 다른 점과 남은 계획은 `docs/terminal-parity-plan.md`.
- macOS 앱은 Tauri 창에서 기존 웹 화면을 연다. `/api/health`의 제품 식별자를 확인해 로컬 서버에 붙고, 서버가 없으면 앱 안의 `docent`로 로그인 서비스를 등록해 켠다. 서버는 앱이 아니라 서비스가 소유하므로 앱을 종료해도 서버는 계속 돈다.
- `GET /api/health`는 `{app: "vibecoder-docent", version, pid, release, language, jev, secretStore}`를 반환한다. 서버 확인용이지 사용자 인증 수단이 아니다. `docent stop`은 이 pid 로 이 컴퓨터에서 신호를 보내며, HTTP로 서버를 끄는 경로는 없다 (ADR 0057).


## 코어가 가정하는 것

- 과제에 **전사**(또는 전사 위치)와 **사용자 질문**이 들어 있다. 웹앱에서는 한 스레드가 이어지는 대화이고, 전사 갱신이 뒤에 이어 붙는다.
- 전사는 시간순으로 읽히는 텍스트다. 사용자 발화, 에이전트 발화, 도구 호출 요약, AI가 사용자에게 한 질문(질문 문장·선택지)과 `ask` 답이 구분된다.
- 도구가 없거나 읽기 도구만 있다. 쓰기·실행 도구는 없다(있어도 쓰지 않는다).

코어는 호스트·도구·경로 이름을 모른다. 이 셋은 모두 어댑터(웹앱 서버 또는 프론트매터)가 채운다.

## 세션 제공자

`crates/docent-server/src/catalog.rs` 의 `Catalog` 가 세션 목록 module 이다 (ADR 0056). 이 컴퓨터의 제공자는 `Provider`(파일 호스트, Antigravity, ACP)이고 다른 컴퓨터의 제공자는 `PeerProvider` 다. 서버의 `/api/sessions`, `/api/sessions/resolve`, `/api/transcript`, `/api/live`, 미리 설명 감시, 설명 요청의 전사는 모두 이 module 에 위임한다. 세션 자리는 제공자 폴더 아래 `depth` 단계 폴더 안, 이름이 `match` 와 맞는 파일이고, 목록 걷기·id → 경로·경로 → id 가 같은 규칙을 쓴다. 목록에 없는 자리의 id 는 400, 경로는 404. 이 컴퓨터의 제공자는 Herdr 에 열린 세션 항목에 `herdr: {workspace, label, number, pane}` 을 붙이고(`catalog.rs` 의 Herdr 읽기), 목록은 컴퓨터마다 200개로 자르기 전에 이 컴퓨터 Herdr 세션(작업 공간 번호, 창 번호), 다른 컴퓨터의 Herdr 세션(컴퓨터별), 나머지(최근 활동) 순으로 정렬한다. 다른 컴퓨터의 `herdr` 는 그쪽 서버가 보낸 그대로 쓴다 (ADR 0060). 자동 실행 세션은 사람 세션 뒤에 컴퓨터마다 30개까지 붙인다.

이 컴퓨터의 파일 제공자는 `docent-transcripts`의 `Host`를 감싼다. 파일 자리는 `FileKind`(`dir`, `depth`, `prefix`, `headBytes`, `holds_open`)로 정하고, 줄 해석과 숨김, 제목 규칙, 작업 폴더 찾기는 호스트 모듈이 가진다 (ADR 0054). 지금은 `omp`(`~/.omp/agent/sessions/*/*.jsonl`), `claude`(`~/.claude/projects/*/*.jsonl`, 서브에이전트 파일을 `stamp`로 캐시 기준에 포함), `codex`(`~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl`), `gemini`(`~/.gemini/tmp/*/chats/session-*.jsonl`, 작업 폴더는 `.project_root`), `pi`(`~/.pi/agent/sessions/*/*.jsonl`), `antigravity`(`~/.gemini/antigravity[-cli]/conversations/<uuid>.db`, SQLite). 목록은 바뀐 파일의 머리만 다시 읽는다. 새 호스트는 `docent-transcripts`의 `Host`와 `catalog.rs`의 `FileKind`를 더한다. 전사 출력 모양(`## user` / `## assistant` / `→ 도구(…) ⇒ ok·에러·사용자 답`, AI의 질문은 질문 문장·선택지 포함)은 호스트가 달라도 같아야 한다. 도슨트는 구분하지 않는다. 머리말의 작업 폴더를 모르면 `?` 로 적고, 학습 범위는 이를 작업 폴더 없음으로 읽는다.

코드에 없는 에이전트는 `config.json` 의 `agents` 에 등록한 명령을 ACP 로 띄워 읽거나(`crates/docent-server/src/acp.rs`, 변환은 `crates/docent-transcripts/src/acp.rs`, ADR 0155), 등록한 기록 규칙으로 JSON, JSONL 파일을 직접 읽는다(`crates/docent-server/src/files.rs`, ADR 0159). 목록은 받아 둔 것을 먼저 내고 뒤에서 새로 받으며, 대화는 `updatedAt` 이 바뀌었을 때만 새 프로세스로 다시 받는다. 읽기만 하고, 명령 등록은 `docent agent` 로만 한다. 설정창은 `GET/POST /api/agents` 로 이 컴퓨터에서 찾은 도구의 이름만 보내 연결한다(이 컴퓨터의 화면에서만, ADR 0156).

## 웹앱 요청 흐름

1. `GET /api/sessions` — 각 제공자의 세션 파일 머리만 읽어 제목·폴더·시각. Herdr 세션을 먼저, 나머지는 최신순으로 컴퓨터마다 200개(자동 실행 세션은 컴퓨터마다 30개를 따로). 이 200개에는 저장소(`repo`), 지금 브랜치(`branch`, `detached`), 워크트리 폴더(`worktree`), 전사 꼬리에서 고른 최근 작업 한 줄(`recent`)을 붙인다(ADR 0045).
2. 프로필·세션을 고른다. 세션 목록은 최근 10개부터 보여 주고 "더 보기"로 늘린다. 세션을 고르면 작업 내용이 펼쳐지고, 카드를 누르면 그 카드의 대화 스레드가 열린다(ADR 0022). 스레드 식별자(`thread`)는 서버가 질문 대상 내용으로 발급하고, 대상이 없으면 `""`(세션 전체 대화)다. 즐겨찾기는 `GET/POST /api/favorites`로 프로필·세션·스레드별로 `learning.json`에 저장한다.
3. `POST /api/ask {id, question, profileId, difficulty?, requestId, auto?, focus?, cards?}` — 같은 requestId 작업이 진행 중이면 합류, 저장된 결과가 있으면 재생, 없으면 작업을 연다. 작업: 요청 시작 저장 → 깊이 결정(이번 질문 선택 > 분야별 설정이 있을 때만 짧은 분야 판정 > 프로필 기본값) → 스레드 대화에 전사(또는 갱신분)·기억 후보 요약·이번 질문 맥락을 보내 설명 스트림 → 이 대화에 실제로 보낸 근거만 검증 → 문답·요청 완료 저장(`learning.classification: "pending"`) → 답을 돌려준 뒤 뒤에서 학습 분류(질문·질문 대상·최근 대화·방금 한 답·카드 목록·기억 후보)를 붙이고 라이브 연결로 `{kind: "record"}`를 알린다 (ADR 0032). `Accept: application/x-ndjson`이면 `queued`, `stage`, `delta`, `steer`, `reset`과 끝줄(`answer`, `error`, `cancelled`)을 줄 단위로 보낸다.
4. 설명 중 Esc/멈춤은 `POST /api/ask/cancel`(모델 호출을 끊고 문답을 남기지 않음, 요청은 `cancelled`), ⌘Enter/"지금 바로잡기"는 `POST /api/ask/steer`(같은 대화 맥락에서 다시 답함), Enter는 대기 질문. `GET /api/jobs`로 새로고침 뒤 진행 중 작업에 다시 붙는다 (ADR 0029). 이 화면 쪽 규칙은 웹은 `session-client.mjs`, 터미널은 `crates/docent-tui/src/session_client.rs`가 쓴다 (ADR 0055). 답의 "더 자세히"는 펼칠 때 `POST /api/ask/detail {profileId, recordId}` 가 같은 대화에서 써서 그 답에 붙인다(ADR 0154).
5. 대화에는 짧은 결론과 핵심 설명을 먼저 그리고 세부 내용을 접어 둔다. "원문 보기"는 `/api/evidence`로 왼쪽 서랍(세션 목록 + 작업 내용 칸 너비)을 열고, 에이전트·사용자 원문은 Markdown으로, 도구 결과는 고정폭으로 보여 준다. 앱이 만든 요청문은 서버가 준 `display`로 보여 준다. 답의 `suggest`가 있으면 해당 카드 대화로 옮기기 버튼을 둔다.
6. 프로필/세션 전환 시 이전 응답을 새 화면에 반영하지 않는다. 같은 requestId의 재전송은 저장한 결과를 돌려주고, 새로운 의문은 새 ID로 다시 설명한다.

설명 요청에는 긴 세션을 위한 두 맥락이 붙는다. 작업 지도(`docent-core::work_map`)는 앞쪽 요청과 결정, 바꾼 파일, 실행과 검증, 남은 일을 모은 구간이고, 어댑터 층 사실(`docent-transcripts::work_facts`)로 만든다. 세션 카탈로그가 전사와 사실을 한 번에 캐시해 같은 파일을 두 번 읽지 않는다. 코드 맥락(`docent-server::code_context`)은 지도에 든 바꾼 파일의 지금 내용 가운데 바뀐 곳 주변을 남는 자리에서만 보낸다(프로필 설정, 비밀값 파일 제외). 스레드는 `sent_refs`(이미 보낸 전사 줄, delta 기준)로 새 기록만 보내고, 근거는 보낸 `sources` 안에서 검증하되 지도 줄이 가리킨 `indexed` 의 ref 는 본문 포함 검사 없이 받는다(`extract_citations_indexed`) (ADR 0094).

언어(ADR 0095): 정본은 `~/.docent/config.json` 의 `language`(ko, en, zh-CN, ja, es)이다. `GET /api/health` 의 `language` 로 화면이 현재 값을 알고, `POST /api/language {language}` 가 저장한 뒤 다음 설명부터 새 언어를 쓴다. 시스템 프롬프트는 언어마다 하나(코어의 표식 자리표시를 그 언어 값으로 채우고 `prompt/lang/<언어>.md` 를 이음)이고, 스레드 풀 키에 언어가 들어 있어 언어가 바뀌면 새 대화를 연다. 라이브 알림은 키와 값으로 두고 보낼 때 지금 언어로 만든다(`docent_core::watch::render_notice`). 화면 글은 `app/i18n/*.json` 카탈로그를 서버가 `docent_core::i18n` 으로 읽는다.

`GET /api/models`는 설치된 omp 카탈로그를 공개 필드만 골라 반환한다. 프로필의 `model`은 정확한 selector 또는 null이며, `PATCH /api/profiles/:id`로 저장한다. `model`이 null(기본)이면 설명 대상 세션의 모델을 쓴다: `crates/docent-server/src/models.rs`가 정규화 전사의 마지막 `(모델: X)` 표식을 카탈로그의 정확한 모델 하나로 바꾸고(omp는 `공급자/id`, Claude와 Codex는 id만 적으므로 같은 id가 여러 공급자에 있으면 세션 호스트의 공급자가 하나로 가려질 때만 고름), 못 찾으면 omp 기본 모델로 간다. `GET /api/session-model?id=`가 이 결과를 `{raw, model}`로 보여 준다. 새 설명 요청은 시작 시 모델을 고정하고 분류·설명 모두 같은 provider/model로 호출한다. 프로필에서 명시적으로 고른 모델의 실행 실패는 다른 모델로 대체하지 않는다. `answer.model`은 요청 당시 선택값이고 `answer.modelSource`는 `profile`, `session`, `default`(omp 기본 모델) 중 하나이며 실제 과금·호스트 내부 실행 계측값은 아니다. 프로필의 `modelScope`는 모델 선택 목록을 좁히는 selector 목록 또는 null(전체)이고 설명에 쓰이는 모델은 바꾸지 않는다. 가격은 USD/백만 토큰 참고값으로 입력·출력을 나눠 표시한다. 완료 요청 재전송은 이후 모델 설정이나 카탈로그가 바뀌어도 기존 답과 모델 선택을 유지한다 (ADR 0016·0069).

## 라이브 흐름 (ADR 0006)

1. 세션을 고르면 페이지가 `GET /api/live?id=&profileId=` SSE 를 연다. 서버는 세션마다 감시기 하나를 두고 화면 구독과 미리 설명이 함께 쓴다. `profileId` 없는 구독(다른 컴퓨터의 docent)은 미리 설명을 예약하지 않는다.
2. `crates/docent-server/src/live.rs` 가 먼저 파일 꼬리 512KB 에서 최근 이벤트 5개를 `past: true` 로 보내고(ADR 0012), 그 뒤 파일 끝에서 시작해 1초마다 새로 끝난 줄을 읽어(`crates/docent-server/src/catalog.rs`) 호스트 adapter 의 `events` 로 이벤트를 뽑는다. 카드 이벤트에는 서버가 만든 `focus`·`thread`와 미리 설명 상태(`ask`·`autoState`)가 붙는다.
3. 구조화된 질문은 바로 선별한다. 어시스턴트 발화는 Jev로 질문·결과·계획인지 판정한다. 진행 중계·도구 오류·종료 신호 자체는 카드로 보내지 않는다. 판정기가 없거나 실패하면 구조화 질문만 남기고 제한을 알린다.
4. 작업 내용 카드는 한 줄 요약 제목, 3문장 이내 요약, 상태로 이루어지고 원문은 접어 둔다. 요약은 준비된 설명의 결론과 핵심 설명 앞부분에서 만든다. 카드를 누르면 그 카드의 스레드가 열리고, 첫 메시지로 사건 원문(AI 출력 내용과 선택지)이 전체 너비로 보인다(ADR 0033). 카드에는 펼치기 꺾쇠가 있어 원문 앞부분과 질문 선택지를 펼쳐 본다. 모델 호출은 없다. 새 사건은 질문 대상·입력·읽던 위치를 바꾸지 않는다. 설명 생성과 근거 검증은 수동 질문과 같은 `/api/ask` 경로다.
5. `/api/ask`는 의미 분류의 질문 종류·개념·이해 대상·분야와 답·검증된 근거·용어·바로잡기를 현재 프로필에 저장한다. 미리 설명은 수동 반복 횟수나 이해 상태를 바꾸지 않는다. `GET /api/history?id=&profileId=`로 해당 로컬 프로필의 이전 문답을 읽는다(`thread`·`display` 포함).

## 바이브코딩 사전 (ADR 0008·0017)

세션 칸 아래 책 아이콘 "바이브코딩 사전"은 색인 탭 셋(단어, 내가 물은 주제, 폴더)과 카드 격자, 카드를 누르면 겹쳐 나오는 상세 장이다 (ADR 0020, 0143). 화면은 가벼운 목록 `GET /api/review/terms`, `GET /api/review/topics` 를 받고, 카드를 누를 때 `GET /api/review/term?key=`, `GET /api/review/topic?id=` 로 문맥과 답을 받는다. 단어의 쉬운 풀이는 `POST /api/review/define` 이 한 번 만들어 `glossary.json` 에 둔다 (ADR 0152). 폴더는 `GET|POST /api/folders`, `PATCH|DELETE /api/folders/:id`, `POST /api/folders/:id/items` 이고, 즐겨찾기한 작업 모음은 `GET /api/favorites`(세션 id 없이), 주제 상태 바꾸기는 `PATCH /api/learning/:id` 다. 옛 `GET /api/wiki?profileId=`는 문답마다 저장한 핵심 단어(`keywords`)를 모아 단어·한 줄 뜻·등장 횟수·관련 대화(답의 결론 한 줄)·첫 코드 블록을 돌려주며 서버 경로로 남아 있다. 새 문답의 단어는 학습 분류 호출이 함께 뽑으므로 모델 호출이 늘지 않는다. 단어가 없는 옛 문답은 사용자가 "단어 뽑기"를 누를 때 `POST /api/wiki/extract`로 최대 30개를 모델 호출 한 번에 정리한다. 옛 `questions.jsonl` 줄의 단어는 원본을 고치지 않고 `learning.json`의 `legacyKeywords`에 둔다. 개념별 이해 상태는 설명 전략을 고르는 기억이고, 내가 물은 주제의 상세에서 상태 칩 넷으로 바꾼다(ADR 0021 을 ADR 0143 이 대신함). 자주 묻는 질문 순위와 질문 종류 통계는 없앴다.

## 미리 설명 (ADR 0031)

프로필이 세션을 열면 서버가 12시간 동안 그 세션을 지켜보고, 탭을 닫아도 선별된 새 질문·결과·계획을 EASY로 미리 설명한다. requestId는 프로필·세션·스레드로 정해져 브라우저가 같은 요청으로 붙거나 저장된 답을 받는다. 켜기/끄기는 프로필 `autoExplain`(새 설치와 새 프로필은 끔, 필드 없는 옛 프로필은 켬, ADR 0063), 상태는 `GET /api/prefetch`. 프로필마다 한 번에 둘까지, 10분에 5개까지이며, 사용자 질문이 진행 중이거나 막 끝났으면 기다린다. 미리 설명이 도는 스레드에 사용자가 물으면 그 질문은 미리 설명이 끝난 뒤 같은 대화에서 이어진다(ADR 0050). 과거 재생은 미리 설명하지 않는다. 미리 설명도 스레드 대화에 보이므로 이어 묻기 맥락에 들어간다.

## 대화와 토큰 (ADR 0160)

같은 프로필, 세션, 모델, 언어의 카드들이 살아 있는 대화 하나를 나눠 쓴다(`crates/docent-server/src/conversation.rs` 의 `Pool`). 전사와 작업 지도는 처음 한 번 보내고 그 뒤에는 새 기록만 보낸다. 카드를 옮기면 그 카드의 앞 문답과 안내 한 줄을 붙인다. 대화는 한 번에 한 질문만 받고, 기다리는 사용자 질문이 미리 설명보다 먼저다. 30분 쉬거나 200,000자를 넘으면 새로 연다. Codex 는 카드마다 따로다. 답마다 쓴 토큰은 `answer.usage` 에 남는다.

## 속도 (ADR 0028·0030)

omp 를 쓸 수 없으면 `crates/docent-server/src/tools.rs` 가 같은 프롬프트를 Claude Code 나 Codex 로 돌린다(ADR 0153). 모든 omp 호출은 `crates/docent-server/src/runner.rs`가 기억(recall·retain)·확장·스킬·규칙·LSP 탐색을 끄고 thinking을 명시해 실행한다(EASY·NORMAL=low, HARD=medium, 분류·용어 추출=off). 학습 분류는 설명이 끝난 뒤 돈다. 정규화 전사와 근거 표식은 파일 크기·수정 시각(Claude Code는 서브에이전트 파일 포함) 기준으로 캐시한다. 스레드 대화는 전사를 한 번만 보내고 이후에는 새 기록만 보낸다. 동시에 열린 대화는 최대 4개, 유휴 30분 뒤 닫는다.

## 다른 컴퓨터 (ADR 0011)

`~/.docent/config.json`의 `peers`마다 제공자가 붙는다. 원격 세션 ID는 `@이름/원래id`. 목록·전사·라이브를 원격에서 읽고 답변은 내 omp로 만든다. ADR 0014부터 원격 문답은 자동으로 합치지 않는다. 같은 프로필 ID가 같은 사람이라는 보장이 없기 때문이다. `--host tailscale`은 테일스케일 IPv4에도 열며 loopback은 유지한다. 같은 대기는 설정창 "다른 기기에서 열기"(`GET/POST /api/host`)로 실행 중에도 켜고 끌 수 있고, 상태는 config.json의 `tailscale`에 저장한다 (ADR 0034).

## 개인화 저장 (ADR 0014)

`learning.json`의 문답 레코드가 답과 근거의 정본이다. 개념별 설명 이력과 완료 요청은 recordId를 참조한다. 임시 파일+fsync+rename으로 저장하며, 같은 폴더는 한 서버만 수정한다. 기존 `questions.jsonl`은 기본 프로필의 역사로만 읽는다. 프로필은 인증이 아닌 개인화 선택이다.

## 표시와 빌드 (ADR 0015)

Streamdown·React는 Markdown 표시를 담당하며 나머지 페이지 상태는 기존 흐름을 유지한다. 설명과 복습에 같은 렌더링 원칙을 적용한다. 표·목록·코드 블록은 슬롯 내부에서 구조를 보존한다. 긴 설명은 접거나 크게 열고, 근거 원문은 설명과 구별한다. 임의 HTML·실행 링크·추적 이미지를 차단한다.

`npm run build`로 로컬 자산을 만들고, 서버가 그 자산을 실행 파일에 내장한다. 서버는 정해진 자산 경로만 제공한다. 릴리스 패키지에 자산을 넣으므로 사용자 실행 시 빌드 도구나 CDN 접속이 필요하지 않다.

## 도슨트 봇 (ADR 0076)

텔레그램 개인 채팅에서 같은 서버의 설명을 주고받는 서버 안 module 이다. 새 프로세스도 의존성도 없고, 토큰(`DOCENT_TELEGRAM_TOKEN`)이 있을 때만 시작한다. 봇은 설명 모델을 직접 부르지 않고 설명은 `asks.open` 으로만 만든다.

- **조립**: `crates/docent-server/src/lib.rs` 가 `telegram::Bot::spawn` 으로 봇을 켜고 서버 기능을 넘긴다(`catalog.list`, 미리 설명 hub 의 `subscribe`, `asks.open/cancel/steer`, `store.history`, 근거 해석, `learning.profile`, config 저장). 시작 오류(토큰 거절 등)는 봇만 멈추고 서버는 계속 돈다. `GET /api/bot` 이 `{enabled, username, paired, following, lastError}` 를 낸다(토큰 없음). 서버가 끝날 때 봇도 정리한다.
- **따라가는 세션**: 주인이 `/session` 으로 고른 세션 하나만 따라간다(`explicit`, ADR 0099). 고르기 전과 페어링한 직후에는 아무것도 따라가지 않는다. 고른 세션이 목록에 없으면 값을 지키고 60초마다 다시 붙여 본다. 옛 자동 값(`explicit` 거짓)은 시작할 때 지우고 한 번 안내한다. 메뉴의 "따라가기 멈추기" 로 멈춘다.
- **카드 알림**: 따라가는 세션의 질문·작업 결과·계획 카드를 보낸다. `notify` 가 `questions` 면 질문 카드만 보낸다. 카드 머리(세션 이름, 세션 코드, 채널, 프로젝트, 브랜치)는 `show` 설정을 따른다. 같은 스레드는 한 번만 알리고, 다시 보기(past) 카드는 기준 시각(`lastCardAt`, 없으면 따라가기 시작 시각)보다 새로울 때만, 한 번에 3개까지 알린다.
- **스트림**: 질문은 작업을 열고 스트림 처리를 따로 돌려 설명 중에도 중단 버튼과 `/stop` 이 바로 처리된다. 답을 만드는 동안 `sendMessageDraft` 로 초안을 보여 주고, 끝나면 `sendMessage` 로 3800자 이하 조각을 순서대로 보내 확정한다. 보낸 메시지 id 는 `{sessionId, thread}` 표에 넣어, 그 메시지에 답장하면 같은 스레드로 이어 묻는다. 스레드는 서버 값만 쓰고 봇이 계산하지 않는다.
- **상태 파일**: `DOCENT_HOME/telegram.json`(`crates/docent-server/src/telegram/state.rs`)에 getUpdates offset, 따라가는 세션, 카드 알림 시각, 메시지·스레드 표, 카드 focus, 버튼 표를 둔다. 망가졌으면 빈 상태로 시작한다.
- **상한**: 대기 질문은 chat 마다 5개, 메시지 표와 버튼 표는 각 300개, focus 는 50개 스레드까지 기억한다.
- **주인 확인**: config.json `telegram.owner` 와 `from.id` 가 같고 개인 채팅일 때만 처리한다. 페어링 코드는 `docent telegram pair` 가 `DOCENT_HOME/telegram-pair.json` 으로 만들고, HTTP 로는 발급하지 않는다.

## 코어를 고칠 때

`prompt/docent.md` 와 `prompt/lang/<언어>.md` 만 고친다. 실행 파일에 들어가므로 다시 빌드하고 서버를 다시 켜야 하며, 서브에이전트 경로는 `docent install-omp` 재실행.
