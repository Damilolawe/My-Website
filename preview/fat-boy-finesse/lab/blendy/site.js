(()=>{
const V={plum:["Kgq875spPDc","Is Fragrance Du Bois Forbidden Plum worth the massive hype?"],iyrah:["ojVd5Bnu0kg","I wore Iyrah L’Artisan for 3 days. Here’s what happened."],deuce:["qV0OFwGX4aY","I tested Game of Spades Deuce so you don’t have to."],peace:["FatRLDgXjCc","Why I didn’t buy the Bond No 9 Scent of Peace For All."],ameer:["DJb4xBSUryc","Don’t buy a new fall fragrance until you see this: Maison Asrar Ameer."],ume:["I97RDnOmewQ","I tested Paris Corner Rifaaqat Ume. Here is the truth."],nbdy:["JZDmA0w6nvA","Did I just find a hidden gem? The NBDY unboxing."],designer:["OAoxEMV98LE","My favorite designer fragrances of 2026, the ultimate list."],clones:["UBbtyJ0vch0","We tested the best clone fragrances so you don’t have to."],best4:["M8QzW9C9zBY","My favorite fragrance pickups of 2026, part 4."],best3:["uK2Ymi5u7Bw","My favorite fragrance of 2026, part 3."],dupes:["HDSEbV_UNdI","They said I don’t review dupes anymore. Is this true?"]};
const pl=document.createElement("dialog");pl.className="pl";pl.setAttribute("aria-label","Review video");document.body.append(pl);
function watch(k){
  const[id,t]=V[k],u="https://www.youtube.com/watch?v="+id;
  pl.innerHTML=`<div class="fr"><button type="button" aria-label="Play: ${t}"><img src="./a/t-${k}.webp" alt=""><b><svg width="26" viewBox="0 0 24 24" fill="#111" aria-hidden="true"><path d="M7 3.5v17l14-8.500z"/></svg></b></button></div><div class="ft"><p>${t}</p><a href="${u}" target="_blank" rel="noopener">Watch on YouTube</a><button class="x" type="button">Close</button></div>`;
  pl.querySelector(".x").onclick=()=>pl.close();
  pl.querySelector(".fr button").onclick=()=>{
    if(!location.protocol.startsWith("http")||window.top!==window){open(u,"_blank","noopener");return}
    const f=document.createElement("iframe");f.src=`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;f.title=t;f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";pl.querySelector(".fr").replaceChildren(f)};
  pl.showModal();
}
pl.addEventListener("click",e=>{if(e.target===pl)pl.close()});pl.addEventListener("close",()=>pl.replaceChildren());
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,mod=(a,n)=>((a%n)+n)%n,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
/* id, word, question, color, image height (design px), x of his centre, floating pieces */
const S=[
 ["deuce","Deuce","Is this the best one yet?","#dd9d1c",620,-90,["n-spade","n-spadeb"]],
 ["plum","Plum","Is it really worth $600?","#93508f",650,-10,["n-plumhalf","n-plum"]],
 ["iyrah","Iyrah","What happened after three days?","#9db72f",650,-14,["n-lime","n-flower","n-wood"]],
 ["peace","Peace","Why didn’t he buy it?","#6d63dc",640,-30,["n-star","n-starb"]],
 ["ameer","Ameer","Is this the one to buy for fall?","#d9682f",650,-10,["n-amber","n-amberb"]]];
/* piece slots: x, y, width, rotation, corner */
const P=[[292,150,112,-12],[1056,176,124,14],[176,418,140,-22],[1236,430,136,18],[1092,640,118,30],[-52,640,268,-14,1],[1288,18,214,24,1]];
const st=document.getElementById("stage"),tabs=document.getElementById("tabs"),bar=document.getElementById("bar"),ask=document.getElementById("ask"),root=document.documentElement;
S.forEach(([id,w,q,c,h,dx,ps],i)=>{
  const s=document.createElement("section");s.className="s";s.style.background=c;s.setAttribute("aria-label",w);
  const pc=n=>P.map(([x,y,ww,r,k],j)=>!!k===n?`<span class="pc" style="left:calc(${x}*var(--u));top:calc(${y}*var(--u));width:calc(${ww}*var(--u));--r:${r}deg;--d:${(3.2+((j*7+i*3)%10)/5.5).toFixed(2)}s;--dl:-${((j*13+i*5)%40)/10}s"><img src="./a/${ps[j%ps.length]}.webp" alt=""></span>`:"").join("");
  s.innerHTML=`<div class="lay" data-f=".4"><div class="word" aria-hidden="true">${w}</div></div><div class="lay" data-f=".55">${pc(false)}</div><div class="lay" data-f=".15"><img class="him" src="./a/w-${id}.webp" alt="Walter Jennette holding ${w}"></div><div class="lay cor" data-f=".75">${pc(true)}</div>`;
  st.append(s);
  const b=document.createElement("button");b.type="button";b.textContent=w;b.onclick=()=>{if(i!==cur)go(i,i>cur?1:-1,1)};tabs.append(b);
});
const el=[...st.children],tb=[...tabs.querySelectorAll("button")];let cur=0,busy=false,idle=0,u=1,small=false;
const ink=w=>{const c=document.createElement("canvas").getContext("2d");c.font="700 100px Poppins";const m=c.measureText(w);return(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)/100};
function layout(){
  const W=innerWidth,H=innerHeight;small=W<=820||W<H;
  u=small?Math.min(W/600,H/1180):Math.min(W/1440,H/900);root.style.setProperty("--u",u+"px");
  const vis=Math.min(1440,W/u);
  el.forEach((s,i)=>{
    const[id,w,,,h,dx]=S[i],m=s.querySelector(".him"),wd=s.querySelector(".word"),hh=small?Math.min(720,vis*1.12):h;
    m.style.height=hh*u+"px";const r=m.naturalWidth/m.naturalHeight||1.1,ww=hh*r;
    let x=720-ww/2+(small?(id==="deuce"?-ww*.13:id==="peace"?-ww*.15:-ww*.03):dx);m.style.left=x*u+"px";
    const k=ink(w),fit=(small?vis*.92:1300)/k,F=Math.min(small?400:430,fit),cap=small?900-hh-8:328;
    wd.style.fontSize=F*u+"px";wd.style.letterSpacing="-.01em";wd.style.top=(cap+.698*F/2-.85*F)*u+"px";
  });mark();
}
function mark(){tb.forEach((b,i)=>i===cur?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current"));bar.style.width=tb[cur].offsetWidth+"px";bar.style.transform=`translateX(${tb[cur].offsetLeft}px)`;ask.textContent=S[cur][2]}
const T=[[0,0],[.031,.006],[.134,.012],[.206,.023],[.278,.047],[.34,.07],[.412,.105],[.485,.158],[.546,.246],[.583,.55],[.62,.825],[.69,.9],[.79,.94],[.85,.956],[.93,.975],[1,1]];
const cover=t=>{for(let i=1;i<T.length;i++)if(t<=T[i][0]){let k=(t-T[i-1][0])/(T[i][0]-T[i-1][0]);k=k*k*(3-2*k);return T[i-1][1]+(T[i][1]-T[i-1][1])*k}return 1};
const lays=s=>[...s.querySelectorAll(".lay")];
function show(i){el.forEach((s,j)=>{s.style.visibility=j===i?"visible":"hidden";s.style.zIndex=j===i?2:0;s.style.clipPath="";lays(s).forEach(l=>l.style.transform="")})}
function go(n,dir,user){
  if(busy||n===cur)return;if(user)idle=performance.now()+7000;const A=el[cur],B=el[n],fw=1440*u;cur=n;mark();
  if(calm){show(n);return}busy=true;B.style.visibility="visible";B.style.zIndex=1;A.style.zIndex=2;const t0=performance.now();
  (function f(now){const t=(now-t0)/970,c=cover(Math.min(1,Math.max(0,t))),q=clamp((t-.5)/.42,0,1),k=1-(1-q)*(1-q);
    A.style.clipPath=dir>0?`inset(0 ${c*100}% 0 0)`:`inset(0 0 0 ${c*100}%)`;lays(A).forEach(l=>l.style.transform=`translateX(${-dir*c*.14*fw}px)`);lays(B).forEach(l=>l.style.transform=`translateX(${dir*(1-k)*l.dataset.f*fw}px)`);
    if(t<1||k<1)requestAnimationFrame(f);else{show(n);busy=false}})(t0);
}
const step=(d,us)=>go(mod(cur+d,S.length),d,us);
document.getElementById("prev").onclick=()=>step(-1,1);document.getElementById("next").onclick=()=>step(1,1);document.getElementById("cta").onclick=()=>{idle=Infinity;watch(S[cur][0])};pl.addEventListener("close",()=>idle=performance.now()+6000);
addEventListener("keydown",e=>{if(pl.open)return;if(e.key==="ArrowLeft")step(-1,1);if(e.key==="ArrowRight")step(1,1)});
let sx=null,sy=0;st.addEventListener("pointerdown",e=>{sx=e.clientX;sy=e.clientY});addEventListener("pointerup",e=>{if(sx===null)return;const x=e.clientX-sx,y=e.clientY-sy;sx=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y))step(x<0?1:-1,1)});
setInterval(()=>{if(!calm&&!document.hidden&&!pl.open&&performance.now()>idle&&!document.querySelector(".ui :focus-visible"))step(1)},4200);
addEventListener("resize",layout);show(0);layout();
Promise.all([document.fonts.load("700 40px Poppins"),...[...document.querySelectorAll(".him")].map(i=>i.decode().catch(()=>{}))]).then(()=>{layout();idle=performance.now()+3500;
  if(!calm)lays(el[0]).forEach(l=>l.animate([{transform:`translateX(${l.dataset.f*1440*u}px)`},{transform:"none"}],{duration:900,easing:"cubic-bezier(.22,.8,.3,1)"}))});
})();
