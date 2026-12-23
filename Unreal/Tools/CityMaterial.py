"""Create the reusable UE surface used by the runtime city facades."""
import unreal as ue

folder = "/Game/Art"
name = "M_Centro"
assets = ue.EditorAssetLibrary
if assets.does_asset_exist(folder + "/" + name):
    raise RuntimeError("M_Centro already exists. No material was overwritten.")
assets.make_directory(folder)
material = ue.AssetToolsHelpers.get_asset_tools().create_asset(
    name, folder, ue.Material, ue.MaterialFactoryNew())
material.set_editor_property("two_sided", True)
edit = ue.MaterialEditingLibrary
for label, prop, value, height in [
    ("Color", ue.MaterialProperty.MP_BASE_COLOR, ue.LinearColor(1, 1, 1, 1), 0),
    ("Emission", ue.MaterialProperty.MP_EMISSIVE_COLOR, ue.LinearColor(0, 0, 0, 1), 230),
    ("Roughness", ue.MaterialProperty.MP_ROUGHNESS, 0.53, 420),
]:
    cls = ue.MaterialExpressionVectorParameter if label != "Roughness" else ue.MaterialExpressionScalarParameter
    node = edit.create_material_expression(material, cls, -430, height)
    node.set_editor_property("parameter_name", label)
    node.set_editor_property("default_value", value)
    if not edit.connect_material_property(node, "", prop):
        raise RuntimeError("Material input failed: " + label)
edit.recompile_material(material)
assets.save_loaded_asset(material, False)
ue.log("M_Centro ready. Start Play to create dynamic instances.")

