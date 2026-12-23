$ErrorActionPreference='Stop'
$root=Resolve-Path "$PSScriptRoot/../.."
$bytes=[IO.File]::ReadAllBytes("$root/McLaren Elva/McLaren Elva.glb")
$n=[BitConverter]::ToInt32($bytes,12)
$g=[Text.Encoding]::UTF8.GetString($bytes,20,$n)|ConvertFrom-Json
Add-Type -TypeDefinition @"
using System;
using System.IO;
using System.Collections.Generic;
public class ElvaPreview {
 MemoryStream data=new MemoryStream();
 public void Add(byte[] b,int pos,int count,int ind,int size,int mat){
  var map=new Dictionary<long,int>();
  var vertices=new List<short>();
  var remap=new int[count];
  for(int i=0;i<count;i++){
   int at=pos+i*12;
   double x=BitConverter.ToSingle(b,at),y=BitConverter.ToSingle(b,at+4),z=BitConverter.ToSingle(b,at+8);
   int scale=(mat==7||mat==4||mat==0||mat==9)?235:105;
   long key=(((long)Math.Round(x*scale)+500)*1024+(long)Math.Round(y*scale)+500)*1024+(long)Math.Round(z*scale)+500;
   int id;
   if(!map.TryGetValue(key,out id)){
    id=map.Count;map.Add(key,id);
    foreach(double f in new double[]{-x,y,-z})vertices.Add((short)Math.Round(f*10000));
   }
   remap[i]=id;
  }
  var tri=new List<ushort>();
  for(int i=0;i<size;i+=3){
   int a=remap[BitConverter.ToUInt16(b,ind+2*i)],c=remap[BitConverter.ToUInt16(b,ind+2*i+2)],d=remap[BitConverter.ToUInt16(b,ind+2*i+4)];
   if(a==c||a==d||c==d)continue;
   tri.Add((ushort)a);tri.Add((ushort)c);tri.Add((ushort)d);
  }
  if(tri.Count==0)return;
  var w=new BinaryWriter(data);
  w.Write(count==20355?8:mat);w.Write(map.Count);w.Write(tri.Count);
  foreach(short v in vertices)w.Write(v);
  foreach(ushort v in tri)w.Write(v);
 }
 public string Encode(){return Convert.ToBase64String(data.ToArray());}
}
"@
$m=New-Object ElvaPreview
foreach($p in $g.meshes[0].primitives){
 $a=$g.accessors[$p.attributes.POSITION]
 $i=$g.accessors[$p.indices]
 if($a.componentType -ne 5126 -or $i.componentType -ne 5123){throw 'Unexpected GLB layout'}
 $m.Add($bytes,($n+28+$g.bufferViews[$a.bufferView].byteOffset+$a.byteOffset),$a.count,($n+28+$g.bufferViews[$i.bufferView].byteOffset+$i.byteOffset),$i.count,$p.material)
}
[IO.File]::WriteAllText("$root/src/elva-local.js","window.localElva='"+$m.Encode()+"'")
(Get-Item "$root/src/elva-local.js").Length
