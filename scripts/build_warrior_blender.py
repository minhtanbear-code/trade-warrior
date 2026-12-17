"""
Script chạy trực tiếp bằng Blender 5.3.1 (F:\Blender\blender.exe -b -P scripts/build_warrior_blender.py)
để dựng nhân vật Chiến Binh Giáp Kim Loại (PBR + Animation Idle) và xuất ra public/models/warrior.glb.
"""
import math
import os
import bpy

# 1. Xóa toàn bộ object mặc định trong scene
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)


def make_pbr_material(name, base_color, metallic=0.9, roughness=0.2, emission_color=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if emission_color is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission_color, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


mat_obsidian = make_pbr_material("TW_Obsidian_Armor", (0.04, 0.015, 0.02), metallic=0.92, roughness=0.20)
mat_crimson = make_pbr_material("TW_Crimson_Chrome", (0.65, 0.015, 0.01), metallic=0.96, roughness=0.13)
mat_silver = make_pbr_material("TW_Silver_Trim", (0.85, 0.85, 0.90), metallic=0.95, roughness=0.15)
mat_visor = make_pbr_material(
    "TW_Visor_Glow", (1.0, 0.1, 0.08), metallic=0.1, roughness=0.1, emission_color=(0.88, 0.02, 0.0), emission_strength=4.0
)
mat_core = make_pbr_material(
    "TW_Core_Glow", (1.0, 1.0, 1.0), metallic=0.0, roughness=0.05, emission_color=(1.0, 1.0, 1.0), emission_strength=5.0
)
mat_cape = make_pbr_material("TW_Crimson_Cape", (0.18, 0.008, 0.012), metallic=0.15, roughness=0.68)


def add_smooth_bevel(obj, width=0.018, segments=3):
    bev = obj.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = width
    bev.segments = segments
    bev.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()


# Tạo Empty gốc để gắn animation tổng thể (nhịp thở / trôi nhẹ)
bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0))
root = bpy.context.active_object
root.name = "WarriorRoot"

# Empty thân trên để tạo chuyển động thở độc lập
bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 1.05))
upper_body = bpy.context.active_object
upper_body.name = "UpperBody"
upper_body.parent = root


def create_box_part(name, loc, scale, rot=(0, 0, 0), mat=mat_obsidian, parent=upper_body, bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    add_smooth_bevel(obj, width=bevel, segments=3)
    obj.parent = parent
    return obj


# --- PHẦN CHÂN & ỦNG GIÁC (gắn vào root, chạm đất Z=0) ---
for side, sign in [("L", -1), ("R", 1)]:
    # Đùi
    create_box_part(f"Thigh_{side}", (sign * 0.16, 0.0, 0.72), (0.17, 0.19, 0.44), (0, sign * -0.04, 0), mat_obsidian, root, 0.025)
    # Bảo vệ gối
    create_box_part(f"Knee_{side}", (sign * 0.17, -0.09, 0.50), (0.13, 0.08, 0.13), (0.2, 0, 0), mat_crimson, root, 0.02)
    # Ống chân
    create_box_part(f"Shin_{side}", (sign * 0.18, 0.02, 0.28), (0.15, 0.17, 0.44), (0.05, 0, 0), mat_obsidian, root, 0.022)
    # Ủng chiến binh
    create_box_part(f"Boot_{side}", (sign * 0.18, -0.04, 0.06), (0.16, 0.28, 0.12), (0, 0, 0), mat_crimson, root, 0.02)

# Hông / Thắt lưng giáp
create_box_part("Pelvis", (0, 0, 0.96), (0.38, 0.24, 0.18), (0, 0, 0), mat_obsidian, root, 0.025)
create_box_part("BeltBuckle", (0, -0.12, 0.97), (0.12, 0.05, 0.10), (0, 0, 0), mat_crimson, root, 0.015)

# --- THÂN TRÊN & GIÁP NGỰC (local Z tương đối với UpperBody tại Z=1.05) ---
create_box_part("Abdomen", (0, 0, 0.06), (0.32, 0.22, 0.22), (0, 0, 0), mat_obsidian, upper_body, 0.02)
create_box_part("ChestPlate", (0, -0.02, 0.28), (0.48, 0.30, 0.34), (-0.06, 0, 0), mat_obsidian, upper_body, 0.03)
create_box_part("ChestTrim_L", (-0.15, -0.15, 0.32), (0.18, 0.07, 0.22), (-0.1, 0.15, 0.22), mat_crimson, upper_body, 0.015)
create_box_part("ChestTrim_R", (0.15, -0.15, 0.32), (0.18, 0.07, 0.22), (-0.1, -0.15, -0.22), mat_crimson, upper_body, 0.015)

# Lõi năng lượng trắng phát sáng ở ngực
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.065, location=(0, -0.17, 0.30))
core = bpy.context.active_object
core.name = "ChestEnergyCore"
core.scale = (1.0, 0.45, 1.35)
bpy.ops.object.transform_apply(scale=True)
core.data.materials.append(mat_core)
core.parent = upper_body

# --- ĐẦU & MŨ GIÁP CHIẾN BINH ---
create_box_part("Neck", (0, 0.01, 0.48), (0.14, 0.14, 0.12), (0, 0, 0), mat_obsidian, upper_body, 0.015)
create_box_part("HelmetBase", (0, -0.01, 0.64), (0.24, 0.28, 0.28), (0.04, 0, 0), mat_obsidian, upper_body, 0.045)
create_box_part("HelmetCrest", (0, 0.02, 0.79), (0.06, 0.28, 0.12), (-0.12, 0, 0), mat_crimson, upper_body, 0.015)
create_box_part("HelmetJaw", (0, -0.07, 0.56), (0.20, 0.16, 0.11), (0.15, 0, 0), mat_silver, upper_body, 0.02)

# Khe mắt phát sáng đỏ
create_box_part("VisorSlit", (0, -0.145, 0.64), (0.17, 0.04, 0.032), (0.05, 0, 0), mat_visor, upper_body, 0.006)

# --- VAI & CÁNH TAY ---
for side, sign in [("L", -1), ("R", 1)]:
    # Giáp vai nhọn góc cạnh
    create_box_part(
        f"Pauldron_{side}",
        (sign * 0.35, 0.0, 0.39),
        (0.24, 0.28, 0.18),
        (0.0, sign * 0.32, 0.0),
        mat_crimson,
        upper_body,
        0.025,
    )
    # Bắp tay
    create_box_part(
        f"UpperArm_{side}",
        (sign * 0.37, 0.01, 0.16),
        (0.13, 0.14, 0.30),
        (0.05, sign * 0.10, 0),
        mat_obsidian,
        upper_body,
        0.02,
    )
    # Găng tay giáp
    create_box_part(
        f"Forearm_{side}",
        (sign * 0.40, -0.04, -0.10),
        (0.14, 0.15, 0.30),
        (-0.22, sign * 0.06, 0),
        mat_obsidian,
        upper_body,
        0.02,
    )
    create_box_part(
        f"GauntletTrim_{side}",
        (sign * 0.42, -0.06, -0.12),
        (0.05, 0.16, 0.22),
        (-0.22, sign * 0.06, 0),
        mat_crimson,
        upper_body,
        0.01,
    )

# --- ÁO CHOÀNG PHÍA SAU ---
bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0, 0.22, 0.05))
cape = bpy.context.active_object
cape.name = "WarriorCape"
cape.scale = (0.78, 1.35, 1.0)
cape.rotation_euler = (math.radians(82), 0, 0)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
solid = cape.modifiers.new(name="Solidify", type="SOLIDIFY")
solid.thickness = 0.02
cape.data.materials.append(mat_cape)
bpy.ops.object.shade_smooth()
cape.parent = upper_body

# --- ANIMATION IDLE (120 frames, lặp mượt) ---
bpy.context.scene.frame_start = 1
bpy.context.scene.frame_end = 120

keyframes = [
    (1, 1.05, 0.0),
    (60, 1.075, 0.04),
    (120, 1.05, 0.0),
]

for frame, z_pos, rot_y in keyframes:
    upper_body.location = (0, 0, z_pos)
    upper_body.rotation_euler = (0, rot_y, 0)
    upper_body.keyframe_insert(data_path="location", frame=frame)
    upper_body.keyframe_insert(data_path="rotation_euler", frame=frame)

# Đặt tên action là Idle để useAnimations nhận diện ngay
if upper_body.animation_data and upper_body.animation_data.action:
    upper_body.animation_data.action.name = "Idle"

# Xuất ra public/models/warrior.glb với nén Draco
output_path = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "models", "warrior.glb")
)
os.makedirs(os.path.dirname(output_path), exist_ok=True)

bpy.ops.export_scene.gltf(
    filepath=output_path,
    export_format="GLB",
    use_selection=False,
    export_apply=True,
    export_animations=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
    export_materials="EXPORT",
)

print(f"SUCCESS: Exported Blender Warrior GLB -> {output_path}")
