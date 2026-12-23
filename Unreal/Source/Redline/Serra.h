#pragma once
#include <cmath>
#include <array>
#include <algorithm>

namespace Costa {
constexpr double Tau=6.283185307179586;
constexpr int Length=3200;
struct Frame {double x,y,z,yaw,pitch,bank;};
struct Road {
 std::array<Frame,Length+1> samples{};
 static double yaw(double s){
  const double t=s*Tau/Length;
  return t+.36*std::sin(4*t)+.16*std::sin(8*t);
 }
 static double elevation(double s){
  const double t=s*Tau/Length;
  return 13*std::sin(2*t)+2*std::sin(6*t);
 }
 static double curvature(double s){
  const double t=s*Tau/Length;
  return (1+1.44*std::cos(4*t)+1.28*std::cos(8*t))*Tau/Length;
 }
 static double crossfall(double s){return .065*std::tanh(curvature(s)*225.);}
 static double height(double s,double offset){return elevation(s)-offset*crossfall(s);}
 static double grade(double s,double offset){
  return (height(s+.73,offset)-height(s-.73,offset))/(1.46*(1-curvature(s)*offset));
 }
 Road(){
  for(int i=1;i<=Length;++i){
   auto& a=samples[i-1];
   double angle=yaw(i-.5);
   samples[i]={a.x+std::cos(angle),a.y+std::sin(angle),elevation(i),0,0,0};
  }
 }
 Frame at(double s,double offset=0)const{
  s-=Length*std::floor(s/Length);
  int i=std::min(int(s),Length-1);
  auto& a=samples[i];auto& b=samples[i+1];
  double u=s-i,h=yaw(s);
  return {a.x+(b.x-a.x)*u-offset*std::sin(h),
          a.y+(b.y-a.y)*u+offset*std::cos(h),
          height(s,offset),h,std::atan(grade(s,offset)),std::atan(crossfall(s))};
 }
};
inline double throttleDemand(double pressure){
 const double u=std::clamp((pressure-.015)/.985,0.,1.);
 return u*(.86+.14*u+.12*(1-u)*(1-u)*(1-u));
}
inline double torqueFraction(double ratio){
 constexpr double samples[]={.79,.82,.86,.90,.935,.962,.992,1.025,1.035,.995,.91};
 const double val=std::clamp(ratio,0.,1.)*10;
 const int i=std::min(9,int(val));
 const auto slope=[&](int k){
  if(!k)return samples[1]-samples[0];
  if(k==10)return samples[10]-samples[9];
  const double l=samples[k]-samples[k-1],r=samples[k+1]-samples[k];
  return l*r>0?2*l*r/(l+r):0.;
 };
 const double t=val-i,s=1-t;
 return samples[i]*s*s*(1+2*t)+samples[i+1]*t*t*(1+2*s)+s*t*(s*slope(i)-t*slope(i+1));
}
struct Rider {
 struct Descent {double duration=0,time=0,start=0,v=0,end=0;} descent;
 double pressure=0,bodyLean=0,bodyRate=0,bar=0,counterForce=0,frontLoad=.51,lateralForce=0,steer=0,rollRate=0;
 static double pavement(double at){
  return .0028*std::sin(1.76*at)+.0015*std::sin(4.13*at)+.0008*std::sin(8.91*at);
 }
 void pitchStep(double dt,double vertical){
  const int direction=lift>0?1:lift<0?-1:trick;
  if(!direction)return;
  if(direction==trick){
   descent={};
   const double amount=std::clamp((std::abs(vertical)-.32)/.68,0.,1.);
   const double braking=std::clamp((pressure-.18)/.5,0.,1.);
   const double goal=trick>0?.20+.68*amount:-(.16+.48*amount)*(.38+.62*braking);
   rate+=dt*((goal-lift)*81-15.84*rate);
   lift+=dt*rate;
  }else{
   auto& d=descent;
   if(!d.duration){
    d.duration=.16+.385*std::sqrt(std::abs(lift)/.88);
    double slope=std::abs(lift)/d.duration;
    d.start=lift;d.v=direction*std::clamp(direction*rate,-2*slope,slope);
    d.end=-direction*std::min(.21,slope);
   }
   d.time+=dt;
   const double u=std::min(1.,d.time/d.duration),v=1-u;
   lift=d.start*v*v*(1+2*u)+d.duration*u*v*(v*d.v-u*d.end);
   rate=-6*d.start*u*v/d.duration+v*(1-3*u)*d.v+u*(3*u-2)*d.end;
  }
  if(lift*direction<=0){
   if(direction>0)forkRate+=std::abs(rate)*.424;
   else shockRate+=std::abs(rate)*.376;
   lift=rate=0;descent={};
  }
 }
 double s=0,x=0,speed=0,lean=0,lift=0,rate=0,side=0,gas=0;
 int trick=0,gear=1;
 double cut=0,rpm=1400,travel=0,fork=0,shock=0,forkRate=0,shockRate=0,weight=0;
 void step(double dt,double horizontal,double vertical,double throttle,double brake,bool freeRide=false,double roadGrade=0.){
  using std::clamp;
  const double requested=throttleDemand(throttle);
  const double recovery=clamp(-rollRate*std::copysign(1.,lean)/1.8,0.,1.);
  const double opening=19-(9-3*recovery)*clamp(std::abs(lean)/.65,0.,1.);
  gas+=(requested-gas)*(1-std::exp(-dt*(requested>gas?opening:29)));
  constexpr double limits[]={0,27,40,51,62,72,84};
  cut=std::max(0.,cut-dt);
  if(cut==0){
   if(gear<6&&speed>.95*limits[gear]){++gear;cut=.085;}
   else if(gear>1&&speed<.79*limits[gear-1]){--gear;cut=.085;}
  }
  const double ratio=speed/limits[gear];
  rpm=std::min(13500.,1400.+ratio*11800.);
  const double power=cut>0||ratio>=1?0:10.15*torqueFraction(ratio)*(1-.075*(gear-1));
  const double grade=freeRide?roadGrade:Road::grade(s,x);
  const double previous=speed;
  const double drag=.18+.00079*speed*speed+(1-gas)*clamp(speed/6.,0.,1.)*(.36+1.1*ratio);
  pressure+=(brake-pressure)*(1-std::exp(-27*dt));
  const double drive=lift<-.003?0:gas*power;
  const double braking=lift>.003?0:pressure*11.3;
  speed=clamp(speed+dt*(drive-braking-drag-9.81*std::sin(std::atan(grade))),0.,84.);
  travel+=.5*(previous+speed)*dt;
  const double load=clamp((previous-speed)/(10*dt),-1.,1.);
  const double rough=clamp(speed/4.,0.,1.);
  const double bankLoad=std::hypot(1.,lateralForce/9.81)-1.;
  const double normal=clamp(.51-.18*weight+.53*load*10./(1.46*9.81)+.92*(fork-shock)/1.46,.035,.965);
  frontLoad=lift>.003?0.:lift<-.003?1.:frontLoad+(normal-frontLoad)*(1-std::exp(-dt*24));
  const double front=lift>.003?-.046:load*.061-.012*weight+rough*pavement(s+.73)+.055*bankLoad*frontLoad;
  const double rear=lift<-.003?-.04:-load*.048+.011*weight+rough*pavement(s-.73)+.05*bankLoad*(1-frontLoad);
  forkRate+=dt*(361*(front-fork)-27*forkRate);
  shockRate+=dt*(303*(rear-shock)-25*shockRate);
  fork=clamp(fork+forkRate*dt,-.048,.092);
  shock=clamp(shock+shockRate*dt,-.042,.078);
  const bool intent=std::abs(vertical)>(trick?.32:.49)&&std::abs(vertical)>std::abs(horizontal)*(trick?.65:1.12)&&speed>(trick?1:2);
  trick=intent?(vertical>0?(brake<.1?1:0):(brake>=(trick<0?.1:.2)?-1:0)):0;
  weight+=(trick-weight)*(1-std::exp(-dt*9));
  pitchStep(dt,vertical);
  const double dead=std::max(.1,.19*clamp((std::abs(vertical)-.35)/.45,0.,1.));
  double u=clamp((std::abs(horizontal)-dead)/(1-dead),0.,1.);
  const double edge=std::min(1.,u*10);
  u*=edge*(2-edge);
  const double blend=clamp((speed-4)/44.,0.,1.);
  const double shape=.15+.42*blend*blend*(3-2*blend);
  const double turn=std::copysign(u*(1-shape+shape*u*u),horizontal);
  const bool returning=turn*steer<=0||std::abs(turn)<std::abs(steer);
  const double pace=clamp((speed-9)/46.,0.,1.);
  steer+=(turn-steer)*(1-std::exp(-dt*(returning?42-6*pace:29-12*pace+4*clamp((10-speed)/6.,0.,1.))));
  const double curvature=freeRide?0.:Road::curvature(s)/(1-Road::curvature(s)*x);
  const double demand=curvature*speed*speed;
  const double bank=freeRide?0.:std::atan(Road::crossfall(s));
  const double follow=std::atan2(demand,9.81)-bank;
  const double maxLean=std::min(.82*clamp(speed/7.,0.,1.),std::atan(speed*speed*std::tan(.455)/(9.81*1.46)));
  const double target=clamp(follow+maxLean*steer*(1-.82*std::abs(lift)),-.91,.91);
  const double hz=clamp(17-.042*speed,13.,17.)+(returning?9:0)-pace*(returning?1:2.25);
  const double coupling=clamp((speed-9)/9.,0.,1.)*clamp(1.-std::abs(lift)*5.,0.,1.);
  const double angle=clamp(((target-lean)*1.65-rollRate*.036)*.091,-.071,.071)*coupling;
  const double impulse=-12.85*frontLoad*std::tanh(angle*13);
  counterForce=lift>.003?0.:counterForce+(impulse-counterForce)*(1.-std::exp(-dt*clamp(speed/.42,12.,65.)));
  rollRate+=dt*((target-lean)*hz*hz-1.82*hz*rollRate-counterForce*.59/.47);
  lean+=dt*rollRate;
  const double wheel=std::atan2(1.46*9.81*std::tan(lean),std::max(1.,speed*speed));
  bar+=(clamp(speed<1?.455*steer:wheel-angle,-.455,.455)-bar)*(1-std::exp(-dt*28));
  bodyRate+=dt*(144*(lean+.036*rollRate-bodyLean)-21*bodyRate);
  bodyLean=clamp(bodyLean+bodyRate*dt,-.91,.91);
  lateralForce=clamp(9.81*std::tan(lean+bank)+counterForce,-12.,12.);
  if(freeRide){s+=speed*dt;return;}
  const double lateral=lateralForce;
  const double neutral=1-clamp(std::abs(turn)/.19,0.,1.);
  const double damping=1.74+9.7*neutral*neutral+(turn*side<0?2.8:0);
  side+=dt*((lateral-demand)*clamp(speed/7.,0.,1.)-damping*side);
  side=clamp(side,-.55*speed,.55*speed);
  x=clamp(x+dt*side,-5.5,5.5);
  if(std::abs(x)>=5.5&&x*side>0)side=0;
  s+=std::sqrt(std::max(0.,speed*speed-side*side))*dt/((1-Road::curvature(s)*x)*std::hypot(1.,grade));
 }
};
}


