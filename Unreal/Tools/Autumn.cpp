// Redline original deciduous tree. glTF axes in metres, +Y up, pivot at soil.
#include <cmath>
#include <fstream>
#include <sstream>
#include <vector>
#include <algorithm>
#include <random>
#include <cstdint>
#include <iostream>
namespace {
struct V {
 double x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(double s)const{return {x*s,y*s,z*s};}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1./std::sqrt(x*x+y*y+z*z));}
};
struct Vertex {float p[3],n[3],rgb[3];};
static_assert(sizeof(Vertex)==36);
std::vector<Vertex> data;
// Compact, non-indexed wood triangles and four corners per leaf for the offline renderer.
std::vector<std::int16_t> bark,foliage;
void pack(std::vector<std::int16_t>& dest,V p,V rgb){
 for(double d:{p.x,p.y,p.z})dest.push_back(static_cast<std::int16_t>(std::round(d*2000)));
 auto channel=[](double t){return int(std::round(std::sqrt(std::clamp(t,0.,1.))*31));};
 dest.push_back(static_cast<std::int16_t>(channel(rgb.x)*1024+channel(rgb.y)*32+channel(rgb.z)));
}
std::mt19937 generator(7139);
double rand01(){return double(generator())/4294967296.;}
constexpr double tau=6.283185307179586;
const V up{0,1,0};
V radial(double a){return {std::cos(a),0,std::sin(a)};}
void triangle(V a,V b,V c,V color){
 V n=(b-a).cross(c-a).unit();
 for(auto p:{a,b,c})data.push_back({{float(p.x),float(p.y),float(p.z)},{float(n.x),float(n.y),float(n.z)},{float(color.x),float(color.y),float(color.z)}});
}
void stem(V a,V b,double r,double tip){
 V dir=(b-a).unit(),u=dir.cross({0,0,1}).unit(),v=dir.cross(u);
 int sides=r>.09?12:6;
 auto ring=[&](int i){double t=tau*i/sides;return u*std::cos(t)+v*std::sin(t);};
 for(int i=0;i<sides;++i){
  V d=ring(i),e=ring(i+1);
  V color=V{.095,.055,.033}*(.55+rand01()*.8);
  for(auto vertex:{a+d*r,a+e*r,b+e*tip,a+d*r,b+e*tip,b+d*tip})pack(bark,vertex,color);
  triangle(a+d*r,a+e*r,b+e*tip,color);
  triangle(a+d*r,b+e*tip,b+d*tip,color);
 }
}
void spray(V p){
 double tone=rand01();
 V base=tone<.28?V{.44,.069,.012}:tone<.68?V{.87,.29,.028}:V{.74,.46,.072};
 for(int i=0;i<48;i++){
  V dir=radial(rand01()*tau);
  double t=rand01();
  V mid=p+dir*(.41*std::sqrt(rand01()))+up*(t*.48-.24);
  V axis=(dir+up*(rand01()*1.5-.99)).unit()*(.067+.054*rand01());
  V width=(dir.cross(up)+up*(rand01()-.5))*.057;
  V color=base*(.41+.32*t+rand01()*.37);
  V peak=mid+up*.017;
  for(auto vertex:{mid-axis,mid+width,mid+axis,mid-width})pack(foliage,vertex,color);
  triangle(mid-axis,mid+width,peak,color);
  triangle(mid+width,mid+axis,peak,color);
  triangle(mid+axis,mid-width,peak,color*.83);
  triangle(mid-width,mid-axis,peak,color*.83);
 }
}
void limb(V a,V dir,double length,double r,int depth){
 V b=a+dir*length;
 stem(a,b,r,r*.63);
 if(!depth){spray(b);return;}
 double theta=rand01()*tau;
 for(int j=0;j<3;j++){
  V d=(dir*.82+radial(theta+j*tau/3)*(.42+.7*rand01())+up*(rand01()*.78-.22)).unit();
  limb(b,d,length*(.55+.24*rand01()),r*.62,depth-1);
 }
}
void word(std::ofstream& out,std::uint32_t value){out.write(reinterpret_cast<const char*>(&value),4);}
}
int main(int argc,char** argv){
 if(argc!=2&&argc!=3)return 1;
 V prev{0,-.16,0};
 for(int i=0;i<9;i++)stem(radial(i*tau/9)*.8+up*(-.09),up*.53,.065,.12);
 for(int i=0;i<15;i++){
  V end=prev+up*.56+radial(rand01()*tau)*.09;
  double r=.23-i*.014;
  stem(prev,end,r,r-.014);
  if(i>=4)limb(end,(radial(i*2.39996)+up*(.35+.65*rand01())).unit(),1.8-.046*i,r*.67,3);
  prev=end;
 }
 limb(prev,up,1.,.023,3);
 if(argc==3){
  std::ofstream web(argv[2],std::ios::binary);
  word(web,static_cast<std::uint32_t>(bark.size()/4));
  for(const auto* list:{&bark,&foliage})web.write(reinterpret_cast<const char*>(list->data()),list->size()*2);
  web.close();
  if(!web)return 4;
 }
 Vertex lo=data.front(),hi=lo;
 for(auto& v:data)for(int i=0;i<3;i++){
  if(!std::isfinite(v.p[i]+v.n[i]+v.rgb[i]))return 2;
  lo.p[i]=std::min(lo.p[i],v.p[i]);hi.p[i]=std::max(hi.p[i],v.p[i]);
 }
 std::uint32_t bytes=static_cast<std::uint32_t>(data.size()*sizeof(Vertex));
 std::ostringstream json;json.precision(10);
 json<<R"({"asset":{"version":"2.0","generator":"Redline Autumn"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0,"name":"SM_Outono"}],"meshes":[{"name":"SM_Outono","primitives":[{"attributes":{"POSITION":0,"NORMAL":1,"COLOR_0":2},"material":0}]}],"materials":[{"name":"M_Outono","doubleSided":true,"pbrMetallicRoughness":{"metallicFactor":0,"roughnessFactor":0.87}}],"buffers":[{"byteLength":)"<<bytes<<"}],";
 json<<R"("bufferViews":[{"buffer":0,"byteLength":)"<<bytes<<R"(,"byteStride":36,"target":34962}],"accessors":[)";
 for(int k=0;k<3;k++){
  if(k)json<<",";
  json<<R"({"bufferView":0,"byteOffset":)"<<12*k<<R"(,"componentType":5126,"type":"VEC3","count":)"<<data.size();
  if(!k)json<<",\"min\":["<<lo.p[0]<<","<<lo.p[1]<<","<<lo.p[2]<<"],\"max\":["<<hi.p[0]<<","<<hi.p[1]<<","<<hi.p[2]<<"]";
  json<<"}";
 }
 json<<"]}";
 std::string header=json.str();
 while(header.size()%4)header+=' ';
 auto size=static_cast<std::uint32_t>(header.size());
 std::ofstream out(argv[1],std::ios::binary);
 word(out,0x46546c67);word(out,2);word(out,28+size+bytes);
 word(out,size);word(out,0x4e4f534a);out.write(header.data(),size);
 word(out,bytes);word(out,0x004e4942);out.write(reinterpret_cast<const char*>(data.data()),bytes);
 out.close();
 std::cout<<data.size()/3<<" triangles, "<<hi.p[1]-lo.p[1]<<" m\n";
 return out?0:3;
}
