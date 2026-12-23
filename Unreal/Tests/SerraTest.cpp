#include "../Source/Redline/Serra.h"
#include <cassert>
#include "../Source/Redline/Daylight.h"
#include "../Source/Redline/Traffic.h"
#include "../Source/Redline/Paulista.h"
#include "../Source/Redline/Express.h"
#include <cstdio>
#include "../Source/Redline/BikeMesh.h"
#include "../Source/Redline/City.h"
#include <fstream>
int main(int argc,char** argv){
 {
  using namespace Costa;
  for(int frame=0;frame<10800;frame++){
   auto a=daylightAt(frame/60.),b=daylightAt(180.+frame/60.);
   assert(std::abs(a.lux-b.lux)<1e-6&&a.lux>0&&a.lamps>=0&&a.lamps<=1);
   assert(a.red>0&&a.green>0&&a.blue>0&&a.pitch<0);
  }
  assert(daylightAt(0).lux>60000&&daylightAt(90).lamps==1);
  for(double sign:{-1.,1.}){
   Rider r;r.speed=27;
   for(int k=0;k<6;k++)r.step(1./120,sign*.72,0,.35,0,true,0);
   assert(sign*r.counterForce<0&&sign*r.lateralForce<0&&sign*r.lean>0);
   for(int k=0;k<85;k++)r.step(1./120,sign*.72,0,.35,0,true,0);
   assert(sign*r.lateralForce>2&&std::abs(r.counterForce)<.15);
  }
  Paulista plaza{395,-481,0,false,false};
  assert(plaza.move(285,-422)&&!plaza.move(80,-422));
  for(int x:{850,250})for(int s=-240;s>=-1200;s--)assert(plaza.move(x,s));
  for(int s=-960;s<=0;s++)assert(plaza.move(0,s));
  const auto district=districtGeometry();
  int fixtures=0;
  for(const auto& box:district)if(box.finish==DistrictSurface::Lamp&&box.h>0)fixtures++;
  assert(fixtures>120);
  std::printf("PASS daylight cycle 10800 samples and %d outdoor lamps\n",fixtures);
  assert(district.size()>3000);
  int ramps=0;
  for(const auto& box:district){
   assert(std::isfinite(box.roll+box.x+box.s+box.h)&&box.width>0&&box.length>0&&box.height>0);
   if(box.finish==DistrictSurface::Paving&&box.s==314&&box.width<3.1){
    assert(std::abs(box.h+.119-Paulista::floorAt(box.x))<.001);
    ++ramps;
   }
  }
  assert(ramps==264);
  for(int dir:{-1,1}){
   double start=dir==1?98.:1070.;
   Paulista p{start,Paulista::center(start)-2*dir,dir*Tau/4-Paulista::bend(start),false,true};
   Rider rider;
   double height=0,error=0;
   for(int k=0;k<9000&&p.express;k++){
    rider.speed=21;
    p.step(rider,1./120,0,0,.2,0);
    height=std::max(height,p.frame().z);
    error=std::max(error,std::abs(p.s-Paulista::center(p.x)+2*dir));
   }
   assert(!p.express&&height==7.4&&error<.1&&rider.s>1050);
   std::printf("PASS express %d: %.2f m, height %.2f, drift %.3f m\n",dir,rider.s,height,error);
  }
  {
   Traffic cars;Express avenue;Paulista p{660,708,0,false,false};
   for(int i=0;i<=100;i++){
    avenue.reset(cars,i);assert(cars.count==(i*11+99)/100+(i*12+99)/100+(i*10+99)/100);
   }
   for(int n=709;n<=1170;n++)assert(p.move(660,n)&&!p.express&&p.frame().z==0);
   assert(!p.move(826,957));
   int wraps=0;
   for(int k=0;k<120*180;k++){
    auto before=avenue.pose;
    assert(avenue.step(cars,1./120,p,0)<0);
    for(int j=0;j<cars.count;j++){
     auto place=avenue.pose[j];
     if(j>=avenue.northAt)assert(Paulista::north(place.y,place.x));
     else if(j>=avenue.eastCount)assert(Paulista::west(place.y,place.x));
     assert(std::hypot(place.x-before[j].x,place.y-before[j].y)<.21);
     if(cars.vehicles[j].s<.2&&cars.vehicles[j].s<cars.vehicles[j].speed/120)++wraps;
    }
   }
   assert(wraps>=27);
   Paulista north{1446,-425,Tau*.5};
   for(int s=-425;s>=-1400;--s)assert(north.move(1446,s));
   for(int x:{250,850,1450})for(int s=-1400;s<=-1200;s++){
    assert(north.move(x,s)&&std::abs(north.frame().z-Paulista::northDeck(s))<.001);
    assert(std::abs(north.grade())<.086);
   }
   assert(!north.move(730,-1300)&&!north.move(1350,-835));
   std::printf("PASS Tiete: 3 bridges, %d cars\n",cars.count-avenue.northAt);
   Paulista west{335,-4,Tau/4};
   Rider pilot;
   for(int frame=0;frame<7900;frame++){
    pilot.speed=20;
    west.step(pilot,1./120,0,0,.3,0);
    assert(std::abs(west.grade())<.071);
   }
   assert(west.x>1645&&!west.move(1550,200));
   for(int s:{-500,0,500})for(int x=1450;x<=1650;x++){
    assert(west.move(x,s));
    assert(std::abs(west.frame().z-Paulista::bridge(x))<.001);
   }
   std::printf("PASS Pinheiros: 3 bridges and %d vehicles\n",cars.count);
   cars.vehicles[0].s=630;
   avenue.pose[0]=avenue.at(0,630);
   p={660,avenue.pose[0].x,0,false,false};
   assert(avenue.step(cars,1./120,p,0)==-1);
   p.express=true;assert(avenue.step(cars,1./120,p,0)==0);
   std::printf("PASS express traffic: %d wraps, both levels and 101 density settings\n",wraps);
  }
  for(int sign:{1,-1}){
   Paulista p{sign==1?-180.:370.,311,sign*Tau/4,false};
   Rider rider;rider.speed=17;
   bool underground=false,emerged=false;
   for(int i=0;i<6000;i++){
    rider.speed=17;
    p.step(rider,1./120,0,0,.27,0);
    assert(std::abs(p.grade())<.091);
    if(p.inside()){
     assert(p.frame().z< -7.59&&!p.move(p.x,325));
     underground=true;
    }
    if(underground&&!p.lower){emerged=true;break;}
   }
   assert(underground&&emerged&&p.frame().z==0.);
  }
  for(double x:{0.,96.}){
   Paulista p{x,302,0,false};
   for(int i=303;i<=327;i++)assert(p.move(x,i)&&!p.lower&&p.frame().z==0);
   assert(!p.move(x+11,314));
  }
  std::printf("PASS SP: %zu boxes, %d ramp segments, two directions and bridges\n",district.size(),ramps);
 }
 assert(argc==2);
 std::ifstream input(argv[1],std::ios::binary);
 std::vector<std::uint8_t> raw((std::istreambuf_iterator<char>(input)),{});
 std::vector<Costa::BikeSection> sections;
 if(!Costa::readBike(raw.data(),raw.size(),sections)){puts("Invalid bike mesh");return 1;}
 int faces=0;
 std::array<float,2> radii{};
 for(auto& sec:sections){
  faces+=int(sec.triangles.size()/3);
  if(sec.part==1||sec.part==2)for(const auto& vertex:sec.points){
   auto& radius=radii[sec.part-1];
   radius=std::max(radius,std::hypot(vertex.x,vertex.z));
  }
 }
 for(float radius:radii)assert(radius>33&&radius<34);
 assert(!Costa::readBike(raw.data(),raw.size()-1,sections));
 std::printf("PASS %zu bike sections, %d triangles, wheel radii %.2f %.2f cm\n",sections.size(),faces,radii[0],radii[1]);
 double lastSpeed=-1;
 for(double pressure:{0.,.25,.50,.75,1.}){
  Costa::Rider rider;
  for(int i=0;i<600;i++)rider.step(1./120,0,0,pressure,0);
  assert(rider.speed>lastSpeed&&std::abs(rider.gas-Costa::throttleDemand(pressure))<.001);
  std::printf("R2 %.0f%%, demand %.3f, %.2f km/h, gear %d\n",100*pressure,rider.gas,rider.speed*3.6,rider.gear);
  lastSpeed=rider.speed;
  if(pressure==1)assert(rider.shock>0&&rider.gear>=2);
  for(int i=0;i<1200;i++)rider.step(1./120,0,0,0,1);
  assert(rider.gear==1&&rider.speed==0&&rider.gas<.001);
 }
 for(int j=1;j<=1000;j++){
  const double v=j/1000.;
  assert(Costa::throttleDemand(v)>=Costa::throttleDemand(v-.001));
  assert(std::abs(Costa::torqueFraction(v)-Costa::torqueFraction(v-.001))<.001);
    assert((Costa::torqueFraction(v)-Costa::torqueFraction(v-.001))*(j<=800?1:-1)>-1e-10);
 }
 Costa::Road road;
 const Costa::City city;
 int lamps=0,rooms=0,bridges=0,buildings=0;
 double clearance=100;
 for(const auto& m:city.parts){
  assert(Costa::City::inside(m.s)&&m.length>0&&m.width>0&&m.height>0);
  if(m.finish==Costa::Surface::Lamp)++lamps;
  if(m.finish==Costa::Surface::Amber||m.finish==Costa::Surface::Ice)++rooms;
  if(m.width>80&&m.finish==Costa::Surface::Concrete)++bridges;
  if(m.height>10&&m.width==12)++buildings;
  if(m.z+m.height/2<0||m.z-m.height/2>5)continue;
  auto base=road.at(m.s,m.offset);
  for(double d:{-m.length/2,0.,m.length/2}){
   auto ref=road.at(m.s+m.along+d);
   double dx=base.x+(m.along+d)*std::cos(base.yaw)-m.across*std::sin(base.yaw)-ref.x;
   double dy=base.y+(m.along+d)*std::sin(base.yaw)+m.across*std::cos(base.yaw)-ref.y;
   clearance=std::min(clearance,std::abs(dy*std::cos(ref.yaw)-dx*std::sin(ref.yaw))-m.width/2);
  }
 }
 std::printf("City: %d buildings, %d lit groups, %d streetlights, %d viaducts, %.2f m clear half-width\n",buildings,rooms,lamps,bridges,clearance);
 assert(lamps==96&&buildings==44&&bridges==2&&rooms>1000&&clearance>6.3);
 const auto last=road.samples.back();
 assert(std::hypot(last.x,last.y)<1e-6);
 for(int i=-1;i<=Costa::Length;i++){
  auto a=road.at(i),b=road.at(i+1),c=road.at(i,3.72);
  assert(std::abs(std::hypot(a.x-b.x,a.y-b.y)-1)<1e-6);
  assert(std::abs(std::hypot(a.x-c.x,a.y-c.y)-3.72)<1e-6);
  assert(std::abs(a.pitch)<.08);
  assert(std::abs(a.bank)<.065);
  assert(std::abs(a.bank-b.bank)<.001);
  const auto left=road.at(i,-6.3),right=road.at(i,6.3);
  assert(std::abs(left.z-right.z-12.6*std::tan(a.bank))<1e-7);
  assert(std::abs(Costa::Road::yaw(i+.5)-Costa::Road::yaw(i-.5)-Costa::Road::curvature(i))<1e-6);
  for(int edge:{-1,1}){
   double offset=edge*6.3;
   auto p=road.at(i,offset),q=road.at(i+1,offset);
   double spacing=std::hypot(p.x-q.x,p.y-q.y);
   assert(spacing>.95&&spacing<1.05);
   assert(std::abs((q.z-p.z)/spacing-std::tan(p.pitch))<.001);
  }
 }
 for(double v:{15.,27.,36.}){
  Costa::Rider bike;bike.speed=v;
  double drift=0,peak=0;
  while(bike.s<Costa::Length){
   bike.speed=v;
   bike.step(1./120,0,0,0,0);
   drift=std::max(drift,std::abs(bike.x));
   peak=std::max(peak,std::abs(bike.lean));
  }
  std::printf("%.0f km/h, max deviation %.3f m, lean %.2f deg\n",3.6*v,drift,peak*360/Costa::Tau);
  assert(drift<.55&&peak>.05);
 }
 double previousAngle=0;
 for(double brake:{.25,.45,.75}){
  Costa::Rider bike;bike.speed=24;
  for(int i=0;i<120;i++)bike.step(1./120,0,-1,0,brake);
  assert(-bike.lift>previousAngle+.1);
  previousAngle=-bike.lift;
  for(int i=0;i<72;i++){
   bike.step(1./120,0,0,0,0);
   assert(std::abs(bike.rate)<2.55&&bike.lift<=0);
  }
  assert(bike.lift==0);
 }
 {
  Costa::Rider bike;bike.speed=24;
  auto hold=[&](double y,double l,int frames){
   for(int i=0;i<frames;i++)bike.step(1./120,0,y,0,l);
  };
  hold(.52,0,90);assert(bike.lift>.36);
  hold(.37,0,24);assert(bike.trick==1);
  hold(1,0,94);hold(0,0,25);assert(bike.lift>.4&&bike.rate<0);
  hold(1,0,100);assert(bike.lift>.85);
  hold(-1,.75,150);assert(bike.lift<-.60);
  hold(0,0,75);assert(bike.lift==0);
 }
 puts("PASS progressive brake, partial lift, resume, reverse");
 for(int kind:{1,-1,0}){
  Costa::Rider bike;bike.speed=24;
  for(int i=0;i<120;i++)bike.step(1./120,0,kind?kind:-1,0,kind<0?.7:0);
  assert(bike.trick==kind);
  assert(std::abs(bike.lift-(kind>0?.88:kind<0?-.64:0))<.01);
  std::printf("%d: angle %.2f deg\n",kind,bike.lift*360/Costa::Tau);
  for(int i=0;i<90;i++)bike.step(1./120,0,0,0,0);
  assert(bike.lift==0);
 }
 puts("PASS 3200m, closure, width, grade, gestures, landing");
 Costa::Traffic flow;
 Costa::Rider rider;
 for(int percent=0;percent<=100;++percent){
  flow.reset(percent,rider);
  assert(flow.count==int(std::ceil(.35*percent)));
  for(int i=0;i<flow.count;i++){
   const auto& v=flow.vehicles[i];
   assert(std::abs(v.s-rider.s)>=42);
   for(int j=0;j<i;j++)assert(v.lane!=flow.vehicles[j].lane||std::abs(v.s-flow.vehicles[j].s)>30);
  }
 }
 flow.reset(5,rider);
 auto& car=flow.vehicles[0];auto& front=flow.vehicles[1];
 flow.place(0,62,0);flow.place(1,81,0);car.speed=24;front.speed=12;car.cooldown=0;
 assert(flow.step(1./120,rider)==-1&&car.braking&&car.target!=0);
 rider.x=3.72*car.target;rider.s=59;rider.speed=24;
 assert(flow.step(1./120,rider)==-1&&car.target==0);
 rider.s=car.s;rider.x=0;assert(flow.step(1./120,rider)==0);
 flow.count=1;flow.place(0,60,0);
 rider=Costa::Rider{};rider.speed=car.speed=car.desired=15;
 car.target=1;
 for(int i=0;i<110;i++){
  rider.s+=rider.speed/120;
  assert(flow.step(1./120,rider)==-1);
 }
 assert(car.x>.6&&car.x<1);
 rider.x=1.86;rider.speed=48;
 for(int i=0;i<125;i++){
  double prev=car.x;
  rider.s+=rider.speed/120;
  assert(flow.step(1./120,rider)==-1);
  assert(prev>=car.x&&prev-car.x<.016);
 }
 assert(car.x==0&&car.target==0&&!car.returning);
 puts("PASS mid-merge return");
 flow.reset(0,rider);assert(flow.step(1./120,rider)==-1);
 rider.x=1.86;rider.speed=44;
 flow.reset(100,rider);
 int changes=0;
 double farthest=0,nearest=0;
 for(int i=0;i<120*120;++i){
  rider.s+=rider.speed/120;
  int hit=flow.step(1./120,rider);
  if(hit>=0){std::printf("hit t=%d lane=%d\n",i,hit);return 1;}
  for(const auto& v:flow.vehicles){
   assert(std::isfinite(v.s)&&v.speed>=0);
   farthest=std::max(farthest,v.s-rider.s);nearest=std::min(nearest,v.s-rider.s);
   if(v.change>0&&v.target!=v.lane)++changes;
  }
 }
 assert(flow.respawns>60&&changes>0);
 std::printf("span %.2f to %.2f\n",nearest,farthest);
 assert(nearest>-190&&farthest<445);
 std::printf("PASS 101 densities, braking, cancellation, contact, 5280m with %d respawns\n",flow.respawns);
 rider=Costa::Rider{};
 flow.reset(100,rider);
 for(int i=0;i<120*60;i++){
  assert(flow.step(1./120,rider)<0);
  for(const auto& v:flow.vehicles)assert(v.s<445&&v.s>-190);
 }
 puts("PASS 60s stationary, no contacts or runaway vehicles");
}

