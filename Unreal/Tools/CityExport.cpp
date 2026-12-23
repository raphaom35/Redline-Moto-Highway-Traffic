#include "../Source/Redline/City.h"
#include <fstream>
#include <iostream>
#include <iomanip>
int main(int argc,char** argv){
 if(argc!=2)return 1;
 const Costa::City city;
 std::ofstream out(argv[1]);
 out<<"const cityBlocks=[\n"<<std::fixed<<std::setprecision(3);
 // Ten 40 m web sections. Match the two existing viaducts and skip their buildings.
 constexpr int ids[]={1,2,4,6,7,10,12,15,20,18};
 int count=0;
 for(int index:ids){
  out<<"[";
  for(auto& m:city.parts){
   if(m.s!=Costa::City::Begin+index*32+16||std::abs(m.offset)<12||index==6||index==18)continue;
   out<<"["<<int(m.finish)<<","<<m.offset+m.across<<","<<m.z<<","<<-m.along<<","<<m.width<<","<<m.height<<","<<m.length<<"],";
   ++count;
  }
  out<<"],\n";
 }
 out<<"]\n";
 out.close();
 std::cout<<"city parts native: "<<city.parts.size()<<", web facade details: "<<count<<"\n";
 return out?0:2;
}
