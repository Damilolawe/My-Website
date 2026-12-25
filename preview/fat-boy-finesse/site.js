document.documentElement.classList.add('js');
const menu=document.getElementById('menu-toggle');const nav=document.getElementById('primary-nav');
if(menu&&nav){
 const set=open=>{menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('open',open);};
 menu.addEventListener('click',()=>set(menu.getAttribute('aria-expanded')!=='true'));
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>set(false)));
 window.addEventListener('resize',()=>{if(window.innerWidth>1100)set(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){set(false);menu.focus();}});
 document.querySelector('.site-header').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))set(false);});
}
/* One entrance per block as it arrives. Content is never hidden without JavaScript. */
const reveal=document.querySelectorAll('[data-reveal]');
if('IntersectionObserver'in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('seen');observer.unobserve(entry.target);}});},{rootMargin:'0px 0px -40px 0px'});
 reveal.forEach(el=>{if(el.getBoundingClientRect().top>window.innerHeight){el.classList.add('wait');observer.observe(el);}});
}
/* Two identical strips create a true continuous loop. Each strip is
   longer than the viewport, so an empty red banner can never scroll into view.
   ResizeObserver watches the banner's WIDTH (not mobile browser chrome
   height changes), preventing animation restarts while people scroll. */
const ticker=document.querySelector('.ticker');
const tickerTrack=ticker?.querySelector('.ticker-track');
if(ticker&&tickerTrack){
 const groups=[...tickerTrack.querySelectorAll(':scope > .ticker-group')];
 const originals=groups[0]?[...groups[0].children].map(node=>node.cloneNode(true)):[];
 if(groups.length===2&&originals.length){
  let lastWidth=0,queued=false;
  const fillTicker=()=>{
   const viewport=Math.ceil(ticker.getBoundingClientRect().width);
   if(!viewport||(viewport===lastWidth&&tickerTrack.dataset.loopReady==='1'))return;
   lastWidth=viewport;
   const first=groups[0];
   first.replaceChildren(...originals.map(node=>node.cloneNode(true)));
   let repeats=1;
   while(first.getBoundingClientRect().width<viewport+120&&repeats<24){
    first.append(...originals.map(node=>node.cloneNode(true)));
    repeats++;
   }
   // The second strip is an exact duplicate of the first, including widths.
   groups[1].replaceChildren(...[...first.children].map(node=>node.cloneNode(true)));
   const cycleWidth=first.getBoundingClientRect().width;
   tickerTrack.style.setProperty('--ticker-duration',(cycleWidth/58).toFixed(2)+'s');
   tickerTrack.dataset.loopReady='1';
  };
  const schedule=()=>{
   if(queued)return;
   queued=true;
   requestAnimationFrame(()=>{queued=false;fillTicker();});
  };
  fillTicker();
  if('ResizeObserver'in window){
   const observer=new ResizeObserver(entries=>{
    if(Math.abs(Math.ceil(entries[0].contentRect.width)-lastWidth)>1)schedule();
   });
   observer.observe(ticker);
  }else{
   window.addEventListener('resize',schedule,{passive:true});
  }
  // Recalculate once fonts settle so the two repeated strips stay identical.
  if(document.fonts?.ready)document.fonts.ready.then(()=>{
   lastWidth=0;
   schedule();
  }).catch(()=>{});
 }
}
/* The watch room always starts on the newest known *video ID*, never an
   uploads-playlist embed (which may render no player in browsers).
   A scheduled GitHub Action syncs this ID against YouTube's official RSS feed.
   YouTube IFrame API separately detects embeddable livestreams.
*/
const longFormVideoIds=["M8QzW9C9zBY","ojVd5Bnu0kg","uK2Ymi5u7Bw","hFSjuvhWO3I","24bz7btabUA","eOxlgctAmx4","Kgq875spPDc","JZDmA0w6nvA","UBbtyJ0vch0","fLd6aGAc7ZI","awSPhJQPWxM","qV0OFwGX4aY","_UkgZykod2o","I97RDnOmewQ","OAoxEMV98LE"];
const latestVideoId=longFormVideoIds[0];
const watchRoom=document.getElementById('live-set');
const videoFrame=document.getElementById('live-player');
const liveFrame=document.getElementById('live-frame');
const probeHost=document.getElementById('live-probe-host');
if(watchRoom&&videoFrame&&liveFrame&&probeHost){
 const channel='UC_-FXJoPsApGI_xV1SvRFNw';
 const directUrl=videoId=>'https://www.youtube.com/embed/'+videoId+'?rel=0&playsinline=1&autoplay=1&mute=1&enablejsapi=1';
 let currentMode='latest';
 let longFormIndex=0,consecutiveErrors=0;
 // Set while a visitor's own choice is playing, so uploads and livestreams do not replace it.
 let userPicked=false;
 let mainPlayer=null,mainReady=false,probePlayer=null,probeTimeout=null,checkSequence=0,lastCheck=0;
 const markFallback=()=>{
  liveFrame.classList.add('player-failed');
  const fallback=document.getElementById('latest-video-link');
  if(fallback)fallback.setAttribute('tabindex','0');
 };
 const updateFallback=videoId=>{
  const link=document.getElementById('latest-video-link');
  const poster=document.getElementById('latest-video-thumbnail');
  if(link)link.href='https://www.youtube.com/watch?v='+videoId;
  if(poster)poster.src='https://i.ytimg.com/vi/'+videoId+'/hqdefault.jpg';
 };
 // A published text queue lets open tabs notice new long-form uploads without a refresh.
 let syncingUploads=false,lastUploadCheck=0;
 const syncNewUploads=async()=>{
  if(document.hidden||syncingUploads)return;
  syncingUploads=true;
  lastUploadCheck=Date.now();
  try{
   const url=new URL('./latest-videos.txt',location.href);
   url.searchParams.set('checked',String(Date.now()));
   const response=await fetch(url.toString(),{cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(!response.ok)return;
   const found=(await response.text()).trim().split(/\r?\n/).filter(Boolean);
   if(found.length<2||found.length>15||found.some(id=>!/^[A-Za-z0-9_-]{11}$/.test(id))||new Set(found).size!==found.length)return;
   const oldLatest=longFormVideoIds[0];
   const playingId=longFormVideoIds[longFormIndex];
   longFormVideoIds.splice(0,longFormVideoIds.length,...found);
   if(found[0]!==oldLatest){
    if(!userPicked)updateFallback(found[0]);
    // A new upload replaces normal playback immediately, not a verified live stream.
    if(userPicked)longFormIndex=Math.max(0,longFormVideoIds.indexOf(playingId));
    else if(currentMode==='latest')playLongFormAt(0);
   }else{
    const updatedIndex=longFormVideoIds.indexOf(playingId);
    if(updatedIndex>=0)longFormIndex=updatedIndex;
   }
  }catch(error){
   // Keep existing playback if the update check is temporarily unavailable.
  }finally{syncingUploads=false;}
 };
 const asks=[...document.querySelectorAll('[data-play]')];
 const nowPlaying=document.getElementById('now-playing');
 const markAsk=key=>{
  asks.forEach(a=>a.dataset.play===key?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  const source=asks.find(a=>a.dataset.play===key)||document.querySelector('.card[href$="'+key+'"] strong');
  if(nowPlaying)nowPlaying.textContent=source?source.textContent:'';
 };
 const playVideoId=id=>{
  updateFallback(id);
  liveFrame.classList.remove('player-failed');
  if(mainReady&&mainPlayer){
   try{
    mainPlayer.loadVideoById(id);
    mainPlayer.playVideo();
    return;
   }catch(error){}
  }
  videoFrame.src=directUrl(id);
 };
 const playLongFormAt=index=>{
  if(currentMode!=='latest')return;
  longFormIndex=((index%longFormVideoIds.length)+longFormVideoIds.length)%longFormVideoIds.length;
  markAsk(longFormIndex===0?'latest':longFormVideoIds[longFormIndex]);
  playVideoId(longFormVideoIds[longFormIndex]);
 };
 const scrollBehavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
 // A visitor's own tap also turns the sound on.
 const pick=key=>{
  if(key==='latest'){userPicked=false;playLongFormAt(0);}
  else{
   userPicked=true;markAsk(key);playVideoId(key);
   const index=longFormVideoIds.indexOf(key);if(index>=0)longFormIndex=index;
  }
  if(mainReady&&mainPlayer){try{mainPlayer.unMute();}catch(error){}}
 };
 /* Each question plays its answer here. Without JavaScript, or during a live stream, the link opens YouTube. */
 asks.forEach(a=>a.addEventListener('click',event=>{
  if(currentMode!=='latest'||event.metaKey||event.ctrlKey||event.shiftKey)return;
  event.preventDefault();
  pick(a.dataset.play);
  watchRoom.scrollIntoView({block:'nearest',behavior:scrollBehavior()});
 }));
 document.getElementById('wall')?.addEventListener('click',event=>{
  const card=event.target.closest('.card');
  if(!card||currentMode!=='latest'||event.metaKey||event.ctrlKey||event.shiftKey)return;
  event.preventDefault();
  pick(new URL(card.href).searchParams.get('v'));
  watchRoom.scrollIntoView({block:'center',behavior:scrollBehavior()});
  document.getElementById('live-player')?.focus({preventScroll:true});
 });
 const playNextLongForm=()=>{
  userPicked=false;
  if(currentMode==='latest')playLongFormAt(longFormIndex+1);
 };
 const setMode=(mode,liveId)=>{
  if(currentMode===mode||(mode==='live'&&userPicked))return;
  currentMode=mode;
  const isLive=mode==='live';
  watchRoom.classList.toggle('is-live',isLive);
  const onAir=document.getElementById('onair');
  if(onAir)onAir.textContent=isLive?'ON AIR':'';
  if(isLive&&nowPlaying)nowPlaying.textContent='';
  liveFrame.classList.remove('player-failed');
  if(!isLive){consecutiveErrors=0;playLongFormAt(0);return;}
  const targetId=liveId;
  if(!targetId)return;
  if(mainReady&&mainPlayer){
   try{
    mainPlayer.mute();
    mainPlayer.loadVideoById(targetId);
    mainPlayer.playVideo();
    return;
   }catch(error){}
  }
  videoFrame.src=directUrl(targetId);
 };
 const detectId=player=>{
  try{
   const id=new URL(player.getVideoUrl()).searchParams.get('v')||'';
   return /^[A-Za-z0-9_-]{11}$/.test(id)?id:null;
  }catch(error){return null;}
 };
 const clearProbe=()=>{
  if(probeTimeout){clearTimeout(probeTimeout);probeTimeout=null;}
  if(probePlayer){try{probePlayer.destroy();}catch(error){}probePlayer=null;}
  probeHost.replaceChildren();
 };
 const checkLive=()=>{
  if(!window.YT||typeof window.YT.Player!=='function')return;
  const sequence=++checkSequence;
  clearProbe();
  lastCheck=Date.now();
  let finished=false;
  const finish=id=>{
   if(finished||sequence!==checkSequence)return;
   finished=true;
   clearProbe();
   if(id)setMode('live',id);
   else if(currentMode==='live')setMode('latest');
  };
  probeTimeout=setTimeout(()=>finish(null),11000);
  const probe=document.createElement('iframe');
  probe.title='Background livestream check';
  probe.setAttribute('aria-hidden','true');
  probe.tabIndex=-1;
  probe.allow='autoplay; encrypted-media';
  const url=new URL('https://www.youtube.com/embed/live_stream');
  url.searchParams.set('channel',channel);
  url.searchParams.set('enablejsapi','1');
  url.searchParams.set('origin',location.origin);
  url.searchParams.set('playsinline','1');
  url.searchParams.set('autoplay','1');
  url.searchParams.set('mute','1');
  probe.src=url.toString();
  probeHost.append(probe);
  // A video ID alone is not proof of a livestream. Require playback
  // with zero duration twice, or YouTube's explicit isLive flag.
  let verifying=false;
  const verifyLive=player=>{
   if(verifying||finished)return;
   const id=detectId(player);
   if(!id)return;
   let live=false;
   try{
    const state=player.getPlayerState();
    const duration=Number(player.getDuration());
    const data=player.getVideoData();
    live=(data?.isLive===true)||(state===1&&duration===0);
   }catch(error){return;}
   if(!live)return;
   verifying=true;
   setTimeout(()=>{
    verifying=false;
    if(finished||sequence!==checkSequence)return;
    try{
     const stillPlaying=player.getPlayerState()===1;
     const duration=Number(player.getDuration());
     const explicitLive=player.getVideoData()?.isLive===true;
     if(explicitLive||(stillPlaying&&duration===0))finish(id);
    }catch(error){}
   },1250);
  };
  try{
   probePlayer=new window.YT.Player(probe,{
    events:{
     onReady:event=>{try{event.target.mute();event.target.playVideo();}catch(error){}verifyLive(event.target);},
     onStateChange:event=>{if(event.data===1)verifyLive(event.target);},
     onError:()=>finish(null)
    }
   });
  }catch(error){finish(null);}
 };
 const init=()=>{
  if(!window.YT||typeof window.YT.Player!=='function')return;
  if(!mainPlayer){
   try{
    mainPlayer=new window.YT.Player(videoFrame,{
     events:{
      onReady:event=>{
       mainReady=true;
       liveFrame.classList.add('is-ready');
       liveFrame.classList.remove('player-failed');
       try{event.target.mute();event.target.playVideo();}catch(error){}
      },
      onStateChange:event=>{
       if(currentMode!=='latest')return;
       if(event.data===0)playNextLongForm();
       if(event.data===1)consecutiveErrors=0;
      },
      onError:()=>{
       if(currentMode==='live'){setMode('latest');return;}
       consecutiveErrors+=1;
       if(consecutiveErrors<longFormVideoIds.length)playNextLongForm();
       else markFallback();
      }
     }
    });
   }catch(error){markFallback();}
  }
  const later=()=>setTimeout(checkLive,8000);
  if(document.readyState==='complete')later();else addEventListener('load',later,{once:true});
 };
 window.onYouTubeIframeAPIReady=init;
 if(window.YT&&typeof window.YT.Player==='function')init();
 else{
  const script=document.createElement('script');
  script.src='https://www.youtube.com/iframe_api';
  script.async=true;
  document.head.append(script);
 }
 syncNewUploads();
 // Safety net: if the player never signals ready (API blocked, offline), reveal the
 // tap-through fallback so the Watch Room is never stuck behind an endless loader.
 window.setTimeout(()=>{if(!mainReady&&currentMode!=='live')markFallback();},7000);
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){
   syncNewUploads();
   if(Date.now()-lastCheck>2*60*1000)checkLive();
  }
 });
 window.addEventListener('focus',()=>{if(Date.now()-lastUploadCheck>10000)syncNewUploads();});
 window.addEventListener('online',syncNewUploads);
 window.setInterval(()=>{if(!document.hidden)checkLive();},2*60*1000);
 window.setInterval(()=>{if(!document.hidden)syncNewUploads();},60*1000);
}
/* Shelf filter for the review wall. Without JavaScript every review stays visible. */
(()=>{
 const wall=document.getElementById('wall');const chips=[...document.querySelectorAll('[data-filter]')];
 const status=document.getElementById('wall-status');
 if(!wall||!chips.length)return;
 const show=(key,push)=>{
  if(!chips.some(c=>c.dataset.filter===key))key='all';
  let n=0;
  wall.querySelectorAll('[data-shelf]').forEach(card=>{const on=key==='all'||card.dataset.shelf===key;card.hidden=!on;if(on)n++;card.classList.remove('lead');});
  if(key==='all')wall.querySelector('[data-shelf]')?.classList.add('lead');
  wall.dataset.count=n;
  chips.forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.filter===key)));
  if(status)status.textContent=n+(n===1?' review shown':' reviews shown');
  if(push){const u=new URL(location.href);key==='all'?u.searchParams.delete('shelf'):u.searchParams.set('shelf',key);history.replaceState(null,'',u);}
 };
 chips.forEach(c=>c.addEventListener('click',()=>show(c.dataset.filter,true)));
 show(new URLSearchParams(location.search).get('shelf')||'all');
})();
/* A focused cross-origin player draws no ring of its own, so mark its frame. */
(()=>{const frame=document.getElementById('live-frame');if(!frame)return;
const sync=()=>setTimeout(()=>frame.classList.toggle('has-focus',document.activeElement?.id==='live-player'),0);
addEventListener('blur',sync);addEventListener('focus',sync);document.addEventListener('focusin',sync);})();
