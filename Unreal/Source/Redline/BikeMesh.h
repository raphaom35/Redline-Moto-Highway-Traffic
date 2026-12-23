#pragma once
#include <array>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <vector>

namespace Costa {
constexpr int BikePieces=15;
struct BikeVertex {float x,y,z,nx,ny,nz;};
static_assert(sizeof(BikeVertex)==24);
struct BikeSection {
 std::uint32_t part,color;
 std::vector<BikeVertex> points;
 std::vector<std::uint32_t> triangles;
};
inline bool readBike(const std::uint8_t* src,std::size_t size,std::vector<BikeSection>& out){
 if(!src||size<8)return false;
 auto take=[&](void* to,std::size_t bytes){
  if(size<bytes)return false;
  std::memcpy(to,src,bytes);src+=bytes;size-=bytes;return true;
 };
 std::uint32_t magic=0,count=0;
 if(!take(&magic,4)||magic!=0x314f4952||!take(&count,4)||!count||count>300)return false;
 std::array<bool,BikePieces> seen{};
 std::vector<BikeSection> sections(count);
 for(auto& sec:sections){
  std::uint32_t nv=0,ni=0;
  if(!take(&sec.part,4)||!take(&sec.color,4)||!take(&nv,4)||!take(&ni,4))return false;
  if(sec.part>=BikePieces||sec.color>0xffffff||!nv||nv>150000||!ni||ni%3||ni>900000)return false;
  seen[sec.part]=true;
  sec.points.resize(nv);sec.triangles.resize(ni);
  if(!take(sec.points.data(),nv*sizeof(BikeVertex))||!take(sec.triangles.data(),ni*4))return false;
  for(const auto& p:sec.points){
   const float n=p.nx*p.nx+p.ny*p.ny+p.nz*p.nz;
   if(!(n>.999f&&n<1.001f&&std::abs(p.x)<200&&std::abs(p.y)<200&&std::abs(p.z)<200))return false;
  }
  for(auto i:sec.triangles)if(i>=nv)return false;
 }
 for(bool valid:seen)if(!valid)return false;
 if(size)return false;
 out.swap(sections);
 return true;
}
}
