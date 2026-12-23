"""Run once in the Unreal editor Python console. Updates material and Nanite settings on SM_Outono."""
from pathlib import Path
import unreal as ue

folder = "/Game/Art"
path = folder + "/SM_Outono"
source = Path(ue.Paths.convert_relative_path_to_full(ue.Paths.project_dir())) / "Art" / "SM_Outono.glb"
if not source.is_file():
    raise FileNotFoundError(source)
tools = ue.AssetToolsHelpers.get_asset_tools()
assets = ue.EditorAssetLibrary
assets.make_directory(folder)
if not assets.does_asset_exist(path):
    task = ue.AssetImportTask()
    for key, value in dict(filename=str(source), destination_path=folder,
                           destination_name="SM_Outono", automated=True,
                           replace_existing=False, save=True).items():
        task.set_editor_property(key, value)
    tools.import_asset_tasks([task])
    meshes = [obj for obj in task.get_objects() if isinstance(obj, ue.StaticMesh)]
    if len(meshes) != 1:
        raise RuntimeError("Expected one static mesh. Check the GLB import log.")
    mesh = meshes[0]
    if not assets.does_asset_exist(path) and not assets.rename_loaded_asset(mesh, path):
        raise RuntimeError("Could not place SM_Outono in /Game/Art")
else:
    mesh = assets.load_asset(path)
if not isinstance(mesh, ue.StaticMesh):
    raise RuntimeError("SM_Outono must be a static mesh")
if not 900 <= mesh.get_bounds().box_extent.z * 2 <= 1250:
    raise RuntimeError("Check glTF axis and centimetre conversion")
name = "M_RedlineAutumn"
mat_path = folder + "/" + name
if not assets.does_asset_exist(mat_path):
    mat = tools.create_asset(name, folder, ue.Material, ue.MaterialFactoryNew())
    mat.set_editor_property("two_sided", True)
    edit = ue.MaterialEditingLibrary
    rgb = edit.create_material_expression(mat, ue.MaterialExpressionVertexColor, -400, 0)
    if not edit.connect_material_property(rgb, "", ue.MaterialProperty.MP_BASE_COLOR):
        raise RuntimeError("Vertex color connection failed")
    rough = edit.create_material_expression(mat, ue.MaterialExpressionConstant, -400, 210)
    rough.set_editor_property("r", 0.87)
    edit.connect_material_property(rough, "", ue.MaterialProperty.MP_ROUGHNESS)
    edit.recompile_material(mat)
    assets.save_loaded_asset(mat)
else:
    mat = assets.load_asset(mat_path)
mesh.set_material(0, mat)
editor = ue.get_editor_subsystem(ue.StaticMeshEditorSubsystem)
settings = editor.get_nanite_settings(mesh)
settings.set_editor_property("enabled", True)
settings.set_editor_property("preserve_area", True)
editor.set_nanite_settings(mesh, settings, True)
assets.save_loaded_asset(mesh, False)
ue.log("Redline tree imported. Check Nanite visualization during Play.")
