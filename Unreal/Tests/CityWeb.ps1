param([int]$Runs=3,[int]$Weather=5)
$Root=(Resolve-Path "$PSScriptRoot/../..").Path
$Image="bench-city"
$ErrorActionPreference='Stop'
$dir=Join-Path $env:TEMP ("rl-city-"+[guid]::NewGuid())
New-Item -ItemType Directory $dir | Out-Null
Copy-Item "$Root/vendor" -Destination $dir -Recurse
Copy-Item "$Root/src" -Destination $dir -Recurse
$html=Get-Content "$Root/index.html" -Raw -Encoding UTF8
$inject=@"
<script>
addEventListener('load',()=>{
 try {
 const results=[];start();
if(idx('area')!==1||idx('weather')!==5||mode!==2)throw Error('Atalho do Centro')
const obj=new T.Object3D(),p=new T.Vector3(),box=new T.Box3()
let minGap=20,frames=0
for(const [city] of blocks){
 for(const m of city.children){
  if(!m.isInstancedMesh||m.geometry===haloPlane||m.geometry===crownPlane)continue
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
  for(let j=0;j<m.count;j++){
   m.getMatrixAt(j,obj.matrix)
   box.copy(m.geometry.boundingBox).applyMatrix4(obj.matrix)
   if(box.min.y>4.7||box.max.y<.045)continue
   minGap=Math.min(minGap,Math.max(0,box.min.x,-box.max.x))
  }
 }
}
if(minGap<7.15)throw Error('Obstruction '+minGap)
for(const weather of [0,1,2,3,4,5]){
 `$('weather').selectedIndex=weather
 b.t=weather===3?68:5
 for(const s of [356,399.8,411,464,520,680,799.9,812,865]){
  b.d=s-400;view=frames%3;render();frames++
  const total=streetPool.reduce((a,o)=>a+o.intensity,0)
  if((s===464&&dark>.8&&total<100)||(s===865&&total>0))throw Error('lamps '+s)
  if(weather===5&&s===464&&(!rain.visible||dark!==1||wet!==1||rainMix.value!==1))throw Error('night rain')
 }
}
`$('density').value=0;reset();b.d=64;view=0;render()
if(stopLamps.some(v=>v.z!==0)||cars.length)throw Error('ghost lights')
results.push(frames,+minGap.toFixed(2),'m clear from centre')
`$('density').value=60;
 `$('weather').selectedIndex=$Weather;reset();b.v=37;b.t=4;b.lean=-.28;b.g=3;b.rpm=7900;b.side=-.46;
const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),px=new Uint8Array(4);
results.push(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),gl.drawingBufferWidth,gl.drawingBufferHeight);
const times=[];
for(let j=-12;j<72;j++){
 b.d=85+j*.6;
 const begin=performance.now();render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 if(j>=0)times.push(performance.now()-begin)
}
results.push(+(72000/times.reduce((a,x)=>a+x,0)).toFixed(1),times.sort((a,b)=>a-b)[68],renderer.info.render.triangles);b.d=123;
 if(state==='play')state='capture';
 hud();render();
 const errors=renderer.info.programs.filter(p=>p.diagnostics?.runnable===false).length;
 document.title=errors?'FAIL shader':'PASS '+JSON.stringify(results)
 }catch(e){document.title='FAIL '+e.message}
})
</script>
"@
Set-Content "$dir/bench.html" ($html.Replace('</html>',$inject).Replace('<script src="src/world.js">','<script>let seed=75;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)</script><script src="src/world.js">')) -Encoding UTF8
$url=([uri]"$dir\bench.html").AbsoluteUri+'#garoa'
$chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
for($i=1;$i -le $Runs;$i++){
 $ErrorActionPreference='Continue'
 $data=& $chrome --headless=new --no-first-run --disable-logging "--user-data-dir=$dir\profile" --window-size=1200,760 "--screenshot=$dir\$Image.png" --dump-dom $url 2>"$dir\chrome.log" | Select-String '<title>'
 $ErrorActionPreference='Stop'
 if([string]$data -notmatch 'PASS'){throw "Benchmark failed. $data"}
 $data.Line
}

