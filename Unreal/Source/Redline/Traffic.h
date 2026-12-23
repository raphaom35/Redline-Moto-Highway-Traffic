#pragma once
#include "Serra.h"
#include <cstdint>
namespace Costa {
struct Vehicle {
 double s=0,x=0,speed=0,desired=0,change=0,cooldown=0;
 int lane=0,target=0,kind=0;
 bool braking=false,returning=false;
 double yaw=0,caution=1.1;
 double duration()const{return kind?4.:3.2;}
 double length()const{return kind==2?11.:kind==1?8.:4.45;}
 double width()const{return kind==0?1.82:2.36;}
 bool occupies(int n)const{return lane==n||target==n;}
};
struct Traffic {
 static constexpr int Capacity=35;
 std::array<Vehicle,Capacity> vehicles{};
 int count=0,respawns=0;
 std::uint32_t seed=18237;
 double random(){
  seed=seed*1664525u+1013904223u;
  return double(seed)/4294967296.;
 }
 void place(int index,double s,int lane){
  auto& v=vehicles[index];
  v=Vehicle{};
  v.kind=index%9==4?2:index%7==2?1:0;
  v.lane=v.target=lane;v.x=3.72*lane;v.s=s;
  v.desired=(v.kind?14.:20.)+random()*7.;
  v.speed=v.desired*.8;v.cooldown=.8+random()*3;
  v.caution=(v.kind?1.4:.8)+random()*.65;
 }
 void reset(int density,const Rider& rider){
  count=(std::clamp(density,0,100)*Capacity+99)/100;
  int ahead=count-count/6;
  double gap=std::min(51.,325./std::max(1,ahead-1));
  for(int i=0;i<count;i++){
   place(i,rider.s+(i<ahead?42+gap*i:-58.-14*(i-ahead)),(i+2)%3-1);
  }
 }
 bool canMove(int index,int lane,const Rider& rider)const{
  const auto& v=vehicles[index];
  if(std::abs(lane)>1)return false;
  double dz=v.s-rider.s;
  double horizon=v.target==v.lane?v.duration()+.9:v.duration()-v.change;
  double dx=lane*3.72-rider.x;
  double closing=(dz>=0?1:-1)*(rider.speed-v.speed);
  if(std::min(std::abs(dx),std::abs(dx-std::clamp(rider.side,-2.,2.)))<2.7&&
     std::abs(dz)<10+.5*v.length()+horizon*std::max(0.,closing))return false;
  for(int i=0;i<count;i++){
   auto& a=vehicles[i];
   double approach=(a.s>v.s?1:-1)*(v.speed-a.speed);
   if(i!=index&&a.occupies(lane)&&std::abs(v.s-a.s)<10+(a.length()+v.length())*.5+horizon*std::max(0.,approach))return false;
  }
  return true;
 }
 void recycle(int index,const Rider& rider){
  const bool behind=vehicles[index].s>rider.s+420;
  // If the incoming lane is full, keep the car beyond view on the other side.
  for(int k=0;k<48;k++){
   int lane=int(random()*3)-1;
   bool rear=k<24?behind:!behind;
   double s=rider.s+(rear?-135+random()*75:205+random()*195);
   bool free=true;
   for(int j=0;j<count;j++)if(index!=j&&vehicles[j].occupies(lane)&&std::abs(vehicles[j].s-s)<29){free=false;break;}
   if(free){place(index,s,lane);++respawns;return;}
  }
 }
 // Coordinates stay unwrapped across the lap seam. Only the renderer wraps s.
 int step(double dt,const Rider& rider){
  for(int i=0;i<count;i++){
   auto& v=vehicles[i];
   double dz=v.s-rider.s;
   if(dz < -145||dz>420){recycle(i,rider);continue;}
   double gap=1000,closing=0;
   for(int j=0;j<count;j++){
    const auto& a=vehicles[j];
    if(j==i||a.s<=v.s||(!a.occupies(v.lane)&&!a.occupies(v.target)))continue;
    double space=a.s-v.s-(a.length()+v.length())*.5;
    if(space<gap){gap=space;closing=v.speed-a.speed;}
   }
   if(dz<0&&std::abs(rider.x-v.x)<v.width()*.5+.55){
    double space=-dz-v.length()*.5-1.1;
    if(space<gap){gap=space;closing=v.speed-rider.speed;}
   }
   double spacing=3+std::max(0.,v.speed*(v.caution+closing/4.7));
   double acc=std::clamp((v.kind?1.25:2.)*(1-std::pow(v.speed/v.desired,4)-std::pow(spacing/std::max(.1,gap),2)),v.kind?-6.3:-8.,2.);
   v.braking=acc<-.45;
   v.speed=std::max(0.,std::min(v.speed+acc*dt,v.speed-closing+(gap-1)/std::max(dt,1e-6)));
   v.cooldown-=dt;
   if(v.target==v.lane&&v.cooldown<=0&&v.braking&&dz>18){
    for(int turn:{-1,1})if(canMove(i,v.lane+turn,rider)){
     v.target=v.lane+turn;v.change=-.9;break;
    }
    v.cooldown=2;
   }
   if(v.target!=v.lane){
    if(v.change<v.duration()*.5&&!canMove(i,v.target,rider))v.returning=true;
    v.change+=v.returning?-dt:dt;
    double u=std::clamp(v.change/v.duration(),0.,1.);
    double lateral=(v.returning?-1:1)*3.72*(v.target-v.lane)*6*u*(1-u)/v.duration();
    v.yaw+=(std::atan2(lateral,std::max(6.,v.speed))-v.yaw)*(1-std::exp(-12*dt));
    v.x=3.72*(v.lane+(v.target-v.lane)*u*u*(3-2*u));
    if(u>=1||(v.returning&&u==0)){
     if(v.returning)v.target=v.lane;else v.lane=v.target;
     v.returning=false;v.change=0;v.cooldown=4;
    }
   }else v.yaw*=std::exp(-12*dt);
   v.s+=dt*v.speed;
   if(std::abs(v.s-rider.s)<v.length()*.5+1.04&&std::abs(v.x-rider.x)<v.width()*.5+.36)return i;
  }
  return -1;
 }
};
}
