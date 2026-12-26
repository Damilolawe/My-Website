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
/* bottle, name in the list, full name, label, review, bottle height, note image + place */
const S=[["plum","PLUM","Forbidden Plum","WORTH $600?","plum","66%","n-plumhalf","left:6%;bottom:9%;width:39%"],["iyrah","IYRAH","Iyrah L’Artisan","WORN 3 DAYS","iyrah","66%","n-lime","left:9%;bottom:10%;width:30%"],["bhava","BHAVA","NBDY Bhava","GOOD FOR $45?","nbdy","47%"],["will","I WILL","Armani I\u00a0Will","2026 LIST","designer","70%"],["altier","ALTIER","NBDY Altier Ego","GOOD FOR $45?","nbdy","47%"],["million","MILLION","1 Million Black","2026 LIST","designer","70%"]];
const $=i=>document.getElementById(i),N=S.length,cols=[$("cl"),$("cr")],shop=$("shop"),det=$("det");
const face=([k,,,,,h,n,p])=>`<img class="bt" style="--h:${h}" src="./a/b-${k}.webp" alt="">${n?`<img class="nt" style="${p}" src="./a/${n}.webp" alt="">`:""}`;
const pos={plum:"9%",iyrah:"9%",nbdy:"4%",designer:"8%"};
const items=cols.map(c=>S.map((s,i)=>{const b=document.createElement("button");b.type="button";b.className="it";b.setAttribute("aria-label",s[2]+", "+s[3].toLowerCase());b.innerHTML=`<span class="fl"><span class="oval">${face(s)}</span><span class="oval bk"><img src="./a/t-${s[4]}.webp" alt="" style="object-position:${pos[s[4]]} 50%"></span></span><small>${s[3]}</small>`;b.onclick=()=>{if(!dragged)openIt(i,b)};c.append(b);return b}));
const nm=S.map((s,i)=>{const b=document.createElement("button");b.type="button";b.textContent=s[1];b.setAttribute("aria-label","Show "+s[2]);b.onclick=()=>{if(!dragged)to(i)};$("names").append(b);return b});
let p=0,q=0,T=0,last=0,raf=0,dragged=false,dn=null;
const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
/* left column shows bottle p, right column the next one, trailing slightly behind */
function to(i){let d=mod(i-Math.round(T),N);if(d>N/2)d-=N;T=Math.round(T)+d;wake()}
function draw(){const H=shop.clientHeight;[p,q].forEach((v,c)=>items[c].forEach((b,i)=>{let d=mod(i-c-v+N/2,N)-N/2;const on=Math.abs(d)<1.02;b.style.visibility=on?"visible":"hidden";b.tabIndex=Math.abs(d)<.5?0:-1;if(on)b.style.transform=`translate3d(0,${d*H*(c?1:-1)}px,0)`}));const a=mod(Math.round(T),N),b2=mod(a+1,N);nm.forEach((n,i)=>n.classList.toggle("on",i===a||i===b2))}
function tick(now){raf=0;const dt=Math.min(.05,(now-last)/1000);last=now;p+=(T-p)*(calm?1:1-Math.exp(-5.2*dt));q+=(T-q)*(calm?1:1-Math.exp(-3.6*dt));let m=false;if(Math.abs(T-p)>.0005)m=true;else p=T;if(Math.abs(T-q)>.0005)m=true;else q=T;draw();if(m)wake()}
let wl=0;shop.addEventListener("wheel",e=>{e.preventDefault();const n=performance.now();if(n-wl<520||Math.abs(e.deltaY+e.deltaX)<8)return;wl=n;T=Math.round(T)+Math.sign(e.deltaY+e.deltaX);wake()},{passive:false});
shop.addEventListener("pointerdown",e=>{dn={y:e.clientY,x:e.clientX,T};dragged=false});
addEventListener("pointermove",e=>{if(!dn)return;if(!(e.buttons&1)){end();return}const y=dn.y-e.clientY,x=dn.x-e.clientX,d=Math.abs(y)>Math.abs(x)?y:x;if(Math.abs(d)>7)dragged=true;if(dragged){T=dn.T+d/(shop.clientHeight*.42);wake()}});
function end(){if(!dn)return;dn=null;T=Math.round(T);wake();setTimeout(()=>dragged=false,30)}
addEventListener("pointerup",end);addEventListener("pointercancel",end);
addEventListener("keydown",e=>{if(pl.open)return;if(!det.hidden){if(e.key==="Escape")closeIt();if(e.key==="Tab"){const f=[$("dw"),$("dx")];e.preventDefault();f[f.indexOf(document.activeElement)===0?1:0].focus()}return}if(["ArrowDown","ArrowRight"].includes(e.key)){e.preventDefault();T=Math.round(T)+1;wake()}if(["ArrowUp","ArrowLeft"].includes(e.key)){e.preventDefault();T=Math.round(T)-1;wake()}});
/* detail: the oval grows out of its place, the line runs the full width */
let src=null,cur=0;const ez="cubic-bezier(.65,0,.2,1)";
function fly(back){const a=src.querySelector(".fl").getBoundingClientRect(),b=$("dbig").getBoundingClientRect(),k=[{transform:`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${a.width/b.width},${a.height/b.height})`},{transform:"none"}];return $("dbig").animate(back?k.reverse():k,{duration:900,easing:ez,fill:back?"forwards":"none"})}
function openIt(i,b){src=b;cur=i;const s=S[i];$("dbig").innerHTML=face(s);$("dn").textContent=s[2];$("dq").textContent=V[s[4]][1];det.hidden=false;$("dw").focus({preventScroll:true});if(calm)return;det.animate([{backgroundColor:"rgba(247,242,239,0)"},{backgroundColor:"rgb(247,242,239)"}],{duration:450});fly();det.querySelector(".long").animate([{transform:"scaleX(0)"},{transform:"none"}],{duration:1000,easing:ez});document.querySelector(".dt").animate([{opacity:0,translate:"0 34px"},{opacity:1,translate:"0 0"}],{duration:700,delay:420,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"})}
function closeIt(){const e=()=>{det.hidden=true;src.focus({preventScroll:true})};if(calm)return e();const f=fly(true);document.querySelector(".dt").animate([{opacity:1},{opacity:0}],{duration:250,fill:"forwards"}).onfinish=x=>{};f.onfinish=()=>{e();document.querySelector(".dt").getAnimations().forEach(a=>a.cancel());f.cancel()}}
$("dw").onclick=()=>watch(S[cur][4]);$("dx").onclick=closeIt;
addEventListener("resize",draw);draw();if(!calm){p=q=-1;T=0;wake()}
})();
