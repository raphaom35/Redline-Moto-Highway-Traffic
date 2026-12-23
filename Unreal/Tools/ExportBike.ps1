$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../..").Path
$dir=Join-Path $env:TEMP ("rl-bike-"+[guid]::NewGuid())
New-Item -ItemType Directory $dir | Out-Null
Copy-Item "$root/vendor" -Destination $dir -Recurse
Copy-Item "$root/*.js" -Destination $dir
Copy-Item "$PSScriptRoot/ExportBike.js" -Destination $dir
$html=Get-Content "$root/index.html" -Raw -Encoding UTF8
Set-Content "$dir/export.html" ($html.Replace('</html>','<script src="ExportBike.js"></script></html>')) -Encoding UTF8
$url=([uri]"$dir\export.html").AbsoluteUri
$ErrorActionPreference='Continue'
$data=& 'C:/Program Files/Google/Chrome/Application/chrome.exe' --headless=new --no-first-run --disable-logging "--user-data-dir=$dir\profile" --dump-dom $url 2>"$dir\chrome.log" | Out-String
$ErrorActionPreference='Stop'
if($data -notmatch 'RAIO_BEGIN([a-zA-Z0-9+/=]+)RAIO_END'){throw "Bike export failed. See $dir"}
$bytes=[Convert]::FromBase64String($Matches[1])
if([BitConverter]::ToUInt32($bytes,0) -ne 0x314f4952){throw 'Invalid header'}
New-Item -Type Directory "$root/Unreal/Content/Redline" -Force | Out-Null
[IO.File]::WriteAllBytes("$root/Unreal/Content/Redline/Raio600.bin",$bytes)
"Raio 600 $($bytes.Length) bytes, $([BitConverter]::ToUInt32($bytes,4)) sections"
