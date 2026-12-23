#pragma once
#include "Serra.h"
#include <vector>

namespace Costa {
// Native coordinates in metres. Forward = s, right = x, up = h.
struct Paulista {
 static constexpr double avenues[]={-180,0,96,370};
 static constexpr double roads[]={0,188,440,708};
 double x=5.4,s=98,yaw=0;
 bool lower=false,express=false;
 static double center(double at){
  double u=std::sin(Tau*.5*std::clamp((at-60)/1100.,0.,1.));
  return 1000+32*u*u;
 }
 static double deck(double at){
  double t=std::clamp((235-std::abs(at-660))/175.,0.,1.);
  return 7.4*t*t*(3-2*t);
 }
 static double bend(double at){return std::atan2(center(at+1)-center(at-1),2.);}
 static double deckGrade(double at){return (deck(at+.73)-deck(at-.73))/1.46;}
 static bool access(double a,double d){
  return (a>=370&&a<=1230&&std::abs(d-708)<=10)||
   (d>=698&&d<=1012&&std::abs(a)<=10)||
   (d>=698&&d<=1180&&(std::abs(a-660)<=10||std::abs(a-1220)<=10))||
   (a>=650&&a<=1230&&std::abs(d-1170)<=10);
 }
 static bool north(double a,double d){
  if(d>=-510||d< -1410||a<240||a>1460)return false;
  if(d> -1190)return std::abs(a-1450)<=10;
  return std::abs(d+1200)<=10||std::abs(d+1400)<=10||
   std::abs(a-250)<=10||std::abs(a-850)<=10||std::abs(a-1450)<=10;
 }
 static double northDeck(double d){
  double t=std::clamp((90.-std::abs(d+1300))/90.,0.,1.);
  return 5.1*t*t*(3.-2.*t);
 }
 static double northSlope(double d){return (northDeck(d+.73)-northDeck(d-.73))/1.46;}
 static bool west(double a,double d){
  return a>380&&a<=1660&&std::abs(d)<=510&&(std::abs(d)<=10||
   std::abs(a-1450)<=10||std::abs(a-1650)<=10||(a>=1440&&std::abs(d)>=490));
 }
 static double bridge(double a){
  const double t=std::clamp((90.-std::abs(a-1550))/90.,0.,1.);
  return 4.2*t*t*(3.-2.*t);
 }
 static double ramp(double a){return (bridge(a+.73)-bridge(a-.73))/1.46;}
 static double floorAt(double at){
  double u=std::clamp(std::min((at+166)/126.,(356-at)/212.),0.,1.);
  return -7.6*u*u*(3-2*u);
 }
 static double slope(double at){return (floorAt(at+.73)-floorAt(at-.73))/1.46;}
 double grade()const{return s< -510?northSlope(s)*std::cos(yaw):(lower?slope(x):express?deckGrade(x):ramp(x))*std::sin(yaw);}
 Frame frame()const{return {s,x,s< -510?northDeck(s):lower?floorAt(x):express?deck(x):bridge(x),yaw,std::atan(grade()),0.};}
 bool inside()const{return lower&&x>=-40&&x<=144;}
 static bool surface(double a,double d){
  if(a< -190||a>380||d< -10||d>718)return false;
  for(double lane:avenues)if(std::abs(lane-a)<=10)return true;
  for(double lane:roads)if(std::abs(lane-d)<=10)return true;
  return false;
 }
 static bool aurora(double a,double d){
  if(d>=-10||d<=-1190)return false;
  if(a>=250&&a<=540&&d>=-640&&d<=-240)return true;
  if(a>=-10&&a<=860)for(int cross:{240,640,960})if(std::abs(d+cross)<=10)return true;
  return (std::abs(a)<=10&&d>=-970)||(std::abs(a-250)<=10&&d<=-230)||
   (std::abs(a-540)<=10&&d<=-230&&d>=-970)||std::abs(a-850)<=10;
 }
 bool move(double a,double d){
  if(aurora(a,d)||north(a,d)||west(a,d)){x=a;s=d;lower=express=false;return true;}
  if(express||a>380||d>718){
   const double offset=std::abs(d-center(a));
   if(express&&a>42&&a<1178&&offset<.58)return false;
   if(access(a,d)&&(!express||a<=10||a>=1210))express=false;
   else if(a>=-10&&a<=1230&&offset<=12.1&&(express||a<30||a>1190))express=true;
   else return false;
   x=a;s=d;lower=false;return true;
  }
  bool entrance=a>=-190&&a<=380&&std::abs(d-314)<=9.65;
  if(lower&&!entrance)return false;
  if(entrance&&(lower||x<=-169||x>=359))lower=a> -169&&a<359;
  else if(!surface(a,d))return false;
  x=a;s=d;return true;
 }
 void step(Rider& r,double dt,double turn,double vertical,double gas,double brake){
  r.step(dt,turn,vertical,gas,brake,true,grade());
  double ds=r.speed*dt/std::hypot(1.,grade());
  yaw+=dt*std::clamp(r.lateralForce/std::max(3.,r.speed),-1.56,1.56);
  const auto axis=std::round(yaw/(Tau/4))*(Tau/4);
  const bool follow=express&&std::abs(std::sin(axis))>.7;
  double error=axis-yaw-(follow?bend(x):0.);
  const double assist=(x>=250&&x<=540&&s>=-640&&s<=-240)?0.:std::clamp(1-3*std::abs(r.steer),0.,1.);
  if(std::abs(turn)<.12&&std::abs(error)<.23)yaw+=error*(1-std::exp(-ds*.48*assist));
  if(follow&&std::abs(error)<.23)yaw+=bend(x)-bend(x+ds*std::sin(yaw));
  if(!move(x+ds*std::sin(yaw),s+ds*std::cos(yaw))){
   yaw+=Tau*.5;
   r.speed=r.lean=r.rollRate=r.rate=r.lift=0;r.descent={};
  }
 }
};
enum class DistrictSurface {Paving,Edge,Paint,Yellow,Wall,Window,Roof,Lamp,Stripe,Grass,Lake,Tree,Trunk,Count};
struct DistrictBox {DistrictSurface finish;double s,x,h,length,width,height,roll,yaw;};
inline std::vector<DistrictBox> districtGeometry(){
 using M=DistrictSurface;
 std::vector<DistrictBox> out;
 auto box=[&](M m,double s,double x,double z,double l,double w,double h,double roll=0.,double yaw=0.){
  out.push_back({m,s,x,z,l,w,h,roll,yaw});
 };
 for(double x:Paulista::avenues){
  box(M::Paving,354,x,-.12,728,21,.24);
  for(int j=0;j<3;j++){
   double a=Paulista::roads[j]+11,b=Paulista::roads[j+1]-11;
   for(int side:{-1,1})for(double d=a+15;d<b-5;d+=32){
    if(std::abs(d-314)<21)continue;
    box(M::Roof,d,x+side*11.5,4.25,.16,.16,8.5);
    box(M::Roof,d,x+side*9.3,8.5,.17,4.6,.13);
    box(M::Lamp,d,x+side*7.15,8.37,.49,1.06,.12);
   }
   box(M::Yellow,(a+b)/2,x,.013,b-a,.24,.02);
   for(int side:{-1,1})for(double d=a+3;d<b-3;d+=8){
    if(std::abs(x)>110&&std::abs(d-314)<14)continue;
    box(M::Paint,d,x+side*3.7,.015,3.4,.14,.018);
   }
  }
 }
 for(double s:Paulista::roads)for(int j=0;j<3;j++){
  double a=Paulista::avenues[j]+10.5,b=Paulista::avenues[j+1]-10.5;
  box(M::Paving,s,(a+b)/2,-.12,21,b-a,.24);
  box(M::Yellow,s,(a+b)/2,.013,.24,b-a,.02);
  for(int side:{-1,1})for(double d=a+3;d<b-3;d+=8)box(M::Paint,s+side*3.7,d,.015,.14,3.4,.018);
 }
 for(int i=0;i<3;i++)for(int j=0;j<3;j++){
  double a=Paulista::avenues[i]+11,b=Paulista::avenues[i+1]-11;
  double c=Paulista::roads[j]+11,d=Paulista::roads[j+1]-11;
  for(double s=c+16;s<d-10;s+=33)for(double x=a+16;x<b-10;x+=33){
   if(std::abs(s-314)<29)continue;
   double height=16+std::fmod(s*7.1+x*2.7+700,58.);
   box(M::Edge,s,x,0,32,32,.24);
   box(M::Window,s,x,height*.5,25,24,height);
   for(double h=4;h<height;h+=4)box(M::Wall,s,x,h,25.5,24.4,.39);
   box(M::Roof,s,x,height,26,25,.65);
  }
 }
 for(int a=-169;a<359;a+=2){
  double x=a+1,h=Paulista::floorAt(x),roll=-std::atan(Paulista::slope(x));
  box(M::Paving,314,x,h-.119,21,(a==-169||a==357)?3.02:2.024,.24,roll);
  box(M::Yellow,314,x,h+.012,.25,2.03,.02,roll);
  for(int side:{-1,1}){
   box(M::Wall,314+side*10.32,x,h*.5-.32,.39,2.03,.46-h);
   box(M::Stripe,314+side*10,x,h+.87,.33,2.04,.27,roll);
   if(a%4==-1||a%4==3)box(M::Paint,314+side*4.6,x,h+.015,.14,2.035,.02,roll);
  }
 }
 box(M::Roof,314,52,-.74,21,184,.85);
 box(M::Grass,951,640,-.51,905,1590,.84);
 box(M::Lake,842,938,-.05,139,322,.22);
 box(M::Lake,907,524,-.05,102,137,.22);
 for(int i=0;i<30;i++)box(M::Paint,957,826,1+i*2,14-i*.427,14-i*.427,2);
 for(int i=0;i<240;i++){
  double s=728+(i*139)%460,x=32+(i*83)%1160;
  if(std::abs(s-Paulista::center(x))<21||std::abs(x-660)<21||s>1153||
     (x>740&&x<1120&&s<980)||(x>430&&x<610&&s<975))continue;
  double h=5.+i%9;
  box(M::Trunk,s,x,.28*h,.48,.48,h*.56);
  box(M::Tree,s,x,h*.78,h*.87,h*.86,h*.85);
 }
 box(M::Paving,865.5,0,-.12,295,21,.24);
 box(M::Paving,708,805.5,-.12,21,850,.24);
 for(int x:{660,1220})box(M::Paving,949.5,x,-.12,462,21,.24);
 box(M::Paving,1170,940,-.12,21,539,.24);
 for(int x=12;x<=1208;x+=4){
  const double s=Paulista::center(x),h=Paulista::deck(x),angle=-Paulista::bend(x),roll=-std::atan(Paulista::deckGrade(x));
  box(M::Paving,s,x,h-.12,25,4.07,.24,roll,angle);
  if(x>42&&x<1178)box(M::Edge,s,x,h+.34,.5,4.05,.7,roll,angle);
  for(int dir:{-1,1}){
   box(M::Edge,s+dir*12.47,x,h+.45,.34,4.1,.95,roll,angle);
   if(x>42&&x<1178)box(M::Yellow,s+dir*.71,x,h+.018,.13,4.04,.02,roll,angle);
   if(x%8==0)for(double offset:{4.38,8.16})box(M::Paint,s+dir*offset,x,h+.018,.13,3.5,.02,roll,angle);
   if(x%36==0){
    box(M::Roof,s+dir*12.56,x,h+5,.15,.15,10);
    box(M::Lamp,s+dir*10.5,x,h+10,4.42,.22,.13);
    if(h>2&&std::abs(x-660)>20)box(M::Wall,s+dir*7,x,h*.45,2.4,2.4,h);
   }
  }
 }
 for(int x=-38;x<144;x+=4)for(int side:{-1,1})box(M::Lamp,314+side*5.3,x,-1.33,.43,3.58,.21);
 // The deck stays continuous from Reboucas to the far bank.
 box(M::Paving,0,910,-.12,21,1059,.24);
 box(M::Yellow,0,910,.015,.24,1059,.02);
 box(M::Lake,0,1550,-3.66,2000,116,.26);
 for(double x:{1450.,1650.}){
  box(M::Paving,0,x,-.12,1021,21,.24);
  for(int side:{-1,1}){
   box(M::Grass,0,x+side*29,-.26,1810,37,.46);
   for(int s=-480;s<490;s+=8)if(std::abs(s)>11){
    box(M::Paint,s,x+side*3.75,.016,3.52,.13,.024);
    box(M::Yellow,s,x+side*.17,.016,8,.13,.024);
    if(s%32==0){
     box(M::Roof,s,x+side*10.8,4.75,.16,.16,9.5);
     box(M::Roof,s,x+side*9.3,9.5,.19,3.23,.13);
     box(M::Lamp,s,x+side*7.8,9.36,.5,1,.15);
    }
   }
  }
 }
 for(int s:{-500,0,500}){
  for(int x=1461;x<1640;x+=2){
   const double h=Paulista::bridge(x),a=-std::atan(Paulista::ramp(x));
   box(M::Paving,s,x,h-.34,21,2.04,.68,a);
   box(M::Yellow,s,x,h+.016,.22,2.04,.02,a);
   for(int side:{-1,1}){
    box(M::Edge,s+side*10.4,x,h+.37,.41,2.03,.76,a);
    if(x%8<4)box(M::Paint,s+side*3.75,x,h+.016,.13,2.03,.02,a);
    if(x%32==1)box(M::Wall,s+side*5,x,(h-6)/2,2.6,2.1,h+5.);
   }
  }
 }
 for(int side:{-1,1}){
  box(M::Grass,side*119,956,-.45,216,928,.7);
  for(int x=404;x<1420;x+=8){
   box(M::Paint,side*3.75,x,.018,.13,3.6,.02);
   if(x%32==20&&!(side<0&&std::abs(x-850)<26)){
    const double h=18+std::fmod(x*1.89,49.);
    box(M::Window,side*34,x,h*.5,28,29,h);
    box(M::Roof,side*34,x,h+.3,29,30,.6);
    box(M::Roof,side*11,x,4.65,.16,.16,9.3);
    box(M::Lamp,side*9.6,x,9.28,3.15,.25,.14);
   }
  }
 }
 // Tiete ring and its connection to Pinheiros.
 box(M::Paving,-850,1450,-.12,680,21,.24);
 box(M::Yellow,-850,1450,.016,680,.21,.022);
 box(M::Lake,-1300,850,-3.38,124,2540,.31);
 for(int side:{-1,1}){
  box(M::Grass,-1300+side*95,850,-.43,64,2540,.77);
  box(M::Edge,-1300+side*63,850,-1.78,5,2540,3.5);
  for(int s=-1184;s< -510;s+=8){
   box(M::Paint,s,1450+side*3.76,.016,3.5,.13,.02);
   if(s%32==0){
    box(M::Roof,s,1450+side*11,4.65,.18,.17,9.3);
    box(M::Lamp,s,1450+side*9.5,9.3,.24,3.2,.14);
   }
  }
 }
 for(int s:{-1200,-1400}){
  box(M::Paving,s,850,-.12,21,1221,.24);
  for(int x=264;x<1440;x+=8)if(std::abs(x-850)>11){
   box(M::Yellow,s,x,.018,.22,8,.02);
   for(int side:{-1,1}){
    box(M::Paint,s+side*3.75,x,.019,.14,3.42,.024);
    box(M::Edge,s+side*10.54,x,.34,.58,8,.72);
    if(x%32==0){
     box(M::Roof,s+side*10.7,x,4.6,.19,.19,9.2);
     box(M::Lamp,s+side*9.2,x,9.21,3.2,.23,.16);
    }
   }
  }
 }
 for(int x:{250,850,1450})for(int s=-1389;s< -1210;s+=2){
  const double h=Paulista::northDeck(s),a=std::atan(Paulista::northSlope(s));
  box(M::Paving,s,x,h-.41,2.04,21,.82,a);
  box(M::Yellow,s,x,h+.019,2.03,.23,.025,a);
  for(int side:{-1,1}){
   box(M::Edge,s,x+side*10.35,h+.38,2.04,.45,.81,a);
   if(s%8>-4)box(M::Paint,s,x+side*3.75,h+.018,2,.12,.02,a);
  }
 }
 for(int side:{-1,1})box(M::Wall,-1300,850+side*11.5,19,3.8,2.2,46);
 for(int s:{-240,-640,-960})box(M::Paving,s,425,-.12,21,871,.24);
 for(int x:{0,250,540,850}){
  auto street=[&](double a,double b){
   box(M::Paving,(a+b)/2,x,-.12,b-a,21,.24);
   box(M::Yellow,(a+b)/2,x,.015,b-a,.2,.018);
  };
  if(x==0||x==850)street(-229.5,-10.5);
  street(-629.5,-250.5);street(-949.5,-650.5);
  if(x==250||x==850)street(-1189.5,-970.5);
 }
 box(M::Paving,-440,395,-.12,379,269,.24);
 for(int x:{-32,32,218,282,508,572,818,882})for(int s=-915;s<-270;s+=36){
  if(std::abs(s+640)<28||(s>-640&&(x==282||x==508)))continue;
  double h=9+std::fmod(std::abs(x*3.7+s*1.6),35.);
  box(M::Window,s,x,h/2,28,26,h);
  box(M::Roof,s,x,h,29,27,.65);
 }
 return out;
}
}

