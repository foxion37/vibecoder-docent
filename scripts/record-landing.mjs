// 소개 페이지(ADR 0174)에 나오는 앱 화면을 만든다. 그림으로 찍지 않고 체험판 화면의 글자, 상자, 아이콘(SVG)을 그대로 옮겨 적는다.
// 앱 화면이 바뀌면 npm run build:demo, node scripts/record-landing.mjs, node scripts/landing-font.mjs, npm run build:demo 순서로 돌린다. macOS 의 Google Chrome 이 있어야 한다. 결과: landing/windows.json, landing/windows.css (영어와 한국어)
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";

const pause = ms => new Promise(r => setTimeout(r, ms));
async function open(limit) {
  const dir = mkdtempSync(join(tmpdir(), "v9-")), port = 9300 + Math.floor(Math.random() * 600), bad = new Set();
  const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "--hide-scrollbars", "--allow-file-access-from-files", "--lang=en-US", "--accept-lang=en-US", "about:blank"], { stdio: "ignore" });
  const end = c => { chrome.kill("SIGKILL"); try { rmSync(dir, { recursive: true, force: true }); } catch {} process.exit(c); }; setTimeout(() => { console.error("시간 초과"); end(1); }, limit).unref();
  let page; for (let i = 0; i < 60 && !page; i++) { await pause(200); page = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).then(l => l.find(t => t.type === "page")).catch(() => null); }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; }); let n = 0; const w = new Map();
  ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { w.get(m.id)?.(m.result ?? m.error); w.delete(m.id); } else if (m.method === "Runtime.exceptionThrown") bad.add("오류 " + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 300)); else if (m.method === "Log.entryAdded" && m.params.entry.level === "error") bad.add("로그 " + m.params.entry.text.slice(0, 160) + " " + (m.params.entry.url ?? "").split("/").pop()); else if (m.method === "Network.requestWillBeSent" && /^https?:/.test(m.params.request.url) && !/127\.0\.0\.1/.test(m.params.request.url)) bad.add("바깥 요청 " + m.params.request.url.slice(0, 100)); };
  const send = (method, params = {}) => new Promise(r => { w.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const run = async e => { const r = await send("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result?.value; };
  for (const d of ["Page", "Runtime", "Log", "Network"]) await send(`${d}.enable`);
  const size = (width, height, deviceScaleFactor = 1) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile: width < 500 });
  const media = (calm, extra = []) => send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: calm ? "reduce" : "no-preference" }, { name: "prefers-color-scheme", value: "light" }, ...extra] });
  const go = async (url, ms = 2600) => { await send("Page.navigate", { url }); await pause(ms); };
  const shot = async (file, clip) => { const { data } = await send("Page.captureScreenshot", { format: "png", ...(clip ? { clip, captureBeyondViewport: true } : {}) }); writeFileSync(file, Buffer.from(data, "base64")); return file; };
  const click = async (x, y) => { for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 }); };
  return { dir, send, run, size, media, go, shot, click, bad, end };
}

const here = import.meta.dirname, root = join(here, "../dist-demo"), out = join(here, "../landing");
const TYPE = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer(async (q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; try { const b = await readFile(join(root, p)); r.writeHead(200, { "content-type": TYPE[extname(p)] ?? "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => server.listen(0, "127.0.0.1", r)); let U;
const c = await open(300000); await c.media(true);
// 체험판은 기록을 오늘에 맞추므로 새벽에 찍으면 "오늘 끝난 일" 이 모두 몇 분 전이 된다. 언제 돌려도 같도록 낮 3시로 둔다
await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `(()=>{const R=Date,d=new R,o=new R(d.getFullYear(),d.getMonth(),d.getDate(),15)-d;globalThis.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+o)}static now(){return R.now()+o}}})()` });

const DUMP = `(groups=>{
 document.activeElement?.blur();
 const st=document.createElement('style');st.textContent='.np-b::before{content:none!important}.np-a::after{content:none!important}*{caret-color:transparent!important}';document.head.append(st);
 const COPY=['position','display','top','left','right','bottom','width','height','margin','padding','box-sizing','background-color','background-image','border','border-radius','color','font','letter-spacing','line-height','opacity','transform','box-shadow','z-index','flex','align-self','justify-self','mask-image','-webkit-mask-image','content-visibility','place-items','text-align','white-space'];
 for(const e of [...document.body.querySelectorAll('*')]){if(e.closest('svg'))continue;for(const p of ['::before','::after']){const s=getComputedStyle(e,p);if(s.content==='none'||s.content==='normal'||s.display==='none'||+s.opacity===0)continue;
  const x=document.createElement('span');for(const k of COPY)x.style.setProperty(k,s.getPropertyValue(k));x.textContent=s.content.replace(/^"|"$/g,'').replace(/^counter.*/,'');x.dataset.p=1;e.classList.add(p==='::before'?'np-b':'np-a');p==='::before'?e.prepend(x):e.append(x)}}
 const n=v=>Math.round(v*100)/100,clear=v=>!v||v==='transparent'||/rgba\\(.*, 0\\)$/.test(v)||/\\/ 0\\)$/.test(v),esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 let out='';const LOOK=[];const cls=s=>{let i=LOOK.indexOf(s);if(i<0)i=LOOK.push(s)-1;return 'u'+i};
 const at=(r,extra='')=>'left:'+n(r.left)+'px;top:'+n(r.top)+'px;width:'+n(r.width)+'px;height:'+n(r.height)+'px'+extra;
 const font=s=>'color:'+s.color+';font-size:'+s.fontSize+';font-weight:'+s.fontWeight+(s.letterSpacing!=='normal'?';letter-spacing:'+s.letterSpacing:'')+(/mono/i.test(s.fontFamily.split(',')[0])?';font-family:"Geist Mono",monospace':'');
 const walk=(e,clip,op)=>{
  const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.02)return;op*=+s.opacity;const o=op<.99?';opacity:'+n(op):'';
  if(/^(flow|chat)Pane$/.test(e.id)&&document.querySelector('#overview')?.offsetParent)return;const r=e.getBoundingClientRect();
  if(e.tagName==='SVG'||e.tagName==='svg'){if(!r.width||r.right<=clip.left||r.left>=clip.right||r.top>=clip.bottom||r.bottom<=clip.top)return;const g=e.cloneNode(true);g.removeAttribute('class');g.setAttribute('width',n(r.width));g.setAttribute('height',n(r.height));g.setAttribute('style','left:'+n(r.left)+'px;top:'+n(r.top)+'px;color:'+s.color+o+(s.transform!=='none'?';transform:'+s.transform:''));out+=g.outerHTML;return}
  const g=Object.entries(groups).find(([q])=>e.matches(q));if(g)out+='<div class="g '+g[1]+'">';
  const seen=r.width&&r.height&&r.right>clip.left&&r.left<clip.right&&r.top<clip.bottom&&r.bottom>clip.top;
  if(seen){let k='';if(!clear(s.backgroundColor))k+='background-color:'+s.backgroundColor+';';if(s.backgroundImage!=='none')k+='background-image:'+s.backgroundImage+';background-size:'+s.backgroundSize+';background-position:'+s.backgroundPosition+';background-repeat:'+s.backgroundRepeat+';';
   for(const d of ['Top','Right','Bottom','Left'])if(parseFloat(s['border'+d+'Width'])&&s['border'+d+'Style']!=='none'&&!clear(s['border'+d+'Color']))k+='border-'+d.toLowerCase()+':'+s['border'+d+'Width']+' '+s['border'+d+'Style']+' '+s['border'+d+'Color']+';';
   if(s.boxShadow!=='none')k+='box-shadow:'+s.boxShadow+';';const m=s.maskImage||s.webkitMaskImage;if(m&&m!=='none'&&k)k+='-webkit-mask-image:'+m+';mask-image:'+m+';';
   if(k){if(s.borderRadius!=='0px')k+='border-radius:'+s.borderRadius+';';out+='<i class="'+cls(k)+'" style="'+at(r,o)+'"></i>'}
   if(e.tagName==='SELECT'){const l=parseFloat(s.lineHeight)||r.height;out+='<b class="'+cls(font(s))+'" style="left:'+n(r.left+parseFloat(s.borderLeftWidth)+parseFloat(s.paddingLeft))+'px;top:'+n(r.top+(r.height-l)/2)+'px;line-height:'+l+'px'+o+'">'+esc(e.selectedOptions[0].text)+'</b>'}
   if(e.tagName==='IMG')out+='<img alt="" src="'+e.src+'" style="'+at(r,o)+'">';
   if((e.tagName==='TEXTAREA'||e.tagName==='INPUT')&&e.placeholder&&!e.value){const ps=getComputedStyle(e,'::placeholder'),l=parseFloat(s.lineHeight)||r.height;out+='<b class="'+cls(font({...{fontSize:s.fontSize,fontWeight:s.fontWeight,letterSpacing:s.letterSpacing,fontFamily:s.fontFamily},color:ps.color}))+'" style="left:'+n(r.left+parseFloat(s.paddingLeft))+'px;top:'+n(r.top+(e.tagName==='INPUT'?(r.height-l)/2:parseFloat(s.paddingTop)))+'px;line-height:'+l+'px'+o+'">'+esc(e.placeholder)+'</b>'}}
  if(e.tagName==='LI'&&s.listStyleType==='decimal'&&seen)out+='<b class="'+cls(font(s))+'" style="left:'+n(r.left-40)+'px;top:'+n(r.top)+'px;width:40px;text-align:right;line-height:'+s.lineHeight+o+'">'+([...e.parentElement.children].indexOf(e)+1)+'. </b>';
  const roll=e.id==='log';if(roll)out+='<div class="g" style="clip-path:inset('+n(r.top)+'px 0 0)">';let c2=clip;if(/hidden|auto|scroll|clip/.test(s.overflow+s.overflowY)&&e!==document.body)c2={left:Math.max(clip.left,r.left),right:Math.min(clip.right,r.right),top:Math.max(clip.top,r.top),bottom:Math.min(clip.bottom,r.bottom)};
  const clamp=s.webkitLineClamp!=='none'&&s.webkitLineClamp,cut=(clamp&&e.scrollHeight>e.clientHeight+1)||(s.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1);
  if(cut&&seen&&e.innerText.trim()){out+='<b class="'+cls(font(s)+';line-height:'+s.lineHeight+';overflow:hidden;'+(clamp?'display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:'+clamp+';white-space:normal!important':'text-overflow:ellipsis'))+'" style="'+at(r,o)+'">'+esc(e.innerText.trim())+'</b>'}
  else for(const ch of e.childNodes){if(ch.nodeType===1)walk(ch,c2,op);else if(ch.nodeType===3&&ch.data.trim()){
    const R=document.createRange(),lines=[];for(let i=0;i<ch.data.length;i++){R.setStart(ch,i);R.setEnd(ch,i+1);const q=[...R.getClientRects()].pop();if(!q||(!q.width&&/\\s/.test(ch.data[i])))continue;const L=lines[lines.length-1];if(L&&Math.abs(L.top-q.top)<3){L.t+=ch.data[i];L.right=q.right}else lines.push({t:ch.data[i],left:q.left,top:q.top,right:q.right,h:q.height})}
    for(const L of lines){if(!L.t.trim()||L.top>=c2.bottom||L.top+L.h<=c2.top||L.left>=c2.right||L.right<=c2.left)continue;const lead=L.t.match(/^\\s*/)[0];out+='<b class="'+cls(font(s)+(s.textDecorationLine!=='none'?';text-decoration:'+s.textDecoration+';text-underline-offset:'+s.textUnderlineOffset:''))+'" style="left:'+n(L.left)+'px;top:'+n(L.top)+'px;line-height:'+n(L.h)+'px'+o+'">'+esc(lead?L.t.replace(/^\\s+/,'\\u00a0'):L.t.trimEnd())+'</b>'}}}
  if(roll)out+='</div>';if(g)out+='</div>'};
 walk(document.body,{left:0,top:0,right:innerWidth,bottom:innerHeight},1);
 return{html:out,look:LOOK,bg:getComputedStyle(document.body).background}})`;

const at = (q, t) => c.run(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(q)})].find(e=>e.offsetParent&&new RegExp(${JSON.stringify(t ?? ".")}).test(e.innerText||e.id||"x"));if(!e)return null;const r=e.getBoundingClientRect();return[r.x+Math.min(r.width/2,120),r.y+Math.min(r.height/2,60)]})()`);
const tap = async (q, t, ms = 1800) => { const p = await at(q, t); if (!p) throw new Error("못 찾음 " + q + " " + t); await c.click(...p); await pause(ms); };
const fresh = async (w, h) => { await c.size(w, h); await c.send("Storage.clearDataForOrigin", { origin: new URL(U).origin, storageTypes: "all" }); await c.go(U, 3000); await c.run(`(()=>{const s=document.createElement('style');s.textContent='#demoBar{display:none!important}html:root{--demo-h:0px!important}*{transition:none!important;animation:none!important}';document.head.append(s)})()`); await pause(500); };
const GROUPS = { ".ov-item": "card", ".ev": "card", "#log > *": "say" };
const LOOKS = []; let wins;
const take = async name => {
  await c.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 2, y: 2 }); await pause(500);
  const d = await c.run(`${DUMP}(${JSON.stringify(GROUPS)})`), [w, h] = await c.run("[innerWidth,innerHeight]");   wins[name] = { w, h, bg: d.bg, html: d.html.replace(/class="u(\d+)"/g, (_, i) => { let k = LOOKS.indexOf(d.look[i]); if (k < 0) k = LOOKS.push(d.look[i]) - 1; return `class="u${k}"`; }) };
  console.log(name, w + "x" + h, d.html.length, "글자수", (d.html.match(/<b /g) ?? []).length); };

const W = 1000, H = 800, all = {};
// 언어마다 [브라우저 언어, 누를 카드, 바로 질문 단추, 고를 설명]
for (const [lang, [locale, card, quick, simple]] of Object.entries({ en: ["en-US", "Tell Google", "Quick ask", "child"], ko: ["ko-KR", "구글에 우리", "바로 질문", "초등학생"] })) {
  U = `http://127.0.0.1:${server.address().port}/demo/${lang}/`; wins = all[lang] = {}; await c.send("Emulation.setLocaleOverride", {}); await c.send("Emulation.setLocaleOverride", { locale });
  await fresh(W, H); await tap("#sideToggle", ".", 900).catch(() => {}); await take("overview");
  await fresh(W, H); await tap(".ov-item", card, 2400); await take("chat");
  await fresh(W, H); await tap(".ov-item", card, 2000); await tap(".ev", "rm -rf", 1500);
  const q = await c.run(`(()=>{const e=[...document.querySelectorAll('footer *')].filter(e=>e.offsetParent&&(e.innerText||'').trim()===${JSON.stringify(quick)}).pop();if(!e)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`); await c.click(...q); await pause(900);
  await tap("#chips button", simple, 4000); await take("delete");
  await fresh(390, 844); await tap("#mobileHomeBtn", ".", 1500); await take("phone-overview");
  await fresh(390, 844); await tap(".ov-item", card, 2400); await tap(".ev", card, 2400); await take("phone-chat");
  await fresh(390, 844); await tap(".ov-item", card, 2000); await tap(".ev", "rm -rf", 1500); await tap("#explainMenu summary", ".", 700); await tap("#chips button", simple, 4000); await take("phone-delete");
}
await writeFile(join(out, "windows.json"), JSON.stringify(all));
await writeFile(join(out, "windows.css"), LOOKS.map((s, i) => `.u${i}{${s}}`).join("\n"));
console.log("css", LOOKS.length, [...c.bad].join("\n")); server.close(); c.end(0);
