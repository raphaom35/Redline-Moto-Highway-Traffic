// Isola o custo dos quadros mais lentos: primeira aparição de programas, texturas e geometrias
// versus sombras, reflexos, espelhos e a passagem principal. Compara passagem fria e quente.
// Parado e em movimento são medidos separadamente. Sem escrita em velocidade ou posição.
addEventListener('load',()=>{try{
 const gl=renderer.getContext(),pixel=new Uint8Array(4),parts={}
 const wrap=(name,fn,owner)=>{const f=fn.bind(owner);return(...a)=>{const t=performance.now();const r=f(...a);parts[name]=(parts[name]||0)+performance.now()-t;return r}}
 refreshPaint=wrap('paint',refreshPaint);drawRoadReflection=wrap('reflexo',drawRoadReflection);drawMirrors=wrap('espelhos',drawMirrors)
 const draw=renderer.render.bind(renderer);renderer.render=(s,c)=>{const t=performance.now();draw(s,c);if(s===scene&&c===cam)parts.cena=(parts.cena||0)+performance.now()-t}
 const steps=+(location.hash.slice(1))||240,results=[]
 const mem=()=>[renderer.info.programs.length,renderer.info.memory.textures,renderer.info.memory.geometries]
 $('density').value=60;$('weather').selectedIndex=4
 for(const [name,index] of [['Faria Lima',14],['Volta Jardins/JK',15],['Volta Pinheiros',16]]){
  $('spStart').selectedIndex=index
  for(const pass of ['fria','quente']){
   for(const moving of [false,true]){
    if(state==='play')finish('x')
    start();keys.clear();if(moving)keys.add('KeyW');render()
    const rows=[]
    for(let i=0;i<steps;i++){
     for(const k in parts)parts[k]=0
     const before=mem(),t=performance.now()
     advanceRide(1/60);if(i%4===0)hud()
     render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     const total=performance.now()-t,after=mem()
     rows.push({total,novos:after.map((v,j)=>v-before[j]),...parts,x:b.sp?.x,s:b.sp?.s})
    }
    const sorted=rows.map(r=>r.total).sort((a,b)=>a-b),p95=sorted[Math.ceil(sorted.length*.95)-1]
    const worst=rows.reduce((a,r)=>r.total>a.total?r:a)
    const withNew=rows.filter(r=>r.novos.some(v=>v>0)),without=rows.filter(r=>!r.novos.some(v=>v>0))
    const avg=a=>a.length?+(a.reduce((s,r)=>s+r.total,0)/a.length).toFixed(1):0
    results.push({local:name,passagem:pass,movimento:moving,p95:+p95.toFixed(1),maior:+worst.total.toFixed(1),
     maiorPartes:Object.fromEntries(['paint','reflexo','espelhos','cena'].map(k=>[k,+(worst[k]||0).toFixed(1)])),
     maiorNovos:worst.novos,maiorPos:[Math.round(worst.x||0),Math.round(worst.s||0)],
     quadrosComNovos:withNew.length,mediaComNovos:avg(withNew),mediaSemNovos:avg(without)})
   }
  }
 }
 if(gl.getError()!==0)throw Error('gl')
 document.title='PASS '+JSON.stringify(results)
}catch(e){document.title='FAIL '+e.message+' '+(e.stack||'').split('\n')[1]}})
