param([switch]$Lotado)
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../..").Path
$dir=Join-Path $env:TEMP ("rl-ride-"+[guid]::NewGuid())
New-Item -ItemType Directory $dir | Out-Null
Copy-Item "$root/vendor" -Destination $dir -Recurse
Copy-Item "$root/src" -Destination $dir -Recurse
Set-Content "$dir/src/elva-local.js" 'window.localElva=null' -Encoding ASCII
Copy-Item "$PSScriptRoot/VisualWeb.js" -Destination $dir
$html=Get-Content "$root/index.html" -Raw -Encoding UTF8
Set-Content "$dir/check.html" ($html.Replace('</html>','<script src="VisualWeb.js"></script></html>')) -Encoding UTF8
$url=([uri]"$dir\check.html").AbsoluteUri
if($Lotado){$url+='#full'}
$ErrorActionPreference='Continue'
$data=& 'C:/Program Files/Google/Chrome/Application/chrome.exe' --headless=new --no-first-run --disable-logging "--user-data-dir=$dir\profile" --window-size=1200,760 --dump-dom $url 2>"$dir\chrome.log" | Select-String '<title>' | Where-Object {$_.Line.Length -lt 2200}
$ErrorActionPreference='Stop'
if([string]$data -notmatch 'PASS'){throw "Visual test failed. $data"}
$data.Line
