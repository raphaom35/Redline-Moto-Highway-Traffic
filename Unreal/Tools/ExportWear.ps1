$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../..").Path
$dir=Join-Path $env:TEMP ("road-wear-"+[guid]::NewGuid())
New-Item -ItemType Directory $dir | Out-Null
Copy-Item "$root/desgaste.js" -Destination $dir
$html='<html><body><script src="desgaste.js"></script><script>document.body.textContent=roadWear().toDataURL()</script></body></html>'
Set-Content "$dir/wear.html" $html -Encoding utf8
$url=([uri]"$dir\wear.html").AbsoluteUri
$ErrorActionPreference='Continue'
$data=& 'C:/Program Files/Google/Chrome/Application/chrome.exe' --headless=new --no-first-run --disable-logging "--user-data-dir=$dir\profile" --dump-dom $url 2>"$dir\chrome.log" | Out-String
$ErrorActionPreference='Stop'
if($data -notmatch 'data:image/png;base64,([a-zA-Z0-9+/=]+)'){throw 'Mask export failed'}
$bytes=[Convert]::FromBase64String($Matches[1])
Add-Type -AssemblyName System.Drawing
$stream=[IO.MemoryStream]::new($bytes)
$bmp=[Drawing.Bitmap]::new($stream)
try{
 if($bmp.Width -ne 1024 -or $bmp.Height -ne 4096){throw 'Wear mask dimensions'}
 $low=255;$high=0;$tar=0
 for($i=0;$i -lt 1024;$i+=7){
  for($j=0;$j -lt 4096;$j+=11){
   $p=$bmp.GetPixel($i,$j)
   $low=[Math]::Min($low,[int]$p.R)
   $high=[Math]::Max($high,[int]$p.R)
   if($p.B -gt 80){$tar++}
  }
 }
 if($low -gt 80 -or $high -lt 140 -or $tar -lt 12){throw 'Missing wear channels'}
 "1024 x 4096, albedo range $low to $high, $tar tar samples"
 [IO.File]::WriteAllBytes("$PSScriptRoot/Desgaste.png",$bytes)
}finally{$bmp.Dispose();$stream.Dispose()}
