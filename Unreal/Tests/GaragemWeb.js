addEventListener('load',()=>{
 try{
  const check=(v,m)=>{if(!v)throw Error(m)}
  const old=localStorage.redline3
  check(save.cash===2450&&save.model===3&&save.up['3-1']===1&&save.best[7]===341,'saved garage')
  check($('dead').value==='7'&&$('sens').value==='95'&&!checked('sound')&&save.kb[0]==='KeyI','mapping')
  for(const i of [3,0,1,4,2]){
   $('model').selectedIndex=i;$('model').onchange()
   openStudio();render();closeStudio();start()
   keys.add('KeyI')
   for(let j=0;j<120;j++)step(1/120)
   keys.clear();render()
   check(b.d>.5&&state==='play','drive '+i)
   if(i!==2){
    const [a,z]=bike.children.slice(-2)
    check(Math.abs(a.rotation.x)>.01&&Math.abs(z.rotation.x)>.01,'spin '+i)
   }
   view=2;render();check(mirrorRig.visible&&cockpit.visible,'mirrors')
   atlasOpen();atlasCommand('Escape');parkToggle();render();parkToggle();render()
   check(state==='play'&&view===2&&mirrorRig.visible,'return')
   view=0;screen('menu','')
  }
  $('model').selectedIndex=3;$('model').onchange()
  const original=JSON.parse(old)
  for(const key of Object.keys(original))check(JSON.stringify(save[key])===JSON.stringify(original[key]),'save '+key)
  check(renderer.getContext().getError()===0,'gl')
  document.title='PASS garage, five bikes, remap, mirrors and return'
 }catch(e){document.title='FAIL '+e.message}
})
