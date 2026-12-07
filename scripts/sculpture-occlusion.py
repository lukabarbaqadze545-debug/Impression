"""Bake a tiny vertex ambient occlusion field for the live WebGL sculpture.
Run from the studio directory with Blender after sculpture-export.mjs.
"""
import json, math
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
mesh = json.loads(Path('/tmp/forma-sculpture.json').read_text())
def vectors(values):
    return list(zip(*[iter(values)]*3))
verts = vectors(mesh['points'])
normals = vectors(mesh['normals'])
tree = BVHTree.FromPolygons(verts, vectors(mesh['triangles']), all_triangles=True)
directions=[]
for sample in range(40):
    a = 2*math.pi*sample*.61803398875
    r = math.sqrt((sample+.5)/40)
    directions.append((r*math.cos(a),r*math.sin(a),math.sqrt(1-r*r)))
result=bytearray()
for layer in range(mesh['layers']):
    for i in range(80):
        for k in range(12):
            j=(layer*240+i*3)*12+k
            n=Vector(normals[j])
            origin=Vector(verts[j])+n*.001
            tangent=n.orthogonal().normalized()
            bitangent=n.cross(tangent)
            exposure=0.
            for x,y,z in directions:
                hit,_,_,distance=tree.ray_cast(origin,tangent*x+bitangent*y+n*z,.95)
                exposure+=1 if hit is None else min(1,distance/.95)
            result.append(round(255*(.10+.90*exposure/len(directions))))
path=Path(__file__).resolve().parent.parent/'public'/'sculpture-occlusion.bin'
path.write_bytes(result)
