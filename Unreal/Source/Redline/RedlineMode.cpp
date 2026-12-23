#include "RedlineMode.h"
#include "Daylight.h"
#include "Camera/CameraComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "ProceduralMeshComponent.h"
#include "BikeMesh.h"
#include "City.h"
#include "Components/PointLightComponent.h"
#include "Components/SpotLightComponent.h"
#include "Components/VolumetricCloudComponent.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"
#include "Components/SkyLightComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "Engine/Canvas.h"
#include "GameFramework/PlayerController.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "InputCoreTypes.h"
#include "UObject/ConstructorHelpers.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, Redline, "Redline");

namespace {
const Costa::Road Road;
bool InDistrict(){
 static const bool Active=FParse::Param(FCommandLine::Get(),TEXT("Aurora"))||FParse::Param(FCommandLine::Get(),TEXT("Tiete"))||FParse::Param(FCommandLine::Get(),TEXT("Pinheiros"))||FParse::Param(FCommandLine::Get(),TEXT("Paulista"))||FParse::Param(FCommandLine::Get(),TEXT("Nove"))||FParse::Param(FCommandLine::Get(),TEXT("Ibirapuera"));
 return Active;
}
FVector Location(const Costa::Frame& P,double Height=0){
 return FVector(P.x,P.y,P.z+Height)*100.;
}
FRotator Heading(const Costa::Frame& P){
 return FRotator(FMath::RadiansToDegrees(P.pitch),FMath::RadiansToDegrees(P.yaw),FMath::RadiansToDegrees(P.bank));
}
template<class T> T* Attach(AActor* Owner){
 auto* Component=NewObject<T>(Owner);
 Owner->AddInstanceComponent(Component);
 Component->SetupAttachment(Owner->GetRootComponent());
 Component->RegisterComponent();
 return Component;
}
void BuildPavement(AActor* Owner,UMaterialInterface* Material){
 // Vertices on consecutive sections share coordinates. Keep V continuous over the lap seam.
 constexpr int SectionLength=100;
 static_assert(Costa::Length%SectionLength==0);
 for(int Start=0;Start<Costa::Length;Start+=SectionLength){
  auto* Surface=Attach<UProceduralMeshComponent>(Owner);
  TArray<FVector> Vertices,Normals;
  TArray<FVector2D> UV;
  TArray<int32> Triangles;
  TArray<FProcMeshTangent> Tangents;
  for(int N=0;N<=SectionLength;++N){
   double S=Start+N;
   for(int Side:{-1,1}){
    auto P=Road.at(S,Side*6.3);
    FVector Forward=Location(Road.at(S+.5,Side*6.3))-Location(Road.at(S-.5,Side*6.3));
    FVector Right=Location(Road.at(S,6.3))-Location(Road.at(S,-6.3));
    Vertices.Add(Location(P));
    Normals.Add(FVector::CrossProduct(Forward,Right).GetSafeNormal());
    Tangents.Add(FProcMeshTangent(Right.GetSafeNormal(),true));
    UV.Add(FVector2D((Side+1)*.63,S/10.));
   }
   if(N>0){
    const int A=(N-1)*2;
    Triangles.Append({A,A+1,A+2,A+2,A+1,A+3});
   }
  }
  Surface->CreateMeshSection(0,Vertices,Triangles,Normals,UV,TArray<FColor>(),Tangents,true);
  Surface->SetMaterial(0,Material);
 }
}
}
ARedlineMode::ARedlineMode(){
 PrimaryActorTick.bCanEverTick=true;
 PrimaryActorTick.bStartWithTickEnabled=true;
 DefaultPawnClass=ARedlineBike::StaticClass();
 HUDClass=ARedlineHUD::StaticClass();
}
void ARedlineHUD::DrawHUD(){
 Super::DrawHUD();
 auto* Bike=Cast<ARedlineBike>(GetOwningPawn());
 if(!Bike||!Canvas)return;
 DrawRect(FLinearColor(0,0,0,.72f),22,22,276,62);
 if(InDistrict()){
  const auto& SP=Bike->GetDistrict();
  DrawText(Costa::Paulista::aurora(SP.x,SP.s)?TEXT("SP / Vila Aurora"):SP.s< -510?TEXT("SP / Marginal Tiete"):SP.x>380&&SP.s<=510?TEXT("SP / Pinheiros"):SP.express?TEXT("SP / 23 de Maio"):SP.lower?TEXT("SP / Nove de Julho"):TEXT("SP / Distrito Paulista"),FLinearColor::White,34,28);
  DrawText(FString::Printf(TEXT("%.1f m   /   %s"),SP.frame().z,SP.inside()?TEXT("Tunel"):TEXT("Livre")),FLinearColor::White,34,55);
  const auto MapX=[](double X){return float(36+(X+180)*.108);};
  const auto MapY=[this](double S){return float(Canvas->SizeY-32-(S+1400)*.066);};
  const FLinearColor Grid(.34f,.49f,.66f),Route(.21f,.95f,.82f);
  DrawRect(FLinearColor(.01f,.03f,.06f,.87f),22,MapY(1170)-16,226,197);
  for(double X:{0.,250.,540.,850.})DrawLine(MapX(X),MapY(X==250||X==850?-1200:-960),MapX(X),MapY(X==0||X==850?0:-240),Grid,3);
  for(double S:{-960.,-640.,-240.})DrawLine(MapX(0),MapY(S),MapX(850),MapY(S),Grid,3);
  for(double X:{1450.,1650.})DrawLine(MapX(X),MapY(-500),MapX(X),MapY(500),Grid,3);
  for(double S:{-1400.,-1200.})DrawLine(MapX(250),MapY(S),MapX(1450),MapY(S),Grid,3);
  for(double X:{250.,850.,1450.})DrawLine(MapX(X),MapY(-1400),MapX(X),MapY(X==1450?-500:-1200),Grid,3);
  for(double S:{-500.,0.,500.})DrawLine(MapX(S==0?370:1450),MapY(S),MapX(1650),MapY(S),Grid,3);
  DrawLine(MapX(0),MapY(708),MapX(0),MapY(1000),Grid,3);
  DrawLine(MapX(370),MapY(708),MapX(1220),MapY(708),Grid,3);
  DrawLine(MapX(660),MapY(1170),MapX(1220),MapY(1170),Grid,3);
  for(double At:{660.,1220.})DrawLine(MapX(At),MapY(708),MapX(At),MapY(1170),Grid,3);
  for(int At=0;At<1220;At+=20)DrawLine(MapX(At),MapY(Costa::Paulista::center(At)),MapX(At+20),MapY(Costa::Paulista::center(At+20)),Route,3);
  for(double X:Costa::Paulista::avenues)DrawLine(MapX(X),MapY(0),MapX(X),MapY(708),Grid,3);
  for(double S:Costa::Paulista::roads)DrawLine(MapX(-180),MapY(S),MapX(370),MapY(S),Grid,3);
  DrawLine(MapX(-180),MapY(314),MapX(370),MapY(314),SP.lower?Route:FLinearColor(1,.5f,.13f),3);
  DrawLine(MapX(SP.x),MapY(SP.s),MapX(SP.x+38*std::sin(SP.yaw)),MapY(SP.s+38*std::cos(SP.yaw)),FLinearColor::White,3);
  DrawRect(Route,MapX(SP.x)-3,MapY(SP.s)-3,6,6);
 }else{
  DrawText(FString::Printf(TEXT("Trafego  %d%%    [ - / + ]"),Bike->Density),FLinearColor::White,34,28);
  DrawRect(FLinearColor(.15f,.15f,.15f),34,59,250,5);
  DrawRect(FLinearColor(1,.21f,.04f),34,59,Bike->Density*2.5f,5);
 }
 const auto& Ride=Bike->GetRideState();
 const float Left=Canvas->SizeX-282.f,Top=Canvas->SizeY-116.f;
 DrawRect(FLinearColor(0,0,0,.72f),Left,Top,258,96);
 DrawText(FString::Printf(TEXT("%.0f km/h     %d   %.0f rpm"),Ride.speed*3.6,Ride.gear,Ride.rpm),FLinearColor::White,Left+14,Top+13,nullptr,1.2f);
 DrawRect(FLinearColor(.15f,.15f,.15f),Left+14,Top+46,226,5);
 DrawRect(FLinearColor(1,.21f,.04f),Left+14,Top+46,float(226*Ride.gas),5);
 DrawText(FString::Printf(TEXT("%s  %.0f deg"),Ride.lift>.02?TEXT("GRAU"):Ride.lift<-.02?TEXT("RL"):TEXT("Curva"),FMath::RadiansToDegrees(FMath::Abs(Ride.lift)>.02?FMath::Abs(Ride.lift):Ride.lean)),FLinearColor::White,Left+14,Top+61);
 if(Bike->CrashTime>0)DrawText(TEXT("Impacto"),FLinearColor::Red,Canvas->SizeX*.47f,Canvas->SizeY*.33f,nullptr,2);
}
void ARedlineMode::BeginPlay(){
 Super::BeginPlay();
 AActor* LandscapeRoot=GetWorld()->SpawnActor<AActor>();
 auto* Root=NewObject<USceneComponent>(LandscapeRoot);
 LandscapeRoot->SetRootComponent(Root);
 Root->RegisterComponent();
 auto* Sun=Attach<UDirectionalLightComponent>(LandscapeRoot);
 Solar=Sun;
 Sun->SetWorldRotation(FRotator(-29,52,0));
 Sun->SetIntensity(62000.f);
 Sun->SetLightColor(FLinearColor(1,.86f,.68f));
 Sun->SetAtmosphereSunLight(true);
 Attach<USkyAtmosphereComponent>(LandscapeRoot);
 auto* Clouds=Attach<UVolumetricCloudComponent>(LandscapeRoot);
 if(auto* CloudMat=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/EngineSky/VolumetricClouds/m_SimpleVolumetricCloud_Inst.m_SimpleVolumetricCloud_Inst"))){
  Clouds->SetMaterial(CloudMat);
  Clouds->SetLayerBottomAltitude(1.7f);
  Clouds->SetLayerHeight(3.1f);
 }
 auto* Sky=Attach<USkyLightComponent>(LandscapeRoot);
 Sky->SetRealTimeCaptureEnabled(true);
 auto* Fog=Attach<UExponentialHeightFogComponent>(LandscapeRoot);
 Fog->SetFogDensity(.009f);
 Fog->SetVolumetricFog(true);
 Fog->SetStartDistance(2500);
 auto Batch=[&](uint32 RGB,bool Round=false){
  auto* Group=Attach<UInstancedStaticMeshComponent>(LandscapeRoot);
  auto* Shape=LoadObject<UStaticMesh>(nullptr,Round?TEXT("/Engine/BasicShapes/Sphere.Sphere"):TEXT("/Engine/BasicShapes/Cube.Cube"));
  Group->SetStaticMesh(Shape);
  Group->SetCollisionEnabled(ECollisionEnabled::NoCollision);
  if(auto* Mat=Group->CreateDynamicMaterialInstance(0)){
   Mat->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(FColor::FromHex(FString::Printf(TEXT("%06X"),RGB))));
  }
  return Group;
 };
 auto* Pavement=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Asfalto.M_Asfalto"),nullptr,LOAD_NoWarn);
 if(InDistrict()){
  constexpr uint32 DistrictColors[]={0x414146,0x888781,0xEAE8D9,0xF6BC34,0xB3B1A5,0x2F485D,0x383B41,0xFFF0C8,0x167263,0x637E42,0x346F86,0x49673D,0x51432B};
  static_assert(UE_ARRAY_COUNT(DistrictColors)==int(Costa::DistrictSurface::Count));
  TArray<UInstancedStaticMeshComponent*> DistrictParts;
  for(uint32 RGB:DistrictColors)DistrictParts.Add(Batch(RGB,RGB==0x49673D));
  for(const auto& Box:Costa::districtGeometry()){
   if(Box.finish==Costa::DistrictSurface::Lamp&&Box.h>0)
    DistrictLamps.Add(FVector(Box.s,Box.x,Box.h-.25)*100.);
   const bool NorthSpan=Box.s< -1210&&Box.s> -1390;
   const double Tilt=FMath::RadiansToDegrees(Box.roll);
   const FRotator Rotation(NorthSpan?Tilt:0.,FMath::RadiansToDegrees(Box.yaw),NorthSpan?0.:Tilt);
   DistrictParts[int(Box.finish)]->AddInstance(FTransform(Rotation,100.*FVector(Box.s,Box.x,Box.h),FVector(Box.length,Box.width,Box.height)));
  }
  for(int I=0;I<8;++I){
   auto* Point=Attach<UPointLightComponent>(LandscapeRoot);
   Point->SetCastShadows(false);
   Point->SetLightColor(FLinearColor(1.f,.79f,.52f));
   Point->SetAttenuationRadius(2100.f);
   Point->SetVisibility(false);
   StreetLights.Add(Point);
  }
  for(int X=-36;X<=140;X+=16){
   auto* Lamp=Attach<UPointLightComponent>(LandscapeRoot);
   Lamp->SetWorldLocation(FVector(31400,100*X,-182));
   Lamp->SetCastShadows(false);Lamp->SetIntensity(3100.f);
   Lamp->SetAttenuationRadius(1210.f);
   Lamp->SetLightColor(FLinearColor(1.f,.86f,.67f));
  }
  SetTimeOfDay(false);
  return;
 }
 if(!Pavement)Pavement=Batch(0x414146)->GetMaterial(0);
 BuildPavement(LandscapeRoot,Pavement);
 auto* Stripe=Batch(0xE5DFCB);
 auto* Bank=Batch(0x777142);
 auto* Wood=Batch(0x49352B);
 auto* Steel=Batch(0xACAFAE);
 const uint32 Palette[]={0xD6C3A4,0x999999,0x3C687F,0x243848,0x454F58,0xBF8250,0xDFE4EB,0x4A535B,0x395868,0xE8D9AC,0x4D5050};
 constexpr int Count=int(Costa::Surface::Count);
 static_assert(UE_ARRAY_COUNT(Palette)==Count);
 UInstancedStaticMeshComponent* Batches[Count];
 auto* UrbanMaterial=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Centro.M_Centro"),nullptr,LOAD_NoWarn);
 CityMaterial=UrbanMaterial!=nullptr;
 for(int I=0;I<Count;++I){
  auto* Group=Batch(Palette[I]);
  Batches[I]=Group;
  if(UrbanMaterial){
   auto* Mat=Group->CreateDynamicMaterialInstance(0,UrbanMaterial);
   Mat->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(FColor::FromHex(FString::Printf(TEXT("%06X"),Palette[I]))));
   Mat->SetScalarParameterValue(TEXT("Roughness"),I==2||I==3||I==7||I==8?.16f:.72f);
  }
  if(I>=7&&I<=9)WindowLights.Add(CastChecked<UMaterialInstanceDynamic>(Group->GetMaterial(0)));
 }
 const Costa::City District;
 for(const auto& M:District.parts){
  const auto Base=Road.at(M.s,M.offset);
  const FRotator Facing(0,FMath::RadiansToDegrees(Base.yaw),0);
  const FVector Center=Location(Base,M.z)+Facing.RotateVector(FVector(M.along,M.across,0)*100);
  Batches[int(M.finish)]->AddInstance(FTransform(Facing,Center,FVector(M.length,M.width,M.height)));
 }
 for(int I=0;I<8;++I){
  auto* Light=Attach<UPointLightComponent>(LandscapeRoot);
  Light->SetCastShadows(false);
  Light->SetAttenuationRadius(1800.f);
  Light->SetLightColor(FLinearColor(1.f,.78f,.51f));
  Light->SetIntensity(1800.f);
  Light->SetVisibility(false);
  StreetLights.Add(Light);
 }
 SetTimeOfDay(false);
 UInstancedStaticMeshComponent* Leaves[]={Batch(0x586337,true),Batch(0xAF6124,true),Batch(0xCD952F,true),Batch(0x374F30,true)};
 UInstancedStaticMeshComponent* Autumn=nullptr;
 if(auto* Mesh=LoadObject<UStaticMesh>(nullptr,TEXT("/Game/Art/SM_Outono.SM_Outono"),nullptr,LOAD_NoWarn)){
  Autumn=Attach<UInstancedStaticMeshComponent>(LandscapeRoot);
  Autumn->SetStaticMesh(Mesh);
  Autumn->SetCollisionEnabled(ECollisionEnabled::NoCollision);
  Autumn->SetCullDistances(26000,34000);
 }
 FRandomStream Seed(437);
 for(int S=0;S<Costa::Length;S+=4){
  auto Add=[&](UInstancedStaticMeshComponent* Group,double D,double Offset,double Z,FVector Size,bool Upright=false){
   auto P=Road.at(D,Offset);
   Group->AddInstance(FTransform(Upright?FRotator::ZeroRotator:Heading(P),Location(P,Z),Size));
  };

  Add(Bank,S+2,0,-.74,FVector(6.4,96,1.13));
  for(int Side:{-1,1}){
   Add(Stripe,S+2,Side*5.85,.008,FVector(4.24,.14,.012));
   if(S%12==0)Add(Stripe,S+2,Side*1.86,.009,FVector(3.7,.13,.014));
   if(Costa::City::inside(S))continue;
   if((S/120)%3!=1){
    Add(Steel,S+2,Side*6.14,.68,FVector(4.26,.09,.23));
    Add(Steel,S,Side*6.14,.34,FVector(.11,.12,.82),true);
   }
   if(Seed.FRand()<.18f)continue;
   double Offset=Side*Seed.FRandRange(9,28);
   double H=Seed.FRandRange(5,12);
   if(Autumn&&S%12!=0){
    const float Spin=Seed.FRandRange(0.f,360.f);
    const double Scale=H/10.;
    Autumn->AddInstance(FTransform(FRotator(0,Spin,0),Location(Road.at(S,Offset),-.24),FVector(Scale)));
    continue;
   }
   Add(Wood,S,Offset,H*.5-.4,FVector(.32,.32,H),true);
   auto* Canopy=Leaves[Seed.RandRange(0,3)];
   for(int N=0;N<6;N++){
    double R=Seed.FRandRange(2,4);
    Add(Canopy,S+Seed.FRandRange(-1.6f,1.6f),Offset+Seed.FRandRange(-1.6f,1.6f),H+Seed.FRandRange(-2,1),FVector(R,R,R*1.16),true);
   }
  }
 }
}
void ARedlineMode::SetTimeOfDay(bool AfterDark){
 Night=AfterDark;
 LampStrength=Night?1.f:0.f;
 Solar->SetIntensity(Night?.45f:62000.f);
 Solar->SetWorldRotation(Night?FRotator(-21,102,0):FRotator(-29,52,0));
 Solar->SetLightColor(Night?FLinearColor(.42f,.56f,1.f):FLinearColor(1,.86f,.68f));
 const FLinearColor Tint[]={FLinearColor(1.f,.53f,.22f),FLinearColor(.43f,.71f,1.f),FLinearColor(1.f,.83f,.58f)};
 for(int I=0;I<WindowLights.Num();++I){
  if(CityMaterial)WindowLights[I]->SetVectorParameterValue(TEXT("Emission"),Night?Tint[I]*(I==2?95.f:9.f):FLinearColor::Black);
  else WindowLights[I]->SetVectorParameterValue(TEXT("Color"),Tint[I]*(Night?1.f:.08f));
 }
}
void ARedlineMode::Tick(float DeltaSeconds){
 Super::Tick(DeltaSeconds);
 auto* PC=GetWorld()->GetFirstPlayerController();
 if(!PC||!Solar)return;
 if(PC->WasInputKeyJustPressed(EKeys::N)){Cycle=false;SetTimeOfDay(!Night);}
 if(PC->WasInputKeyJustPressed(EKeys::J)){
  Cycle=!Cycle;
  if(Cycle)CycleSeconds=Night?90.:0.;
  else SetTimeOfDay(Night);
 }
 if(Cycle){
  CycleSeconds=FMath::Fmod(CycleSeconds+DeltaSeconds,180.);
  const auto Light=Costa::daylightAt(CycleSeconds);
  if(Night!=(Light.lamps>.5))SetTimeOfDay(!Night);
  LampStrength=float(Light.lamps);
  Solar->SetIntensity(float(Light.lux));
  Solar->SetWorldRotation(FRotator(Light.pitch,Light.azimuth,0));
  Solar->SetLightColor(FLinearColor(float(Light.red),float(Light.green),float(Light.blue)));
 }
 auto* Bike=Cast<ARedlineBike>(PC->GetPawn());
 if(!Bike)return;
 if(DistrictLamps.Num()){
  const FVector Eye=Bike->GetActorLocation();
  TArray<FVector,TInlineAllocator<32>> Local;
  if(LampStrength>.001f)for(const FVector& P:DistrictLamps){
   const double Height=P.Z-Eye.Z;
   if(Height>460&&Height<1300&&FVector::DistSquared2D(P,Eye)<3600.*3600.)Local.Add(P);
  }
  Local.Sort([Eye](const FVector& A,const FVector& B){
   return FVector::DistSquared2D(A,Eye)<FVector::DistSquared2D(B,Eye);
  });
  for(int I=0;I<StreetLights.Num();++I){
   auto* Point=StreetLights[I].Get();
   Point->SetVisibility(Local.IsValidIndex(I));
   if(Local.IsValidIndex(I)){
    Point->SetWorldLocation(Local[I]);
    Point->SetIntensity(2350.f*LampStrength);
   }
  }
  return;
 }
 double Station=FMath::Fmod(Bike->GetRideState().s,double(Costa::Length));
 const int Nearby=FMath::FloorToInt((Station-2)/16);
 for(int I=0;I<StreetLights.Num();++I){
  const int S=16*(Nearby-1+I/2)+2;
  const bool Active=LampStrength>.001f&&Costa::City::inside(S)&&FMath::Abs(Station-S)<18;
  auto* Light=StreetLights[I].Get();
  Light->SetIntensity(1800.f*LampStrength);
  Light->SetVisibility(Active);
  if(Active)Light->SetWorldLocation(Location(Road.at(S,I%2?5.2:-5.2),8.96));
 }
}
ARedlineBike::ARedlineBike(){
 PrimaryActorTick.bCanEverTick=true;
 SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Origin")));
 Chassis=CreateDefaultSubobject<USceneComponent>(TEXT("Chassis"));
 Chassis->SetupAttachment(RootComponent);
 View=CreateDefaultSubobject<UCameraComponent>(TEXT("View"));
 View->SetupAttachment(RootComponent);
 View->FieldOfView=76;
 View->PostProcessSettings.bOverride_BloomIntensity=true;
 View->PostProcessSettings.BloomIntensity=.32f;
 View->PostProcessSettings.bOverride_VignetteIntensity=true;
 View->PostProcessSettings.VignetteIntensity=.19f;
 Headlamp=CreateDefaultSubobject<USpotLightComponent>(TEXT("Headlamp"));
 Headlamp->SetupAttachment(RootComponent);
 Headlamp->SetLightColor(FLinearColor(.84f,.93f,1.f));
 Headlamp->SetCastShadows(false);
 Headlamp->SetInnerConeAngle(12.f);
 Headlamp->SetOuterConeAngle(26.f);
 Headlamp->SetAttenuationRadius(6500.f);
 TailLight=CreateDefaultSubobject<UPointLightComponent>(TEXT("TailLight"));
 TailLight->SetupAttachment(RootComponent);
 TailLight->SetLightColor(FLinearColor(1.f,.025f,.004f));
 TailLight->SetCastShadows(false);
 TailLight->SetAttenuationRadius(245.f);
 static ConstructorHelpers::FObjectFinder<UStaticMesh> Cylinder(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
 static ConstructorHelpers::FObjectFinder<UStaticMesh> Sphere(TEXT("/Engine/BasicShapes/Sphere.Sphere"));
 static ConstructorHelpers::FObjectFinder<UStaticMesh> Cube(TEXT("/Engine/BasicShapes/Cube.Cube"));
 auto Part=[&](const TCHAR* Label,UStaticMesh* Mesh,FVector Position,FVector Size,double Pitch=0.){
  auto* Piece=CreateDefaultSubobject<UStaticMeshComponent>(FName(Label));
  Piece->SetupAttachment(Chassis);
  Piece->SetStaticMesh(Mesh);
  Piece->SetCollisionEnabled(ECollisionEnabled::NoCollision);
  Piece->SetRelativeTransform(FTransform(FRotator(Pitch,0,0),Position,Size));
  return Piece;
 };
 for(int Side:{-1,1}){
  auto* Wheel=Part(Side>0?TEXT("Front"):TEXT("Rear"),Cylinder.Object,FVector(Side*73,0,33),FVector(.66,.66,.17));
  Wheel->SetRelativeRotation(FRotator(0,0,90));
  Wheels.Add(Wheel);
 }
 Part(TEXT("Tank"),Sphere.Object,FVector(16,0,74),FVector(1.17,.52,.68),14);
 Part(TEXT("Seat"),Cube.Object,FVector(-45,0,80),FVector(.77,.35,.14),-12);
 Part(TEXT("Fairing"),Sphere.Object,FVector(56,0,93),FVector(.58,.58,.52));
 Part(TEXT("Fork"),Cylinder.Object,FVector(61,0,64),FVector(.12,.12,.81),21);
 Part(TEXT("Torso"),Sphere.Object,FVector(-6,0,116),FVector(.35,.45,.76),-35);
 Part(TEXT("Helmet"),Sphere.Object,FVector(23,0,151),FVector(.36,.32,.35));
}
void ARedlineBike::LoadRaio(){
 TArray<uint8> Bytes;
 std::vector<Costa::BikeSection> Sections;
 if(!FFileHelper::LoadFileToArray(Bytes,*(FPaths::ProjectContentDir()/TEXT("Redline/Raio600.bin")))||
    !Costa::readBike(Bytes.GetData(),Bytes.Num(),Sections)){
  UE_LOG(LogTemp,Warning,TEXT("Redline: Raio600.bin unavailable or invalid"));
  return;
 }
 auto* Basic=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Raio.M_Raio"),nullptr,LOAD_NoWarn);
 const bool Custom=Basic!=nullptr;
 if(!Basic)Basic=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
 if(!Basic)return;
 for(auto* Piece:Chassis->GetAttachChildren())Piece->SetVisibility(false,true);
 for(int Index=0;Index<Costa::BikePieces;++Index){
  auto* Piece=NewObject<UProceduralMeshComponent>(this);
  AddInstanceComponent(Piece);
  USceneComponent* Parent=Chassis.Get();
  if(Index==5||Index>=7)Parent=Raio[0].Get();
  if(Index==6)Parent=Raio[5].Get();
  Piece->SetupAttachment(Parent);
  Piece->SetCollisionEnabled(ECollisionEnabled::NoCollision);
  Piece->RegisterComponent();
  Raio.Add(Piece);
 }
 TMap<uint32,UMaterialInstanceDynamic*> Colors;
 for(const auto& Src:Sections){
  TArray<FVector> Vertices,Normals;
  TArray<int32> Indices;
  TArray<FVector2D> UV;
  TArray<FProcMeshTangent> Tangents;
  for(const auto& P:Src.points){
   Vertices.Emplace(P.x,P.y,P.z);Normals.Emplace(P.nx,P.ny,P.nz);
  }
  for(auto Index:Src.triangles)Indices.Add(int32(Index));
  auto* Part=Raio[int32(Src.part)].Get();
  int32 Section=Part->GetNumSections();
  Part->CreateMeshSection(Section,Vertices,Indices,Normals,UV,TArray<FColor>(),Tangents,false);
  const bool Leather=Src.part==5||Src.part>=7;
  auto*& Mat=Colors.FindOrAdd(Src.color|(Leather?0x1000000u:0u));
  if(!Mat){
   Mat=UMaterialInstanceDynamic::Create(Basic,this);
   FColor Tint(uint8(Src.color>>16),uint8(Src.color>>8),uint8(Src.color),255);
   Mat->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(Tint));
   if(Custom){
    const bool Visor=Src.color==0x2a4962||Src.color==0x1c3043;
    const bool Metal=Src.color==0xafb6c1||Src.color==0xca9044||Src.color==0x9aabb9;
    const bool Paint=Src.color==0xff421e;
    Mat->SetScalarParameterValue(TEXT("Metallic"),Leather?0.f:Visor?.72f:Metal?.83f:Paint?.23f:.045f);
    Mat->SetScalarParameterValue(TEXT("Roughness"),Leather?.61f:Visor?.11f:Metal?.31f:Paint?.20f:.63f);
   }
  }
  Part->SetMaterial(Section,Mat);
 }
 PoseRaio();
}
void ARedlineBike::PoseRaio(){
 if(Raio.Num()!=Costa::BikePieces)return;
 const auto Deg=[](double Angle){return FMath::RadiansToDegrees(Angle);};
 const double Dive=FMath::Clamp(FMath::Atan2(Rider.fork-Rider.shock,1.46),-.069,.073);
 Raio[0]->SetRelativeLocationAndRotation(FVector(0,0,-50*(Rider.fork+Rider.shock)),FRotator(-Deg(Dive),0,0));
 const double Spin=-Deg(FMath::Fmod(Rider.travel/.332,Costa::Tau));
 for(int I=1;I<=4;I++){
  const double Pitch=I<3?Spin:I==4?Deg(.104-Rider.shock/.63):0.;
  Raio[I]->SetRelativeLocationAndRotation(FVector(I%2?73:-73,0,33.2),FRotator(Pitch,I%2?Deg(Rider.bar):0.,0));
 }
 const double Lean=Rider.bodyLean/.84,Stunt=FMath::Min(1.,FMath::Abs(Rider.lift)*1.45);
 const double Tuck=FMath::Min(1.,Rider.speed/58.);
 const double Pitch=-.62-.28*Tuck*(1-Stunt)-.12*Stunt-Rider.lift*.14+Dive*.53;
 Raio[5]->SetRelativeLocationAndRotation(FVector(-22.5-8.4*Rider.weight,9.7*Lean,92.9+2.3*FMath::Abs(Rider.weight)),FRotator(Deg(Pitch),Deg(.17*Lean),Deg(.26*Lean)));
 Raio[6]->SetRelativeLocationAndRotation(FVector(6.6,0,64),FRotator(Deg(-Pitch-.86*Rider.lift-.055),Deg(.43*Lean),Deg(-.28*Lean)));
 auto Link=[this](int Index,FVector A,FVector B){
  FVector Delta=B-A;
  Raio[Index]->SetRelativeTransform(FTransform(FQuat::FindBetweenNormals(FVector::UpVector,Delta.GetSafeNormal()),A,FVector(1,1,Delta.Size()/100)));
 };
 auto Joint=[](FVector A,FVector B,FVector Pole,double Upper,double Lower){
  const double D=FMath::Max(.001,(B-A).Size());
  FVector Line=(B-A)/D;
  const double Along=(Upper*Upper-Lower*Lower+D*D)/(2*D);
  Pole=(Pole-Line*FVector::DotProduct(Line,Pole)).GetSafeNormal();
  return A+Line*Along+Pole*FMath::Sqrt(FMath::Max(0.,Upper*Upper-Along*Along));
 };
 for(int Side:{-1,1}){
  int Index=Side<0?7:11;
  auto Body=Raio[5]->GetRelativeTransform();
  FVector Shoulder=Body.TransformPosition(FVector(0,Side*21.5,40.1)),Hand(51.4,Side*35.7,101.9);
  FVector Elbow=Joint(Shoulder,Hand,FVector(-.34,Side*.55+.32*Lean,-1),33,35);
  FVector Hip=Body.TransformPosition(FVector(0,Side*12.6,.5)),Foot(-15.1,Side*25.9,41);
  FVector Knee=Joint(Hip,Foot,FVector(1,Side*(.33+.79*FMath::Max(0.,Lean*Side)),.1),41.2,39.5);
  Link(Index,Shoulder,Elbow);Link(Index+1,Elbow,Hand);
  Link(Index+2,Hip,Knee);Link(Index+3,Knee,Foot);
 }
}
void ARedlineBike::BeginPlay(){
 Super::BeginPlay();
 LoadRaio();
 if(InDistrict()){
  if(FParse::Param(FCommandLine::Get(),TEXT("Nove")))District={-152,311,Costa::Tau/4,true};
  if(FParse::Param(FCommandLine::Get(),TEXT("Ibirapuera")))District={98,Costa::Paulista::center(98)-2,Costa::Tau/4-Costa::Paulista::bend(98),false,true};
  if(FParse::Param(FCommandLine::Get(),TEXT("Pinheiros")))District={1422,-5.4,Costa::Tau/4,false,false};
  if(FParse::Param(FCommandLine::Get(),TEXT("Tiete")))District={1388,-1198,-Costa::Tau*.25,false,false};
  if(FParse::Param(FCommandLine::Get(),TEXT("Aurora")))District={395,-481,0,false,false};
  StartDistrict=District;
 }
 for(uint32 Color:{0x262B31u,0x91A1ADu,0xA9281Fu,0xE1DED1u,0x254754u,0x161616u,0xFF290Au,0xFFAD12u}){
  auto* Batch=Attach<UInstancedStaticMeshComponent>(this);
  Batch->SetAbsolute(true,true,true);
  Batch->SetWorldTransform(FTransform::Identity);
  Batch->SetCollisionEnabled(ECollisionEnabled::NoCollision);
  Batch->SetStaticMesh(LoadObject<UStaticMesh>(nullptr,Color==0x161616u?TEXT("/Engine/BasicShapes/Cylinder.Cylinder"):TEXT("/Engine/BasicShapes/Cube.Cube")));
  if(auto* M=Batch->CreateDynamicMaterialInstance(0)){
   M->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(FColor::FromHex(FString::Printf(TEXT("%06X"),Color))));
  }
  TrafficParts.Add(Batch);
 }
}
void ARedlineBike::DrawTraffic(){
 TArray<FTransform> Groups[8];
 for(int i=0;i<Flow.count;++i){
  const auto& Car=Flow.vehicles[i];
  const auto P=InDistrict()?AvenueFlow.pose[i]:Road.at(Car.s,Car.x);
  const double L=Car.length(),W=Car.width();
  FRotator Pose=Heading(P);
  Pose.Yaw+=FMath::RadiansToDegrees(Car.yaw);
  FTransform Base(Pose,Location(P));
  auto Part=[&](int Material,double X,double Y,double Z,double A,double B,double C){
   FTransform Relative(FRotator(0,0,Material==5?90:0),100*FVector(X,Y,Z),FVector(A,B,C));
   Groups[Material].Add(Relative*Base);
  };
  Part(1+i%3,0,0,.7,L,W,.78);
  if(Car.kind==0){
   Part(4,-.2,0,1.29,2.55,W-.21,.53);
   Part(1+i%3,-.2,0,1.57,2.34,W-.18,.08);
   Part(0,-.13,0,1.31,.11,W-.18,.46);
  }else if(Car.kind==1){
   Part(3,-1,0,2.15,L-2,W,2.22);
   Part(4,L*.5-.9,0,1.81,1.77,W-.06,1.44);
   Part(0,-L*.5,0,2.15,.04,.04,2.22);
   for(int Side:{-1,1}){
    Part(1,-L*.5-.03,Side*.4,2.15,.06,.06,2.14);
    Part(0,-L*.5-.05,Side*.32,1.58,.07,.24,.05);
   }
  }else{
   Part(4,0,0,1.92,L-.08,W-.05,1.68);
   Part(3,0,0,2.88,L,W,.27);
   for(int N=-4;N<=4;N++)Part(3,N*1.1,0,1.92,.09,W,1.68);
   for(int N=0;N<6;N++)Part(0,-L*.5,0,1.19+.09*N,.06,1.7,.05);
   Part(1,0,0,3.08,3.2,1.64,.16);
  }
  Part(0,-L*.5,0,.44,.14,W-.11,.13);
  Part(3,-L*.5-.03,0,.66,.04,.46,.14);
  if(Car.target!=Car.lane&&std::fmod(std::abs(Car.change),.65)<.33){
   double Side=(Car.target-Car.lane)*(Car.returning?-1:1);
   Part(7,-L*.5-.04,Side*W*.445,.85,.07,.135,.13);
  }
  for(int Sign:{-1,1}){
   for(int Axle:{-1,1})Part(5,L*.32*Axle,Sign*(W*.5-.09),.35,.7,.7,.22);
   Part(Car.braking?6:2,-L*.5,Sign*W*.34,.85,.06,.42,.14);
  }
 }
 for(int i=0;i<8;i++){
  auto* Batch=TrafficParts[i].Get();
  if(Batch->GetInstanceCount()!=Groups[i].Num()){
   Batch->ClearInstances();
   if(!Groups[i].IsEmpty())Batch->AddInstances(Groups[i],false,false,false);
  }else if(!Groups[i].IsEmpty())Batch->BatchUpdateInstancesTransforms(0,Groups[i],false,true,true);
 }
}
void ARedlineBike::Tick(float DeltaSeconds){
 Super::Tick(DeltaSeconds);
 auto* PC=Cast<APlayerController>(GetController());
 if(!PC)return;
 if(PC->WasInputKeyJustPressed(EKeys::Equals)||PC->WasInputKeyJustPressed(EKeys::Add))Density+=5;
 if(PC->WasInputKeyJustPressed(EKeys::Hyphen)||PC->WasInputKeyJustPressed(EKeys::Subtract))Density-=5;
 Density=FMath::Clamp(Density,0,100);
 const bool FreeRide=InDistrict();
 if(AppliedDensity!=Density){
  if(FreeRide)AvenueFlow.reset(Flow,Density);
  else Flow.reset(Density,Rider);
  AppliedDensity=Density;
 }
 if(CrashTime>0){
  CrashTime-=DeltaSeconds;
  if(CrashTime<=0){
   Rider=Costa::Rider{};
   if(FreeRide){District=StartDistrict;AvenueFlow.reset(Flow,Density);}
   else Flow.reset(Density,Rider);
  }
  else return;
 }
 auto Key=[PC](FKey K){return PC->IsInputKeyDown(K)?1.:0.;};
 auto Axis=[PC](FKey K){return double(PC->GetInputAnalogKeyState(K));};
 double X=FMath::Clamp(Axis(EKeys::Gamepad_LeftX)+Key(EKeys::D)-Key(EKeys::A),-1.,1.);
 double Y=FMath::Clamp(-Axis(EKeys::Gamepad_LeftY)+Key(EKeys::G)-Key(EKeys::F),-1.,1.);
 double Gas=FMath::Max(Key(EKeys::W),Axis(EKeys::Gamepad_RightTriggerAxis));
 double Brake=FMath::Max(Key(EKeys::S),Axis(EKeys::Gamepad_LeftTriggerAxis));
 Accumulator+=FMath::Min(DeltaSeconds,.1f);
 constexpr double Dt=1./120.;
 while(Accumulator>=Dt){
  Accumulator-=Dt;
  if(FreeRide){
   District.step(Rider,Dt,X,Y,Gas,Brake);
   if(AvenueFlow.step(Flow,Dt,District,Rider.speed)>=0){CrashTime=1.4;Accumulator=0;break;}
   continue;
  }
  Rider.step(Dt,X,Y,Gas,Brake);
  if(Flow.step(Dt,Rider)>=0){CrashTime=1.4;Accumulator=0;break;}
 }
 DrawTraffic();
 auto P=FreeRide?District.frame():Road.at(Rider.s,Rider.x);
 SetActorLocationAndRotation(Location(P),Heading(P));
 FRotator Tilt(FMath::RadiansToDegrees(Rider.lift),0,FMath::RadiansToDegrees(Rider.lean));
 FVector Pivot(Rider.lift>0?-73:73,0,33);
 Chassis->SetRelativeLocationAndRotation(Pivot-Tilt.RotateVector(Pivot),Tilt);
 const auto* Mode=GetWorld()->GetAuthGameMode<ARedlineMode>();
 const bool Dark=Mode&&Mode->IsNight();
 Headlamp->SetRelativeLocationAndRotation(Chassis->GetRelativeTransform().TransformPosition(FVector(105,0,86)),FRotator(Tilt.Pitch-4.,0,Tilt.Roll));
 TailLight->SetRelativeLocation(Chassis->GetRelativeTransform().TransformPosition(FVector(-108,0,99)));
 Headlamp->SetIntensity(Dark||District.inside()?9400.f:0.f);
 TailLight->SetIntensity(Dark?float(12.+75.*Brake):0.f);
 if(!Raio.IsEmpty())PoseRaio();
 else for(auto& Wheel:Wheels)Wheel->SetRelativeRotation(FRotator(-FMath::RadiansToDegrees(Rider.travel/.33),0,90));
 bool Front=Rider.trick!=0||FMath::Abs(Rider.lift)>.008||PC->IsInputKeyDown(EKeys::V)||PC->IsInputKeyDown(EKeys::Gamepad_RightThumbstick);
 const double Rise=FMath::Max(0.,Rider.lift);
 FVector Eye=Front?FVector(346+12*Rise+23*FMath::Max(0.,-Rider.lift),0,135+167*Rise+34*FMath::Max(0.,-Rider.lift)):FVector(-440,0,185);
 const double Look=FMath::Clamp(Rider.speed*.45,8.,25.);
 const double Preview=FreeRide?0.:FMath::Clamp(Costa::Road::curvature(Rider.s+Look*.5)*Look*Look*21.,-82.,82.);
 FVector Aim=Front?FVector(-28*Rise,0,102+18*FMath::Abs(Rider.lift)):FVector(350,Preview,98);
 View->SetFieldOfView(Front?68.f:float(72.+FMath::Min(12.,Rider.speed*.19)));
 View->SetRelativeLocationAndRotation(Eye,(Aim-Eye).Rotation());
}

