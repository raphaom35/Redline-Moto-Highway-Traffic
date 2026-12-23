addEventListener('load',()=>{
 try{
  const check=(ok,label)=>{if(!ok)throw Error(label)}
  const gl=renderer.getContext()
  const result=[]
  for(const style of [0,1,2]){
   $('trim').selectedIndex=style
   openStudio()
   render()
   check(studio.model.getObjectByName('Chassis'),'bike')
   check(gl.getError()===0,'studio')
  }
  openStudio(true);render()
  check(studio.model.name===(window.localElva?'Elva local':'Brisa GT'),'coupe')
  result.push(studio.model.name,renderer.info.render.triangles)
  closeStudio();check(state==='menu','return')
  $('density').value=60
  start();render()
  const traffic=cars.filter(c=>c.coupe?.visible)
  check(traffic.length>0,'moving sports car')
  const who=traffic[0],z=who.z
  const original=who.z
  for(const d of [24,55,110,26]){
   who.z=d;cityCoupe(who)
   check(who.coupe.visible&&who.coupe.children[0].name===studio.model.name,'body '+d)
  }
  who.z=original;cityCoupe(who)
  if(window.localElva){
   const tris=m=>m.children.reduce((sum,x)=>sum+(x.geometry?.index?.count||0)/3,0)
   check(tris(who.nearGT)>tris(who.farGT),'simplification')
   result.push(tris(who.nearGT),tris(who.farGT))
  }
  if(!window.localElva){
   const triangles=model=>{
    let total=0
    model.traverse(m=>{if(m.isMesh)total+=(m.geometry.index?.count||m.geometry.attributes.position.count)*(m.isInstancedMesh?m.count:1)/3})
    return total
   }
   check(triangles(who.nearGT)>triangles(who.farGT),'Brisa LOD')
   result.push(triangles(who.nearGT),triangles(who.farGT))
  }
  const visible=paulista.locals.filter(c=>c?.visible)
  check(visible.length>=4,'sidewalk')
  for(const person of visible)check(Math.abs(person.position.x-1220)>11,'road')
  const s=visible[0].position.z
  for(let i=0;i<60;i++)advanceRide(1/60)
  render()
  check(Math.abs(who.coupe.getObjectByName('Eixo').rotation.x)>1,'wheel spin')
  check(who.z!==z&&visible[0].position.z!==s,'animation')
  result.push(traffic.length,visible.length)
  $('mode').selectedIndex=2;reset();render()
  check(!who.coupe.visible||!who.obj.visible,'stale car')
  check(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false)&&gl.getError()===0,'shader')
  document.title='PASS '+JSON.stringify(result)
 }catch(error){document.title='FAIL '+error.message}
})
