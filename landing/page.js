(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)');calm.onchange=()=>location.reload();if(calm.matches)return;
document.documentElement.classList.add('move');
const LAYOUT=/*LAYOUT*/;
const ORDER=['hero','why','open','need','ask','words','check','who','mit','try'],STEP=1.45; // 장면 하나에 쓰는 화면 높이
const PARTS=['lid','screen','keys','board','battery','tub'],LEAD=.24,TAIL=.8; // 장면 사이에서 움직이는 구간
const clamp=x=>x<0?0:x>1?1:x,part=(s,a,b)=>clamp((s-a)/(b-a)),ease=t=>t*t*(3-2*t),out=t=>1-(1-t)**3,mix=(a,b,t)=>a+(b-a)*t;
const $=q=>[...document.querySelectorAll(q)],trip=$('.trip')[0],stage=$('.stage')[0],O=Object.fromEntries($('[data-o]').map(e=>[e.dataset.o,e]));
const scenes=$('.scene').map(el=>({el,id:el.dataset.s,i:ORDER.indexOf(el.dataset.s)}));
let W,H,ph,u,uy,now=-1,goal=0,run=false,K={},BW;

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
 PARTS.forEach((n,i)=>{const o=pose('open',n),k=[[OPEN,mid],[T(0,1)+.04,pose('why',n)],[T(1,0),pose('why',n)],[T(1,1),o],[T(2,0),o]];
  if(n==='screen')k.push([T(2,.75),pose('need',n)],[T(3,.08),pose('need',n)],[T(3,.92),away(pose('need',n),-1)]);
  else if(n==='lid')k.push([T(2,.8),away(o,-1)]);
  else{const at=({keys:4,board:5,battery:6,tub:7})[n],p=pose(ORDER[at],n);k.push([T(2,.85),away(o,1)],[T(at-1,0),away(p,1)],[T(at-1,.88),p]);
   if(n==='tub')k.push([T(7,0),p],[T(7,1),pose('mit',n)],[T(8,0),pose('mit',n)],[T(8,.8),away(pose('mit',n),1)]);
   else k.push([T(at,.08),p],[T(at,.92),away(p,-1)])}
  K[n]=k});
};
const at=(k,s)=>{if(s<=k[0][0])return k[0][1];const n=k.length-1;if(s>=k[n][0])return k[n][1];let i=0;while(s>k[i+1][0])i++;const [a,p]=k[i],[b,q]=k[i+1],t=ease((s-a)/(b-a));return[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)]};

/*HERO*/
let hv=null,hvPh=null,hvClock=0,hvLast=0,hvRun=false,hvStay=1,ready=false;
const hvEl=document.getElementById('hv');
const hvLayout=()=>{if(!hv||hvPh!==ph){hvPh=ph;hvEl.classList.toggle('ph',ph);const inner=document.createElement('div');inner.className='hv-in';hvEl.replaceChildren(inner);hv=hHero(inner,ph);hvClock=0}
  hvEl.style.transform=`translate(${X(0)}px,${Y(0)}px) scale(${u})`;hv.draw(hvClock,hvStay)};
const hvTick=t=>{if(!hvRun)return;const d=Math.max(0,Math.min(60,t-hvLast));hvLast=t;if(ready)hvClock+=d;hv.draw(hvClock,hvStay);requestAnimationFrame(hvTick)};
// 정면 기계를 뚜껑 그림과 같은 각도(X 50.8도, Z 40.2도)로 눕힌다. 끝나면 뚜껑의 화면 구멍과 정확히 겹친다
const turn=s=>{const t=ease(part(s,.09,.56)),lie=1-ease(part(s,.565,OPEN+.005)),copy=1-ease(part(s,.05,.24));hvStay=1-ease(part(s,.02,.13));
 const [ex,ey,side]=hv.eye,q=inside(mid,.5593,.3728),k=mix(1,.3409*mid[2]/(u*side),t),lift=Math.sin(Math.PI*t)*-.03*H;
 const dx=(q[0]-X(0))/u-ex,dy=(q[1]-Y(0))/u-ey;
 hv.slab.style.transform=t?`translate(${dx*t}px,${dy*t+lift/u}px) scale3d(${k},${k},${k}) rotateX(${50.8*t}deg) rotateZ(${40.2*t}deg)`:'';
 hv.slab.classList.toggle('flat',!t);hv.strap.style.opacity=1-ease(part(s,.42,.56));
 hv.dev.style.opacity=lie;hvEl.style.visibility=lie>.002?'':'hidden';
 for(const c of hv.copy){c.style.opacity=copy;c.style.visibility=copy>.01?'':'hidden';c.style.transform=copy<1?`translateY(${(copy-1)*26}px)`:''}
 if(lie>.002&&!hvRun){hvRun=true;hvLast=performance.now();requestAnimationFrame(hvTick)}else if(lie<=.002)hvRun=false};

// 앱 화면: 온전한 창 세 장을 겹쳐 둔다. 뒤로 갈수록 작아지고 어두워진다. d 는 앞에서 몇 번째인지
const WIN=['overview','chat','delete'],wins=$('.wins')[0],app={};
const winArt=()=>{for(const n of WIN){const t=$(`template[data-win="${ph?'phone-':''}${n}"]`)[0],el=O['w-'+n],a=document.createElement('div');a.className='app';a.append(t.content.cloneNode(true));a.style.cssText=`width:${t.dataset.w}px;height:${t.dataset.h}px;background:${t.dataset.bg}`;el.replaceChildren(a);el.classList.toggle('roll',ph);app[n]={el,a,w:+t.dataset.w,h:+t.dataset.h}}};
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
 const m=ph&&set[3]?`linear-gradient(#000 ${Y(set[3])}px,transparent ${Y(set[4])}px)`:'';if(wins.m!==m){wins.m=m;wins.style.webkitMaskImage=wins.style.maskImage=m}
 app.chat.el.classList.toggle('said',Math.abs(s-5)<.34);app.delete.el.classList.toggle('said',Math.abs(s-6)<.34)};

// 미니어처의 말: [장면, 부품, 그림 속 자리 x, y, 누구, 말, 꼬리 자리(0 왼쪽 .. 1 오른쪽), 휴대폰 꼬리]
const SAY=[
 ['need','screen',.356,.417,'ai','5 jobs running',.6,.8],['need','screen',.584,.400,'me','3 things need you',.16,.2],['need','screen',.250,.556,'you','3 done today',.7,.45],
 ['ask','keys',.379,.374,'you','Why did you do it this way?',.75,.5],['ask','keys',.600,.268,'you','What does this option mean?',.5,.55],['ask','keys',.381,.527,'me','Ask away. I answer in plain words.',.25,.3],
 ['words','board',.366,.406,'ai','register the callback URL',.62,.42],['words','board',.467,.521,'me',"Tell Google your shop's address",.12,.3],['words','board',.669,.294,'you','Now I get it!',.3,.5],
 ['check','battery',.698,.271,'ai','All done!',.2,.1],['check','battery',.615,.331,'me','Let me check the record',.9,.94],['check','battery',.396,.556,'you','A folder was deleted!',.9,.62],
 ['who','tub',.599,.234,'you',"I run a bakery. I can't code",.72,.6],['who','tub',.657,.400,'you','Three AIs, one place to look',.3,.6],['who','tub',.511,.519,'me','Come in. I never touch your code',.62,.45],
 ['mit','tub',.665,.249,'you','All the code is right here',.4,.5]
];
const talks=$('.talks')[0],tk=SAY.map(([id,n,fx,fy,who,text,a,b])=>{const el=document.createElement('div'),p=document.createElement('p');el.className='tk '+who;p.textContent=text;el.append(p);talks.append(el);const same=SAY.filter(q=>q[0]===id);el.style.setProperty('--n',same.findIndex(q=>q[5]===text));return{el,p,i:ORDER.indexOf(id),n,fx,fy,a,b}});
const drawTalks=s=>{for(const t of tk){const d=Math.abs(s-t.i),near=d<.6;t.el.classList.toggle('on',d<.2);if(!near){t.el.style.visibility='hidden';continue}t.el.style.visibility='';
 const [x,y]=inside(at(K[t.n],s),t.fx,t.fy),l=Math.max(10,Math.min(W-t.w-10,x-(ph?t.b:t.a)*t.w));t.el.style.transform=`translate3d(${l}px,${y-7}px,0)`;t.el.style.setProperty('--x',Math.max(16,Math.min(t.w-16,x-l))+'px')}};

const draw=s=>{
 turn(s);drawWins(s);
 document.documentElement.classList.toggle('past',s>.3);
 for(const n of PARTS){const p=at(K[n],s),h=p[2]*.62;put(O[n],p,s<.565||p[1]+h<-10||p[1]-h>H+10?0:1)}
 // 바닥 그림자: 빈 바닥에 놓인 물건만 따라간다
 let so=0,sp=null;for(const [i,n] of [[1,'tub'],[4,'keys'],[7,'tub']]){const o=.42*part(s,T(i-1,.75),T(i-1,1))*(1-part(s,T(i,0),T(i,.2)));if(o>so){so=o;sp=pose(ORDER[i],n)}}
 const sh=O.shadow;sh.style.visibility=so?'':'hidden';if(so){const w=sp[2]*1.02;sh.style.opacity=so;sh.style.transform=`translate3d(${sp[0]-w/2}px,${sp[1]-w*.33+(ph?.1:.08)*w}px,0) scale(${w/BW})`}
 drawTalks(s);
 for(const {el,id,i} of scenes){if(id==='hero')continue;const o=Math.min(part(s,T(i-1,.74),T(i-1,1)),i<9?1-part(s,T(i,-.06),T(i,.2)):1),e=ease(o);el.classList.toggle('on',o>.01);
  for(const c of el.children){c.style.opacity=e;c.style.transform=o<1?`translateY(${(1-e)*(s<i?18:-18)}px)`:''}}
};
const tick=()=>{now+=(goal-now)*.13;if(Math.abs(goal-now)<.0004)now=goal;draw(now);if(now===goal)run=false;else requestAnimationFrame(tick)};
const wake=()=>{goal=Math.min(9.2,Math.max(0,(scrollY-trip.offsetTop)/H/STEP));if(!run){run=true;requestAnimationFrame(tick)}};

// 그림: 휴대폰은 반 크기를 쓴다. 뒤판만 크게 다가가므로 큰 것을 쓴다
let small=null;const art=()=>{if(small===ph)return;small=ph;winArt();for(const n of PARTS){const i=new Image;i.alt='';i.decoding='async';i.src=`/landing/img/${n}${ph&&n!=='tub'?'-s':''}.webp`;O[n].replaceChildren(i);O[n].style.zIndex=10-PARTS.indexOf(n)}};
const size=()=>{W=stage.clientWidth;H=stage.clientHeight;ph=W<900;const k=ph?'phone':'desktop';
 uy=H/844;u=ph?Math.min(W/390,uy*1.06):Math.min(W/1440,H/860);BW=600*Math.min(u,1.3);document.documentElement.style.setProperty('--edge',(ph?(W<600?24:X(24)):Math.max(24,X(96)))+'px');art();
 for(const n of PARTS){O[n].style.width=BW+'px';O[n].style.height=BW*1300/1660+'px';O[n].firstElementChild.style.top=-120/1300*100+'%'}O.shadow.style.width=BW+'px';
 // 창은 크기 변환(scale)이 아니라 zoom 으로 키워 글자를 실제 크기로 그린다
 for(const n of WIN){const {el,a,w,h}=app[n],z=spot('need','win')[2]*u/w;a.style.zoom=z;el.w0=w*z;el.style.width=w*z+'px';el.style.height=h*z+'px'}
 talks.style.fontSize=(ph?13:Math.max(13,Math.min(18,15*u)))+'px';for(const t of tk)t.w=t.p.offsetWidth;
 // 글: 제목은 디자인 자리, 나머지는 제목 아래로 같은 간격
 const f=ph?Math.min(1,Math.max(.86,uy*1.02)):Math.min(1.2,Math.max(.74,u)),q=ph?Math.min(1,Math.max(.92,uy)):Math.min(1.12,Math.max(.86,u));
 for(const {el,id} of scenes){if(id==='hero')continue;const L=LAYOUT[id][k],h=el.querySelector('h1,h2'),ps=[...el.children].filter(c=>c.matches('p:not(.note)'))[0],b=el.querySelector('.btns'),l=el.querySelector('.links'),nt=el.querySelector('.note');
  const base=id==='try'?(ph?42:84):(ph?34:52),x=ph?(W<600?24:X(24)):X(96),tx=ph?x:X(L.h[0]);
  h.style.fontSize=base*f+'px';h.style.left=tx+'px';h.style.top=Y(L.h[1])+'px';ps.style.fontSize=(ph?17:19)*q+'px';ps.style.left=(ph?x:X(L.p[0]))+'px';ps.style.width=(ph?Math.min(W-48,L.p[2]+16):L.p[2]*Math.max(q,u))+'px';
  const hb=Y(L.h[1])+h.offsetHeight,gap=(L.p[1]-L.h[1])-base*(id==='try'?(ph?1:.98):(ph?1.08:1.06)*h.children.length);
  ps.style.top=(gap>60?Y(L.p[1]):hb+gap*f)+'px';const pb=parseFloat(ps.style.top)+ps.offsetHeight;
  if(ph&&L.win&&id!=='try')down[id]=Math.max(0,pb+12-Y(L.win[1])+.08*L.win[2]*u)/uy;else down[id]=0;
  if(b){b.style.left=ps.style.left;b.style.top=pb+(ph?28:34)+'px'}
  if(l){l.style.left=ps.style.left;l.style.top=Math.max(pb+(ph?28:34)+b.offsetHeight+16,Y(L.links[1]))+'px';nt.style.left=ps.style.left;nt.style.top=parseFloat(l.style.top)+(ph?50:56)+'px';
   // 작은 휴대폰에서 아래로 넘치면 글 묶음을 올리고, 창도 그만큼 일찍 흐려진다
   const over=ph?Math.max(0,parseFloat(nt.style.top)+nt.offsetHeight+16-H):0;fade=over/uy;if(over)for(const e of [ps,b,l,nt])e.style.top=parseFloat(e.style.top)-over+'px'}}
 plan();hvLayout();if(now<0)now=Math.min(9.2,scrollY/H/STEP);draw(now);wake()};
addEventListener('scroll',wake,{passive:true});addEventListener('resize',size);size();
// 말풍선은 글꼴이 다 온 뒤에 잰다. 먼저 재면 줄이 바뀌면서 아래가 잘린다
Promise.all(['600 84px "DM Sans"','500 20px "DM Sans"','450 15px "Geist Mono"','500 14px "App Sans"'].map(f=>document.fonts.load(f))).finally(()=>{ready=true;hv=null;size()});
// 키보드로 옮겨 가면 그 장면으로 데려간다
stage.addEventListener('focusin',e=>{const s=scenes.find(s=>s.el.contains(e.target));if(s&&Math.abs(goal-s.i)>.2)scrollTo(0,trip.offsetTop+s.i*STEP*H)});
})();
