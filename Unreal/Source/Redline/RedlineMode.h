#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/Pawn.h"
#include "GameFramework/HUD.h"
#include "Traffic.h"
#include "Paulista.h"
#include "Express.h"
#include "RedlineMode.generated.h"

UCLASS()
class ARedlineHUD : public AHUD {
 GENERATED_BODY()
public:
 virtual void DrawHUD() override;
};

UCLASS()
class ARedlineMode : public AGameModeBase {
 GENERATED_BODY()
public:
 ARedlineMode();
 virtual void BeginPlay() override;
 virtual void Tick(float DeltaSeconds) override;
 bool IsNight()const{return Night;}
private:
 UPROPERTY() TObjectPtr<class UDirectionalLightComponent> Solar;
 UPROPERTY() TArray<TObjectPtr<class UPointLightComponent>> StreetLights;
 UPROPERTY() TArray<TObjectPtr<class UMaterialInstanceDynamic>> WindowLights;
 TArray<FVector> DistrictLamps;
 bool Night=false;
 bool Cycle=false;
 double CycleSeconds=0.;
 float LampStrength=0.f;
 bool CityMaterial=false;
 void SetTimeOfDay(bool AfterDark);
};
UCLASS()
class ARedlineBike : public APawn {
 GENERATED_BODY()
public:
 ARedlineBike();
 virtual void BeginPlay() override;
 virtual void Tick(float DeltaSeconds) override;
 UPROPERTY(EditAnywhere,Category="Traffic",meta=(ClampMin="0",ClampMax="100"))
 int32 Density=60;
 double CrashTime=0;
 const Costa::Rider& GetRideState()const{return Rider;}
 const Costa::Paulista& GetDistrict()const{return District;}
private:
 Costa::Paulista District;
 Costa::Paulista StartDistrict;
 Costa::Express AvenueFlow;
 void DrawTraffic();
 void LoadRaio();
 void PoseRaio();
 UPROPERTY() TArray<TObjectPtr<class UProceduralMeshComponent>> Raio;
 UPROPERTY() TArray<TObjectPtr<class UInstancedStaticMeshComponent>> TrafficParts;
 UPROPERTY() TObjectPtr<class UCameraComponent> View;
 UPROPERTY() TObjectPtr<class USpotLightComponent> Headlamp;
 UPROPERTY() TObjectPtr<class UPointLightComponent> TailLight;
 UPROPERTY() TObjectPtr<USceneComponent> Chassis;
 UPROPERTY() TArray<TObjectPtr<class UStaticMeshComponent>> Wheels;
 Costa::Rider Rider;
 Costa::Traffic Flow;
 int32 AppliedDensity=-1;
 double Accumulator=0;
};
