# 0174: 첫 주소에는 소개 페이지, 체험판은 /demo

Date: 2026-12-30
Status: Accepted

ADR 0171의 6항(언어별 주소)과 7항(첫 주소가 체험판)을 바꾼다. 나머지는 그대로다.

## 문제

- 체험판이 첫 화면이면 처음 온 사람이 도슨트가 무엇인지 모른 채 남의 작업 목록부터 본다.

## 결정

1. `docent.seongq.com/`에는 소개 페이지(`landing/`)를, `docent.seongq.com/demo/`에는 체험판을 둔다. 체험판의 언어별 주소는 `/demo/ko/`처럼 바뀐다. `/demo/`는 전처럼 고른 언어나 브라우저 언어로 옮기고, 언어가 적힌 주소(`/demo/en/` 포함)는 그대로 연다.
2. 이미 공유된 `/ko/`, `/es/`, `/ja/`, `/zh-CN/`, `/en/`은 같은 언어의 체험판으로 넘긴다. 나중에 소개 페이지가 그 주소를 쓸 수 있게 임시 이동(302)으로 둔다. 체험판이 쓰는 파일 주소(`/assets/`, `/demo/*.mjs`)는 바꾸지 않는다.
3. 둘을 `scripts/build-demo.mjs`가 `dist-demo/` 하나로 만든다. 같은 Pages 프로젝트에 올리므로 정식판을 낼 때 함께 나간다. 내려받기 단추의 버전은 빌드할 때 넣는다.
4. 소개 페이지에 나오는 앱 화면은 그림이 아니다. `scripts/record-landing.mjs`가 체험판을 열어 글자, 상자, 아이콘을 `landing/windows.json`과 `landing/windows.css`로 옮겨 적는다.
5. 소개 페이지는 바깥 요청을 하지 않고, 체험판과 같은 CSP와 방문 통계(ADR 0172)를 쓴다. 움직임을 끈 사람과 스크립트를 끈 사람에게는 차례로 읽는 페이지가 나온다.

## 치르는 값

- 앱 화면이 바뀌어도 소개 페이지의 화면은 저절로 바뀌지 않는다. 크게 바뀌면 `npm run build:demo`, `node scripts/record-landing.mjs`, `npm run build:demo` 순서로 다시 만든다. macOS와 Google Chrome이 있어야 한다.
- 소개 페이지는 영어만 있다. 첫 주소로 들어온 다른 언어 사용자는 영어 소개를 본 뒤 체험판에서 자기 언어를 만난다.
- 체험판이 있던 첫 주소를 공유한 사람은 이제 소개 페이지를 보여 주게 된다. 체험판으로 가는 단추가 첫 화면에 있다.

영향 범위: `landing/`, `scripts/build-demo.mjs`, `scripts/record-landing.mjs`, `demo/page.mjs`, `.github/workflows/release.yml`, README 다섯 개.
