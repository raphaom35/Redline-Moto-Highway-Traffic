using UnrealBuildTool;
public class Redline : ModuleRules {
 public Redline(ReadOnlyTargetRules target) : base(target) {
  PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
  PublicDependencyModuleNames.AddRange(new[]{"Core","CoreUObject","Engine","InputCore","EnhancedInput","ProceduralMeshComponent"});
 }
}
