param([string]$Root=(Resolve-Path "$PSScriptRoot/../..").Path,[int]$Runs=3,[string]$Image="serra-depois")
$ErrorActionPreference='Stop'
$dir=Join-Path $env:TEMP ("rl-serra-"+[guid]::NewGuid())
New-Item -ItemType Directory $dir | Out-Null
Copy-Item "$Root/vendor" -Destination $dir -Recurse
Copy-Item "$Root/src" -Destination $dir -Recurse
$html=Get-Content "$Root/index.html" -Raw -Encoding UTF8
$inject=@"
<script>
addEventListener('load',()=>{
 try {
 const results=[];start();
`$('density').value=60;reset();b.v=37;b.t=4;b.lean=-.28;b.g=3;b.rpm=7900;b.side=-.46;
const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),px=new Uint8Array(4);
results.push(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),gl.drawingBufferWidth,gl.drawingBufferHeight);
const times=[],updates=[],cached=[];
for(let j=-12;j<72;j++){
 b.d=85+j*.6;
 const old=probeAt;
 const begin=performance.now();render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 if(j>=0){
  const ms=performance.now()-begin;
  times.push(ms);(probeAt===old?cached:updates).push(ms)
 }
}
results.push(+(72000/times.reduce((a,x)=>a+x,0)).toFixed(1),times.sort((a,b)=>a-b)[68],renderer.info.render.triangles);b.d=123;
 if(!updates.length||!cached.length||gl.getError()!==gl.NO_ERROR)throw Error('Reflection test failed');
 results.push({updates:updates.length,peakMs:Math.max(...updates),cachedMeanMs:cached.reduce((a,x)=>a+x,0)/cached.length});
 if(state==='play')state='capture';
 hud();render();
 const errors=renderer.info.programs.filter(p=>p.diagnostics?.runnable===false).length;
 document.title=errors?'FAIL shader':'PASS '+JSON.stringify(results)
 }catch(e){document.title='FAIL '+e.message}
})
</script>
"@
Set-Content "$dir/bench.html" ($html.Replace('</html>',$inject).Replace('<script src="src/world.js">','<script>let seed=75;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)</script><script src="src/world.js">')) -Encoding UTF8
$url=([uri]"$dir\bench.html").AbsoluteUri+'#sol'
$chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
for($i=1;$i -le $Runs;$i++){
 $ErrorActionPreference='Continue'
 $data=& $chrome --headless=new --no-first-run --disable-logging "--user-data-dir=$dir\profile" --window-size=1200,760 "--screenshot=$Root\docs\$Image.png" --dump-dom $url 2>"$dir\chrome.log" | Select-String '<title>'
 $ErrorActionPreference='Stop'
 if([string]$data -notmatch 'PASS'){throw "Benchmark failed. $data"}
 $data.Line
}

