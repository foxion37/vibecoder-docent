# 0172: 체험 페이지의 방문 수를 센다

Date: 2026-12-30
Status: Accepted

ADR 0171은 체험 페이지에서 방문자를 세지 않았다. 홍보를 시작하면 어느 글에서 사람이 왔는지 알아야 하므로 이 부분만 바꾼다.

## 결정

1. `seongq.com`에 이미 켜 둔 Cloudflare 방문 통계를 체험 페이지(`docent.seongq.com`)에서도 쓴다. 우리 코드에 집계 스크립트를 넣지 않는다. Cloudflare가 HTML에 끼워 넣는 것을 CSP가 막지 않게 할 뿐이다.
2. CSP의 `script-src`에 `https://static.cloudflareinsights.com` 하나만 더한다. 집계 결과는 같은 주소의 `/cdn-cgi/rum`으로 가므로 `connect-src`는 `'self'` 그대로다.
3. 휴대폰 화면(`vibecoder-docent.pages.dev`)과 앱에는 허용하지 않는다. 그곳에는 사용자의 실제 작업 기록이 나온다.

## 치르는 값

- 방문 정보(페이지 주소, 들어온 곳, 브라우저 종류, 여는 데 걸린 시간)가 Cloudflare로 간다. 체험 페이지에 입력한 글은 주소에 들어가지 않으므로 가지 않는다.
- 광고 차단기를 쓰는 방문자는 세지 못한다. 실제보다 적게 나온다.

영향 범위: `scripts/static-page.mjs`, `scripts/build-demo.mjs`.
