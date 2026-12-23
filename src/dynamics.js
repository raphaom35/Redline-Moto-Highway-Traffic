'use strict'
// SI units. Wheel speeds are measured at the tread (m/s); forces divided by total mass.
function newDynamics(){
 return {fork:0,shock:0,forkRate:0,shockRate:0,lift:0,liftRate:0,weight:0,landing:0,throttle:0,pressure:0,rollRate:0,loss:0,frontSpeed:0,rearSpeed:0,
         frontTravel:0,rearTravel:0,frontSlip:0,rearSlip:0,bar:0,counterForce:0,frontLoad:.51,lateral:0,steer:0,accel:0,gesture:0,assisted:false,
         descent:null,bodyLean:0,bodyRate:0}
}
function stickTrick(x,y,front,rear,dead){
 // Require a deliberate vertical gesture, then allow steering corrections.
 const threshold=b.gesture ? .32 : .49
 const vertical=Math.abs(y)>Math.max(dead,threshold,Math.abs(x)*(b.gesture ? .65 : 1.12))
 const moving=b.v>(b.gesture?1:2)
 if(!vertical||!moving)return 0
 if(y>0)return front<.1&&rear<.1?1:0
 return front>=(b.gesture<0 ? .10 : .20)?-1:0
}
function stickResponse(axis,dead,sensitivity,speed){
 const raw=clamp((Math.abs(axis)-dead)/(1-dead))
 // Match both slope and value at the edge of the soft centre.
 const t=Math.min(1,raw*10),x=raw*t*(2-t)
 // Preserve full lock. Higher speeds leave more thumb travel for small corrections.
 const curve=.15+.42*T.MathUtils.smoothstep(speed,4,48)
 const shaped=x*(1-curve+curve*x*x)
 return Math.sign(axis)*shaped*sensitivity/(1+(sensitivity-1)*shaped)
}
// Both axles traverse the same profile, sampled in metres instead of time.
function pavement(s){
 return .0028*Math.sin(1.76*s)+.0015*Math.sin(4.13*s)+.0008*Math.sin(8.91*s)
}
function suspensionStep(dt,upgrade,wheelbase){
 const load=clamp(-b.accel/10,-1,1)
 const s=b.d+b.origin+.73,rough=clamp(b.v/4)*(Math.abs(b.x)>5.7?2.6:1)
 // In a banked turn both suspension units carry increased resultant force.
 const corner=Math.hypot(1,b.lateral/9.81)-1
 const front=b.lift>.003?-.046:load*.061-.012*b.weight+rough*pavement(s)+.055*corner*b.frontLoad
 const rear=b.lift<-.003?-.04:-load*.048+.011*b.weight+rough*pavement(s-wheelbase)+.05*corner*(1-b.frontLoad)
 const k=19+upgrade*2
 // Stronger rebound control and progressive bump stops near the travel limits.
 const damping=rate=>1.31+.17*upgrade+.32*T.MathUtils.smoothstep(-rate,0,.12)
 const bump=(x,limit)=>.024*clamp((x-limit*.78)/(.22*limit))**2
 b.forkRate+=dt*(k*k*(front-b.fork-bump(b.fork,.092))-k*damping(b.forkRate)*b.forkRate)
 b.shockRate+=dt*(.84*k*k*(rear-b.shock-bump(b.shock,.078))-.93*k*damping(b.shockRate)*b.shockRate)
 b.fork=clamp(b.fork+b.forkRate*dt,-.048,.092)
 b.shock=clamp(b.shock+b.shockRate*dt,-.042,.078)
 b.pitch=Math.atan2(b.fork-b.shock,wheelbase)
}
function assistedPitch(dt,direction){
 if(b.gesture===direction){
  b.descent=null
  const amount=clamp((Math.abs(pad?.axes[1]||0)-.32)/.68)
  const braking=clamp((b.pressure-.18)/.5)
  const goal=direction>0 ? .20+.68*amount : -(.16+.48*amount)*(.38+.62*braking)
  b.liftRate+=dt*((goal-b.lift)*81-15.84*b.liftRate)
  b.lift+=b.liftRate*dt
  return
 }
 // Cubic Hermite descent. Match initial velocity, then settle onto the tyre.
 if(!b.descent){
  const time=.16+.385*Math.sqrt(Math.abs(b.lift)/.88)
  const slope=Math.abs(b.lift)/time
  b.descent={time,t:0,start:b.lift,v:direction*clamp(direction*b.liftRate,-2*slope,slope),end:-direction*Math.min(.21,slope)}
 }
 const d=b.descent,u=clamp((d.t+=dt)/d.time),v=1-u
 b.lift=d.start*v*v*(1+2*u)+d.time*u*v*(v*d.v-u*d.end)
 b.liftRate=-6*d.start*u*v/d.time+v*(1-3*u)*d.v+u*(3*u-2)*d.end
}
function tireForce(slip,limit){
 const u=Math.abs(slip)
 return limit*Math.sign(slip)*Math.tanh(u*23)*(1-.24*clamp((u-.115)*2.9))
}
// Modest response near closed throttle. Full trigger still requests full torque.
function throttleDemand(pressure){
 const u=clamp((pressure-.015)/.985)
 return u*(.86+.14*u+.12*(1-u)**3)
}
const torqueSamples=[.79,.82,.86,.90,.935,.962,.992,1.025,1.035,.995,.91]
// Harmonic-mean slopes prevent overshoot at peak torque.
const torqueSlopes=torqueSamples.map((q,i,a)=>{
 if(!i)return a[1]-q
 if(i===a.length-1)return q-a[i-1]
 const l=q-a[i-1],r=a[i+1]-q
 return l*r>0?2*l*r/(l+r):0
})
function torqueFraction(ratio){
 const x=clamp(ratio)*10,i=Math.min(9,Math.floor(x))
 const t=x-i,s=1-t
 return torqueSamples[i]*s*s*(1+2*t)+torqueSamples[i+1]*t*t*(1+2*s)
       +s*t*(s*torqueSlopes[i]-t*torqueSlopes[i+1])
}
function integrateBike(dt,turn,gas,front,rear,level){
 const g=9.81,model=save.model,suspension=upgrades(2)
 const distance=b.d+b.origin
 const wheelbase=model===4?1.69:1.46
 const grade=b.sp?spGrade(b.sp):(rise(distance+.73)-rise(distance+.73-wheelbase))/wheelbase
 const curve=b.sp?0:pathX(distance+1)-2*pathX(distance)+pathX(distance-1)
 const grip=(1-.34*wet)*(1+.077*upgrades(0))*(Math.abs(b.x)>5.7?.82:1)
 const mu=[1.15,1.23,1.31,1.12,1.09][model]*grip
 const tcs=checked('tc'),abs=checked('abs')
 const requested=throttleDemand(gas)
 // Shorter pickup upright. With lateral load, feed in torque more gradually.
 const corner=clamp(Math.abs(b.lean)/.65)
 const pickingUp=clamp(-b.rollRate*Math.sign(b.lean)/1.8)
 const opening=19-(9-3*pickingUp)*corner-3*wet
 b.throttle+=(requested-b.throttle)*(1-Math.exp(-dt*(requested>b.throttle?opening:29)))
 b.pressure+=(front-b.pressure)*(1-Math.exp(-dt*27))
 // A damped roll response with low-speed balance and progressive steering.
 const returning=turn*b.lean<=0||Math.abs(turn)<Math.abs(b.steer)
 const pace=clamp((b.v-9)/46)
 // Preserve small corrections but limit how quickly the rider can reverse full lock.
 const unwind=T.MathUtils.smoothstep(b.v,4,18)
 const steerRate=b.sp?(returning?24-4*pace-3*unwind:16-6*pace-1.5*unwind):returning?42-6*pace:29-12*pace+4*clamp((10-b.v)/6)
 const change=(turn-b.steer)*(1-Math.exp(-dt*steerRate))
 const slew=dt*(10-4*pace)
 b.steer+=b.sp?clamp(change,-slew,slew):change
 const shiftWeight=b.gesture||clamp(input(11)-input(12),-1,1)
 b.weight+=(shiftWeight-b.weight)*(1-Math.exp(-dt*9))
 // At walking pace the steering lock, rather than lean, limits turn radius.
 const lock=[.54,.48,.455,.565,.48][model]
 const geometric=Math.atan(b.v*b.v*Math.tan(lock)/(g*wheelbase))
 const safeBank=level===2?.91:Math.atan(mu*(level===0?.86:.955))
 const maxLean=Math.min([.70,.82,.91][level]*clamp(b.v/7),geometric,safeBank)*clamp(1-Math.abs(b.lift)*.88,.25,1)
 // Assisted modes follow the road tangent. The stick commands additional lateral force.
 const follow=level===2?0:clamp(curve*b.v*b.v*(level===0?.28:.42),-mu*g*.51,mu*g*.51)*clamp(1-Math.abs(b.lift)*1.9)
 const target=clamp(Math.atan(follow/g)+maxLean*b.steer,-maxLean,maxLean)
 const rollHz=clamp(17-.042*b.v,13,17)+suspension+(returning?9:0)-pace*(returning?1:2.25)
 // Reduced single-track model. The front contact force acts below the
 // centre of mass. Its transient moves the bike outward and rolls it inward.
 const error=target-b.lean,unloaded=b.lift>.003
 const normal=clamp(.51-.18*b.weight-.53*b.accel/(wheelbase*g)+.92*b.pitch,.035,.965)
 b.frontLoad=unloaded?0:b.lift<-.003?1:b.frontLoad+(normal-b.frontLoad)*(1-Math.exp(-dt*24))
 const load=b.frontLoad
 const coupling=clamp((b.v-9)/9)*clamp(1-Math.abs(b.lift)*5)
 const steerMoment=clamp(error*1.65-b.rollRate*.036,-1,1)
 const steerAngle=clamp(steerMoment*.091,-.071,.071)*coupling
 const lateralGrip=mu*g*load
 const impulse=-lateralGrip*Math.tanh(steerAngle*13)
 b.counterForce=unloaded?0:b.counterForce+(impulse-b.counterForce)*(1-Math.exp(-dt*clamp(b.v/.42,12,65)))
 const rollTorque=-b.counterForce*.59/.47
 b.rollRate+=dt*(error*rollHz**2-1.82*rollHz*b.rollRate+rollTorque)
 b.lean+=dt*b.rollRate
 b.bodyRate+=dt*(144*(b.lean+.036*b.rollRate-b.bodyLean)-21*b.bodyRate)
 b.bodyLean=clamp(b.bodyLean+b.bodyRate*dt,-.91,.91)
 const equilibrium=g*Math.tan(b.lean)
 const demand=equilibrium+b.counterForce
 const balance=Math.atan2(wheelbase*equilibrium,Math.max(1,b.v*b.v))
 const direct=b.sp?1-T.MathUtils.smoothstep(b.v,2.5,6.5):+(b.v<1)
 const barTarget=clamp(direct*lock*b.steer+(1-direct)*(balance-steerAngle),-lock,lock)
 b.bar+=(barTarget-b.bar)*(1-Math.exp(-dt*28))
 const capacity=Math.sqrt(Math.max(.02,(mu*g)**2-demand**2))
 const frontCap=capacity*load,rearCap=capacity*(1-load)
 const vmax=[48,76,81,68,61][model]*(1+.06*upgrades(3))
 const ratio=Math.max(b.v,b.rearSpeed*.95)/limits[b.g]*81/vmax
 b.rpm=Math.min(13500,1400+ratio*11800)
 if(!checked('manual')&&b.cut<=0){
  if(ratio>.95)shift(1)
  else if(b.g>1&&b.v<limits[b.g-1]*vmax/81*.79)shift(-1)
 }
 const strength=[5.4,9.7,10.15,7.6,6.8][model]*(1+.09*upgrades(3))
 const condition=b.sp?(b.sp.tank<=0?.36:1)*(1-.18*clamp((.4-b.sp.health)/.4)):1
 const engine=b.cut>0||ratio>=1?0:condition*b.throttle*strength*torqueFraction(ratio)*(1-.075*(b.g-1))
 const compression=b.cut>0?0:(1-b.throttle)*clamp(b.v/6)*(.36+1.1*ratio)*(1-.085*b.g)
 const edgeBrake=b.sp&&(b.v>3&&districtEdge(b.sp)<Math.max(4,b.v*b.v/13)||crossBrake(b.sp)||jkBrake(b.sp))
 const fb=Math.max(edgeBrake?.86:0,b.pressure)*(9.8+upgrades(1)+Math.max(0,-b.weight)*1.75),rb=rear*4.65+compression
 b.absActive=abs&&b.v>1&&(fb>frontCap||rb>rearCap)
 b.tcActive=tcs&&engine>rearCap
 b.rearBrake=Math.max(rear,edgeBrake?.86:0)
 const brakeF=abs&&frontCap>0?Math.min(fb,frontCap*.96):fb
 const brakeR=abs&&rearCap>0?Math.min(rb,rearCap*.96):rb
 const drive=edgeBrake?0:tcs?Math.min(engine,rearCap*.98):engine
 // Small wheel integration steps keep the steep slip curve stable around zero.
 const steps=Math.ceil(dt/.00024),h=dt/steps
 const previousSpeed=b.v
 for(let i=0;i<steps;i++){
  const denom=Math.max(3,b.v)
  b.frontSlip=(b.frontSpeed-b.v)/denom
  b.rearSlip=(b.rearSpeed-b.v)/denom
  const f=tireForce(b.frontSlip,frontCap),r=tireForce(b.rearSlip,rearCap)
  b.frontSpeed=Math.max(0,b.frontSpeed+h*(-brakeF-f)/.036)
  b.rearSpeed=clamp(b.rearSpeed+h*(drive-brakeR-r)/.052,0,limits[b.g]*vmax/81*1.15)
  const drag=.18+(.00071+.00019*(1-clamp(b.v/58)))*b.v*b.v
  b.v=Math.max(0,b.v+h*(f+r-drag-g*grade))
  b.d+=b.v*h
  b.frontTravel+=b.frontSpeed*h;b.rearTravel+=b.rearSpeed*h
 }
 b.accel=(b.v-previousSpeed)/dt
 // Pitch torque about the loaded axle. Moving the rider shifts the combined centre of mass.
 const wheelie=b.weight>.2&&b.throttle>.42&&b.v>2&&b.g<=3
 const stoppie=b.weight<-.2&&b.pressure>.48&&b.v>3
 const direction=Math.sign(b.lift)||b.gesture||(wheelie?1:stoppie?-1:0)
 if(direction){
  const angle=Math.abs(b.lift),height=.715,arm=.73-direction*.29*b.weight
  const moment=direction*b.accel*(height*Math.cos(angle)+arm*Math.sin(angle))
             -g*(arm*Math.cos(angle)-height*Math.sin(angle))
  const limit=direction>0?1.09:.83
  const desired=limit*(direction>0?.33+.35*b.throttle:.30+.34*b.pressure)
  const balancing=level===2?0:Math.max(0,angle-desired*.72)*(level===0?61:47)
    +Math.max(0,direction*b.liftRate)*clamp(angle/desired)*3.8
  const recover=direction>0?!wheelie:!stoppie
  const torque=recover?Math.min(-4,moment)-rear*6:moment-balancing
  if(b.gesture===direction)b.assisted=true
  if(b.assisted){
   assistedPitch(dt,direction)
  }else{
   b.liftRate+=(direction*torque/1.04-b.liftRate*(level===2?2.8:4.7))*dt
   b.lift+=b.liftRate*dt
  }
  if(direction*b.lift<=0){
   b.descent=null
   b.assisted=false
   b.landing=Math.min(1,Math.abs(b.liftRate)*.4)
   if(direction>0)b.forkRate+=b.landing*1.06
   else b.shockRate+=b.landing*.94
   b.lift=b.liftRate=0
  }else if(Math.abs(b.lift)>limit){
   if(level===2){crash(direction>0?'Grau • excesso de inclinação':'RL • excesso de frenagem');return}
   b.lift=limit*direction;b.liftRate=0
  }
 }
 b.landing*=Math.exp(-dt*8)
 suspensionStep(dt,suspension,wheelbase)
 const sliding=Math.max(load>0?Math.abs(b.frontSlip):0,load<1?Math.abs(b.rearSlip):0)
 const lateralLimit=mu*g*(1-.39*clamp(sliding*1.7))
 const lateral=clamp(demand,-lateralLimit,lateralLimit)
 b.lateral=lateral
 const cornerForce=level===2?curve*b.v*b.v*.65:follow
 const neutral=1-clamp(Math.abs(turn)/.19)
 const damping=[2.22,1.74,1.27][level]+neutral*neutral*[10.5,9.7,6.2][level]+(turn*b.side<0?2.8:0)
 b.side+=dt*(lateral-damping*b.side-cornerForce)
 b.side=clamp(b.side,-.58*b.v,.58*b.v)
 if(b.sp)spDrive(dt,lateral,level,turn)
 else b.x+=b.side*dt
 if(state==='fall')return
 const unstable=b.v>4&&(Math.abs(demand)>lateralLimit*1.04||
   (level===2&&load>0&&b.frontSlip<-.65&&Math.abs(b.lean)>.13))
 b.loss=Math.max(0,b.loss+(unstable?dt:-2*dt))
 if(Math.abs(b.x)>7.2||level&&b.loss>(level===1?.34:.17)){
  vibrate(.9,380);crash(Math.abs(b.x)>7.2?'Impacto na proteção':'Perda de aderência')
 }
}
