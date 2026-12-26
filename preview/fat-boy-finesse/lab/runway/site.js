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
/* bottle, name, note, review, relative height */
const LOOKS=[["plum","Forbidden Plum","Is it worth $600?","plum",.8],["iyrah","Iyrah L’Artisan","Three days on skin","iyrah",.8],["bhava","NBDY Bhava","Good for $45?","nbdy",.62],["will","Armani I Will","On his 2026 designer list","designer",.86],["altier","NBDY Altier Ego","Good for $45?","nbdy",.62],["million","1 Million Black","On his 2026 designer list","designer",.86]];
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
addEventListener('resize',size);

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
  e.preventDefault();if(wb===null)wb=Math.round(target);target+=clamp(e.deltaY+e.deltaX,-120,120)/420;
  clearTimeout(wheelT);wheelT=setTimeout(()=>{const d=target-wb;target=Math.abs(d)<1?wb+(Math.abs(d)>.08?Math.sign(d):0):Math.round(target);wb=null},150);
},{passive:false});
addEventListener('keydown',e=>{if(pl.open)return;
  if(['ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();target=Math.round(target)+1}
  if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();target=Math.round(target)-1}
});

function loop(t){frame(t);requestAnimationFrame(loop)}
Promise.all(people.map(m=>m.img.decode().catch(()=>{}))).then(()=>{size();paint();if(!calm){p=-1.6;target=0}});let told=0;setInterval(()=>{const n=wrap(Math.round(target),N);if(n!==told){told=n;$('say').textContent=LOOKS[n][1]}},500);
size();requestAnimationFrame(loop);
})();
