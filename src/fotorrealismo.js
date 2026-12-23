'use strict'
// Acabamento fotográfico: tone mapping filmico, exposição por clima, sombras
// mais definidas e lente (vinheta + grão). Usa apenas recursos já embutidos.
const photoLens=document.createElement('div')
photoLens.id='lens'
document.body.insertBefore(photoLens,$('hud'))
const photoBase=resize
function photoApply(){
 const preset=$('quality').selectedIndex
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=preset===0?T.NoToneMapping:T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1
 renderer.shadowMap.type=preset>=2?T.PCFSoftShadowMap:T.PCFShadowMap
 sun.shadow.normalBias=preset>=2?.012:.018
 photoLens.dataset.q=preset
}
resize=function(){photoBase();photoApply()}
onresize=resize
photoApply()
// Cada clima pede uma exposição própria para não estourar o céu nem afundar a noite.
function photoExposure(){
 const wet=+scene.fog.density>.0075,dark=scene.fog.color.getHSL({}).l<.25
 const target=dark?1.18:wet?.98:1.04
 renderer.toneMappingExposure+=(target-renderer.toneMappingExposure)*.04
}
const photoRender=renderer.render.bind(renderer)
renderer.render=function(s,c){if(s===scene&&c===cam)photoExposure();photoRender(s,c)}
// Resolução dinâmica: reduz a escala interna quando o quadro passa de ~24 ms e a recupera
// quando há folga, mantendo o jogo fluido sem trocar o preset escolhido.
let photoScale=1,photoSlow=0,photoFast=0,photoLast=0
const photoSetRatio=renderer.setPixelRatio.bind(renderer)
renderer.setPixelRatio=v=>photoSetRatio(v*photoScale)
function photoAdapt(t){
 const dt=t-photoLast;photoLast=t
 if(dt>0&&dt<250&&!document.hidden&&$('quality').selectedIndex>0){
  if(dt>24){photoSlow++;photoFast=0}else if(dt<15){photoFast++;photoSlow=0}else photoSlow=photoFast=0
  const next=photoSlow>45?Math.max(.6,photoScale-.1):photoFast>240?Math.min(1,photoScale+.1):photoScale
  if(next!==photoScale){photoScale=next;photoSlow=photoFast=0;resize()}
 }
 requestAnimationFrame(photoAdapt)
}
requestAnimationFrame(photoAdapt)
