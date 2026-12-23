#pragma once
#include "Paulista.h"
#include "Traffic.h"

namespace Costa {
// Same closed two-way itinerary as the browser. Each stream has its own
// turning radius and arc length, so the position and tangent meet at the joins.
struct Express {
 static constexpr double straight=1160.;
 std::array<double,Traffic::Capacity> radius{};
 std::array<Frame,Traffic::Capacity> pose{};
 int eastCount=0,northAt=0;
 Frame riverAt(int i,double d,double* remain=nullptr)const{
  const bool north=i>=northAt;
  const double r=radius[i],arc=Tau*.25*r,period=(north?2672:2272)+4*arc;
  if(!north&&(i-eastCount)%3==2){
   const double span=910+Tau*.5*r,u=std::fmod(d,span),sign=d<span?1.:-1.;
   const double angle=std::max(0.,u-910)/r;
   if(remain)*remain=std::max(0.,910-u);
   return {-sign*r*std::cos(angle),(sign>0?480.:1390.)+sign*(std::min(910.,u)+r*std::sin(angle)),0.,
           sign*Tau*.25-angle,0.,0.};
  }
  const bool back=north?(i-northAt)%2==1:(i-eastCount)%3==1;
  double u=back?std::fmod(period-d,period):d;
  constexpr double westLegs[][5]={{1466,-484,0,1,968},{1466,484,1,0,168},{1634,484,0,-1,968},{1634,-484,-1,0,168}};
  constexpr double northLegs[][5]={{266,-1384,0,1,168},{266,-1216,1,0,1168},{1434,-1216,0,-1,168},{1434,-1384,-1,0,1168}};
  const auto* legs=north?northLegs:westLegs;
  int k=0;
  while(k<3&&u>=legs[k][4]+arc)u-=legs[k++][4]+arc;
  const auto& line=legs[k];
  const double n=line[4],a=std::max(0.,u-n)/r;
  const double forward=std::min(u,n)+r*std::sin(a),right=-r*std::cos(a);
  const double x=line[0]+line[2]*forward+line[3]*right,s=line[1]+line[3]*forward-line[2]*right;
  const double yaw=std::atan2(line[2],line[3])+a+(back?Tau*.5:0.);
  if(remain)*remain=u>=n?0.:back?u:n-u;
  if(north)return {s,x,Paulista::northDeck(s),yaw,std::atan(Paulista::northSlope(s)*std::cos(yaw)),0.};
  return {s,x,Paulista::bridge(x),yaw,std::atan(Paulista::ramp(x)*std::sin(yaw)),0.};
 }
 double half(int i)const{return straight+Tau*.5*radius[i];}
 Frame at(int i,double d)const{
  if(i>=eastCount)return riverAt(i,d);
  double r=radius[i],u=std::fmod(d,half(i)),sign=d>=half(i)?-1.:1.;
  double arc=std::max(0.,u-straight)/r;
  double x=(sign>0?30.:1190.)+sign*(std::min(straight,u)+r*std::sin(arc));
  return {Paulista::center(x)-sign*r*std::cos(arc),x,Paulista::deck(x),
          sign*Tau*.25-arc-Paulista::bend(x),std::atan(sign*Paulista::deckGrade(x)),0.};
 }
 void reset(Traffic& flow,int density){
  eastCount=(std::clamp(density,0,100)*11+99)/100;
  northAt=eastCount+(std::clamp(density,0,100)*12+99)/100;
  flow.count=northAt+(std::clamp(density,0,100)*10+99)/100;
  static_assert(Traffic::Capacity>=33);
  constexpr double starts[]={126,1790,519,1420,687,2120,1040,368,1600,1950,892};
  for(int i=0;i<flow.count;i++){
   auto& v=flow.vehicles[i];v=Vehicle{};
   v.kind=i%6==3?2:i%5==1?1:0;
   radius[i]=v.kind||i%3==0?10.:6.15;
   if(i<eastCount){v.s=starts[i];v.speed=16;v.desired=18+(i%4)*1.7;}
   else if(i>=northAt){
    int j=i-northAt;
    radius[i]=j%2?21.6:10.4;
    v.s=300+(j/2)*(2672+Tau*radius[i])/5+(j%2?-40:40);
    v.speed=16;v.desired=19+j%4;
   }else{
    int j=i-eastCount;
    radius[i]=j%3==2?7.:j%3?21.6:10.4;
    v.s=j%3==2?118+(j/3)*(1820+Tau*radius[i])/4:210+(j/3)*(2272+Tau*radius[i])/4+(j%3)*85;
    v.speed=12;v.desired=16+j%4;
   }
   pose[i]=at(i,v.s);
  }
 }
 int step(Traffic& flow,double dt,const Paulista& district,double speed){
  const Frame rider=district.frame();
  for(int i=0;i<flow.count;i++){
   auto& v=flow.vehicles[i];
   const bool west=i>=eastCount;
   const double period=west?(i>=northAt?2672:(i-eastCount)%3==2?1820:2272)+Tau*radius[i]:2*half(i);
   double remain=straight-std::fmod(v.s,half(i));
   if(west)riverAt(i,v.s,&remain);
   double gap=period,leader=0;
   for(int j=0;j<flow.count;j++)if(i!=j&&radius[i]==radius[j]&&(i>=northAt)==(j>=northAt)){
    auto& a=flow.vehicles[j];
    double dist=std::fmod(a.s-v.s+period,period)-(a.length()+v.length())*.5;
    if(dist<gap){gap=dist;leader=a.speed;}
   }
   const Frame& p=pose[i];
   double ds=rider.x-p.x,dx=rider.y-p.y;
   double forward=ds*std::cos(p.yaw)+dx*std::sin(p.yaw);
   double side=dx*std::cos(p.yaw)-ds*std::sin(p.yaw);
   if(std::abs(p.z-rider.z)<2.){
    if(std::abs(side)<v.width()*.5+.37&&std::abs(forward)<v.length()*.5+1.05)return i;
    if(forward>0&&std::abs(side)<v.width()*.5+.85&&forward-v.length()*.5-1<gap){
     gap=forward-v.length()*.5-1;leader=std::max(0.,speed*std::cos(rider.yaw-p.yaw));
    }
   }
   double target=std::min({v.desired,std::sqrt((west?4*radius[i]:16)+6*std::max(0.,remain)),std::sqrt(leader*leader+7*std::max(0.,gap-2))});
   v.braking=target<.2||target<v.speed-.2;
   v.speed+=std::clamp(target-v.speed,-7*dt,2.2*dt);
   v.speed=std::min(v.speed,std::max(0.,leader+(gap-1)/dt));
   v.s=std::fmod(v.s+dt*v.speed,period);
   v.target=remain<27?((i>=northAt?(i-northAt)%2==0:west&&(i-eastCount)%3==0)?1:-1):0;v.change=v.s/5;
   pose[i]=at(i,v.s);
  }
  return -1;
 }
};
}
