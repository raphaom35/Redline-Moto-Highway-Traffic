// GPS na Faria Lima: retorno por faixa quando o piloto passa direto e rota normal pela pista oposta.
function gpsTest(){
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 $('spStart').selectedIndex=14;start()
 makeAtlas();const q=b.sp,out=[]
 const hint=(x,s,yaw,goalS)=>{
  Object.assign(q,{x,s,yaw});q.goal={...nearestLink({x:1220,s:goalS}),label:'Destino'};q.route=null
  return guide(q)
 }
 // Passou direto: destino ficou para trás na pista de ida.
 let h=hint(1226,250,0,200)
 check(/Faça o retorno no cruzamento\s+30 m/.test(h),'passou direto '+h);out.push(h)
 h=hint(1226,200,0,150)
 check(/no cruzamento\s+80 m/.test(h),'retorno 80 '+h);out.push(h)
 // Pista oposta: o mesmo destino fica à frente, sem pedir retorno.
 h=hint(1214,250,Math.PI,200)
 check(!/retorno/i.test(h)&&/Destino/.test(h),'pista oposta '+h);out.push(h)
 // Destino à frente na mesma pista.
 h=hint(1226,150,0,200)
 check(!/retorno/i.test(h),'à frente '+h);out.push(h)
 // Sentido oposto: o próximo cruzamento é o anterior em s.
 h=hint(1214,200,Math.PI,260)
 check(/no cruzamento\s+90 m/.test(h),'retorno sentido oposto '+h);out.push(h)
 // Fora do eixo com canteiro: o texto antigo continua.
 h=hint(856,200,0,150)
 check(/Faça o retorno\s/.test(h)&&!/cruzamento/.test(h)||!/retorno/i.test(h),'fora do eixo '+h);out.push(h)
 return out
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(gpsTest())}catch(e){document.title='FAIL '+e.message}})
