$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../..").Path
$dir=Join-Path $env:TEMP ("rl-ride-"+[guid]::NewGuid())
New-Item -ItemType Directory $dir | Out-Null
Copy-Item "$root/vendor" -Destination $dir -Recurse
Copy-Item "$root/src" -Destination $dir -Recurse
Copy-Item "$PSScriptRoot/GaragemWeb.js" -Destination $dir
$html=Get-Content "$root/index.html" -Raw -Encoding UTF8
# Simulate an existing save only in the fresh temporary Chrome profile.
$seed="<script>localStorage.redline3=JSON.stringify({
 cash:2450,owned:[0,1,2,3,4],model:3,best:{7:341},up:{'3-1':1},
 kb:['KeyI','KeyS','KeyA','KeyD','Space','KeyE','KeyQ','KeyC','KeyV','KeyP','KeyR','KeyG','KeyF'],
 buttons:[7,6,14,15,1,0,2,17,11,9,3,4,5],settings:{density:'0',dead:'7',sens:'95',sound:false}
})</script>"
$html=$html.Replace('<script src="src/game.js">',$seed+'<script src="src/game.js">')
Set-Content "$dir/check.html" ($html.Replace('</html>','<script src="GaragemWeb.js"></script></html>')) -Encoding UTF8
$url=([uri]"$dir\check.html").AbsoluteUri
$ErrorActionPreference='Continue'
$data=& 'C:/Program Files/Google/Chrome/Application/chrome.exe' --headless=new --no-first-run --disable-logging "--user-data-dir=$dir\profile" --window-size=1200,760 --dump-dom $url 2>"$dir\chrome.log" | Select-String '<title>' | Where-Object {$_.Line.Length -lt 2200}
$ErrorActionPreference='Stop'
if([string]$data -notmatch 'PASS'){throw "Garagem test failed. $data"}
$data.Line
