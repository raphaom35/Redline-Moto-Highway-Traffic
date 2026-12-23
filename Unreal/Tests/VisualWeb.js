addEventListener('load',()=>{
 try{
  const check=(ok,label)=>{if(!ok)throw Error(label)}
  pad={id:'sim',axes:[.04,0]}
  $('sens').closest('details').open=true
  $('neutral').click();previewStick(performance.now()+2200)
  check($('dead').value==='7'&&$('previewAxis').value===0,'calibration')
  pad.axes[0]=.63;previewStick(0)
  check($('previewAxis').value>40,'preview')
  $('factory').click()
  check(JSON.parse(localStorage.redline3).settings.dead==='10','reset')
  pad=null;renderer.setPixelRatio(1);renderer.setSize(1920,1080,false);cam.aspect=16/9;cam.updateProjectionMatrix();$('density').value=location.hash==='#full'?100:60;start()
  const results=[],gl=renderer.getContext(),point=new Uint8Array(4)
  for(const w of [4,5]){
   $('weather').selectedIndex=w
   for(let pass=0;pass<3;pass++){
    reset();keys.add('KeyW');render()
    const times=[]
    for(let i=-30;i<180;i++){
     const t=performance.now()
     advanceRide(1/60);if(i%4===0)hud()
     render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,point)
     if(i>=0)times.push(performance.now()-t)
    }
    check(state==='play'&&b.d>8&&gl.getError()===0&&!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'ride '+b.d)
    times.sort((a,b)=>a-b)
    results.push([w,Math.round(b.d),+(180000/times.reduce((a,v)=>a+v,0)).toFixed(1),+times[170].toFixed(2)])
   }
  }
  results.push([gl.drawingBufferWidth,gl.drawingBufferHeight,renderer.info.render.calls,renderer.info.render.triangles,renderer.info.memory.textures])
  document.title='PASS '+JSON.stringify(results)
 }catch(e){document.title='FAIL '+e.message}
})
