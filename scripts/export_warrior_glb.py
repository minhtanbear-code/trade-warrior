"""
Script chạy trong Blender (Scripting tab hoặc blender -b model.blend -P scripts/export_warrior_glb.py)
để xuất nhân vật chiến binh sang public/models/warrior.glb với nén Draco chuẩn cho web.
"""
import os
import bpy

OUTPUT_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "models", "warrior.glb")
)
os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

bpy.ops.export_scene.gltf(
    filepath=OUTPUT_PATH,
    export_format="GLB",
    use_selection=False,
    export_apply=True,
    export_animations=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
    export_materials="EXPORT",
)

print(f"Exported Trade Warrior GLB to: {OUTPUT_PATH}")
