// Filas nos terminais: reaproveitar um carro só fora de vista (origem e destino) e nunca
// com teleporte visível. Também verifica a travessia protegida nos seis cruzamentos dos Jardins.
function filaTest(){
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 const out=[]
 const unseen=typeof spUnseen==='function'?spUnseen:(x,s)=>(x-b.sp.x)**2+(s-b.sp.s)**2>460**2
 $('density').value=100
 $('spStart').selectedIndex=0;start()
 let q=b.sp
 check(unseen(q.x+500,q.s)&&!unseen(q.x+100,q.s),'longe')
 if(typeof spUnseen==='function')check(spUnseen(q.x-Math.sin(q.yaw)*200,q.s-Math.cos(q.yaw)*200)&&!spUnseen(q.x+Math.sin(q.yaw)*200,q.s+Math.cos(q.yaw)*200),'atrás')
 let jumps=0,visibleJumps=0,queued=0,arcs=new Set(),turned=0
 for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  reset();q=b.sp;q.yaw=yaw
  const last=new Map(cars.map(c=>[c,[c.across?c.at:c.track,c.across?c.track:c.at]]))
  for(let i=0;i<180*30;i++){
   b.t+=1/30;spTraffic(1/30)
   check(state==='play','contato')
   for(const c of cars){
    if(!(c.at!==undefined)||c.city||c.freight||c.river||c.aurora||c.park||c.loop)continue
    const now=[c.across?c.at:c.track,c.across?c.track:c.at],was=last.get(c)||now
    if(Math.hypot(now[0]-was[0],now[1]-was[1])>8){
     jumps++
     if(!unseen(...was)||!unseen(...now))visibleJumps++
    }
    if(c.arc)arcs.add(c)
    last.set(c,now)
    if(c.speed<.1&&Math.hypot(c.x,c.z)<460)queued++
   }
  }
 }
 check(!visibleJumps,'reaparecimento visível '+visibleJumps)
 out.push(['arcos',arcs.size,'teleportes',jumps,'visíveis',visibleJumps,'quadros parados',queued])
 // Seis cruzamentos dos Jardins: nenhum verde de travessia com carro conflitante.
 for(const rain of [0,1]){
  $('spStart').selectedIndex=14;start();wet=rain;q=b.sp
  const sig=junctions(q);check(sig.length===6,"seis cruzamentos "+sig.length)
  let crossings=0
  for(let i=0;i<150*30;i++){
   b.t+=1/30;spTraffic(1/30)
   check(state==='play','contato jardins')
   for(const g of sig)if(g.stage===6){crossings++;check(jkClear(q,g),'travessia desprotegida '+g.x+'/'+g.at)}
  }
  check(sig.every(g=>g.cycles>=1),'ciclos')
  out.push([rain,crossings])
 }
 return out
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(filaTest())}catch(e){document.title='FAIL '+e.message+' '+(e.stack||'').split('\n')[1]}})
