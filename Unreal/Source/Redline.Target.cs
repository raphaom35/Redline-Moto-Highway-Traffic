using UnrealBuildTool;
public class RedlineTarget : TargetRules {
 public RedlineTarget(TargetInfo target) : base(target) {
  Type = TargetType.Game;
  DefaultBuildSettings = BuildSettingsVersion.Latest;
  ExtraModuleNames.Add("Redline");
 }
}
