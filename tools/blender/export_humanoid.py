"""Export the humanoid for the FitnessAI Signals section.

Run inside Blender (untested here: Blender was not available when this was written):
    blender your_character.blend --background --python tools/blender/export_humanoid.py

Expects collections named Body, Muscles, optional Wire, and Internal (Brain, Heart, DigestiveSystem objects),
all in one pose, facing +Y in Blender (exports as +Z up-axis-converted glTF: facing +Z, Y up).
"""
import bpy, os

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "public", "models", "humanoid.glb")

def collection(name):
    return bpy.data.collections.get(name)

def apply_modifiers(coll):
    deps = bpy.context.evaluated_depsgraph_get()
    for obj in coll.all_objects:
        if obj.type == "MESH":
            bpy.context.view_layer.objects.active = obj
            for mod in list(obj.modifiers):
                try:
                    bpy.ops.object.modifier_apply(modifier=mod.name)
                except RuntimeError:
                    pass

def rename_group(coll, name):
    # The site finds layers by ancestor name, so the collection becomes an empty parent named exactly Body / Muscles / Wire.
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    for obj in coll.objects:
        obj.parent = root
    return root

for name in ("Body", "Muscles", "Wire"):
    c = collection(name)
    if c:
        apply_modifiers(c)
        rename_group(c, name)

# Internal organs sit at the top level so their names are matched directly.
internal = collection("Internal")
if internal:
    for obj in internal.objects:
        obj.parent = None

bpy.ops.export_scene.gltf(
    filepath=os.path.abspath(OUT),
    export_format="GLB",
    export_apply=True,
    export_draco_mesh_compression_enable=True,
    export_yup=True,
    export_image_format="AUTO",
)
print("wrote", os.path.abspath(OUT))
