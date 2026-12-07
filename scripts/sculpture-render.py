"""Offline, independent studio-light render of the exact interactive mesh.
Run sculpture-export.mjs first. Run Blender in background with this script.
The resulting RGBA PNG can be encoded as WebP using Pillow.
"""
import bpy, json, os
from mathutils import Vector
from pathlib import Path
from math import radians

bpy.ops.wm.read_factory_settings(use_empty=True)
data = json.loads(Path('/tmp/forma-sculpture.json').read_text())
def triples(a):
    return list(zip(*(iter(a),)*3))
mesh = bpy.data.meshes.new('Laminated trefoil')
mesh.from_pydata(triples(data['points']), [], triples(data['triangles']))
mesh.update()
sculpture = bpy.data.objects.new('Machined trefoil',mesh)
scene = bpy.context.scene
scene.collection.objects.link(sculpture)
for face in mesh.polygons:
    face.use_smooth = True
mesh.normals_split_custom_set_from_vertices(triples(data['normals']))
def metal(name, tint, roughness):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    node = material.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*tint,1)
    node.inputs['Metallic'].default_value = 1
    node.inputs['Roughness'].default_value = roughness
    return material
mesh.materials.append(metal('Machined titanium',(.70,.73,.75),.205))
mesh.materials.append(metal('Blue inlay',(.025,.38,.86),.245))
for face in mesh.polygons:
    face.material_index = int(face.index//(data['sheetIndices']//3) == 6)
world = bpy.data.worlds.new('Dark studio')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value=(.065,.068,.075,1)
world.node_tree.nodes['Background'].inputs[1].default_value=0.65
scene.world = world
def softbox(pos,w,h,strength,tint):
    bpy.ops.mesh.primitive_plane_add(size=1,location=pos)
    plane=bpy.context.object
    plane.name='Reflection card'
    plane.rotation_euler=(-plane.location).to_track_quat('Z','Y').to_euler()
    plane.scale=(w,h,1)
    plane.visible_camera=False
    mat=bpy.data.materials.new('Softbox')
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    emission=nodes.new('ShaderNodeEmission')
    emission.inputs[0].default_value=(*tint,1)
    emission.inputs[1].default_value=strength
    mat.node_tree.links.new(emission.outputs[0],nodes['Material Output'].inputs[0])
    plane.data.materials.append(mat)
softbox((-3.5,4.6,2.8),5.5,3.2,7.5,(1,.99,.97))
softbox((4.5,1.6,1.4),1.8,6.8,6.2,(.96,.98,1))
softbox((.6,-4.6,.8),4.0,1.9,2.8,(.96,.97,1))
softbox((-4,-.8,-2.4),2.9,4.1,4.4,(.94,.97,1))
softbox((.15,3.8,-3.2),5.7,.7,5.3,(1,.99,.96))
softbox((-2.6,.45,5.7),2.1,4.4,1.1,(1,1,1))
bpy.ops.object.camera_add(location=(0,0,8))
camera=bpy.context.object
camera.rotation_euler=(0,0,0)
camera.data.type='ORTHO'
camera.data.ortho_scale=4.95
scene.camera=camera
scene.render.engine='CYCLES'
scene.cycles.samples=int(os.environ.get('FORMA_RENDER_SAMPLES','24'))
scene.cycles.use_denoising=True
scene.cycles.max_bounces=5
scene.render.film_transparent=True
scene.render.resolution_x=1120
scene.render.resolution_y=1000
scene.render.resolution_percentage=int(os.environ.get('FORMA_RENDER_PCT','100'))
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='AgX'
if os.environ.get('FORMA_TURNTABLE'):
    angles = range(1,24,2) if os.environ.get('FORMA_ODD_FRAMES') else range(1,24)
    for i in angles:
        sculpture.rotation_euler.y=radians(i*15)
        scene.render.filepath='/tmp/forma-sculpture-24-'+str(i)+'.png'
        bpy.ops.render.render(write_still=True)
else:
    scene.render.filepath='/tmp/forma-sculpture.png'
    bpy.ops.render.render(write_still=True)
