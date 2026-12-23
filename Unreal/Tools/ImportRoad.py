"""Run from the Unreal Python console. Source maps are shared with the offline build."""
from pathlib import Path
import base64
import json
import unreal as ue

root = Path(ue.Paths.convert_relative_path_to_full(ue.Paths.project_dir()))
source = (root.parent / "pista.js").read_text(encoding="utf-8-sig")
maps = json.loads(source.split("=", 1)[1].strip().rstrip(";"))
cache = root / "Saved" / "RoadMaps"
cache.mkdir(parents=True, exist_ok=True)
folder = "/Game/Art"
assets = ue.EditorAssetLibrary
tools = ue.AssetToolsHelpers.get_asset_tools()
assets.make_directory(folder)
material_path = folder + "/M_Asfalto"
if assets.does_asset_exist(material_path):
    raise RuntimeError("M_Asfalto already exists. No asset was overwritten.")

config = [
    ("Albedo", ue.MaterialProperty.MP_BASE_COLOR, ue.MaterialSamplerType.SAMPLERTYPE_COLOR),
    ("Normal", ue.MaterialProperty.MP_NORMAL, ue.MaterialSamplerType.SAMPLERTYPE_NORMAL),
    ("Roughness", ue.MaterialProperty.MP_ROUGHNESS, ue.MaterialSamplerType.SAMPLERTYPE_MASKS),
    ("Wear", None, ue.MaterialSamplerType.SAMPLERTYPE_MASKS),
]
textures = {}
for label, prop, sampler in config:
    name = "T_Asfalto_" + label
    path = folder + "/" + name
    if not assets.does_asset_exist(path):
        image = cache / (name + ".png")
        if label == "Wear":
            image.write_bytes((root / "Tools" / "Desgaste.png").read_bytes())
        else:
            image.write_bytes(base64.b64decode(maps[label].split(",", 1)[1], validate=True))
        job = ue.AssetImportTask()
        for key, value in dict(filename=str(image), destination_path=folder, destination_name=name,
                               automated=True, replace_existing=False, save=True).items():
            job.set_editor_property(key, value)
        tools.import_asset_tasks([job])
    texture = assets.load_asset(path)
    if not isinstance(texture, ue.Texture2D):
        raise RuntimeError("Missing texture " + path)
    if label == "Normal":
        texture.set_editor_property("compression_settings", ue.TextureCompressionSettings.TC_NORMALMAP)
        texture.set_editor_property("flip_green_channel", True)
    if label in ("Roughness", "Wear"):
        texture.set_editor_property("compression_settings", ue.TextureCompressionSettings.TC_MASKS)
    texture.set_editor_property("srgb", label == "Albedo")
    assets.save_loaded_asset(texture, False)
    textures[label] = texture
edit = ue.MaterialEditingLibrary
material = tools.create_asset("M_Asfalto", folder, ue.Material, ue.MaterialFactoryNew())
def expr(cls, x, y, **values):
    result = edit.create_material_expression(material, cls, x, y)
    for key, value in values.items():
        result.set_editor_property(key, value)
    return result

def link(source, output, target, pin):
    if not edit.connect_material_expressions(source, output, target, pin):
        raise RuntimeError("Cannot connect " + pin)

samples = {}
for index, (label, prop, sampler) in enumerate(config):
    node = expr(ue.MaterialExpressionTextureSample, -1060, index*310)
    node.set_editor_property("texture", textures[label])
    node.set_editor_property("sampler_type", sampler)
    samples[label] = node

# Source UV0 spans 0..1.26 across the 12.6 m road. Centre the 16 m overlay.
uv = expr(ue.MaterialExpressionTextureCoordinate, -1710, 920, u_tiling=.625, v_tiling=.125)
offset = expr(ue.MaterialExpressionConstant2Vector, -1710, 1150, r=.10625, g=0.)
shift = expr(ue.MaterialExpressionAdd, -1350, 920)
link(uv, "", shift, "A")
link(offset, "", shift, "B")
link(shift, "", samples["Wear"], "UVs")
for index, (label, prop, _) in enumerate(config[:3]):
    node = samples[label]
    channel = "RGB"
    if label != "Normal":
        color = label == "Albedo"
        y = index * 310
        gain = expr(ue.MaterialExpressionMultiply, -800, y, const_b=.81 if color else .61)
        link(samples["Wear"], "R" if color else "G", gain, "A")
        bias = expr(ue.MaterialExpressionAdd, -615, y, const_b=.65 if color else .71)
        link(gain, "", bias, "A")
        product = expr(ue.MaterialExpressionMultiply, -340, y)
        link(node, "RGB" if color else "R", product, "A")
        link(bias, "", product, "B")
        node, channel = product, ""
    if not edit.connect_material_property(node, channel, prop):
        raise RuntimeError("Cannot connect " + label)
edit.recompile_material(material)
assets.save_loaded_asset(material, False)
ue.log("Redline asphalt ready. Start Play to load the road material.")
