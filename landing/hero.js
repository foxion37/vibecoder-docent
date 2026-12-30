// 첫 화면: 검은 기계, 점 화면, AI 말풍선이 들어가고 쉬운 말풍선이 나온다
const HG={ratio:1.8669,img:[-0.0107,-0.0078,1.0204],scr:[0.1846,0.413,0.6336,0.6375]};
const HDOTS=[[1.2,1.2],[4.2,1.2],[7.2,1.2],[1.2,4.2],[10.2,4.2],[1.2,7.2],[10.2,7.2],[1.2,10.2],[10.2,10.2],[1.2,13.2],[4.2,13.2],[7.2,13.2],[7.2,4.2,.9],[5.7,7.2,.9],[4.2,10.2,.9]];
const HREC=[['Passwords are hashed with bcrypt. All 12 tests pass.','Your shop now has a login screen.'],['callback URL must be registered in the Google console',"Tell Google your shop's address."],['rm -rf src/legacy-auth','Deleted the old login folder. This is hard to undo.',1],['Adding an index to product names','Making search faster.'],['If payment takes over 5 seconds, the order stays but the payment is canceled','Errors came from slow payment replies.']];
const HD9=new Set(HDOTS.filter(d=>!d[2]).map(d=>d[0]+','+d[1])),HCELLS=[];
for(let j=0;j<7;j++)for(let i=0;i<8;i++){const x=1.2+3*(i-2),y=1.2+3*(j-1);HCELLS.push({x,y,i,j,r:1.2,d:HD9.has(x.toFixed(1)*1+','+y.toFixed(1)*1)})}
HDOTS.filter(d=>d[2]).forEach(([x,y,r])=>HCELLS.push({x,y,i:(x-1.2)/3+2,j:-1,r,d:true,s:true}));
const HBOX='-6 -4.5 23.4 23.4',hrnd=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};
const hlcd=()=>HCELLS.filter(c=>!c.s).map(c=>`<circle class="off" cx="${c.x}" cy="${c.y}" r="1.2" opacity=".055"/>`).join('')+HCELLS.map((c,n)=>`<circle class="on" data-n="${n}" cx="${c.x}" cy="${c.y}" r="${c.r}" opacity="${c.d?1:0}"/>`).join('');
const HT={all:7600,show:450,suck:2000,in:850,noise:2350,clear:3150,push:3250,out:850,fade:7050};
const hIn=v=>Math.pow(clamp(v),2.3),hOut=v=>1-Math.pow(1-clamp(v),3.4),hE=v=>(v=clamp(v),v*v*(3-2*v));
function hScreen(on,m){on.forEach((c,n)=>{const k=HCELLS[n];let v=0;
  if(k.d){const off=HT.noise-120+k.i*60,back=HT.clear+k.i*55+hrnd(k.i,k.j,9)*90;v=m<off?1:m<back?Math.exp(-(m-off)/260):1-(1-Math.exp(-(back-off)/260))*Math.exp(-(m-back)/70)}
  if(!k.s)for(let z=0;z<6;z++){const s=HT.noise+z*110+k.i*55;if(m>=s&&hrnd(k.i,k.j,z)<.4)v=Math.max(v,.92*Math.exp(-(m-s)/150))}
  c.setAttribute('opacity',v.toFixed(3))})}
const HEX=18; // 옆면을 이루는 겹 수
function hHero(el,ph){
  const g=HG,w=ph?120:232,t=ph?406:338,cx=ph?195:720,l=cx-w/2,s=g.scr.map(v=>v*w),mid=t+s[1]+s[3]/2,bot=t+g.ratio*w;
  el.innerHTML=`<div class="title" role="heading" aria-level="1">Vibecoder Docent</div><div class="say">Your AI writes the code. Docent tells you what it did, in plain words.</div><div class="cta"><a class="btn go" href="/demo/">Try the demo</a><a class="btn" href="https://github.com/foxion37/vibecoder-docent/releases/download/v{{VERSION}}/Vibecoder-Docent-{{VERSION}}-macos-universal.dmg">Download for Mac</a></div><div class="pipe in"></div><div class="pipe out"></div><div class="dev" style="left:${l}px;top:${t}px"><div class="slab" style="transform-origin:${s[0]+s[2]/2}px ${s[1]+s[3]/2}px">${Array.from({length:HEX},(_,i)=>`<i style="left:${w*.012}px;top:${w*.012}px;width:${w*.976}px;height:${(g.ratio-.03)*w}px;border-radius:${w*.15}px;transform:translateZ(${-(i+1)*w*.17/HEX}px);background:rgb(${[31,33,33].map(c=>Math.round(c*(1-.55*i/HEX)))})"></i>`).join('')}<div class="face">${[0,1].map(k=>`<img class="${k?'strap':'shell'}" src="/landing/img/front.webp" alt="" style="left:${g.img[0]*w}px;top:${g.img[1]*w}px;width:${g.img[2]*w}px;clip-path:inset(${k?'81.8% 0 0':'0 0 18.2%'})">`).join('')}<svg class="lcd" viewBox="${HBOX}" style="left:${s[0]+s[2]*.04}px;top:${s[1]+s[3]*.04}px;width:${s[2]*.92}px;height:${s[3]*.92}px">${hlcd()}</svg></div></div></div>`;
  const title=el.querySelector('.title');if(ph){const m=document.createElement('span');m.textContent=title.textContent;title.replaceChildren(m);title.style.fontSize=Math.min(42,42*344/m.offsetWidth)+'px'}
  const dev=el.querySelector('.dev'),on=[...el.querySelectorAll('.lcd .on')];
  function pipe(sel,html,edge,rest,dir){
    const box=el.querySelector(sel);box.innerHTML=html;const b=box.firstElementChild,W=b.offsetWidth,H=b.offsetHeight,P=16,len=(ph?H:W)+2*P,cross=(ph?W:H),N=Math.ceil(len/(ph?3:7)),step=len/N;
    const x=(ph?cx-W/2:dir>0?rest-W:rest),y=(ph?(dir>0?rest-H:rest):mid-H/2),start=(ph?y:x)-P;
    box.style.cssText=`left:${ph?x:start}px;top:${ph?start:y}px;width:${ph?cross:len}px;height:${ph?len:cross}px`;
    b.style.cssText=`position:absolute;left:${ph?0:P}px;top:${ph?P:0}px;width:${W+1}px`;
    const cut=document.createElement('div');cut.setAttribute('aria-hidden',true);cut.style.cssText='position:absolute;inset:0';
    const parts=Array.from({length:N},(_,k)=>{const i=document.createElement('i'),c=document.createElement('div'),n=b.cloneNode(true);n.style.cssText=`width:${W+1}px`;c.append(n);c.style.cssText=`left:${ph?0:P-k*step}px;top:${ph?P-k*step:0}px`;i.style.cssText=ph?`left:0;top:${k*step}px;width:${cross}px;height:${step+2}px`:`left:${k*step}px;top:0;width:${step+2}px;height:${cross}px`;i.append(c);cut.append(i);return i});box.append(cut);
    if(ph){cut.remove();b.style.transformOrigin=dir>0?'50% 100%':'50% 0';const small=84/W,go=dir>0?edge+22+H*small-(y+H):edge-22-H*small-y;return{draw(p,alpha,slide=0){const e=hE(p*1.15);box.style.opacity=alpha*(dir>0?1-hE((p-.82)/.18):1-hE((p-.9)/.1));box.style.visibility=box.style.opacity>.002?'':'hidden';b.style.transform=`translateY(${go*p+slide}px) scale(${1-(1-small)*e})`;if(dir<0)b.style.setProperty('--t',clamp((y+go*p-680)/20).toFixed(3))}}}
    const mouth=48/cross,reach=115,travel=dir>0?edge-start+4:edge-start-len-4,wall=edge+dir*8-start;
    return{draw(p,alpha,slide=0){box.style.opacity=alpha;box.style.visibility=alpha>.002?'':'hidden';const still=p<=0;b.style.visibility=still?'':'hidden';cut.style.visibility=still?'hidden':'';box.style.transform=still&&slide?`translate${ph?'Y':'X'}(${slide}px)`:'';if(still||!alpha)return;
      const X=travel*p,ramp=hE(p*6),q=v=>{const u=start+v+X,d=dir>0?edge-u:u-edge;return 1-(1-(1-(1-mouth)*(1-hE(d/reach))))*ramp},up=[],down=[];
      parts.forEach((i,k)=>{i.style.transform=ph?`translateY(${X}px) scaleX(${Math.max(q(k*step),q((k+1)*step))+.004})`:`translateX(${X}px) scaleY(${Math.max(q(k*step),q((k+1)*step))+.004})`});
      for(let k=0;k<=N;k++){let v=k*step+X;v=dir>0?Math.min(v,wall):Math.max(v,wall);const s=q(v-X)*50;up.push(ph?`${50-s}% ${v}px`:`${v}px ${50-s}%`);down.unshift(ph?`${50+s}% ${v}px`:`${v}px ${50+s}%`)}
      cut.style.clipPath=`polygon(${up.concat(down).join()})`}};
  }
  let A,B,cur=-1;
  const gap=56,edgeIn=ph?t:l+2,edgeOut=ph?bot:l+w-2;
  function record(n){cur=n;const r=HREC[n];
    A=pipe('.in',`<div class="ai"><small>&gt;_ AI</small><span>${r[0]}</span><svg class="tail" viewBox="0 0 13 18"><path d="M0 0 L13 9 L0 18Z"/></svg></div>`,edgeIn,ph?t-34:l-gap,1);
    B=pipe('.out',`<div class="me${r[2]?' warn':''}"><small>Docent</small><span>${r[1]}</span><svg class="tail" viewBox="0 0 13 18"><path d="M13 0 L0 9 L13 18Z"/></svg></div>`,edgeOut,ph?708:l+w+gap,-1)}
  // slab: 돌릴 때 쓰는 몸. eye: 화면(LCD) 가운데의 자리와 한 변. stay: 1 이면 첫 화면, 0 이면 말풍선이 사라진다
  return{slab:el.querySelector('.slab'),strap:el.querySelector('.strap'),dev,copy:[...el.querySelectorAll('.title,.say,.cta')],eye:[l+s[0]+s[2]/2,t+s[1]+s[3]/2,s[2]],draw(ms,stay=1){const n=Math.floor(ms/HT.all)%HREC.length;if(cur!==n)record(n);const m=ms%HT.all,p=hIn((m-HT.suck)/HT.in),q=1-hOut((m-HT.push)/HT.out),a=hE(m/HT.show),z=1-hE((m-HT.fade)/(HT.all-HT.fade));
      A.draw(p,p>=1?0:a*stay,(1-hOut(m/HT.show))*(ph?-18:-40));B.draw(q,m<HT.push?0:z*stay,0);hScreen(on,m);
      const eat=Math.exp(-Math.pow((m-HT.suck-HT.in*.8)/170,2))*3.5,spit=Math.exp(-Math.pow((m-HT.push-90)/150,2))*-3;dev.style.transform=`translate${ph?'Y':'X'}(${(eat+spit)*stay}px)`}}
}
