import {media,quiet,release} from '/v17/media.js'
const $=id=>document.getElementById(id)
const film=$('film'), audio=$('audio'), rack=$('rack'), msg=$('message'), controls=$('transport'),toggle=$('toggle'),go=$('go')
const tracks=[{"artist": "Billy Joel", "track": "Vienna", "album": "The Stranger", "url": "/vienna.mp3.mp3"}, {"artist": "Ed Sheeran", "track": "The Hills of Aberfeldy", "album": "-", "url": "/music/ed-sheeran/Ed Sheeran - The Hills of Aberfeldy [Official Video].mp3"}, {"artist": "Elton John", "track": "Yellow Brick Road", "album": "Goodbye Yellow Brick Road (2014 Remaster)", "url": "/music/elton-john/yellow brick road.weba"}, {"artist": "Michael Jackson", "track": "Chicago", "album": "XSCAPE", "url": "/music/michael-jackson/Michael Jackson - Chicago (Official Audio).mp3"}, {"artist": "Queen", "track": "Love Of My Life", "album": "A Night At The Opera", "url": "/music/queen/Queen - Love Of My Life [Lyrics].mp3"}]
let index=0,state='',cancel,frame,context
audio.volume=.68
function mode(next){
 state=next
 rack.hidden=next!=='browse'
 controls.hidden=next!=='play'
 toggle.hidden=!['play','pages'].includes(next)||!audio.hasAttribute('src')
 document.body.classList.toggle('travel',next==='walk'||next==='back')
 go.textContent=next==='walk'?'Skip walk →':next==='back'?'Skip to Work ↗':'Continue to Work ↗'
 go.hidden=next!=='play'
 msg.textContent=next==='browse'?'Swipe or use ← → to browse':''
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
function holdLastFrame(){
 if(!film.videoWidth||film.readyState<2)return ()=>{}
 const still=document.createElement('canvas')
 still.width=film.videoWidth;still.height=film.videoHeight
 still.getContext('2d').drawImage(film,0,0)
 const style=getComputedStyle(film)
 Object.assign(still.style,{position:'fixed',inset:'0',width:style.width,height:style.height,objectFit:style.objectFit,objectPosition:style.objectPosition,pointerEvents:'none',zIndex:'-1',background:'#100e0b'})
 film.after(still)
 return ()=>{still.animate([{opacity:1},{opacity:0}],{duration:175,fill:'forwards'});setTimeout(()=>still.remove(),195)}
}
function clip(name,loop=false,start=0){
 if(quiet())return Promise.resolve()
 return new Promise(resolve=>{
  let timer,fade=holdLastFrame()
  const reveal=()=>{fade?.();fade=null}
  function done(){
   clearTimeout(timer);reveal();cancel=null
   film.onended=film.onerror=film.onwaiting=film.onplaying=film.onloadedmetadata=null;msg.textContent=''
   resolve()
  }
  function stall(){clearTimeout(timer);timer=setTimeout(()=>{msg.textContent='Buffering…';timer=setTimeout(done,8000)},1000)}
  cancel=done;film.loop=loop;film.onended=done;film.onerror=()=>{console.warn('Video unavailable',name);done()};film.onwaiting=stall
  film.onplaying=()=>{clearTimeout(timer);reveal();msg.textContent='';if(loop)done()}
  film.onloadedmetadata=()=>{
   if(start)film.currentTime=start
   film.play().catch(done)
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
function play(){audio.play().catch(()=>{msg.textContent='Tap Play to start audio';update()})}
toggle.onclick=()=>audio.paused?play():audio.pause()
$('mute').onclick=()=>{audio.muted=!audio.muted;$('mute').textContent=audio.muted?'Unmute':'Mute'}
$('volume').oninput=e=>{audio.volume=Number(e.target.value)/100}
async function load(){
 if(state!=='browse')return
 mode('load')
 audio.src=tracks[index].url;audio.load()
 try{context??=new AudioContext();await context.resume()}catch{}
 await clip('load'+index)
 if(state!=='load')return
 if(context?.state==='running'&&!audio.muted){
  const b=context.createBuffer(1,Math.floor(context.sampleRate*.34),context.sampleRate)
  const data=b.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*(Math.random()<.002?.18:.012)*audio.volume
  const needle=context.createBufferSource();needle.buffer=b;needle.connect(context.destination);needle.start()
 }
 mode('play');update();play()
 if(!quiet()){await clip('spin'+index,true);if(state==='play')update()}
}
$('drop').onclick=$('sleeve').onclick=load
$('prev').onclick=()=>choose(-1);$('next').onclick=()=>choose(1)
$('change').onclick=async()=>{
 if(state!=='play')return
 mode('file');audio.pause();cancel?.();await clip('file'+index)
 audio.removeAttribute('src');audio.load();browse()
}
const menu=$('menu'), stage=document.querySelector('main')
let destination='',seq=0
function startMenu(){
 menu.inert=false;mode('entrance')
 if(!quiet()&&!navigator.connection?.saveData)requestAnimationFrame(()=>{if(state==='entrance')clip('idle',true)})
}
async function chooseRoute(route){
 if(state!=='entrance')return
 mode('reaction');cancel?.();menu.inert=true
 menu.classList.add('leaving')
 await clip(route)
 menu.hidden=true;document.body.className='cinematic'
 if(route==='skip')return pages('work')
 if(route==='studio'){
  mode('walk');await clip('zombie-walk');browse();return
 }
 await clip('direct');await workstation()
}
for(const button of menu.querySelectorAll('button'))button.onclick=()=>chooseRoute(button.dataset.route)
async function workstation(){
 mode('cinema')
 await clip('typing')
 await clip('coffee')
 await clip('monitor')
 pages('work')
}
async function onward(){
 if(state!=='play')return
 mode('cinema');cancel?.();document.body.className='cinematic'
 await clip('chair'+index)
 await workstation()
}
function pages(name){
 const id=++seq
 destination=name;mode('pages')
 document.body.className='inside'
 const child=document.createElement('iframe')
 child.title=name==='work'?'Professional portfolio':'CRT desktop'
 child.allow='autoplay; fullscreen; gamepad'
 child.style.opacity=0;child.style.pointerEvents='none'
 frame=child
 child.onload=()=>{
  if(id!==seq)return
  const win=child.contentWindow
  if(win.location.pathname!=='/'+name+'/')return
  const api=name==='work'?win.portfolioWork:win.portfolioPlay
  if(api)api.enter()
  else win.dispatchEvent(new CustomEvent('portfolio:'+name+'-enter'))
  if(name==='play'){
   win.document.addEventListener('click',e=>{
    if(e.target.closest('[data-vinyl-id]')){audio.pause();toggle.hidden=true}
   },true)
  }
  document.title=win.document.title
  child.style.pointerEvents='auto';child.style.opacity=1
  setTimeout(()=>{if(id===seq){stage.hidden=true;release(film)}},420)
 }
 child.src='/'+name+'/'
 document.body.append(child)
}
window.addEventListener('message',async e=>{
 if(e.origin!==location.origin||!frame||e.source!==frame.contentWindow||e.data?.type!=='portfolio:return-to-room'||state!=='pages')return
 if(destination==='play'){
  // The CRT is the end. Only an explicit power-off returns to the menu.
  location.replace('/');return
 }
 ++seq;frame.remove();frame=null;stage.hidden=false;mode('cinema')
 document.body.className='cinematic';film.removeAttribute('poster')
 await clip('crt');pages('play')
})

go.onclick=onward
let origin
document.querySelector('main').addEventListener('touchstart',e=>{origin=e.target.closest('input')?null:e.touches[0]},{passive:true})
document.querySelector('main').addEventListener('touchend',e=>{
 if(!origin)return
 const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY
 if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy))choose(dx<0?1:-1)
 else if(dy< -75&&['play','browse'].includes(state))onward()
 origin=null
},{passive:true})
addEventListener('keydown',e=>{
 if(e.target.matches('input'))return
 if(e.key==='ArrowLeft')choose(-1)
 if(e.key==='ArrowRight')choose(1)
 if(e.key==='Enter'&&e.target===document.body)load()
 if(e.key==='ArrowUp'&&['play','browse'].includes(state))onward()
})

startMenu()
