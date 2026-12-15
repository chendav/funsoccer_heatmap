"use strict";
const $=id=>document.getElementById(id);
const captions=[[3.11, 5.86, "尽情踢吧。"], [6.89, 9.92, "场边，一台摄像头。"], [10.35, 13.6, "不用佩戴任何设备。"], [14.32, 17.8, "也不用改变踢球习惯。"], [18.38, 22.81, "FunSoccer，所有参赛球员免费使用。"], [23.16, 27.75, "赛后，打开比赛链接。"], [28.05, 31.42, "点一下自己脚下的椭圆。"], [31.5, 34.65, "确认是你。"], [35.9, 41.3, "你的个人战报\n估算跑动距离 1.38 公里，平均时速 4.9 公里。"], [42.25, 47.47, "回看你的跑动轨迹。"], [48.32, 53.5, "你在球场哪个区域停留最久？"], [54.33, 59.76, "回放你的热力图。\n（演示已加速）"], [60.1, 62.33, "同一场比赛。"], [62.43, 65.82, "每位球员都有自己的战报。"], [70.05, 72.31, "你的使用成本，零。"], [72.37, 75.73, "所有参赛球员，免费使用。"], [76.2, 77.78, "不用佩戴设备。"], [77.82, 79.73, "不用改变踢球习惯。"], [79.75, 81.8, "不用花一分钱。"], [82.24, 85.82, "赛后，来认领你的个人战报。"], [86.39, 89.61, "记录你的每一滴汗水"]];
const icons={
play:'M6 3v18l15-9Z',pause:'M5 3h5v18H5zM14 3h5v18h-5z',
sound:'M2 9h4l6-5v16l-6-5H2ZM15 8a5 5 0 010 8l-1.2-1.5a3 3 0 000-5ZM18 4a10 10 0 010 16l-1.2-1.6a8 8 0 000-12.8Z',
mute:'M2 9h4l6-5v16l-6-5H2ZM15 8l3.3 3.3L21.6 8l1.2 1.2-3.3 3.3 3.3 3.3-1.2 1.2-3.3-3.3-3.3 3.3-1.2-1.2 3.3-3.3L13.8 9.2Z',
full:'M3 3h7v2H5v5H3zm11 0h7v7h-2V5h-5ZM3 14h2v5h5v2H3zm16 0h2v7h-7v-2h5Z',
exit:'M3 8h5V3h2v7H3zm11-5h2v5h5v2h-7zM3 14h7v7H8v-5H3zm11 0h7v2h-5v5h-2Z'};
function icon(id,key,label){
 const el=$(id);el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';el.title=label;el.setAttribute('aria-label',label)
}
const canvas=$('screen'),clip=$('lens');
let drawFrame,gl,scene,ready=false,prev=-1,raf=0,cap=1920,startAt=0,displayed=0;
let syncFallback=false;
function widthForViewport(){
 const w=Math.min(innerWidth,innerHeight*16/9)*devicePixelRatio;
 return Math.min(1920,Math.max(640,Math.ceil(w/16)*16),v.paused?1920:cap)
}
function syncLens(time,force){
 const position=Math.min(3.989,Math.max(0,time-6));
 const delta=position-clip.currentTime;
 if(v.paused||v.seeking||syncFallback){
  if(!clip.paused)clip.pause();
  if((!clip.seeking||force)&&Math.abs(delta)>.008)clip.currentTime=position
 }else{
  if((force||Math.abs(delta)>.085)&&!clip.seeking)clip.currentTime=position;
  if(clip.paused&&!clip.ended){
   clip.play().catch(e=>{if(e.name==='NotAllowedError')syncFallback=true})
  }
 }
}
function present(force=false){
 if(!ready||fallback||intro())return;
 const time=Math.min(90,v.currentTime),n=Math.min(2699,Math.floor(time*30+.0001));
 if(!force&&prev===n)return;
 const insert=n>=180&&n<300;
 if(insert){
  clip.hidden=false;syncLens(time,force||prev<180||prev>=300)
 }else{
  if(!clip.hidden){
   clip.pause();clip.hidden=true;if(clip.readyState>=1)clip.currentTime=0
  }
  drawFrame(n,lang,widthForViewport())
 }
 prev=n
}
function tick(){
 raf=0;
 if(v.paused||intro())return;
 const before=prev;
 present();
 if(prev!==before){
  const now=performance.now();
  if(!startAt){startAt=now;displayed=0}
  else if(!v.seeking&&!document.hidden&&clip.hidden){
   displayed++;
   const elapsed=now-startAt;
   if(elapsed>1450){
    const fps=1000*displayed/elapsed;
    if(fps<24&&elapsed<2300)cap=Math.max(640,Math.floor(widthForViewport()*.76/16)*16);
    startAt=now;displayed=0
   }
  }else startAt=0
 }
 raf=requestAnimationFrame(tick)
}
function animate(){
 cancelAnimationFrame(raf);startAt=0;
 if(!fallback&&!v.paused&&!intro())raf=requestAnimationFrame(tick)
}
function resize(){
 startAt=0;cap=1920;present(true)
}

const player=$('player'),seek=$('seek'),intro=()=>!$('cover').hidden;
const lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'zh';
const zh=lang==='zh',copy=(cn,en)=>zh?cn:en;
const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
let v=$('score'),fallback=false,sub=zh,timer;
document.documentElement.lang=copy('zh-Hans','en');
document.querySelector('.tag').textContent=copy(captions.at(-1)[2],'Every Drop of Sweat Counts.');
document.querySelector('.tag').lang=document.documentElement.lang;
document.title=copy('趣踢 · 记录你的每一滴汗水','Funsoccer · Every Drop of Sweat Counts');
canvas.setAttribute('aria-label',document.title);
$('movie').setAttribute('aria-label',document.title);
$('action').textContent=copy('载入中','Loading');
$('home').textContent=copy('开启声音','Turn sound on');
$('ui').setAttribute('aria-label',copy('播放控制','Playback controls'));
seek.setAttribute('aria-label',copy('播放进度','Seek'));
$('cc').textContent=copy('字幕','CC');
$('cc').title=copy('中文字幕 (C)','Chinese subtitles (C)');
$('cc').setAttribute('aria-label',$('cc').title);
function controls(){
 const full=!!document.fullscreenElement;
 icon('play',v.paused?'play':'pause',v.paused?copy('播放','Play'):copy('暂停','Pause'));
 icon('sound',v.muted?'mute':'sound',v.muted?copy('取消静音','Unmute'):copy('静音','Mute'));
 icon('expand',full?'exit':'full',full?copy('退出全屏','Exit fullscreen'):copy('全屏','Fullscreen'));
 $('cc').setAttribute('aria-pressed',String(sub));
 if(!v.muted)$('home').hidden=true
}
function update(){
 const t=Math.min(v.currentTime,90);
 seek.value=t;seek.style.setProperty('--prog',t/90*100+'%');
 seek.setAttribute('aria-valuetext',stamp(t));
 $('clock').textContent=stamp(t)+' / 01:30';
 const line=sub&&!(zh&&t>=86)&&captions.find(c=>c[0]<=t&&t<c[1]);
 $('captions').classList.toggle('strike',t>=10&&t<18);
 $('cue').textContent=line?line[2]:''
}
function show(){
 if(intro())return;
 player.className='visible';clearTimeout(timer);
 if(!v.paused)timer=setTimeout(()=>{if(!v.paused&&!intro())player.className='idle'},2200)
}
function showCover(){
 clearTimeout(timer);player.className='intro';$('ui').hidden=true;$('cover').hidden=false;
 $('action').textContent=v.ended?copy('重新播放','Replay'):copy('播放影片','Play film')
}
async function play(automatic=false){
 if(!ready)return;
 if(v.ended||v.currentTime>=89.999)v.currentTime=0;
 try{
  try{await v.play()}
  catch(error){
   if(!automatic||error.name!=='NotAllowedError')throw error;
   v.muted=true;$('home').hidden=false;await v.play()
  }
 }catch(error){
  if(error.name==='AbortError')return;
  if(error.name==='NotAllowedError'){v.muted=false;showCover();return}
  if(!fallback)useVideo();else unavailable()
 }
}
function unavailable(){
 showCover();$('start').disabled=false;
 $('action').textContent=copy('加载失败，重试','Retry playback');
 $('start').onclick=()=>location.reload()
}
function toggle(){if(v.paused)play();else v.pause()}
function cc(){sub=!sub;controls();update();show()}
async function full(){
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(player.requestFullscreen)await player.requestFullscreen();
 else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()
}
function attach(){
 v.onplaying=()=>{
  $('cover').hidden=true;$('ui').hidden=false;
  controls();show();present(true);animate()
 };
 v.onpause=()=>{clip.pause();controls();show();animate();present(true);update()};
 v.onended=()=>{update();showCover()};
 v.ontimeupdate=update;
 v.onseeking=v.onseeked=()=>{present(true);update();startAt=0};
 v.onvolumechange=controls;
 controls();ready=true;$('start').disabled=false;
 $('action').textContent=copy('播放影片','Play film')
}
$('start').onclick=$('play').onclick=toggle;
$('sound').onclick=()=>{v.muted=!v.muted;show()};
$('home').onclick=()=>{v.muted=false;show()};
$('cc').onclick=cc;
$('expand').onclick=()=>full().catch(show);
$('expand').hidden=!player.requestFullscreen;
for(const el of [canvas,$('movie')]){
 el.onclick=e=>{if(player.classList.contains('idle')&&e.pointerType==='touch')show();else toggle()};
 el.ondblclick=$('expand').onclick
}
seek.oninput=()=>{v.currentTime=+seek.value;present();update();show()};
seek.onpointerup=()=>{seek.blur();show()};
document.onfullscreenchange=()=>{controls();show();resize()};
player.addEventListener('pointermove',show);
player.addEventListener('focusin',show);
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const key=e.key.toLowerCase();
 if(key==='escape'&&!document.fullscreenElement){
  window.frameElement?.closest('dialog')?.close();return
 }
 if(!ready||(e.target.closest('button')&&(key===' '||key==='enter')))return;
 if(key===' '||key==='k')toggle();
 else if(key==='m')v.muted=!v.muted;
 else if(key==='f')$('expand').click();
 else if(key==='c')cc();
 else if(key==='arrowleft'||key==='arrowright')v.currentTime=Math.min(90,Math.max(0,v.currentTime+(key==='arrowleft'?-5:5)));
 else return;
 e.preventDefault();show()
});
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause()});
// Only stream the matching 720p edition when the graphics path isn't available.
function useVideo(){
 if(fallback)return;
 const position=v.currentTime,muted=v.muted;
 fallback=true;cancelAnimationFrame(raf);clip.pause();clip.hidden=canvas.hidden=true;
 v.onpause=null;v.pause();
 v=$('movie');v.hidden=false;v.muted=muted;
 v.onerror=unavailable;
 v.src='film-'+lang+'.mp4';
 if(position>0)v.currentTime=position;
 attach();play(true)
}
canvas.addEventListener('webglcontextlost',useVideo);
async function asset(path){
 const response=await fetch(path,{signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error(path);
 return response
}
async function media(el,path){
 const file=await (await asset(path)).blob();
 await new Promise((resolve,reject)=>{
  el.onloadedmetadata=resolve;el.onerror=reject;
  el.src=URL.createObjectURL(file);el.load()
 })
}
async function boot(){
 try{
  gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
  if(!gl||!window.DecompressionStream||!window.AbortSignal?.timeout)return useVideo();
  const [data]=await Promise.all([
   asset('scene.bin').then(r=>r.arrayBuffer()).then(b=>unpack(new Uint8Array(b))),
   media(v,'music.m4a'),media(clip,'x5-21.mp4'),document.fonts.load('600 29px Inter')
  ]);
  if(fallback)return;
  scene=data;drawFrame=renderer(gl,scene);
  for(const n of [390,1515,0])drawFrame(n,lang,widthForViewport());
  if(gl.getError()!==gl.NO_ERROR)return useVideo();
  v.onerror=clip.onerror=useVideo;attach();play(true)
 }catch{useVideo()}
}
boot();
