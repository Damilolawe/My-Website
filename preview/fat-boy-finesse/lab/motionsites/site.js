(() => {
"use strict";
const DATA = [
["Kgq875spPDc","plum","Forbidden Plum","Is it worth $600?","Is Fragrance Du Bois Forbidden Plum worth the massive hype?","tested","#3b1a31","#ecd0b4",1,1,"deco"],
["ojVd5Bnu0kg","iyrah","Iyrah L’Artisan","What happened after three days?","I wore Iyrah L’Artisan for 3 days. Here’s what happened.","tested","#d3c88a","#2a2612",0.93,1.05,"loz"],
["qV0OFwGX4aY","deuce","Spades Deuce","Best one yet?","I tested Game of Spades Deuce so you don’t have to.","tested","#1b1917","#d5b678",0.97,1,"spade"],
["JZDmA0w6nvA","nbdy","NBDY Extraits","Any good for $45?","Did I just find a hidden gem? The NBDY unboxing.","tested","#ddb0b3","#3a141c",0.9,1.08,"ring"],
["M8QzW9C9zBY","best4","Best of 2026, 4","Which pickups made part four?","My favorite fragrance pickups of 2026, part 4.","best","#8c0f19","#fbeeea",1,0.92,"star"],
["FatRLDgXjCc","peace","Peace For All","Why didn’t he buy it?","Why I didn’t buy the Bond No 9 Scent of Peace For All.","tested","#2c2e55","#e3e2f3",0.95,1,"star"],
["HDSEbV_UNdI","dupes","No More Dupes?","Did he stop reviewing them?","They said I don’t review dupes anymore. Is this true?","clones","#4d503c","#ebe7d3",0.92,1,"loz"],
["DJb4xBSUryc","ameer","Asrar Ameer","The one to buy for fall?","Don’t buy a new fall fragrance until you see this: Maison Asrar Ameer.","tested","#a55f3a","#fff6ee",0.99,1.04,"arch"],
["uK2Ymi5u7Bw","best3","Best of 2026, 3","What’s his favorite?","My favorite fragrance of 2026, part 3.","best","#fbfaf7","#8c0f19",1,0.92,"star"],
["UBbtyJ0vch0","clones","Best Clones","Which ones hold up?","We tested the best clone fragrances so you don’t have to.","clones","#b3c5b8","#1d3327",0.93,1.05,"ring"],
["I97RDnOmewQ","ume","Rifaaqat Ume","What’s the truth about it?","I tested Paris Corner Rifaaqat Ume. Here is the truth.","tested","#dfcdb0","#4b1a2f",0.96,1,"arch"],
["OAoxEMV98LE","designer","Best Designers","Which made the 2026 list?","My favorite designer fragrances of 2026, the ultimate list.","best","#1a2740","#e6d2a6",1,1,"deco"]
].map(([yt, id, name, ask, line, group, c, k, hs, ws, pat]) => ({ yt, id, name, ask, line, group, c, k, hs, ws, pat }));
const N = DATA.length, COPIES = 3, V = N * COPIES;
const $ = s => document.querySelector(s);
const shelf = $("#shelf"), stage = $("#stage"), hero = $(".hero"), sheet = $("#sheet"), screenEl = $("#screen");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const mod = (a, n) => ((a % n) + n) % n;
const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

/* one small foil emblem per box */
const PAT = {
  deco: '<path d="M3 20a9 9 0 0 1 18 0M6.5 20a5.5 5.5 0 0 1 11 0M10 20a2 2 0 0 1 4 0M12 7V4"/>',
  spade: '<path fill="K" stroke="none" d="M12 3c2 4 7.5 6 7.5 10.5 0 3.7-4.5 4.7-6.5 1.800l1.800 5.200H9.200L11 15.300c-2 2.900-6.5 1.900-6.5-1.800C4.5 9 10 7 12 3z"/>',
  star: '<path d="M12 3v18M3 12h18M6.200 6.200l11.600 11.600M17.800 6.200 6.200 17.800"/>',
  arch: '<path d="M5 21V11a7 7 0 0 1 14 0v10M9 21V11a3 3 0 0 1 6 0v10"/>',
  ring: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/>',
  loz: '<path d="M12 3l7 9-7 9-7-9zM12 8l3 4-3 4-3-4z"/>'
};
const pattern = b => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="K" stroke-width="1">${PAT[b.pat]}</svg>`.replaceAll("K", b.k))}")`;

/* build the boxes: spine, cover, top, left side, contact shadow */
const boxes = [];
for (let v = 0; v < V; v++) {
  const b = DATA[v % N], el = document.createElement("div"), p = pattern(b);
  el.className = "bx";
  for (const [key, val] of [["--c", b.c], ["--k", b.k], ["--p", p]]) el.style.setProperty(key, val);
  el.innerHTML = `<div class="sd"></div><div class="f lf"></div><div class="f tp"></div><div class="f sp"><i></i><b>${b.name}</b></div><div class="f cv"><img src="./assets/c-${b.yt}.webp" alt="" width="564" height="600" draggable="false"><b>${b.name}</b></div>`;
  stage.append(el);
  boxes.push({ v, b, el, sd: el.children[0], lf: el.children[1], tp: el.children[2], sp: el.children[3], cv: el.children[4], lift: 0, x: 0, o: 0 });
}

let H = 0, W = 0, gap = 0, phone = false;
const ruler = document.createElement("canvas").getContext("2d");
const textW = t => { ruler.font = '100px "Bodoni Moda", Didot, serif'; return ruler.measureText(t).width / 100; };
function measure() {
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;visibility:hidden;height:var(--H)";
  hero.append(probe); H = probe.offsetHeight; probe.remove();
  W = hero.clientWidth; phone = W <= 900; gap = Math.max(4, H * .02);
  const line = stage.offsetTop;
  shelf.style.perspectiveOrigin = `50% ${line - H * .62}px`;
  for (const q of boxes) {
    const h = q.h = Math.round(H * q.b.hs), w = q.w = Math.round(H * .15 * q.b.ws), d = q.d = Math.round(h * .655);
    const put = (el, ww, hh, left, top, t) => { el.style.cssText = `width:${ww}px;height:${hh}px;left:${left}px;top:${top}px;transform:${t}`; };
    put(q.sp, w, h, -w / 2, -h, `translateZ(${d / 2}px)`);
    put(q.cv, d, h, -d / 2, -h, `rotateY(90deg) translateZ(${w / 2}px)`);
    put(q.lf, d, h, -d / 2, -h, `rotateY(-90deg) translateZ(${w / 2}px)`);
    put(q.tp, w, d, -w / 2, -h - d / 2, "rotateX(90deg)");
    put(q.sd, w * 2.3, d * 1.25, -w * 1.15, -d * .625, "rotateX(90deg)");
    q.cv.style.setProperty("--h", h + "px"); q.cv.style.padding = `${d * .05}px ${d * .05}px ${d * .06}px`;
    const tw = textW(q.b.name);
    q.sp.querySelector("b").style.fontSize = Math.min(w * .4, h * .7 / tw) + "px";
    q.cv.querySelector("b").style.fontSize = Math.min(h * .072, d * .84 / tw) + "px";
  }
  wake();
}

/* motion: s is where the shelf is, T is where it is going */
const start = N;
let s = still.matches ? start : start - 3.4, T = start, hover = -1, active = -1, drag = null, raf = 0, last = 0, mx = 0, tilt = 0;
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

function place() {
  /* order boxes by distance from s, then walk outwards adding real widths */
  const lo = Math.floor(s - V / 2) + 1, seq = [];
  for (let i = 0; i < V; i++) {
    const idx = lo + i, q = boxes[mod(idx, V)], r = idx - s;
    q.r = r; q.o = smooth(1 - Math.abs(r));
    q.eff = q.w + (q.d * .97 + q.w * .22 + gap * 8 - q.w) * q.o;
    seq.push(q);
  }
  let x = 0; for (const q of seq) { q.x = x + q.eff / 2; x += q.eff + gap; }
  const f = Math.floor(s), i0 = f - lo, t = s - f, a = seq[i0], b = seq[i0 + 1];
  const mid = a.x + (b ? (b.x - a.x) * t : 0);
  for (const q of seq) {
    q.x -= mid;
    const vis = Math.abs(q.x) < W * .62 + q.d;
    if (q.vis !== vis) { q.vis = vis; q.el.style.visibility = vis ? "visible" : "hidden"; }
    if (!vis) continue;
    const o = q.o, z = -q.d / 2 * (1 - o) + o * H * (phone ? .1 : .16) + q.lift * H * .07;
    q.el.style.transform = `translate3d(${q.x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(-90 * o + (11 + tilt) * o).toFixed(2)}deg)`;
    q.sp.style.setProperty("--sh", (o * .3).toFixed(3));
    q.cv.style.setProperty("--sh", ((1 - o) * .4).toFixed(3));
    q.cv.style.setProperty("--op", smooth(o * 3.5).toFixed(3));
    q.sd.style.opacity = o.toFixed(2);
  }
}
function frame(now) {
  raf = 0;
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const k = still.matches ? 1 : 1 - Math.exp(-(drag ? 18 : 3.9) * dt);
  s += (T - s) * k;
  let moving = Math.abs(T - s) > .0004; if (!moving) s = T;
  const want = still.matches || phone ? 0 : mx * 6;
  tilt += (want - tilt) * (still.matches ? 1 : 1 - Math.exp(-6 * dt)); if (Math.abs(want - tilt) > .02) moving = true;
  for (const q of boxes) {
    const goal = q.v === hover && q.o < .3 ? 1 : 0;
    if (q.lift !== goal) { q.lift += (goal - q.lift) * (still.matches ? 1 : 1 - Math.exp(-12 * dt)); if (Math.abs(goal - q.lift) < .004) q.lift = goal; else moving = true; }
  }
  if (Math.abs(s) > V * 4) { const shift = Math.trunc(s / V) * V; s -= shift; T -= shift; }
  place();
  const a = mod(Math.round(drag ? s : T), N); if (a !== active) caption(a, T >= s ? 1 : -1);
  if (moving) wake();
}

/* caption rolls through a mask */
function roll(mask, text, dir) {
  /* never more than one name leaving at a time */
  while (mask.children.length > 1) mask.firstElementChild.remove();
  const old = [...mask.children], next = document.createElement("span"); next.textContent = text; mask.append(next);
  if (still.matches || active < 0) { old.forEach(o => o.remove()); return; }
  const opt = { duration: 560, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" };
  next.animate([{ transform: `translateY(${dir * 110}%)` }, { transform: "none" }], opt);
  old.forEach(o => { o.setAttribute("aria-hidden", "true"); o.animate([{ transform: "none" }, { transform: `translateY(${-dir * 110}%)` }], opt).onfinish = () => o.remove(); });
}
function caption(a, dir) {
  roll($(".name"), DATA[a].name, dir); roll($(".ask"), DATA[a].ask, dir); active = a;
}

let sayT = 0;
const say = () => { clearTimeout(sayT); sayT = setTimeout(() => { const b = DATA[mod(Math.round(T), N)]; $("#say").textContent = `${b.name}. ${b.ask}`; }, 700); };
const step = n => { say(); T = Math.round(T) + n; wake(); };
$("#prev").onclick = () => step(-1);
$("#next").onclick = () => step(1);
$("#open").onclick = () => openBox(mod(Math.round(T), N));

/* pointer: hover, click, drag, sideways wheel */
const hit = e => { const el = e.target.closest?.(".bx"); return el ? boxes.find(q => q.el === el) : null; };
shelf.addEventListener("pointermove", e => {
  if (drag && !(e.buttons & 1)) { if (drag.on) T = Math.round(T); drag = null; shelf.classList.remove("drag"); }
  mx = Math.max(-1, Math.min(1, (e.clientX - W / 2) / (W / 2)));
  if (drag) {
    const dx = e.clientX - drag.x;
    if (!drag.on && Math.abs(dx) > 6) { drag.on = true; shelf.classList.add("drag"); shelf.setPointerCapture(e.pointerId); }
    if (drag.on) T = drag.T - dx / (H * .3);
  } else if (e.pointerType === "mouse") hover = hit(e)?.v ?? -1;
  wake();
});
shelf.addEventListener("pointerleave", () => { hover = -1; mx = 0; wake(); });
shelf.addEventListener("pointerdown", e => { if (e.button === 0) drag = { x: e.clientX, y: e.clientY, T, on: false, q: hit(e) }; });
const drop = e => {
  if (!drag) return; const d = drag; drag = null; shelf.classList.remove("drag");
  if (d.on) T = Math.round(T);
  else if (e.type === "pointerup" && d.q && Math.hypot(e.clientX - d.x, e.clientY - d.y) <= 8) { if (Math.abs(d.q.r) < .5) openBox(d.q.v % N); else T = Math.round(s + d.q.r); }
  wake();
};
shelf.addEventListener("pointerup", drop); shelf.addEventListener("pointercancel", drop);
let settle = 0;
shelf.addEventListener("wheel", e => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault(); T += e.deltaX / (H * .5); wake();
  clearTimeout(settle); settle = setTimeout(() => { T = Math.round(T); wake(); }, 150);
}, { passive: false });
addEventListener("keydown", e => {
  if (sheet.open || scrollY > innerHeight * .6 || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1);
});

/* the sheet grows out of the cover */
let current = 0, from = null, back = null;
function fill(i) {
  current = i; const b = DATA[i];
  sheet.style.setProperty("--c", b.c); sheet.style.setProperty("--k", b.k);
  $("#s-name").textContent = b.name; $("#s-ask").textContent = b.line;
  $("#s-yt").href = `https://www.youtube.com/watch?v=${b.yt}`;
  screenEl.innerHTML = `<button class="play" type="button" aria-label="Play the review: ${b.name}"><img src="./assets/t-${b.yt}.webp" alt="" width="1280" height="720"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3.5v17l15-8.5z"/></svg></i></button>`;
  screenEl.firstChild.onclick = () => {
    if (!location.protocol.startsWith("http") || window.top !== window) { open($("#s-yt").href, "_blank", "noopener"); return; }
    const f = document.createElement("iframe");
    f.src = `https://www.youtube.com/embed/${b.yt}?autoplay=1&rel=0&playsinline=1`;
    f.title = `${b.name}: Fat Boy Finesse review`; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    screenEl.replaceChildren(f); f.focus();
  };
}
const inset = r => `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)`;
const shut = "inset(0px 0px 0px 0px)";
function openBox(i, src) {
  back = document.activeElement;
  from = src || (boxes.find(q => q.vis && Math.abs(q.r) < .5)?.cv ?? shelf);
  fill(i); sheet.showModal(); document.documentElement.classList.add("noscroll");
  try { history.replaceState(null, "", "#box-" + DATA[i].id); } catch {}
  if (still.matches) return;
  sheet.animate([{ clipPath: inset(from.getBoundingClientRect()) }, { clipPath: shut }], { duration: 760, easing: "cubic-bezier(.76,0,.18,1)" });
  [$("#s-name"), $("#s-ask"), $(".sheet .acts"), screenEl].forEach((el, n) => el.animate([{ transform: "translateY(60px)", clipPath: "inset(0 0 100% 0)" }, { transform: "none", clipPath: "inset(-10% -10% -10% -10%)" }], { duration: 700, delay: 330 + n * 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
}
let closeAnim = null;
sheet.addEventListener("close", () => {
  if (closeAnim) { closeAnim.onfinish = null; closeAnim.cancel(); closeAnim = null; }
  screenEl.replaceChildren(); document.documentElement.classList.remove("noscroll");
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  back?.focus?.({ preventScroll: true });
});
function closeBox() {
  if (closeAnim || !sheet.open) return;
  if (still.matches || !from) return sheet.close();
  closeAnim = sheet.animate([{ clipPath: shut }, { clipPath: inset(from.getBoundingClientRect()) }], { duration: 560, easing: "cubic-bezier(.76,0,.18,1)", fill: "forwards" });
  closeAnim.onfinish = () => sheet.close();
}
$("#close").onclick = closeBox;
sheet.addEventListener("cancel", e => { e.preventDefault(); closeBox(); });
$("#s-next").onclick = () => {
  const i = (current + 1) % N; fill(i); goTo(i); s = T; place(); sheet.scrollTop = 0;
  from = from?.matches?.(".chip") ? $(`#rows a[data-id="${DATA[i].id}"] .chip`) : boxes[mod(T, V)].cv;
  if (!still.matches) screenEl.animate([{ clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" });
};
function goTo(i) { const t = Math.round(T); let d = mod(i - t, N); if (d > N / 2) d -= N; T = t + d; wake(); }

/* list: same sheet, plain links without script */
$("#rows").addEventListener("click", e => {
  const a = e.target.closest("a"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); const i = DATA.findIndex(b => b.id === a.dataset.id); goTo(i); openBox(i, a.querySelector(".chip"));
});
document.querySelectorAll(".chips button").forEach(btn => btn.onclick = () => {
  document.querySelectorAll(".chips button").forEach(b => b.setAttribute("aria-pressed", b === btn));
  document.querySelectorAll("#rows li").forEach(li => li.hidden = btn.dataset.f !== "all" && li.dataset.g !== btn.dataset.f);
});

addEventListener("resize", measure);
measure(); document.fonts?.ready.then(measure);
document.fonts?.load('20px "Bodoni Moda"').then(measure).catch(() => {});
const linked = DATA.findIndex(b => location.hash === "#box-" + b.id);
if (linked >= 0) { s = T = start + linked; measure(); requestAnimationFrame(() => requestAnimationFrame(() => openBox(linked))); }
})();
