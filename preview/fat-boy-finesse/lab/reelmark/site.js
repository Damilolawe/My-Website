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
const K=["best4","deuce","plum","peace","iyrah","ameer","designer","ume","nbdy","clones","best3","dupes"],N=K.length,row=document.getElementById("row");
const cd=K.map(k=>{const b=document.createElement("button");b.type="button";b.className="cd";b.setAttribute("aria-label","Watch: "+V[k][1]);b.innerHTML=`<img src="./a/c-${k}.webp" alt="" draggable="false"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.500v19l17-9.500z"/></svg></i>`;b.onclick=()=>{if(!mv)watch(k)};row.append(b);return b});
let u=1,cy=690,half=720,off=0,v=0,dr=null,mv=false,last=0,hold=false;
function size(){const W=innerWidth,H=innerHeight,s=W<=820||W<H;if(s){u=W/640*(W>600?1.1:1.36);cy=0;half=W/2/u;const h=380*u;row.style.setProperty("--rh",h+"px");cy=190;if(H<700){u*=.8;row.style.setProperty("--rh",380*u+"px")}}else{u=parseFloat(getComputedStyle(document.querySelector("h1")).fontSize)/90;cy=690;half=720}}
/* cards sit on the inside of a cylinder: wider and taller toward the edges */
function draw(){const span=N*196,R=Math.max(706,half*.98);
  cd.forEach((b,i)=>{let t=mod(i*196-off+span/2,span)-span/2;const x=t*(1+.083*(t/706)**2),d=Math.min(1.6,Math.abs(x)/706);if(Math.abs(x)>half+190){b.style.visibility="hidden";b.tabIndex=-1;return}
    b.style.visibility="visible";b.tabIndex=Math.abs(x)<half?0:-1;const w=(170+48*d*d)*u,e=q=>(280+92*Math.min(1.35,Math.abs(q)/706)**2.6)*u,hl=e(x-w/u/2),hr=e(x+w/u/2),h=Math.max(hl,hr),y=(cy-(cy===690?12*d*d:0))*u-h/2,X=(row.clientWidth/2)+x*u-w/2;
    b.style.width=w+"px";b.style.height=h+"px";b.style.transform=`translate3d(${X.toFixed(1)}px,${y.toFixed(1)}px,0)`;const a=(h-hl)/2,c=(h-hr)/2,r=15*Math.max(u,.7),s=(c-a)/w;
    b.style.clipPath=`path("M0 ${a+r}Q0 ${a} ${r} ${a+s*r}L${w-r} ${c-s*r}Q${w} ${c} ${w} ${c+r}L${w} ${h-c-r}Q${w} ${h-c} ${w-r} ${h-c+s*r}L${r} ${h-a-s*r}Q0 ${h-a} 0 ${h-a-r}Z")`;b.style.setProperty("--pb",Math.max(a,c)+16+"px")})}
function tick(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(!dr){off+=v*dt;v*=Math.pow(.05,dt);if(!calm&&!hold&&!pl.open)off+=46*dt}draw();requestAnimationFrame(tick)}
row.addEventListener("pointerdown",e=>{dr={x:e.clientX,o:off,t:performance.now(),lx:e.clientX};mv=false;v=0});
addEventListener("pointermove",e=>{if(!dr)return;if(!(e.buttons&1)){up();return}const d=e.clientX-dr.x;if(Math.abs(d)>6){mv=true;row.classList.add("dg")}if(mv){off=dr.o-d/u;const n=performance.now();if(n>dr.t)v=clamp(-(e.clientX-dr.lx)/u/((n-dr.t)/1000)*.6+v*.4,-2600,2600);dr.t=n;dr.lx=e.clientX}});
function up(){if(!dr)return;if(performance.now()-dr.t>90)v=0;dr=null;row.classList.remove("dg");setTimeout(()=>mv=false,40)}addEventListener("pointerup",up);addEventListener("pointercancel",up);
row.addEventListener("focusin",e=>{hold=e.target.matches(":focus-visible")});row.addEventListener("focusout",()=>hold=false);
row.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();off+=e.deltaX/u}},{passive:false});
document.getElementById("go").onclick=()=>watch("best4");document.querySelector("[data-w]").onclick=()=>cd.find(b=>b.tabIndex===0).focus();
addEventListener("resize",()=>{size();draw()});size();off=0;draw();requestAnimationFrame(n=>{last=n;tick(n)});
if(!calm){const f=[["header",0],[".badge",120],["h1 span:first-child",200],["h1 span:last-child",300],[".subl",420],[".row",380],[".go",620],[".n1",900],[".n2",1000]];f.forEach(([s,d])=>document.querySelector(s).animate([{opacity:0,translate:"0 26px",filter:s[0]==="h"?"blur(8px)":"none"},{opacity:1,translate:"0 0",filter:"blur(0)"}],{duration:800,delay:d,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"}))}
})();
