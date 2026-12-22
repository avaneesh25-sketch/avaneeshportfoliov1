import {media,quiet,release} from './media.js'

// The idle stays decoded behind the selected performance. Only the newest
// selection can paint a frame or signal the end of a reaction.
export function bindEntrance({menu,stage,film,confirm}){
 const buttons=Array.from(menu.querySelectorAll('[data-route]'))
 const canvas=document.createElement('canvas')
 canvas.className='performance'
 canvas.setAttribute('aria-hidden','true')
 film.after(canvas)
 const ctx=canvas.getContext('2d',{alpha:false})
 const actors=new Map()
 let selected=0,locked=false,token=0,current=null,raf=0,watchdog,finish
 let shown=false,first=true,ready=Promise.resolve(),warmTimer
 const signal=new AbortController(),opts={signal:signal.signal}
 function actor(key){
  if(actors.has(key))return actors.get(key)
  const v=document.createElement('video')
  v.muted=true;v.playsInline=true;v.preload='auto'
  v.src=media('react-'+key)
  actors.set(key,v)
  return v
 }
 function warm(){
  if(locked||quiet()||navigator.connection?.saveData)return
  for(const b of buttons)actor(b.dataset.route)
 }
 function stop(){
  ++token;clearTimeout(watchdog);cancelAnimationFrame(raf)
  if(current){
   current.onended=current.onerror=null
   current.pause()
   current=null
  }
  finish?.();finish=null
 }
 function rest(){
  canvas.classList.remove('visible')
  shown=false
  if(!quiet()&&film.hasAttribute('src'))film.play().catch(()=>{})
 }
 function react(key){
  stop()
  if(quiet()){rest();return Promise.resolve()}
  const id=token,video=actor(key)
  current=video
  film.pause()
  const done=new Promise(resolve=>{finish=resolve})
  function end(){
   if(id!==token)return
   stop();rest()
  }
  video.onended=video.onerror=end
  watchdog=setTimeout(end,5500)
  const prior=shown?document.createElement('canvas'):null
  if(prior){
   prior.width=canvas.width;prior.height=canvas.height
   prior.getContext('2d').drawImage(canvas,0,0)
  }
  let paintStart
  function draw(now){
   if(id!==token)return
   if(video.readyState>=2&&!video.seeking&&video.videoWidth){
    if(canvas.width!==video.videoWidth||canvas.height!==video.videoHeight){
     canvas.width=video.videoWidth;canvas.height=video.videoHeight
    }
    paintStart??=now
    const w=canvas.width,h=canvas.height,t=video.currentTime
    const fade=Math.min(1,t/.16,Math.max(0,(video.duration-t)/.23))
    const bump=(time,length)=>Math.exp(-(((t-time)/length)**2))
    let y=0,roll=0,zoom=0
    if(key==='studio'){
     // Feet leave the floor at frame 9 and land at 17.
     const dt=t-17/30
     const impact=dt<0?0:Math.sin(36*dt)*Math.exp(-9*dt)
     y=.010*bump(13/30,.11)-.026*impact
     roll=.010*impact;zoom=.026*fade
    }else if(key==='desk'){
     const nod=bump(.70,.37)
     y=-.032*nod;roll=-.009*nod;zoom=.082*nod
    }else{
     const bow=bump(.95,.46)
     y=-.016*bow;zoom=.042*bow
    }
    ctx.save()
    ctx.translate(w*.5,h*(.5+y*fade));ctx.rotate(roll*fade)
    const scale=1+zoom+.016*fade
    ctx.scale(scale,scale);ctx.drawImage(video,-w/2,-h/2,w,h)
    ctx.restore()
    if(prior&&now-paintStart<105){
     ctx.globalAlpha=1-(now-paintStart)/105;ctx.drawImage(prior,0,0,w,h);ctx.globalAlpha=1
    }
    if(!shown){canvas.classList.add('visible');shown=true}
   }
   raf=requestAnimationFrame(draw)
  }
  video.currentTime=0
  video.play().then(()=>{if(id===token)raf=requestAnimationFrame(draw)}).catch(end)
  return done
 }
 function update(){
  buttons.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===selected))
   b.tabIndex=i===selected?0:-1
  })
 }
 function highlight(i){
  if(locked||i===selected)return
  menu.classList.add("tried");selected=i;first=false;update()
  ready=react(buttons[i].dataset.route)
  if(menu.contains(document.activeElement))buttons[i].focus({preventScroll:true})
 }
 function step(dir){highlight((selected+dir+buttons.length)%buttons.length)}
 async function enter(){
  if(locked)return
  locked=true
  const key=buttons[selected].dataset.route
  menu.inert=true;menu.classList.add('leaving')
  if(first)ready=react(key)
  await ready
  clearTimeout(warmTimer);signal.abort();stop()
  for(const v of actors.values())release(v)
  actors.clear();canvas.remove()
  confirm(key)
 }
 let wheel=0,last=-Infinity,direction=0,fired=false
 window.addEventListener('wheel',e=>{
  if(locked||e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
  e.preventDefault()
  const now=performance.now(),dir=Math.sign(e.deltaY)
  if(now-last>145||dir!==direction||e.deltaMode===1||Math.abs(e.deltaY)===100&&now-last>60){
   wheel=0;fired=false
  }
  last=now;direction=dir
  wheel+=Math.abs(e.deltaY)*(e.deltaMode?18:1)
  if(!fired&&wheel>=20){fired=true;step(dir)}
 },{...opts,passive:false})
 let pointer=null,suppress=false
 stage.addEventListener('pointerdown',e=>{
  if(locked||!e.isPrimary||e.button!==0)return
  suppress=false;pointer={button:e.target.closest('[data-route]'),id:e.pointerId,x:e.clientX,y:e.clientY}
 },opts)
 stage.addEventListener('pointermove',e=>{
  if(!pointer||e.pointerId!==pointer.id||locked)return
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
  const delta=Math.abs(dy)>=Math.abs(dx)?dy:dx
  if(suppress&&Math.sign(delta)===pointer.dir){
   pointer.x=e.clientX;pointer.y=e.clientY;return
  }
  if(Math.abs(delta)<32)return
  pointer.dir=Math.sign(delta);suppress=true;step(delta<0?1:-1)
  pointer.x=e.clientX;pointer.y=e.clientY
 },opts)
 stage.addEventListener('pointerup',e=>{
  if(locked||suppress||e.pointerType!=='touch'||e.pointerId!==pointer?.id||!pointer.button)return
  const i=buttons.indexOf(pointer.button)
  if(i<0||!pointer.button.contains(document.elementFromPoint(e.clientX,e.clientY)))return
  suppress=true
  if(i===selected)enter()
  else highlight(i)
 },opts)
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,()=>{pointer=null},opts)
 for(const [i,button] of buttons.entries())button.addEventListener('click',e=>{
  if(locked||suppress&&e.detail!==0){e.preventDefault();return}
  if(i===selected)enter()
  else highlight(i)
 },opts)
 window.addEventListener('keydown',e=>{
  if(locked||e.altKey||e.metaKey||e.ctrlKey)return
  if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){
   e.preventDefault();step(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)
  }else if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();enter()}
 },opts)
 window.addEventListener('pagehide',()=>{stop();rest()},opts)
 update();menu.inert=false
 // Let the poster and idle win the first network requests.
 warmTimer=setTimeout(warm,1600)
}
