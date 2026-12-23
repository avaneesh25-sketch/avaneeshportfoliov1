import {hints,rackGestures} from './gestures.js'
import {chapters} from './chapters.js'
import {bindEntrance} from './entrance.js'
import {media,quiet,release} from '/v17/media.js'
const $=id=>document.getElementById(id)
const film=$('film'), audio=$('audio'), rack=$('rack'), msg=$('message'), controls=$('transport'),toggle=$('toggle'),go=$('go')
const tracks=[{"artist": "Billy Joel", "track": "Vienna", "album": "The Stranger", "url": "/vienna.mp3.mp3"}, {"artist": "Ed Sheeran", "track": "The Hills of Aberfeldy", "album": "-", "url": "/music/ed-sheeran/Ed Sheeran - The Hills of Aberfeldy [Official Video].mp3"}, {"artist": "Elton John", "track": "Yellow Brick Road", "album": "Goodbye Yellow Brick Road (2014 Remaster)", "url": "/music/elton-john/yellow brick road.weba"}, {"artist": "Michael Jackson", "track": "Chicago", "album": "XSCAPE", "url": "/music/michael-jackson/Michael Jackson - Chicago (Official Audio).mp3"}, {"artist": "Queen", "track": "Love Of My Life", "album": "A Night At The Opera", "url": "/music/queen/Queen - Love Of My Life [Lyrics].mp3"}]
let index=0,state='',cancel,frame,context
audio.volume=.68
function mode(next){
 state=next;document.body.dataset.phase=next
 rack.hidden=next!=='browse'
 controls.hidden=next!=='play'
 toggle.hidden=!['play','pages'].includes(next)&&!(next==='cinema'&&audio.paused)||!audio.hasAttribute('src')
 document.body.classList.toggle('travel',next==='walk'||next==='back')
 go.textContent=next==='walk'?'Skip walk →':next==='back'?'Skip to Work ↗':'Continue to Work ↗'
 go.hidden=next!=='play'
 msg.textContent=''
}
function choose(delta){
 if(state!=='browse')return
 index=(index+delta+tracks.length)%tracks.length
 const t=tracks[index]
 $('number').textContent='Side A   /   0'+(index+1)+' of 05'
 $('art').src='/v17/vinyl/'+index+'.jpg';$('art').alt=t.album+' by '+t.artist
 $('track').textContent=t.track;$('artist').textContent=t.artist
 if(!quiet())$('art').animate([{transform:'translateX('+delta*22+'px)',opacity:.35},{transform:'none',opacity:1}],{duration:240})
}
function browse(){
 release(film);film.poster='/v17/vinyl/deck.jpg';mode('browse');choose(0)
 document.body.className='listening'
}
// Limit chapter skips to long room shots. Takeovers and record placement stay uninterrupted.
function chapterControl(name){
 const label=({direct:'typing',typing:'the monitor',coffee:'the PC','zombie-walk':'records',crt:'Play'})[name]||(/^chair/.test(name)?'typing':null)
 if(!label)return ()=>{}
 const button=document.createElement('button')
 button.className='chapter-next'
 button.innerHTML='<span class="touch">↑ Swipe up</span><span class="mouse">↓ Scroll</span> to '+label
 stage.append(button)
 let origin,travel=0,last=0,active=false
 const events=new AbortController(),opts={signal:events.signal}
 const show=()=>{active=true;button.classList.add('visible')}
 film.addEventListener('playing',show,{...opts,once:true})
 const forward=()=>{
  if(!active||!cancel||film.seeking||film.currentTime<.25)return
  active=false;film.pause();cancel()
 }
 button.onclick=forward
 stage.addEventListener('pointerdown',e=>{if(e.isPrimary)origin=e.clientY},opts)
 stage.addEventListener('pointerup',e=>{
  if(e.isPrimary&&origin!=null&&origin-e.clientY>60)forward()
  origin=null
 },opts)
 window.addEventListener('wheel',e=>{
  if(!active||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
  const now=performance.now()
  if(now-last>160)travel=0
  last=now;travel=Math.max(0,travel+e.deltaY*(e.deltaMode?18:1))
  if(travel>55&&now-lastSkip>700){lastSkip=now;forward()}
 },{...opts,passive:true})
 return ()=>{events.abort();button.remove()}
}
let lastSkip=-Infinity
function holdLastFrame(){
 if(!film.videoWidth||film.readyState<2)return ()=>{}
 const still=document.createElement('canvas')
 still.width=film.videoWidth;still.height=film.videoHeight
 still.getContext('2d').drawImage(film,0,0)
 const style=getComputedStyle(film)
 Object.assign(still.style,{position:'fixed',inset:'0',top:style.top,transform:style.transform,maskImage:style.maskImage,width:style.width,height:style.height,objectFit:style.objectFit,objectPosition:style.objectPosition,pointerEvents:'none',zIndex:'-1',background:'#100e0b'})
 film.after(still)
 return ()=>still.remove()
}
function clip(name,loop=false,start=0){
 if(quiet())return Promise.resolve()
 return new Promise(resolve=>{
  let timer,fade=holdLastFrame(),finished=false
  const jump=chapterControl(name)
  const reveal=()=>{fade?.();fade=null}
  function done(){
   if(finished)return
   finished=true;jump()
   clearTimeout(timer);reveal();cancel=null
   film.onended=film.onerror=film.onwaiting=film.onplaying=film.onloadedmetadata=null;msg.textContent=''
   resolve()
  }
  function stall(){clearTimeout(timer);timer=setTimeout(()=>{msg.textContent='Buffering…';timer=setTimeout(done,8000)},1000)}
  cancel=done;film.loop=loop;film.onended=done;film.onerror=()=>{console.warn('Video unavailable',name);done()};film.onwaiting=stall
  film.onplaying=()=>{clearTimeout(timer);reveal();msg.textContent='';if(loop)done()}
  film.onloadedmetadata=()=>{
   film.playbackRate=name==='coffee' ? 0.8 : 1
   if(start)film.currentTime=start
   film.play().catch(done)
  }
  if(name.startsWith('turn-')){
   const adapt=()=>{
    if(state!=='reaction'||!Number.isFinite(film.duration))return
    const remaining=film.duration-film.currentTime
    if(remaining<2.2){
     const t=Math.min(1,Math.max(0,(2.2-remaining)/1.75))
     const k=t*t*(3-2*t)
     film.style.objectPosition=(59-9*k)+'% center'
     if(matchMedia('(max-aspect-ratio:6/5)').matches){
      film.style.height=(Math.min(innerWidth*1.1,innerHeight)*(1-k)+innerWidth*9/16*k)+'px'
      film.style.maskImage='linear-gradient(transparent,black '+(13*(1-k))+'%,black '+(87+13*k)+'%,transparent)'
     }
    }
    if(!film.ended)requestAnimationFrame(adapt)
   }
   film.addEventListener('playing',adapt,{once:true})
  }
  stall();film.removeAttribute('poster');film.src=media(name)
 })
}
function update(){
 toggle.textContent=(audio.paused?'▶  Play  ':'Ⅱ  Pause  ')+tracks[index].track
 if(state==='play'&&!quiet()&&film.loop){
  if(audio.paused)film.pause()
  else film.play().catch(()=>{})
 }
}
audio.onpause=audio.onplay=update
function play(){audio.play().catch(()=>{toggle.hidden=false;msg.textContent='Tap Play to start audio';update()})}
toggle.onclick=()=>audio.paused?play():audio.pause()
$('mute').onclick=()=>{audio.muted=!audio.muted;$('mute').textContent=audio.muted?'Unmute':'Mute'}
$('volume').oninput=e=>{audio.volume=Number(e.target.value)/100}
let loadId=0
async function load(advance=false){
 if(state!=='browse')return
 const id=++loadId
 mode('load')
 audio.src=tracks[index].url;audio.load()
 try{context??=new AudioContext();context.resume().catch(()=>{})}catch{}
 try{audio.play().catch(()=>{});audio.pause()}catch{}
 await clip('load'+index)
 if(state!=='load')return
 if(context?.state==='running'&&!audio.muted){
  const b=context.createBuffer(1,Math.floor(context.sampleRate*.34),context.sampleRate)
  const data=b.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*(Math.random()<.002?.18:.012)*audio.volume
  const needle=context.createBufferSource();needle.buffer=b;needle.connect(context.destination);needle.start()
 }
 mode('play');update();play()
 if(advance)setTimeout(()=>{if(id===loadId&&state==='play')onward()},900)
 if(!quiet()){await clip('spin'+index,true);if(state==='play')update()}
}
$('drop').onclick=$('sleeve').onclick=()=>load()
$('prev').onclick=()=>choose(-1);$('next').onclick=()=>choose(1)
$('change').onclick=()=>changeRecord()
async function changeRecord(dir=0){
 if(state!=='play')return
 mode('file');audio.pause();cancel?.();await clip('file'+index)
 audio.removeAttribute('src');audio.load();browse();if(dir)choose(dir)
}
const menu=$('menu'), stage=document.querySelector('main')
let destination='',seq=0
function startMenu(){
 mode('entrance')
 bindEntrance({menu,stage,film,confirm:chooseRoute})
 if(!quiet()&&!navigator.connection?.saveData)requestAnimationFrame(()=>{if(state==='entrance'&&!document.querySelector('.performance.visible'))clip('rest',true)})
}
async function chooseRoute(route){
 if(state!=='entrance')return
 mode('reaction');cancel?.()
 if(route!=='skip')await clip('turn-'+route)
 menu.hidden=true;document.body.className='cinematic';film.removeAttribute('style')
 if(route==='skip')return pages('work')
 if(route==='studio'){
  mode('walk');await clip('zombie-walk');browse();return
 }
 await clip('direct');await workstation()
}
async function workstation(){
 mode('cinema')
 await clip('typing')
 const ready=quiet()?null:prepare('work')
 await clip('monitor')
 pages('work',ready)
}
async function onward(){
 if(state!=='play')return
 mode('cinema');cancel?.();document.body.className='cinematic'
 await clip('chair'+index)
 await workstation()
}
function light(){
 const veil=document.createElement('div')
 Object.assign(veil.style,{position:'fixed',inset:0,zIndex:10,pointerEvents:'none',background:'#f9f6ec'})
 document.body.append(veil)
 return ()=>{const fade=veil.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'});fade.onfinish=()=>veil.remove()}
}
function prepare(name){
 const child=document.createElement('iframe')
 child.title=name==='work'?'Professional portfolio':'CRT desktop'
 child.allow='autoplay; fullscreen; gamepad'
 child.style.opacity=0;child.style.pointerEvents='none'
 child.inert=true
 const loaded=new Promise(resolve=>child.addEventListener('load',resolve,{once:true}))
 child.src='/'+name+'/'
 document.body.append(child)
 return {child,loaded}
}
function pages(name,pending){
 const reveal=name==='work'&&state==='cinema'&&!quiet()?light():null
 const id=++seq
 destination=name;mode('pages')
 document.body.className='inside'
 const {child,loaded}=pending||prepare(name)
 frame=child
 loaded.then(()=>{
  if(id!==seq)return
  const win=child.contentWindow
  if(!['/'+name+'/','/'+name].includes(win.location.pathname)){location.assign('/'+name+'/');return}
  const api=name==='work'?win.portfolioWork:win.portfolioPlay
  if(name==='work'){
   chapters(win)
   if(reveal){
    win.document.documentElement.classList.add('aw-skip-enter')
    child.style.transition='none'
   }
  }
  if(reveal)requestAnimationFrame(()=>requestAnimationFrame(reveal))
  else if(api)api.enter()
  else win.dispatchEvent(new CustomEvent('portfolio:'+name+'-enter'))
  if(name==='play'){
   win.document.addEventListener('click',e=>{
    if(e.target.closest('[data-vinyl-id]')){audio.pause();toggle.hidden=true}
   },true)
  }
  document.title=win.document.title
  child.inert=false;child.style.pointerEvents='auto';child.style.opacity=1
  setTimeout(()=>{if(id===seq){stage.hidden=true;release(film)}},420)
 })
}
window.addEventListener('message',async e=>{
 if(e.origin!==location.origin||!frame||e.source!==frame.contentWindow||e.data?.type!=='portfolio:return-to-room'||state!=='pages')return
 if(destination==='play'){
  // The CRT is the end. Only an explicit power-off returns to the menu.
  location.replace('/');return
 }
 mode('leaving')
 if(!quiet()){
  const fade=frame.animate([{opacity:1},{opacity:0}],{duration:210,fill:'forwards'})
  document.body.style.background='#f9f6ec'
  await fade.finished
 }
 ++seq;frame.remove();frame=null;stage.hidden=false;mode('cinema')
 document.body.className='cinematic';film.removeAttribute('poster')
 if(!quiet())film.addEventListener('playing',()=>document.body.style.removeProperty('background'),{once:true})
 await clip('work-return')
 document.body.style.removeProperty('background')
 await clip('coffee')
 await clip('crt')
 pages('play')
})

go.onclick=onward

function advance(){
 if(state==='browse')load(true)
 else if(state==='play')onward()
}
hints()
rackGestures({stage,status:()=>state,browse:choose,advance,change:changeRecord})
addEventListener('keydown',e=>{
 if(!['browse','play'].includes(state)||e.target.matches('input')||e.repeat)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  const dir=e.key==='ArrowRight'?1:-1
  if(state==='browse')choose(dir)
  else changeRecord(dir)
 }else if(e.key==='ArrowDown')advance()
 else if(e.key==='Enter'&&e.target===document.body)load()
})
startMenu()
