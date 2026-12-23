export const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const net=navigator.connection
export const economy=()=>net?.saveData||/2g|3g/.test(net?.effectiveType||'')||net?.downlink<2
export const manual=()=>localStorage.getItem('motion')
export const quiet=()=>manual()==='off'||(manual()!=='on'&&(reduced.matches||navigator.connection?.saveData===true))
export const capable=()=>!economy()&&!(navigator.deviceMemory<4||navigator.hardwareConcurrency<4)&&!!document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"')
export function media(id){
 const small=innerWidth<=900||!capable()||net?.downlink<3
 return '/v17/media/'+(small?'mobile':'desktop')+'/'+id+'.mp4'+(/^(work-return|coffee|crt)$/.test(id)?'?flow=3':/^(zombie-walk|direct|typing|monitor|load[0-4]|spin[0-4]|file[0-4]|chair[0-4])$/.test(id)?'?quality=hd2':'')
}
export function release(video){
 if(!video)return
 video.pause();video.removeAttribute('src');video.load()
}
