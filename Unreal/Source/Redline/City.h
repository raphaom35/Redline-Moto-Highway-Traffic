#pragma once
#include "Serra.h"
#include <vector>
#include <cstdint>

namespace Costa {
enum class Surface {Stone,Concrete,BlueGlass,DarkGlass,Steel,Brass,White,Amber,Ice,Lamp,Asphalt,Count};
struct CityPart {
 Surface finish;
 double s,offset,along,across,z,length,width,height;
};
struct City {
 static constexpr int Begin=800,End=1568,Block=32;
 std::vector<CityPart> parts;
 std::uint32_t seed=1531;
 unsigned roll(unsigned bound){
  seed=seed*1664525u+1013904223u;
  return (seed>>8)%bound;
 }
 static bool inside(double s){return s>=Begin&&s<End;}
 City(){
  using F=Surface;
  for(int b=0;b<(End-Begin)/Block;b++){
   const int s=Begin+Block*b+Block/2;
   const bool bridge=(b==6||b==18);
   for(int side:{-1,1}){
    const double setback=17+roll(3),depth=12;
    auto place=[&](F surface,double x,double y,double z,double l,double w,double h){
     parts.push_back({surface,double(s),side*setback,x,side*(y-setback),z,l,w,h});
    };
    if(bridge){
     place(F::Concrete,0,9,3.8,3.5,1.3,9.6);
     place(F::Steel,0,9,7.45,7,3,.88);
     continue;
    }
    const auto type=roll(4);
    const int levels=5+int(roll(13));
    const double length=18+2*roll(3),half=length/2;
    const auto trim=type==1?F::Brass:type==2?F::Stone:F::Concrete;
    const auto glass=type==0?F::BlueGlass:F::DarkGlass;
    const double height=levels*3.25+4.6;
    const double face=setback-depth/2;
    place(glass,0,setback,height*.5-1,length,depth,height+2);
    place(trim,0,setback,height+.16,length+.55,depth+.44,.32);
    place(F::Steel,-2,setback,height+1.4,length*.44,6,2.5);
    place(trim,0,setback,1.1,length+.9,depth+.4,5.6);
    place(F::DarkGlass,0,face-.28,2.04,length,.2,3.36);
    place(F::Stone,0,face-.86,4.1,length+1.3,2.2,.35);
    place(type%2?F::Amber:F::Ice,0,face-1.98,4.1,length+.8,.06,.088);
    for(int j=-4;j<=4;j++){
     const double x=j*length/8;
     place(trim,x,face-.46,1.7,.22,.32,4.4);
     if(type!=3)place(trim,x,face-.11,height*.5+2.2,.14,.29,height-4.35);
    }
    for(int floor=0;floor<levels;floor++){
     const double z=4.6+floor*3.25;
     const bool terrace=type==3&&floor%2==0;
     place(trim,0,setback-(terrace?.6:0),z,length+.24,depth+(terrace?1.47:.2),terrace?.26:.38);
     if(terrace)place(F::BlueGlass,0,face-1.29,z+.54,length,.08,.84);
     for(int j=0;j<8;j++){
      const auto chance=roll(100);
      if(chance<35){
       const auto tone=chance<25?F::Amber:F::Ice;
       place(tone,(j-3.5)*length/8,face-.026,z+1.69,length/8-.31,.04,1.94);
      }
     }
     for(int sign:{-1,1})for(int j=0;j<4;j++){
      if(roll(100)<29)place(roll(3)?F::Amber:F::Ice,sign*(half+.027),setback+(j-1.5)*2.8,z+1.7,.045,2.44,1.96);
     }
    }
    for(int sign:{-1,1})for(int j=-2;j<=2;j++)
     place(trim,sign*(half+.04),setback+j*2.8,height*.5+2.2,.25,.13,height-4.3);
    if(b%3==1)place(F::White,half-1,face-.27,height*.5+2,.24,.16,height-4);
   }
   if(bridge){
    parts.push_back({F::Concrete,double(s),0,0,0,8.4,8,88,1.14});
    for(int sign:{-1,1})parts.push_back({F::Steel,double(s),0,sign*3.9,0,9.25,.24,88,.85});
   }
   for(int j=-16;j<16;j+=4)for(int side:{-1,1}){
    auto edge=[&](F f,double y,double z,double l,double w,double h){
     parts.push_back({f,double(s+j+2),side*y,0,0,z,l,w,h});
    };
    edge(F::Asphalt,9.6,-.22,4.55,6.6,.34);
    edge(F::Concrete,6.65,.51,4.22,.48,1.12);
    edge(F::White,6.65,1.09,4.22,.52,.064);
    if(j%16==0){
     edge(F::Steel,7.2,4.61,.15,.15,9.35);
     edge(F::Steel,6.1,9.23,.14,2.3,.14);
     edge(F::Lamp,5.2,9.1,.5,1.3,.15);
    }
   }
  }
 }
};
}
