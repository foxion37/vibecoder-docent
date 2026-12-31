(()=>{
// 고른 언어를 기억한다. 새 탭으로 연 것은 첫 스크립트(scripts/build-demo.mjs)가 어디서 왔는지 보고 기억한다
document.getElementById('lang').addEventListener('click',e=>{try{localStorage.setItem('docent.lang',e.currentTarget.hreflang)}catch{}});
const calm=matchMedia('(prefers-reduced-motion:reduce)');calm.onchange=()=>location.reload();if(calm.matches)return;
document.documentElement.classList.add('move');
const LAYOUT=/*LAYOUT*/,TEXT=/*TEXT*/;
const ORDER=['hero','why','open','need','ask','words','check','who','mit','try'],LAST=ORDER.length-1; // 장면 하나가 화면 한 장이다
const PARTS=['lid','screen','keys','board','battery','tub'],LEAD=.08,TAIL=.92; // 장면 사이에서 움직이는 구간
const clamp=x=>x<0?0:x>1?1:x,part=(s,a,b)=>clamp((s-a)/(b-a)),ease=t=>t*t*(3-2*t),out=t=>1-(1-t)**3,mix=(a,b,t)=>a+(b-a)*t;
const $=q=>[...document.querySelectorAll(q)],trip=$('.trip')[0],stage=$('.stage')[0],O=Object.fromEntries($('[data-o]').map(e=>[e.dataset.o,e]));
const scenes=$('.scene').map(el=>({el,id:el.dataset.s,i:ORDER.indexOf(el.dataset.s)}));
let W,H,ph,u,uy,now=-1,goal=0,K={},BW;

// 디자인 좌표(1440x900, 390x844) -> 화면. 기계는 가운데 점, 창과 글은 왼쪽 위를 옮긴다
const X=x=>ph?W/2+(x-195)*u:W/2+(x-720)*u,Y=y=>ph?y*uy:H/2+(y-450)*u;
const spot=(s,n)=>LAYOUT[s][ph?'phone':'desktop'][n];
const pose=(s,n)=>{const p=spot(s,n);if(!p)return null;const w=p[2],h=w*1300/1660;return[X(p[0]+w/2),Y(p[1]+h/2),w*u]};
const put=(el,p,o=1)=>{el.style.visibility=o>.002?'':'hidden';el.style.opacity=o;el.style.transform=`translate3d(${p[0]-p[2]/2}px,${p[1]-p[2]*1300/1660/2}px,0) scale(${p[2]/BW})`};
// 부품 그림(2060x1740) 안의 비율 자리 -> 화면
const inside=(p,fx,fy)=>[p[0]+(fx*1.24096-.62048)*p[2],p[1]+(fy*1.04818-.46386)*p[2]];

// 물건마다 [장면 시각, 자세] 를 이어 붙인다. T(i,v): i 번째 장면을 떠나 v 만큼 옮겨 간 때
const T=(i,v)=>i+LEAD+(TAIL-LEAD)*v,OPEN=.62;
let mid;
const plan=()=>{K={};
 // 벌어진 축을 따라 화면 바로 밖까지. 멀리 보내지 않아야 바뀌는 사이에 화면이 비지 않는다
 const away=(p,d)=>{const h=p[2]*.42,y=d>0?H+h:-h-40;return[p[0]+(y-p[1])*(ph?.3:.55),y,p[2]]};
 {const a=pose('why','lid'),b=pose('why','tub');mid=[(a[0]+b[0])/2,(a[1]+b[1])/2,a[2]]}
 // 닫힌 때: 층을 촘촘히 겹쳐 앞 기계와 같은 두께가 되게 한다. .041 과 .97 은 층이 앞 기계 윤곽 밖으로 나오지 않는 가장 큰 값이다. 뒤판은 밝은 문짝이 옆으로 비치지 않게 배터리 층 바로 뒤에 숨긴다
 PARTS.forEach((n,i)=>{const o=pose('open',n),k=[[OPEN,[mid[0],mid[1]+mid[2]*.041*Math.min(i,4)/4,mid[2]*(i?.97:1)]],[T(0,1)+.04,pose('why',n)],[T(1,0),pose('why',n)],[T(1,1),o],[T(2,0),o]];
  if(n==='screen')k.push([T(2,.75),pose('need',n)],[T(3,.08),pose('need',n)],[T(3,.92),away(pose('need',n),-1)]);
  else if(n==='lid')k.push([T(2,.8),away(o,-1)]);
  else{const at=({keys:4,board:5,battery:6,tub:7})[n],p=pose(ORDER[at],n);k.push([T(2,.85),away(o,1)],[T(at-1,0),away(p,1)],[T(at-1,.88),p]);
   if(n==='tub')k.push([T(7,0),p],[T(7,1),pose('mit',n)],[T(8,0),pose('mit',n)],[T(8,.8),away(pose('mit',n),1)]);
   else k.push([T(at,.08),p],[T(at,.92),away(p,-1)])}
  K[n]=k});
};
const at=(k,s)=>{if(s<=k[0][0])return k[0][1];const n=k.length-1;if(s>=k[n][0])return k[n][1];let i=0;while(s>k[i+1][0])i++;const [a,p]=k[i],[b,q]=k[i+1],t=ease((s-a)/(b-a));return[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)]};

/*HERO*/
let hv=null,hvPh=null,hvClock=0,hvLast=0,hvRun=false,hvStay=1,hvLive=1,ready=false;
// 점 화면이 D 로 다 정리되면(hvLive 0) 멈추고 다시 그리지 않는다
const hvRest=()=>{hvRun=false;hvClock=Math.ceil(hvClock/HT.all)*HT.all;hv.draw(hvClock,0,0)};
const hvEl=document.getElementById('hv');
const hvLayout=()=>{if(!hv||hvPh!==ph){hvPh=ph;hvEl.classList.toggle('ph',ph);const inner=document.createElement('div');inner.className='hv-in';hvEl.replaceChildren(inner);hv=hHero(inner,ph);hvClock=0}
  hvEl.style.transform=`translate(${X(0)}px,${Y(0)}px) scale(${u})`;hv.draw(hvClock,hvStay,hvLive)};
const hvTick=t=>{if(!hvRun)return;const d=Math.max(0,Math.min(60,t-hvLast));hvLast=t;if(ready)hvClock+=d;hv.draw(hvClock,hvStay,hvLive);requestAnimationFrame(hvTick)};
// 정면 기계를 뚜껑 그림과 같은 각도(X 50.8도, Z 40.2도, 틀에 맞춘 보정 matrix)로 눕힌다. 뚜껑은 같은 정면 그림에 구멍만 뚫은 것이라 끝나면 정확히 겹친다.
// 앞 기계는 부품이 뒤에 다 그려진(.565) 다음에 지운다(lie). 같이 바꾸면 한 프레임이 빈다
const turn=s=>{const t=ease(part(s,.03,.56)),lie=1-ease(part(s,.585,OPEN+.015)),copy=1-ease(part(s,.05,.24));hvStay=1-ease(part(s,.02,.13));hvLive=1-ease(part(s,.02,.34));
 const [ex,ey,side]=hv.eye,q=inside(mid,.5566,.3904),k=mix(1,.3409*mid[2]/(u*side),t),lift=Math.sin(Math.PI*t)*-.03*H;
 const dx=(q[0]-X(0))/u-ex,dy=(q[1]-Y(0))/u-ey;
 hv.slab.style.transform=t?`translate(${dx*t}px,${dy*t+lift/u}px) scale3d(${k},${k},${k}) rotateX(${50.8*t}deg) rotateZ(${40.2*t}deg) matrix(${1+.0382*t},${.0118*t},${.0118*t},${1+.005*t},0,0)`:'';
 hv.slab.classList.toggle('flat',!t);
 hv.dev.style.opacity=lie;hvEl.style.visibility=lie>.002?'':'hidden';
 for(const c of hv.copy){c.style.opacity=copy;c.style.visibility=copy>.01?'':'hidden';c.style.transform=copy<1?`translateY(${(copy-1)*26}px)`:''}
 if(hvLive>0&&!hvRun){hvRun=true;hvLast=performance.now();requestAnimationFrame(hvTick)}else if(!hvLive&&hvRun)hvRest()};

// 뒤판 밖으로 나온 경사판은 층이 벌어진 뒤에 나온다. 처음부터 두면 앞 기계가 눕는 동안 밑에서 미리 보인다.
// 경사판은 문턱 안쪽에서 밀려 나온다. 접었을 때도 .11 만큼 남겨 몸통 옆면의 빈틈을 메운다. 숫자는 뒤판 그림(2060x1740) 속 자리다
let porch=-1;
const drawPorch=s=>{const e=ease(part(s,.74,.97));if(porch===e)return;porch=e;const [body,ramp]=O.tub.children;
 ramp.style.display=e<1?'':'none';ramp.firstElementChild.style.transform=`translate(${-5.13*.89*(1-e)}%,${-4.41*.89*(1-e)}%)`;
 body.style.clipPath=e<1?`polygon(0 0,100% 0,100% 53.73%,71.62% 53.73%,70.49% 52.96%,61.74% 60.86%,61.62% 62.73%,61.62% 100%,0 100%)`:''};

// 앱 화면: 온전한 창 세 장을 겹쳐 둔다. 뒤로 갈수록 작아지고 어두워진다. d 는 앞에서 몇 번째인지
const WIN=['overview','chat','delete'],veil=$('.veil')[0],app={};
const winArt=()=>{for(const n of WIN){const t=$(`template[data-win="${ph?'phone-':''}${n}"]`)[0],el=O['w-'+n],a=document.createElement('div');a.className='app';a.append(t.content.cloneNode(true));a.style.cssText=`width:${t.dataset.w}px;height:${t.dataset.h}px;background:${t.dataset.bg}`;el.replaceChildren(a);el.classList.toggle('roll',ph);
 // 휴대폰은 답이 나온 뒤 대화를 올려 질문이 맨 위에 오게 한다. 글 길이가 언어마다 달라 그때그때 잰다
 const say=[...a.querySelectorAll('.say')].map(g=>parseFloat(g.querySelector('[style*="top"]').style.top));if(say.length>2)el.style.setProperty('--up',say[0]-say[say.length-2]+'px');app[n]={el,a,w:+t.dataset.w,h:+t.dataset.h}}};
const STACK={need:['overview','chat','delete'],words:['chat','delete','overview'],check:['delete','overview','chat'],try:['overview','chat','delete']};
const winAt=(n,b,d,o,dx=0,dy=0)=>{const {el,h,w}=app[n],k=b[2]*u/el.w0*(1-.05*d),full=b[2]*u;
 el.style.visibility=o>.002?'':'hidden';el.style.opacity=o;el.style.zIndex=9-Math.round(d*2);el.style.setProperty('--dim',Math.max(0,Math.min(.42,.15*d)));
 el.style.transform=`translate3d(${X(b[0])+full-el.w0*k+full*.026*d+dx}px,${Y(b[1])-full*(ph?.04:.034)*d+dy}px,0) scale(${k})`};
// 창 자리. 작은 휴대폰에서 글이 길어지면 창을 글 아래로 내린다
const down={};let fade=0;const winSpot=id=>{const b=[...spot(id,'win')];b[1]+=down[id]||0;if(id==='try'&&ph){b[3]-=fade;b[4]-=fade}return b};
const drawWins=s=>{let set=null;
 const show=(id,go)=>{const b=winSpot(id);STACK[id].forEach((n,d)=>go(n,d,b));set=b};
 if(s<T(4,.3))show('need',(n,d,b)=>{const a=out(part(s,T(2,.40+.07*d),T(2,.92+.04*d))),z=ease(part(s,T(3,0),T(3,.5)));winAt(n,b,d,Math.min(1,a*2)*(1-z),(1-a)*W*.5+z*W*.12)});
 else if(s<T(5,.05))show('words',(n,d,b)=>{const a=out(part(s,T(4,.42+.07*d),T(4,.92+.04*d)));winAt(n,b,d,Math.min(1,a*2),(1-a)*W*.5)});
 else if(s<T(7,0)){const b=winSpot('words'),c=winSpot('check'),m=ease(part(s,T(5,.2),T(5,.8))),B=b.map((v,i)=>mix(v,c[i],m)),z=ease(part(s,T(6,0),T(6,.5))),dx=z*W*.12,o=1-z;set=B;
  winAt('delete',B,1-m,o,dx);winAt('overview',B,2-m,o,dx);
  // 앞 창은 불투명한 채로 화면 아래로 내려가고, 맨 뒤에서 다시 나타난다. 반투명으로 겹치면 글자가 두 겹으로 보인다
  const g=part(s,T(5,.02),T(5,.55))**1.7,r=ease(part(s,T(5,.6),T(5,1)));
  if(g<1)winAt('chat',b,-.1,1,0,g*(H-Y(b[1])+60));else winAt('chat',c,2+(1-r)*.6,r*o,dx)}
 else show('try',(n,d,b)=>{const a=out(part(s,T(8,.42+.07*d),T(8,.94+.03*d)));winAt(n,b,d,Math.min(1,a*2),(1-a)*W*.5)});
 // 휴대폰: 창 아래쪽을 바탕색으로 덮어 흐린다. 마스크를 쓰면 창이 움직일 때마다 화면 전체를 다시 그린다
 const v=ph&&WIN.some(n=>app[n].el.style.visibility!=='hidden')?`top:${Y(set[3])}px;--h:${Y(set[4])-Y(set[3])}px`:'display:none';if(veil.v!==v)veil.style.cssText=veil.v=v;
 app.chat.el.classList.toggle('said',Math.abs(s-5)<.34);app.delete.el.classList.toggle('said',Math.abs(s-6)<.34)};

// 미니어처의 말: [장면, 부품, 그림 속 자리 x, y, 누구, 꼬리 자리(0 왼쪽 .. 1 오른쪽), 휴대폰 꼬리]. 말은 같은 순서로 TEXT.talks 에 있다
const SAY=[
 ['need','screen',.356,.417,'ai',.6,.8],['need','screen',.584,.400,'me',.16,.2],['need','screen',.250,.556,'you',.7,.45],
 ['ask','keys',.379,.374,'you',.75,.5],['ask','keys',.600,.268,'you',.5,.55],['ask','keys',.381,.527,'me',.25,.3],
 ['words','board',.366,.406,'ai',.62,.42],['words','board',.467,.521,'me',.12,.3],['words','board',.669,.294,'you',.3,.5],
 ['check','battery',.698,.271,'ai',.2,.1],['check','battery',.615,.331,'me',.9,.94],['check','battery',.396,.556,'you',.9,.62],
 ['who','tub',.599,.234,'you',.72,.6],['who','tub',.657,.400,'you',.3,.6],['who','tub',.511,.519,'me',.62,.45],
 ['mit','tub',.665,.249,'you',.4,.5]
];
const talks=$('.talks')[0],tk=SAY.map((q,k)=>{const [id,n,fx,fy,who,a,b]=q,el=document.createElement('div'),p=document.createElement('p');el.className='tk '+who;p.textContent=TEXT.talks[k];el.append(p);talks.append(el);el.style.setProperty('--n',SAY.filter(o=>o[0]===id).indexOf(q));return{el,p,i:ORDER.indexOf(id),n,fx,fy,a,b}});
const drawTalks=s=>{for(const t of tk){const d=Math.abs(s-t.i),near=d<.6;t.el.classList.toggle('on',d<.2);if(!near){t.el.style.visibility='hidden';continue}t.el.style.visibility='';
 const [x,y]=inside(at(K[t.n],s),t.fx,t.fy),l=Math.max(10,Math.min(W-t.w-10,x-(ph?t.b:t.a)*t.w));t.el.style.transform=`translate3d(${l}px,${y-7}px,0)`;t.el.style.setProperty('--x',Math.max(16,Math.min(t.w-16,x-l))+'px')}};

const draw=s=>{
 turn(s);drawPorch(s);drawWins(s);
 document.documentElement.classList.toggle('past',s>.3);
 for(const n of PARTS){const p=at(K[n],s),h=p[2]*.62;put(O[n],p,s<.565||p[1]+h<-10||p[1]-h>H+10?0:1)}
 // 바닥 그림자: 빈 바닥에 놓인 물건만 따라간다
 let so=0,sp=null;for(const [i,n] of [[1,'tub'],[4,'keys'],[7,'tub']]){const o=.42*(i===1?part(s,.565,.7):part(s,T(i-1,.75),T(i-1,1)))*(1-part(s,T(i,0),T(i,.2)));if(o>so){so=o;sp=i===1?at(K.tub,s):pose(ORDER[i],n)}}
 const sh=O.shadow;sh.style.visibility=so?'':'hidden';if(so){const w=sp[2]*1.02;sh.style.opacity=so;sh.style.transform=`translate3d(${sp[0]-w/2}px,${sp[1]-w*.33+(ph?.1:.08)*w}px,0) scale(${w/BW})`}
 drawTalks(s);
 for(const {el,id,i} of scenes){if(id==='hero')continue;const o=Math.min(part(s,T(i-1,.7),T(i-1,.96)),i<LAST?1-part(s,i+.01,T(i,.2)):1),e=ease(o);el.classList.toggle('on',o>.01);el.classList.toggle('here',o>.6);
  for(const c of el.children){c.style.opacity=e;c.style.transform=o<1?`translateY(${(1-e)*(s<i?18:-18)}px)`:''}}
};

// 넘기기(ADR 0175): 한 번 쓸면 장면 하나. 스크롤 자리는 장면 번호만 정하고, 움직임은 시간에 따라 이어진다. 그래서 천천히 굴려도, 세게 굴려도 같은 빠르기로 부드럽다
let vel=0,rest=0,last=0,run=false,hopping=false;
const page=i=>Math.max(0,Math.min(LAST,i));
// 끝에서 출렁이지 않는 스프링. 프레임 간격이 들쭉날쭉해도 같은 길을 간다. 첫 화면에서 눕는 장면만 느리다
const tick=t=>{if(hopping){run=false;return}const dt=last?Math.min(.05,(t-last)/1000):.016,w=now<1?3.1:4.3,d=now-goal,c=(vel+w*d)*dt,e=Math.exp(-w*dt);last=t;now=goal+(d+c)*e;vel=(vel-w*c)*e;
 if(Math.abs(now-goal)<.0006&&Math.abs(vel)<.004){now=goal;vel=0}draw(now);if(now===goal)run=false;else requestAnimationFrame(tick)};
// 두 장면 넘게 건너뛸 때(맨 위로, End 키, 스크롤 막대)는 사이 장면을 훑지 않고 바뀐다
const hop=()=>{if(hopping)return;hopping=true;const a=stage.animate({opacity:[1,0]},{duration:180,easing:'ease-in',fill:'forwards'});a.onfinish=()=>{hopping=false;now=goal;vel=0;draw(now);a.cancel();stage.animate({opacity:[0,1]},{duration:320,easing:'ease-out'})}};
const aim=i=>{if(i===goal)return;const far=Math.abs(i-goal)>1;goal=i;if(far)hop();else if(!run){run=true;last=0;requestAnimationFrame(tick)}};
// 손가락으로 끌 때는 화면의 1/10 만 넘어가도 다음 장면이 움직이기 시작한다. 되돌리면 돌아온다
const read=()=>{const y=(scrollY-trip.offsetTop)/H,n=Math.round(y);if(Math.abs(y-n)<.02)rest=n;const d=y-rest;aim(page(rest+(d>.1?Math.ceil(d-.1):d<-.1?Math.floor(d+.1):0)))};
const go=i=>{scrollTo({top:trip.offsetTop+page(i)*H,behavior:'instant'});read()};
// 휠과 트랙패드. 손을 뗀 뒤 이어지는 관성은 줄어들기만 한다. 그래서 줄다가 다시 커지면(up) 새로 쓴 것이고, 줄지 않고 이어지면(held) 계속 굴리는 것이다
let ds=[],acc=0,seen=0,fired=0,done=false,side=0,peak=0,low=0,slow=0,up=0;
const avg=n=>{const a=ds.slice(-n);return a.reduce((x,y)=>x+y,0)/a.length};
addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();
 const t=e.timeStamp,dy=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?H:1),a=Math.abs(dy),dir=Math.sign(dy);if(!dir)return;
 if(t-seen>200||(dir!==side&&a>3)){done=false;ds=[];if(t-seen>800||dir!==side)acc=0}
 // 화면이 바쁘면 휠 여러 번이 하나로 합쳐져 크기가 튀거나, 한꺼번에 몰려 빠르기(16ms 에 움직인 거리)가 튄다. 둘 다 커져야 새로 쓴 것이다
 const v=a*16/Math.max(4,Math.min(200,t-seen));seen=t;side=dir;acc+=dy;ds.push(a);if(ds.length>40)ds.shift();
 peak=Math.max(peak,a);if(a<peak*.5){low=Math.min(low,a);slow=Math.min(slow,v)}up=a>low*2+8&&v>slow*2+8?up+1:0;
 // 마우스 휠은 한 칸이 4px 밖에 안 될 때도 있다. 소수로 오는 값은 휠 한 칸으로 본다
 const more=up>2&&t-fired>300,held=t-fired>750&&Math.abs(acc)>200&&avg(8)>2&&avg(8)>=avg(40)*.98,first=t-fired>250&&(Math.abs(acc)>=12||(a>=4&&e.deltaY%1));
 if(done?more||held:first){done=true;fired=t;acc=peak=up=0;low=slow=1/0;go(goal+dir)}
},{passive:false});
addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;const to={ArrowDown:goal+1,PageDown:goal+1,ArrowUp:goal-1,PageUp:goal-1,' ':goal+(e.shiftKey?-1:1),Home:0,End:LAST}[e.key];if(to===undefined)return;e.preventDefault();if(!e.repeat||Math.abs(now-goal)<.25)go(to);
 // 누르고 있던 링크가 장면과 함께 숨으면 다음 Tab 이 맨 위로 돌아간다. 무대로 옮겨 그 장면부터 이어지게 한다
 if(stage.contains(document.activeElement))stage.focus({preventScroll:true})});

// 그림: 휴대폰은 반 크기를 쓴다. 뒤판만 크게 다가가므로 큰 것을 쓴다
let small=null;const art=()=>{if(small===ph)return;small=ph;winArt();for(const n of PARTS){const i=new Image;i.alt='';i.decoding='sync';i.src=`/landing/img/${n}${ph&&n!=='tub'?'-s':''}.webp`;i.decode().catch(()=>{});O[n].replaceChildren(i);O[n].style.zIndex=10-PARTS.indexOf(n);if(n==='tub'){const r=document.createElement('div');r.className='ramp';r.append(i.cloneNode());O[n].append(r);porch=-1}}};
const GAP=e=>e.matches('.facts')?16:e.matches('.btns')?28:e.matches('.links')?12:e.matches('.note')?4:e.matches('p')?(ph?10:14):0;
const size=force=>{if(!force&&W===stage.clientWidth&&H===stage.clientHeight)return;W=stage.clientWidth;H=stage.clientHeight;ph=W<1024;const k=ph?'phone':'desktop';
 uy=H/844;u=ph?Math.min(W/390,uy*1.06):Math.min(W/1440,H/860);BW=600*Math.min(u,1.3);document.documentElement.style.setProperty('--edge',(ph?(W<600?24:X(24)):Math.max(24,X(96)))+'px');art();
 for(const n of PARTS){O[n].style.width=BW+'px';O[n].style.height=BW*1300/1660+'px';for(const e of O[n].children)e.style.top=-120/1300*100+'%'}O.shadow.style.width=BW+'px';
 // 창은 크기 변환(scale)이 아니라 zoom 으로 키워 글자를 실제 크기로 그린다
 for(const n of WIN){const {el,a,w,h}=app[n],z=spot('need','win')[2]*u/w;a.style.zoom=z;el.w0=w*z;el.style.width=w*z+'px';el.style.height=h*z+'px'}
 talks.style.fontSize=(ph?13:Math.max(13,Math.min(18,15*u)))+'px';for(const t of tk)t.w=t.p.offsetWidth;
 // 글: 제목 아래로 차례로 쌓는다. 자리(h 의 둘째 값)가 비어 있으면 묶음을 화면 가운데에 둔다
 const f=ph?Math.min(1,Math.max(.92,uy)):Math.min(1.2,Math.max(.78,u));
 for(const {el,id} of scenes){if(id==='hero')continue;const L=LAYOUT[id][k],x=ph?(W<600?24:X(24)):X(L.h[0]),wide=(ph?Math.min(W-48,350):344*f)+'px',rows=[...el.children].filter(e=>e.matches('h2,p,.facts,.btns,.links'));
  for(const e of rows){if(e.matches('h2'))e.style.fontSize=(id==='try'?(ph?32:46):(ph?28:40))*f+'px';else if(e.matches('p,.facts')){e.style.width=wide;e.style.fontSize=(e.matches('.facts,.note')?15:ph?16:17)*Math.max(f,ph?1:.94)+'px'}e.style.left=x+'px'}
  const tall=rows.filter(e=>e.offsetHeight),all=tall.reduce((n,e)=>n+GAP(e)+e.offsetHeight,0);let y=L.h[1]===null?Y(450)-all/2:ph?Y(L.h[1]):Math.min(Y(L.h[1]),H-32-all);
  for(const e of tall){y=L.p&&e===tall[1]?Y(L.p):y+GAP(e);e.y=y;y+=e.offsetHeight}
  down[id]=ph&&L.win&&!L.p?Math.max(0,y+14-Y(L.win[1])+.08*L.win[2]*u)/uy:0;
  // 작은 휴대폰에서 아래로 넘치면 글 묶음을 올리고, 창도 그만큼 일찍 흐려진다
  if(L.p){const over=Math.max(0,y+16-H);fade=over/uy;for(const e of tall.slice(1))e.y-=over}
  for(const e of tall)e.style.top=e.y+'px'}
 plan();hvLayout();if(now<0)now=goal=rest=page(Math.round((scrollY-trip.offsetTop)/H));else go(goal);draw(now)};
ORDER.forEach((_,i)=>{const s=document.createElement('i');s.className='snap';s.style.setProperty('--i',i);trip.append(s)});
addEventListener('scroll',read,{passive:true});addEventListener('resize',()=>size());size();
// 말풍선은 글꼴이 다 온 뒤에 잰다. 먼저 재면 줄이 바뀌면서 아래가 잘린다
Promise.all(['600 84px "DM Sans"','500 20px "DM Sans"','450 15px "Geist Mono"','500 14px "App Sans"'].map(f=>document.fonts.load(f))).finally(()=>{ready=true;hv=null;size(true)});
// 키보드로 옮겨 가면 그 장면으로 데려간다
stage.addEventListener('focusin',e=>{const s=scenes.find(s=>s.el.contains(e.target));if(s&&goal!==s.i)go(s.i)});
})();
