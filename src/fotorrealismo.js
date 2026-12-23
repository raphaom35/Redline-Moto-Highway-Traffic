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
// Acabamento de superfície: micro-relevo e rugosidade irregular em materiais lisos demais
// (aspecto de plástico/desenho) e verniz nas tintas metálicas. Altera as propriedades dos
// materiais existentes, sem trocá-los, para manter as referências do restante do jogo.
const photoNoise=(()=>{
 const n=128,c=document.createElement('canvas');c.width=c.height=n
 const g=c.getContext('2d'),d=g.createImageData(n,n)
 let s=7
 const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 const coarse=Array.from({length:16*16},r)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const v=.55*coarse[(y>>3)*16+(x>>3)]+.45*r(),k=(y*n+x)*4
  d.data[k]=d.data[k+1]=d.data[k+2]=150+v*80;d.data[k+3]=255
 }
 g.putImageData(d,0,0)
 const t=new T.CanvasTexture(c)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3)
 t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 return t
})()
const photoSeen=new WeakSet()
function photoMaterial(m){
 if(photoSeen.has(m)||!m.isMeshStandardMaterial)return
 photoSeen.add(m)
 if(m.transparent||m.bumpMap||m.normalMap||m.roughnessMap||m.emissiveIntensity>1.5)return
 if(m.isMeshPhysicalMaterial&&m.metalness>.25&&m.clearcoat===0){m.clearcoat=.85;m.clearcoatRoughness=.1}
 if(m.roughness>=.3&&m.metalness<.6){
  m.bumpMap=photoNoise;m.bumpScale=m.roughness>.75?1.5:.6
  m.roughnessMap=photoNoise;m.roughness=Math.min(1,m.roughness*1.3)
 }else if(m.metalness>=.6){m.roughnessMap=photoNoise;m.roughness=Math.min(1,m.roughness*1.2)}
 m.needsUpdate=true
}
let photoCount=-1
setInterval(()=>{
 if($('quality').selectedIndex<2)return
 let n=0
 scene.traverse(o=>{n++})
 if(n===photoCount)return
 photoCount=n
 scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(photoMaterial)})
},1500)
