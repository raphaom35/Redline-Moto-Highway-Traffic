#pragma once
#include <cmath>
#include <algorithm>
namespace Costa {
struct Daylight {
 double pitch,azimuth,lux,red,green,blue,lamps;
};
// 180 seconds per full cycle. Use a single sky light source as sun or moon.
inline Daylight daylightAt(double seconds){
 const double phase=seconds*(6.283185307179586/180.);
 const double elevation=std::cos(phase);
 const auto ease=[](double u){
  u=std::clamp(u,0.,1.);
  return u*u*(3.-2.*u);
 };
 const double day=ease((elevation+.14)/.37);
 const double twilight=1.-ease(std::abs(elevation)/.43);
 const double sunlight=62000.*std::pow(std::max(0.,elevation),1.4);
 return {-5.-24.*std::abs(elevation),52.+seconds*2.,
         .45+sunlight,.42+.58*day,.56+.30*day-.32*twilight,
         1.-.32*day-.41*twilight,1.-ease((elevation+.04)/.32)};
}
}
