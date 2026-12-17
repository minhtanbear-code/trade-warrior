import bpy


def _auto_start_mcp():
    try:
        if "blender_mcp" not in bpy.context.preferences.addons:
            bpy.ops.preferences.addon_enable(module="blender_mcp")
        bpy.ops.blendermcp.start_server()
        print("BlenderMCP server auto-started on localhost:9876")
    except Exception as exc:
        print(f"BlenderMCP auto-start warning: {exc}")
    return None


bpy.app.timers.register(_auto_start_mcp, first_interval=1.0)
