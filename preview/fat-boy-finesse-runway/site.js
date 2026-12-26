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
const off=[];const on=(t,e,f,o)=>{t.addEventListener(e,f,o);off.push(()=>t.removeEventListener(e,f,o))};
const stopAll=()=>{off.splice(0).forEach(f=>f())};
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
function lineup(){
/* bottle, name, note, review, relative height */
const LOOKS=[["plum","Forbidden Plum","Is it worth $600?","plum",.8],
["iyrah","Iyrah L’Artisan","Three days on skin","iyrah",.8],
["timeless","Club de Nuit Timeless","Best of 2026, part 4","best4",.8],
["bhava","NBDY Bhava","Good for $45?","nbdy",.62],
["will","Armani I Will","On his 2026 designer list","designer",.86],
["goodoud","Bond No 9 Good Oud","Best of 2026, part 3","best3",.76],
["shaghaf","Shaghaf Oud Marine","Best of 2026, part 4","best4",.8],
["rebel","Leior Rebel","Best of 2026, part 3","best3",.64],
["million","1 Million Black","On his 2026 designer list","designer",.86],
["palawan","Rayhaan Palawan","Best of 2026, part 3","best3",.7]];
const ITEMS=LOOKS.flatMap(l=>[l,l]);const FIRST=1,pad=n=>String(n).padStart(2,"0");
// depth stops from d = -1 (leaving past the rail) to d = 5 (arriving out of the haze)
const KX=[1.2,.744,.496,.346,.235,.15,.085],KF=[1.14,.89,.777,.704,.651,.616,.59],KH=[1.18,.832,.574,.436,.334,.258,.19],
      KB=[0,0,1.5,4,8,12,17],KO=[1,1,1,1,.86,.5,0];
const N=LOOKS.length,$=id=>document.getElementById(id);
const stage=$('stage'),rail=$('rail'),ring=$('ring'),roll=$('roll'),line=$('line');
const wrap=(x,n)=>((x%n)+n)%n;
const people=LOOKS.map(([k,n,,,hs],i)=>{
  const e=document.createElement('div');e.className='m';e.dataset.i=i;e.innerHTML=`<img src="./a/b-${k}.webp" alt="${n}" draggable="false">`;line.append(e);return{e,r:1,hs,img:e.firstChild,f:'',o:''};
});
const cards=ITEMS.map(([k,name,note,v],i)=>{
  const e=document.createElement('button');e.type='button';e.className='card'+(i%2?' alt':'');
  e.innerHTML=`<span class="shot"><img src="./a/${i%2?'t-'+v:'b-'+k}.webp" alt="" draggable="false"></span><span class="meta" style="margin-top:8px"><h3 class="wide" style="font-weight:400">${i%2?'The review':name}</h3><span>${i%2?V[v][1]:note}</span>${i%2?'<i class="pi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18l16-9z"/></svg></i>':''}</span>`;
  e.setAttribute('aria-label',i%2?'Watch: '+V[v][1]:'Bring '+name+' forward');
  e.onclick=()=>{if(i%2)watch(v);else{let d=wrap((i>>1)-Math.round(target),N);if(d>N/2)d-=N;target=Math.round(target)+d}};rail.append(e);return e;
});
for(let i=0;i<=N;i++){const b=document.createElement('b');b.textContent=pad(FIRST+i%N);roll.append(b)}
$('shop').onclick=()=>watch(LOOKS[wrap(Math.round(target),N)][3]);

let W=0,H=0,base=0,cardS=0,side=false,dirty=true,p=0,target=0,last=0;
function size(){
  W=stage.clientWidth;H=stage.clientHeight;base=H*1.2;side=innerWidth<=820;
  people.forEach(m=>{m.r=(m.img.naturalWidth/m.img.naturalHeight)||.6;m.e.style.width=base*m.r+'px';m.e.style.height=base+'px'});
  cardS=side?190:rail.clientHeight/3;
  cards.forEach(c=>c.style.height=side?'100%':cardS+'px');
  roll.style.setProperty('--h',roll.firstChild.getBoundingClientRect().height);
  dirty=true;
}
on(window,'resize',size);

function paint(){
  people.forEach((m,i)=>{
    let d=wrap(i-p,N);if(d>N-1)d-=N;
    const k=clamp(d+1,0,6),a=Math.floor(k),b=Math.min(6,a+1),t=k-a,mix=A=>A[a]+(A[b]-A[a])*t;
    const h=mix(KH)*H*m.hs*(side?Math.min(1,W*(W<600?.47:.56)/(H*.832*m.hs*m.r)):1),s=h/base,w=h*m.r,x=mix(KX)*W-w/2,y=mix(KF)*H-h;
    m.e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
    const f=mix(KB)/s,fs=f<.2?'none':`blur(${f.toFixed(1)}px)`,o=mix(KO).toFixed(3);
    if(fs!==m.f){m.f=fs;m.e.style.filter=fs}
    if(o!==m.o){m.o=o;m.e.style.opacity=o}
    m.e.style.zIndex=100-Math.round(d*10);
  });
  const all=cardS*ITEMS.length;
  cards.forEach((c,i)=>{
    let y=wrap(i*cardS-p*2*cardS,all);if(y>all-cardS)y-=all;
    c.style.transform=side?`translate3d(${y.toFixed(1)}px,0,0)`:`translate3d(0,${y.toFixed(1)}px,0)`;
  });
  roll.style.transform=`translate3d(0,${(-wrap(p,N)*roll.firstChild.offsetHeight).toFixed(1)}px,0)`;
}

function frame(now){
  const dt=Math.min(50,now-last)||16;last=now;
  const was=p;
  if(calm)p=target;else p+=(target-p)*(1-Math.exp(-dt*.0072));
  if(Math.abs(target-p)<.0004)p=target;
  if(p!==was||dirty){dirty=false;paint()}
  cx+=(mx-cx)*.32;cy+=(my-cy)*.32;
  ring.style.transform=`translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
}

let mx=0,my=0,cx=0,cy=0,down=false,sx=0,st=0,moved=0,wheelT=0,wb=null;
const PULL=()=>Math.max(150,W*.2);
stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')ring.classList.add('show')});
stage.addEventListener('pointerleave',()=>ring.classList.remove('show'));
stage.addEventListener('pointermove',e=>{
  const r=stage.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;
  if(!down)return;
  const dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));target=st+dx/PULL();
});
stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('a,button'))return;
  down=true;sx=e.clientX;st=target;moved=0;stage.setPointerCapture(e.pointerId);ring.classList.add('drag');
});
function release(e){
  if(!down)return;down=false;ring.classList.remove('drag');
  if(moved<6){
    const hit=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList&&x.classList.contains('m'));
    if(hit){let d=wrap(+hit.dataset.i-target,N);d=Math.round(d);if(d>0&&d<N)target=Math.round(target)+d}
  }else target=Math.round(target);
}
stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);
stage.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();if(wb===null)wb=Math.round(target);target+=clamp(e.deltaX,-120,120)/420;
  clearTimeout(wheelT);wheelT=setTimeout(()=>{const d=target-wb;target=Math.abs(d)<1?wb+(Math.abs(d)>.08?Math.sign(d):0):Math.round(target);wb=null},150);
},{passive:false});
$('rn').onclick=()=>{target=Math.round(target)+1};$('rp').onclick=()=>{target=Math.round(target)-1};
on(window,'keydown',e=>{if(pl.open||document.querySelector('dialog[open]')||scrollY>innerHeight*.6||e.target.closest('input,textarea,select'))return;
  if(e.key==='ArrowRight'){e.preventDefault();target=Math.round(target)+1}
  if(e.key==='ArrowLeft'){e.preventDefault();target=Math.round(target)-1}
});

let alive=true;off.push(()=>{alive=false;clearInterval(iv)});function loop(t){if(!alive)return;if(scrollY<innerHeight)frame(t);requestAnimationFrame(loop)}
Promise.all(people.map(m=>m.img.decode().catch(()=>{}))).then(()=>{size();paint();if(!calm){p=-1.6;target=0}});
let told=0;const iv=setInterval(()=>{const n=wrap(Math.round(target),N);if(n!==told){told=n;$('say').textContent=LOOKS[n][1];$('pagelink').href='./review-'+LOOKS[n][3]+'.html'}},250);
size();requestAnimationFrame(loop);

}
function boot(){
  const menu=Q("#menu");Q("#mo").onclick=()=>menu.showModal();Q("#mc").onclick=()=>menu.close();QA("a",menu).forEach(a=>a.addEventListener("click",()=>menu.close()));
  if(Q("#stage"))lineup();
  /* video on a review page */
  const scr=Q("#scr");
  if(scr){const play=()=>{const[id,t]=V[scr.dataset.k];if(!location.protocol.startsWith("http")||window.top!==window){open("https://www.youtube.com/watch?v="+id,"_blank","noopener");return}
      const f=document.createElement("iframe");f.src=`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;f.title=t;f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";scr.replaceChildren(f)};
    Q("button",scr).onclick=play;Q("[data-play]").onclick=()=>{scr.scrollIntoView({behavior:calm?"auto":"smooth",block:"center"});if(Q("button",scr))play()}}
  /* the hero walks forward out of the haze, like the lineup */
  if(!calm&&Q(".rh")){const e="cubic-bezier(.16,.8,.24,1)";Q(".mn").animate([{transform:"translateX(-26%) scale(.62)",filter:"blur(9px)",opacity:.4},{transform:"none",filter:"blur(0)",opacity:1}],{duration:1250,easing:e});QA(".hz a").forEach((a,i)=>a.animate([{translate:"-60% 0",opacity:0},{translate:"0 0",opacity:1}],{duration:1100,delay:140+i*90,easing:e,fill:"backwards"}))}
  /* review filter */
  QA(".flt button").forEach(b=>b.onclick=()=>{QA(".flt button").forEach(x=>x.setAttribute("aria-pressed",x===b));QA("#all li").forEach(l=>l.hidden=b.dataset.f!=="all"&&l.dataset.g!==b.dataset.f);if(location.protocol.startsWith("http")&&/\/reviews(\.html)?$/.test(location.pathname))history.replaceState(null,"",b.dataset.f==="all"?location.pathname:"?show="+b.dataset.f)});
  if(Q(".flt")){const f=new URLSearchParams(location.search).get("show"),b=QA(".flt button").find(x=>x.dataset.f===f);if(b)b.click()}
  /* copy a code */
  QA(".cp").forEach(b=>b.onclick=async()=>{const c=b.dataset.c,i=Q("i",b);let ok=true;try{await navigator.clipboard.writeText(c)}catch{const t=document.createElement("textarea");t.value=c;t.style.cssText="position:fixed;opacity:0";document.body.append(t);t.select();try{ok=document.execCommand("copy")}catch{ok=false}t.remove();b.focus()}
    i.textContent=ok?"Copied":"Select it";b.classList.toggle("done",ok);const s=Q("#cps");if(s)s.textContent=ok?c+" copied":"";clearTimeout(b._t);b._t=setTimeout(()=>{i.textContent="Copy";b.classList.remove("done")},1800)});
  /* brand form writes the email for you */
  const f=Q("#bf");if(f)f.onsubmit=e=>{e.preventDefault();const d=new FormData(f);let bad=null;[["f1","e1","Add the brand or house"],["f2","e2","Add your name"],["f5","e5","Add a short message"]].forEach(([i,x,m])=>{const n=Q("#"+i),v=!n.value.trim();n.setAttribute("aria-invalid",v);n.setAttribute("aria-describedby",x);Q("#"+x).textContent=v?m:"";if(v&&!bad)bad=n});if(bad){bad.focus();return}
    const body=`Hi Walter,\n\n${d.get("msg").trim()}\n\nBrand: ${d.get("brand").trim()}\n${d.get("frag").trim()?"Fragrance: "+d.get("frag").trim()+"\n":""}About: ${d.get("type")}\n\n${d.get("name").trim()}`;
    location.href="mailto:hifatboyfinesse@gmail.com?subject="+encodeURIComponent(d.get("type")+": "+d.get("brand").trim())+"&body="+encodeURIComponent(body);Q("#fs").textContent="Your email app should be open with the message ready. If nothing happened, write to hifatboyfinesse@gmail.com."};
}

boot();
})();
