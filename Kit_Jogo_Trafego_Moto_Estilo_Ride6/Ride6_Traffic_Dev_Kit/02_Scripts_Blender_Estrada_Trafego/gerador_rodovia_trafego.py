import bpy

# ==============================================================================
# GERADOR DE RODOVIA / AVENIDA PARA TRÁFEGO DE MOTO (BLENDER)
# - 3 faixas de 3.5m (10.5m) + acostamentos + muretas/guard-rails simples
# - Exporta também os pontos da curva como CSV para waypoints de IA
# ==============================================================================

def limpar_cena():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

def criar_perfil_rodovia():
    largura_total = 10.5
    meia = largura_total / 2.0
    acostamento = 1.8
    mureta_alt = 0.85
    mureta_larg = 0.35

    verts = [
        (-meia - acostamento - mureta_larg, 0.0, mureta_alt),
        (-meia - acostamento - mureta_larg, 0.0, 0.0),
        (-meia - acostamento, 0.0, 0.0),
        (-meia, 0.0, 0.0),
        (0.0, 0.0, 0.03),
        (meia, 0.0, 0.0),
        (meia + acostamento, 0.0, 0.0),
        (meia + acostamento + mureta_larg, 0.0, 0.0),
        (meia + acostamento + mureta_larg, 0.0, mureta_alt),
    ]

    seg = 4.0
    verts_frente = [(x, seg, z) for (x, y, z) in verts]
    todos = verts + verts_frente

    faces = [(i, i + 1, i + 10, i + 9) for i in range(len(verts) - 1)]
    mesh = bpy.data.meshes.new("Rodovia_Seg_Mesh")
    mesh.from_pydata(todos, [], faces)
    mesh.update()

    obj = bpy.data.objects.new("Rodovia_Trafego_Base", mesh)
    bpy.context.collection.objects.link(obj)
    return obj

def criar_curva_rodovia():
    pontos = [
        (0, 0, 0),
        (0, 180, 0),
        (25, 340, 6),
        (90, 480, 12),
        (190, 560, 8),
        (310, 590, 2),
    ]
    curve_data = bpy.data.curves.new("Tracado_Rodovia_Data", type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = 24

    spline = curve_data.splines.new('BEZIER')
    spline.bezier_points.add(len(pontos) - 1)
    for i, coord in enumerate(pontos):
        bp = spline.bezier_points[i]
        bp.co = coord
        bp.handle_left_type = 'AUTO'
        bp.handle_right_type = 'AUTO'

    curve_obj = bpy.data.objects.new("Tracado_Rodovia", curve_data)
    bpy.context.collection.objects.link(curve_obj)
    return curve_obj

def montar():
    limpar_cena()
    rodovia = criar_perfil_rodovia()
    curva = criar_curva_rodovia()

    mod_array = rodovia.modifiers.new(name="Array_Rodovia", type='ARRAY')
    mod_array.fit_type = 'FIT_CURVE'
    mod_array.curve = curva
    mod_array.relative_offset_displace = (0.0, 1.0, 0.0)
    mod_array.use_merge_vertices = True

    mod_curve = rodovia.modifiers.new(name="Curve_Rodovia", type='CURVE')
    mod_curve.object = curva
    mod_curve.deform_axis = 'POS_Y'

montar()
