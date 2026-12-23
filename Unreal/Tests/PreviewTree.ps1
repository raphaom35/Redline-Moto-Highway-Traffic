$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../..").Path
$tree=[Convert]::ToBase64String([IO.File]::ReadAllBytes("$root/Unreal/Art/SM_Outono.glb"))
$three=([uri]"$root\vendor\build\three.min.js").AbsoluteUri
$temp=Join-Path $env:TEMP "rl-tree-$([guid]::NewGuid())"
New-Item -ItemType Directory $temp | Out-Null
$page=@"
<!doctype html><style>body{margin:0}</style><script src="$three"></script><body><script>
const bytes=Uint8Array.from(atob('$tree'),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer),u=i=>v.getUint32(i,true)
const len=u(12),json=JSON.parse(new TextDecoder().decode(bytes.slice(20,len+20)))
if(u(0)!==0x46546c67||u(4)!==2||u(8)!==bytes.length||u(20+len)!==bytes.length-28-len)throw Error('header')
const g=new THREE.BufferGeometry(),stride=json.bufferViews[0].byteStride/4
const data=new THREE.InterleavedBuffer(new Float32Array(bytes.buffer,28+len),stride)
for(const [i,key] of ['position','normal','color'].entries()){
 const a=json.accessors[i]
 if(a.count!==data.count)throw Error('count')
 g.setAttribute(key,new THREE.InterleavedBufferAttribute(data,3,a.byteOffset/4))
}
const r=new THREE.WebGLRenderer({antialias:true}),s=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,80)
r.setSize(800,800);document.body.appendChild(r.domElement)
s.background=new THREE.Color(0xa9bfd0)
const light=new THREE.DirectionalLight(0xffddbb,2.7);light.position.set(6,10,5)
s.add(light,new THREE.HemisphereLight(0xfff4ea,0x999999,1.5),new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.87,side:THREE.DoubleSide})))
camera.position.set(6,5.5,19);camera.lookAt(0,5.4,0)
r.render(s,camera);document.title='PASS '+r.info.render.triangles
</script>
"@
Set-Content "$temp/preview.html" $page -Encoding UTF8
$url=([uri]"$temp\preview.html").AbsoluteUri
$ErrorActionPreference='Continue'
& 'C:/Program Files/Google/Chrome/Application/chrome.exe' --disable-logging --headless=new --no-first-run "--user-data-dir=$temp\profile" --window-size=800,800 "--screenshot=$root\docs\arvore.png" --dump-dom $url 2>"$temp\chrome.log" | ForEach-Object {if($_ -match '<title>PASS (\d+)</title>'){"Triangles $($Matches[1])"}}

