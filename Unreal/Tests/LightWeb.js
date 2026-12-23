function testLight(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 start()
 const gl=renderer.getContext()
 const snapshot=JSON.stringify(save)
 $('weather').selectedIndex=4
 render()
 const partition=paulista.group.userData.partition
 check(partition.kept===partition.total&&partition.total>25000&&partition.tiles>10,'spatial batching')
 const q=b.sp,axis=new T.Vector3(0,1,0),yaw=q.yaw
 const worldSun=()=>sun.position.clone().applyAxisAngle(axis,-q.yaw)
 const fixed=worldSun()
 q.yaw+=Math.PI*.5;render()
 check(worldSun().distanceTo(fixed)<.0001&&Math.abs(probeYaw-q.yaw)<.001&&sky.rotation.y===q.yaw,'sun yaw and reflection cache')
 q.yaw=yaw;render()
 const a=frontPatch.value,r=rearPatch.value
 check(a.w===1&&r.w===1&&Math.abs(a.y+.73)<.01&&Math.abs(r.y-.73)<.01,'parked')
 b.lift=.7;render()
 check(a.w<.001&&r.w===1&&Math.abs(r.y-.73)<.01,'wheelie')
 b.lift=-.57;render()
 check(r.w<.001&&a.w===1&&Math.abs(a.y+.73)<.01,'stoppie')
 b.lift=0
 const car=cars[0]
 Object.assign(car,{x:1,z:2,elevation:7.4})
 car.obj.rotation.y=-Math.PI/2
 const original=cars;cars=[car]
 trafficContacts()
 check(lampAxes[0].y===-1&&lampAxes[0].z===7.4&&contacts[1].y===-2,'traffic yaw/height')
 cars=original
 $('weather').selectedIndex=5
 reset()
 const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 function pavement(brake){
  b.pressure=brake;render()
  const bytes=new Uint8Array(w*h*4)
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
  let sum=0
  for(let y=0;y<h*.04;y++)for(let x=Math.floor(w*.45);x<w*.55;x++){
   const i=4*(x+w*y)
   sum+=bytes[i]-bytes[i+1]
  }
  return sum
 }
 const off=pavement(0),on=pavement(.75)
 check(on>off+1000,'tail spill '+off+' '+on)
 const posts=lampFootprints.filter(p=>p.w>.01)
 check(posts.length>0&&posts.every(p=>Number.isFinite(p.x+p.y+p.z)),'lamp positions')
 $('weather').selectedIndex=3
 for(const t of [0,44,89,135,179]){
  b.t=t;render()
  check(sun.position.y>0&&Math.abs(sky.material.uniforms.solar.value.length()-1)<1e-5,'cycle')
 }
 check(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false)&&gl.getError()===0,'shader')
 check(snapshot===JSON.stringify(save),'save')
 return {partition,posts:posts.length,redGain:on-off}
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(testLight())}catch(e){document.title='FAIL '+e.message}})
