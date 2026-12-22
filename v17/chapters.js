// Stops fall inside the fully visible portion of each story beat.
export function chapters(win){
 const doc=win.document,track=doc.getElementById('top'),stage=doc.getElementById('awHeroSticky')
 if(!track||!stage)return
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
 const stops=[0,.207,.268,.36,.48,.60,.72,.82,.893,.982]
 const dock=stage.querySelector('.aw-hero-dock')
 if(!dock)return
 const cue=doc.createElement('span')
 cue.className='chapter-cue'
 dock.append(cue)
 const css=doc.createElement('style')
 css.textContent=`
 .aw-hero-dock #awStageStatus[hidden]{display:none}.aw-hero-dock .chapter-cue{position:absolute;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%);color:#f3dfbc;font:12px system-ui;text-shadow:0 1px 5px #000;white-space:nowrap;pointer-events:none}
 @media(max-width:760px){.aw-hero-dock{max-width:91vw;flex-wrap:wrap;justify-content:center;gap:6px;padding:6px 12px;border-radius:14px}.aw-hero-dock .aw-timeline-track{width:42px}.aw-hero-dock .aw-stage-status{font-size:10px;letter-spacing:.06em}.aw-hero-dock .chapter-cue{font-size:11px}}
 @media(prefers-reduced-motion:reduce){.chapter-cue{display:none}}`
 doc.head.append(css)
 let touch=win.matchMedia('(pointer:coarse)').matches
 let running=false,queue=[],timer,raf,point,lastWheel=-Infinity,delta=0,fired=false,dir=0,bypass=false
 const distance=()=>track.offsetHeight-stage.offsetHeight
 const origin=()=>track.getBoundingClientRect().top+win.scrollY-parseFloat(win.getComputedStyle(stage).top)
 const progress=()=>Math.max(0,(win.scrollY-origin())/distance())
 const nearest=()=>stops.reduce((best,p,i)=>Math.abs(p-progress())<Math.abs(stops[best]-progress())?i:best,0)
 const enabled=()=>!reduced.matches&&!bypass&&distance()>100&&!doc.body.classList.contains('aw-brief-mode')&&!doc.querySelector('dialog[open],[aria-modal=true]:not([hidden])')&&progress()<=1.001
 const interactive=e=>e.target.closest('input,textarea,select,[contenteditable=true],.aw-focus-card,[role=dialog]')
 function hint(i){
  dock.querySelector('#awStageStatus').hidden=i===0
  dock.querySelector('.aw-timeline-track').style.width=i===0?'108px':''
  cue.textContent=(touch?'↑ Swipe up':'↓ Scroll')+(i===stops.length-1?' for recent projects':' for the next scene')+'   ·   '+(i+1)+' / '+stops.length
 }
 hint(0)
 function reset(){
  queue=[];running=false;point=null;win.clearTimeout(timer);win.cancelAnimationFrame(raf)
 }
 function run(){
  if(!queue.length||!enabled()){reset();return}
  const step=queue.shift(),i=nearest()+step
  if(i<0){reset();return}
  if(i===stops.length){
   reset();bypass=true
   doc.getElementById('projects').scrollIntoView({behavior:'smooth'})
   timer=win.setTimeout(()=>{bypass=false},900);return
  }
  running=true
  const y=win.scrollY,target=Math.max(0,origin()+stops[i]*distance())
  let start
  function tick(t){
   start??=t
   const k=Math.min(1,(t-start)/360)
   win.scrollTo({top:y+(target-y)*k*k*(3-2*k),behavior:'instant'})
   if(k<1)raf=win.requestAnimationFrame(tick)
   else{
    hint(i)
    timer=win.setTimeout(run,i>=2&&i<=7?1350:480)
   }
  }
  raf=win.requestAnimationFrame(tick)
 }
 function add(direction){
  if(queue.length&&queue.at(-1)!==direction)queue=[]
  if(queue.length<stops.length)queue.push(direction)
  if(!running)run()
 }
 win.addEventListener('wheel',e=>{
  if(!enabled()||interactive(e)||e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
  e.preventDefault();touch=false
  const now=performance.now(),sign=Math.sign(e.deltaY)
  if(now-lastWheel>165||dir!==sign||e.deltaMode===1&&now-lastWheel>55||Math.abs(e.deltaY)===100&&now-lastWheel>65){delta=0;fired=false}
  dir=sign;lastWheel=now;delta+=Math.abs(e.deltaY)*(e.deltaMode?20:1)
  if(!fired&&delta>=23){fired=true;add(dir)}
 },{passive:false})
 stage.addEventListener('touchstart',e=>{
  point=null
  if(e.touches.length!==1||!enabled()||interactive(e))return
  const t=e.touches[0];point={x:t.clientX,y:t.clientY};touch=true
 },{passive:true})
 stage.addEventListener('touchmove',e=>{
  if(!point||e.touches.length!==1)return
  const dx=point.x-e.touches[0].clientX,dy=point.y-e.touches[0].clientY
  if(!e.cancelable)return
  e.preventDefault()
  if(!point.done&&Math.max(Math.abs(dx),Math.abs(dy))>30){
   point.done=true;add(Math.sign(Math.abs(dx)>Math.abs(dy)?dx:dy))
  }
 },{passive:false})
 for(const event of ['touchend','touchcancel'])stage.addEventListener(event,()=>{point=null},{passive:true})
 win.addEventListener('keydown',e=>{
  if(e.key==='Escape'){reset();return}
  if(!enabled()||interactive(e)||e.metaKey||e.altKey||e.ctrlKey)return
  if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key)){
   e.preventDefault();if(!e.repeat)add(e.key.endsWith('Down')?1:-1)
  }
 })
 doc.addEventListener('click',e=>{
  if(!e.target.closest('a,button'))return
  reset();bypass=false
  if(e.target.closest('#awReplayBtn'))hint(0)
 },true)
 win.addEventListener('scroll',()=>{if(!running&&enabled())hint(nearest())},{passive:true})
 win.addEventListener('pagehide',reset)
}
