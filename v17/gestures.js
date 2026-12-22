// Single-stroke lettering, drawn locally so the hints look the same in webviews.
const glyph={
 a:'M8 5Q2 2 1 10Q1 16 8 6L8 13',
 b:'M2 0L1 13Q3 3 8 6Q12 12 1 13',
 c:'M8 6Q3 2 1 9T8 12',
 d:'M9 0L7 13L8 6Q1 3 1 11Q2 16 8 7',
 e:'M1 10Q10 8 7 5Q3 3 1 9T9 12',
 f:'M3 16L4 4Q5 -1 9 1M0 7L8 6',
 g:'M8 6Q3 2 1 9Q0 15 8 7L7 15Q6 21 0 17',
 h:'M2 0L1 13Q8 -2 8 12',
 i:'M4 6L3 13M5 1L5 2',
 k:'M2 0L1 13M9 5L2 9L8 13',
 l:'M5 0Q2 8 3 13',
 m:'M1 13L2 5L2 11Q6 0 6 11Q11 0 10 13',
 n:'M1 13L2 5L2 11Q9 -2 8 13',
 o:'M6 5Q2 4 1 9Q0 14 5 13Q11 11 7 5L4 5',
 p:'M2 5L1 18M2 9Q5 2 8 6Q11 11 2 12',
 r:'M1 13L2 5L2 11Q5 3 9 5',
 s:'M8 5Q1 4 2 8Q3 9 7 10Q10 13 1 13',
 t:'M5 1L3 11Q3 15 8 12M0 6L9 5',
 u:'M2 5Q-1 20 8 7L8 5L8 13',
 w:'M1 5L2 13L6 6L7 13L12 5',
 y:'M1 5Q1 18 8 6L6 16Q5 20 0 17'
}
function ink(words,dir){
 let x=0,strokes=''
 for(const ch of words){
  if(glyph[ch])strokes+='<path transform="translate('+x+' '+(.55*Math.sin(x))+') skewX(-7)" d="'+glyph[ch]+'"/>'
  x+=ch===' '?6:'li'.includes(ch)?6:ch==='w'?14:11
 }
 const arrow=dir==='left'?'M44 1Q26 8 1 2M9 -3L1 2L9 9':'M0 2Q18 8 43 1M34 -3L43 1L36 9'
 return '<svg aria-hidden="true" viewBox="-2 -2 '+(x+5)+' 37"><g>'+strokes+'</g><path class="swash" transform="translate('+(x/2-22)+' 23)" d="'+arrow+'"/></svg>'
}
export function hints(){
 const root=document.documentElement
 const coarse=matchMedia('(pointer: coarse)')
 const set=touch=>root.dataset.input=touch?'touch':'mouse'
 set(coarse.matches||navigator.maxTouchPoints>0&&!matchMedia('(hover:hover)').matches)
 coarse.addEventListener?.('change',()=>set(coarse.matches))
 addEventListener('pointerdown',e=>set(e.pointerType!=='mouse'),{passive:true})
 addEventListener('wheel',()=>set(false),{passive:true})
 for(const el of document.querySelectorAll('[data-ink]'))el.innerHTML=ink(el.dataset.ink,el.dataset.dir)
}
export function rackGestures({stage,status,browse,advance,change}){
 let point=null,last=0,axis='',fired=false,total=0,swiped=false
 stage.addEventListener('dragstart',e=>{if(active())e.preventDefault()})
 const active=()=>['browse','play'].includes(status())
 const horizontal=dir=>status()==='browse'?browse(dir):change(dir)
 function apply(dir){
  if(dir==='down')advance()
  if(dir==='left'||dir==='right')horizontal(dir==='left'?1:-1)
 }
 stage.addEventListener('pointerdown',e=>{
  swiped=false
  if(!active()||!e.isPrimary||e.button!==0||e.target.closest('input'))return
  point={id:e.pointerId,x:e.clientX,y:e.clientY}
 })
 stage.addEventListener('pointermove',e=>{
  if(!point||point.id!==e.pointerId||!active())return
  const dx=e.clientX-point.x,dy=e.clientY-point.y
  if(Math.max(Math.abs(dx),Math.abs(dy))<36)return
  point=null;swiped=true
  if(Math.abs(dx)>Math.abs(dy)*1.2)apply(dx<0?'left':'right')
  else if(dy<0&&Math.abs(dy)>Math.abs(dx)*1.2)apply('down')
 })
 for(const name of ['pointerup','pointercancel'])window.addEventListener(name,()=>{point=null})
 stage.addEventListener('click',e=>{
  if(swiped&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 window.addEventListener('wheel',e=>{
  if(!active()||e.ctrlKey||e.target.closest('input'))return
  e.preventDefault()
  const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX,dy=e.shiftKey?0:e.deltaY
  const dir=Math.abs(dx)>Math.abs(dy)?dx>0?'left':'right':dy>0?'down':'up'
  const now=performance.now()
  if(now-last>180||axis!==dir){total=0;fired=false}
  axis=dir;last=now;total+=Math.max(Math.abs(dx),Math.abs(dy))*(e.deltaMode?18:1)
  if(!fired&&total>=32){fired=true;apply(dir)}
 },{passive:false})
}
