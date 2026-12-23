$ErrorActionPreference='Stop'
$id=(Get-PnpDevice -PresentOnly | Where-Object InstanceId -like 'HID\{00001124*VID&0002054C_PID&0CE6*' | Select-Object -First 1).InstanceId
if(!$id){throw 'DualSense Bluetooth indisponivel'}
$path='\\?\'+$id.Replace('\','#')+'#{4d1e55b2-f16f-11cf-88cb-001111000030}'
Add-Type -TypeDefinition @"
using System;
using System.IO;
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;
public class TestPad {
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
 static extern SafeFileHandle CreateFile(string path,uint access,uint share,IntPtr sec,uint create,uint flags,IntPtr template);
 static void Send(FileStream f,bool on){
  byte[] r=new byte[78];r[0]=49;r[2]=16;r[3]=15;r[4]=(byte)(on?4:8);
  if(on){r[5]=65;r[6]=48;r[48]=100;r[49]=220;}
  foreach(int i in new[]{13,24}){r[i]=(byte)(on?1:5);if(on){r[i+1]=50;r[i+2]=48;}}
  uint crc=0xffffffff;
  for(int n=-1;n<74;n++){
   crc^=(uint)(n<0?162:r[n]);
   for(int j=0;j<8;j++)crc=(crc>>1)^((crc&1)==1?0xedb88320u:0u);
  }
  BitConverter.GetBytes(~crc).CopyTo(r,74);f.Write(r,0,r.Length);f.Flush();
  Console.WriteLine(on?"Efeitos enviados":"Desligamento enviado");
 }
 public static void Run(string path){
  using(var h=CreateFile(path,0xc0000000,3,IntPtr.Zero,3,0x40000000,IntPtr.Zero)){
   if(h.IsInvalid)throw new System.ComponentModel.Win32Exception(Marshal.GetLastWin32Error());
   using(var f=new FileStream(h,FileAccess.ReadWrite,1,true)){
    byte[] b=new byte[78];int count=0,l=0,r=0,min=255,max=0;
    var timer=System.Diagnostics.Stopwatch.StartNew();
    bool sent=false;
    try{
     while(timer.ElapsedMilliseconds<5000){
      var t=f.ReadAsync(b,0,78);if(!t.Wait(900))break;
      if(t.Result<10||(b[0]!=49&&b[0]!=1))continue;
      count++;int x=b[b[0]==49?2:1];min=Math.Min(min,x);max=Math.Max(max,x);
      l=Math.Max(l,b[b[0]==49?6:8]);r=Math.Max(r,b[b[0]==49?7:9]);
      if(count==5){sent=true;Send(f,true);}
      if(sent&&timer.ElapsedMilliseconds>1100){Send(f,false);sent=false;}
     }
    }finally{if(sent)Send(f,false);}
    Console.WriteLine("Pacotes: {0}, ID: {1}, X: {2}-{3}, L2 max: {4}, R2 max: {5}",count,b[0],min,max,l,r);
   }
  }
 }
}
"@
[TestPad]::Run($path)
