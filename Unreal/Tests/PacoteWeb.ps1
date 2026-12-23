# Build from an explicit public staging area. Never archive the private GLB or converted mesh.
Push-Location (Resolve-Path "$PSScriptRoot/../..")
try {
$ErrorActionPreference="Stop"
$dir=Join-Path $env:TEMP ('redline23check-'+[guid]::NewGuid())
New-Item -ItemType Directory $dir|Out-Null
$dir
$zip=Join-Path $dir 'Redline-Costa-Sul.zip'
$stage=New-Item -ItemType Directory "$dir/public"
Copy-Item index.html,COMO_TESTAR.md,docs/CREDITOS.md,vendor $stage -Recurse
New-Item -ItemType Directory "$stage/src"|Out-Null
Get-ChildItem src -File -Filter '*.js'|Where-Object {$_.Name -ne 'elva-local.js'}|Copy-Item -Destination "$stage/src"
Set-Content "$stage/src/elva-local.js" -Value 'window.localElva=null' -Encoding ASCII
tar -a -cf "$zip" -C $stage index.html src vendor COMO_TESTAR.md CREDITOS.md
if($LASTEXITCODE){throw 'zip'}
tar -xf "$zip" -C $dir
if($LASTEXITCODE){throw 'extract'}
if((Get-Content "$dir/src/elva-local.js" -Raw).Trim() -ne 'window.localElva=null'){throw 'private model'}
if(Get-ChildItem $dir -Recurse -Filter *.glb){throw 'private GLB'}
foreach($s in (Select-String -Path "$dir/index.html" -Pattern 'script src="([^"]+)"' -AllMatches).Matches){$p=$s.Groups[1].Value;if($p -eq "src/elva-local.js"){if((Get-Item "$dir/$p").Length -gt 32){throw "private mesh"};continue};if((Get-FileHash "$dir/$p").Hash -ne (Get-FileHash $p).Hash){throw $p}}
(Get-Item $zip).Length
New-Item -ItemType Directory "$dir/docs","$dir/Unreal"|Out-Null
Copy-Item -LiteralPath Unreal/Tests -Destination "$dir/Unreal" -Recurse
$fail=@()
foreach($suite in 'Bordas','Volta','Pinheiros','Rede','Faixa','JK','Atelier','Entrada','Jardins','Courier','Bike','Traffic','Light','Fila','Gps'){
 $opts=@()
 if($suite -eq 'City' -or $suite -eq 'Serra'){$opts=@('-Runs','1')}
 $name=$suite
 if($suite -eq 'Pinheiros'){$name='Volta';$opts=@('-Pinheiros')}
 $test="$dir/Unreal/Tests/${name}Web.ps1"
 $out=powershell -NoProfile -ExecutionPolicy RemoteSigned -File $test @opts
 if($LASTEXITCODE){$fail+=$suite}
 "$suite $out"
}
if($fail.Count){throw ($fail -join ' ')}
Copy-Item -LiteralPath $zip -Destination . -Force
if((Get-FileHash $zip).Hash -ne (Get-FileHash 'Redline-Costa-Sul.zip').Hash){throw 'zip hash'}
"PACOTE OK"
} finally {
 Pop-Location
}
