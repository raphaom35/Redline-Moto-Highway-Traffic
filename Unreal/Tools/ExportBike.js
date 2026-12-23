// Export the original Three.js bike in local articulated pieces. Metres become UE centimetres.
function encodeRaio(){
 const model=buildRaio(0xff421e,false,true)
 const groups=['Chassis','Front','Rear','Fork','Swing','Rider','Helmet']
 const sections=new Map(),up=new T.Vector3(0,1,0)
 function append(id,mesh,i,base){
  const m=new T.Matrix4(),tint=new T.Color(1,1,1)
  if(mesh.isInstancedMesh){
   mesh.getMatrixAt(i,m)
   if(mesh.instanceColor)mesh.getColorAt(i,tint)
  }
  mesh.updateMatrix()
  m.premultiply(mesh.matrix)
  if(base)m.premultiply(base)
  if(mesh.material.color)tint.multiply(mesh.material.color)
  const code=tint.getHex(),key=id*16777216+code
  if(!sections.has(key))sections.set(key,{id,code,points:[],indices:[]})
  const {points,indices}=sections.get(key),start=points.length/6
  const g=mesh.geometry,N=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3()
  for(let j=0;j<g.attributes.position.count;j++){
   v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(m)
   points.push(-v.z*100,v.x*100,v.y*100)
   v.fromBufferAttribute(g.attributes.normal,j).applyNormalMatrix(N)
   if(v.lengthSq()<.1)v.set(0,1,0)
   points.push(-v.z,v.x,v.y)
  }
  for(let j=0;j<(g.index?.count||g.attributes.position.count);j++)indices.push(start+(g.index?g.index.getX(j):j))
 }
 groups.forEach((name,id)=>{
  const group=model.getObjectByName(name)
  for(const mesh of group.children)if(mesh.isMesh&&mesh.name!=='Limbs'){
   for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++)append(id,mesh,i)
  }
 })
 const limbs=model.getObjectByName('Limbs')
 limbs.userData.joints.forEach(({shoulder,elbow,hand,hip,knee,foot},side)=>{
  const vectors=[[shoulder,elbow],[elbow,hand],[hip,knee],[knee,foot]]
  const category=[0,1,1,-1,0,1,-1,...Array(8).fill(-1),0,0,2,2,3,3,3,3,-1,3,-1,-1,3,2,2,2,2,0,0,1,3,3,3,3,3]
  if(category.length*2!==limbs.count)throw Error('Limb layout changed')
  category.forEach((kind,j)=>{
   let base=null,id=0
   if(kind>=0){
    id=7+side*4+kind
    const [a,b]=vectors[kind],delta=b.clone().sub(a)
    const rotation=new T.Quaternion().setFromUnitVectors(up,delta.clone().normalize())
    base=new T.Matrix4().compose(a,rotation,new T.Vector3(1,delta.length(),1)).invert()
   }
   append(id,limbs,side*category.length+j,base)
  })
 })
 const total=8+Array.from(sections.values()).reduce((n,s)=>n+16+s.points.length*4+s.indices.length*4,0)
 const buffer=new ArrayBuffer(total),bytes=new Uint8Array(buffer)
 const u32=new Uint32Array(buffer),f32=new Float32Array(buffer)
 let k=0;u32[k++]=0x314f4952;u32[k++]=sections.size
 for(const s of sections.values()){
  u32[k++]=s.id;u32[k++]=s.code;u32[k++]=s.points.length/6;u32[k++]=s.indices.length
  f32.set(s.points,k);k+=s.points.length
  u32.set(s.indices,k);k+=s.indices.length
 }
 let text=''
 for(let i=0;i<bytes.length;i+=24576)text+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
 document.body.textContent='RAIO_BEGIN'+text+'RAIO_END'
 document.title='Raio '+sections.size+' parts '+bytes.length+' bytes'
}
encodeRaio()
