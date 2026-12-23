using UnrealBuildTool;
public class RedlineEditorTarget : TargetRules {
 public RedlineEditorTarget(TargetInfo target) : base(target) {
  Type = TargetType.Editor;
  DefaultBuildSettings = BuildSettingsVersion.Latest;
  ExtraModuleNames.Add("Redline");
 }
}
