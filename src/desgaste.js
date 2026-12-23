'use strict'
// Original linear mask. 16 m wide, 80 m long, neutral at 128.
// Red modulates albedo, green roughness, blue is the tar repair mask.
function roadWear(){
 const canvas=document.createElement('canvas')
 const width=canvas.width=1024,height=canvas.height=4096
 const g=canvas.getContext('2d')
 let seed=3865
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 g.fillStyle='#808000';g.fillRect(0,0,width,height)
 // Tile across both ends. Keep longitudinal streaks in the wheel paths.
 for(let lane=-1;lane<=1;lane++){
  const center=512+lane*3.72*64
  for(const side of [-1,1]){
   for(let n=0;n<65;n++){
    const x=center+side*52+(random()+random()-1)*29
    const y=random()*height,w=.5+random()*6,h=40+random()*860
    g.fillStyle=n%4?'rgba(34,48,0,.033)':'rgba(241,154,0,.04)'
    for(const dy of [-height,0,height]){
     g.beginPath();g.ellipse(x,y+dy,w,h,.005*Math.sin(n),0,Math.PI*2);g.fill()
    }
   }
  }
 }
 function trace(x,y,a,n,r,branch){
  g.beginPath();g.moveTo(x,y)
  const forks=[]
  for(let k=0;k<n;k++){
   const dir=a+1.6*(random()-.5)
   x+=Math.cos(dir)*(random()*6+1);y+=Math.sin(dir)*(random()*6+1)
   if(y<4||y>height-4)break
   g.lineTo(x,y)
   if(branch&&random()<.038)forks.push([x,y,a+(random()<.5?-1:1)*1.07])
  }
  g.lineWidth=r*2.2;g.strokeStyle='rgba(86,93,102,.37)';g.stroke()
  g.lineWidth=r;g.strokeStyle='rgba(41,66,220,.81)';g.stroke()
  for(const args of forks)trace(...args,8+random()*20,r*.42,false)
 }
 for(let j=0;j<42;j++){
  const x=64+random()*896,y=120+random()*(height-380)
  trace(x,y,j%3?Math.PI/2:.07,8+random()*64,.6+random()*1.85,true)
 }
 for(const sign of [-1,1]){
  for(let i=0;i<6900;i++){
   const x=512+sign*(363+random()**.43*127),y=random()*height
   g.fillStyle=i%3?'rgba(212,185,0,.47)':'rgba(34,125,0,.55)'
   g.fillRect(x,y,.3+random()*3,.3+random()*3)
  }
 }
 return canvas
}
