import bpy, math, numpy as np, pathlib, json, struct
from mathutils import Vector
P=pathlib.Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
# Generated, repeatable 128px microfinish maps for worn metal; authored, no external imagery.
rng=np.random.default_rng(27)
N=128
x,y=np.meshgrid(np.arange(N)/N,np.arange(N)/N)
h=.04*np.sin(2*np.pi*(x*8+y*3))+.025*np.sin(2*np.pi*(x*17-y*12))+.012*rng.standard_normal((N,N))
def tex(name,rgba,noncolor=True):
    im=bpy.data.images.new(name,width=N,height=N,alpha=True)
    im.colorspace_settings.name="Non-Color" if noncolor else "sRGB"
    im.pixels.foreach_set(np.asarray(rgba,dtype=np.float32).ravel())
    im.pack(); return im
r=np.clip(.5+h*2,.2,.72); ones=np.ones_like(r)
rough=tex('Timebreak_roughness',np.stack([r,r,r,ones],axis=-1))
dx=(np.roll(h,-1,1)-np.roll(h,1,1))*1.8
dy=(np.roll(h,-1,0)-np.roll(h,1,0))*1.8
norm=np.stack([-dx,-dy,ones],axis=-1);norm/=np.linalg.norm(norm,axis=-1,keepdims=True)
normal=tex('Timebreak_tangent_normal',np.concatenate([norm*.5+.5,ones[...,None]],axis=-1))
def mat(name,col,metal,roughness,em=0,micro=False):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*col,1)
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*col,1);bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=roughness
    if em:
        bs.inputs['Emission Color'].default_value=(*col,1);bs.inputs['Emission Strength'].default_value=em
    if micro:
        t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=rough;m.node_tree.links.new(t.outputs['Color'],bs.inputs['Roughness'])
        t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=normal
        nm=m.node_tree.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.45;m.node_tree.links.new(t.outputs['Color'],nm.inputs['Color']);m.node_tree.links.new(nm.outputs['Normal'],bs.inputs['Normal'])
    return m
steel=mat('Brushed midnight alloy',(.045,.075,.12),.72,.49,micro=True)
copper=mat('Weathered copper casing',(.5,.19,.075),.66,.48,micro=True)
stone=mat('Graphite ceramic',(.18,.2,.25),.12,.66)
amber=mat('Present timeline amber',(.95,.28,.035),.12,.24,4)
ice=mat('Alternate timeline indigo',(.18,.23,.95),.18,.22,3.5)
black=mat('Void polymer',(.015,.018,.026),.02,.74)
def setup(obj,name,m):
    obj.name=name;obj.data.materials.append(m);return obj
def box(name,pos,size,m,bevel=.035,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos,rotation=(0,0,rot));o=bpy.context.object
    o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        md=o.modifiers.new('Manufactured chamfers','BEVEL');md.width=bevel;md.segments=1
        md=o.modifiers.new('Face weighted normals','WEIGHTED_NORMAL')
    return setup(o,name,m)
def cyl(name,pos,r,depth,m,n=12,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=depth,location=pos,rotation=rot)
    o=setup(bpy.context.object,name,m)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return o
def ring(name,pos,r,tube,m,n=24,k=6,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=n,minor_segments=k,location=pos,rotation=rot,major_radius=r,minor_radius=tube)
    o=setup(bpy.context.object,name,m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def ico(name,pos,r,m,sub=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r,location=pos);return setup(bpy.context.object,name,m)
def gate(lo):
    for side in [-1,1]:
        X=side*1.2
        box('Pylon foot',(X,0,.13),(.67,.9,.25),steel)
        box('Pylon core',(X,0,1.23),(.38,.66,2.15),steel)
        box('Copper cladding',(X,-.31,1.2),(.43,.11,1.65),copper)
        box('Phase strip',(X,-.38,1.25),(.085,.04,1.42),ice if side<0 else amber,.012)
        if not lo:
            for z in [.36,.77,1.18,1.59,2.0]:box('Fin',(X,side*.34,z),(.49,.11,.13),stone,.012)
    box('Header',(0,0,2.39),(2.8,.69,.3),steel)
    box('Header plate',(0,-.36,2.39),(1.12,.07,.18),copper,.02)
    box('Header light',(0,-.405,2.39),(.8,.04,.045),amber,.008)
    ring('Phase aperture',(0,0,1.28),.91,.045,ice,16 if lo else 40,4 if lo else 8,(math.pi/2,0,0))
def relay(lo):
    cyl('Pedestal',(0,0,.13),.57,.26,steel,8 if lo else 16)
    cyl('Coupling',(0,0,.38),.28,.27,copper,8 if lo else 16)
    ico('Phase crystal',(0,0,.8),.25,amber,1 if lo else 2)
    ring('Relay gimbal',(0,0,.8),.37,.045,steel,12 if lo else 28,4 if lo else 6,(math.pi/3,.2,0))
    ring('Luminous receiver',(0,0,.8),.41,.018,ice,12 if lo else 32,4 if lo else 6,(.3,0,.3))
def sentinel(lo):
    ico('Chassis',(0,0,.64),.47,steel,1 if lo else 2)
    box('Front mask',(0,-.39,.64),(.58,.13,.24),copper)
    box('Core eye',(0,-.47,.64),(.34,.04,.08),amber,.012)
    for s in [-1,1]:
        cyl('Rotor housing',(s*.48,0,.68),.26,.13,stone,8 if lo else 16)
        ring('Rotor ring',(s*.48,0,.75),.19,.031,ice,12 if lo else 24,4 if lo else 6)
        if not lo:
            box('Shoulder fin',(s*.51,.12,.89),(.24,.28,.09),copper,.015)
    cyl('Hover emitter',(0,0,.25),.2,.1,ice,8 if lo else 16)
def platform(lo):
    box('Traversal chassis',(0,0,.12),(2.2,1.45,.24),steel)
    box('Grip face',(0,0,.28),(2.05,1.32,.09),stone,.018)
    for s in [-1,1]:
        box('Side bumper',(s*1.03,0,.2),(.1,1.35,.22),copper)
        box('Edge phase light',(s*1.03,-.01,.33),(.055,1.12,.025),amber,.005)
    if not lo:
        for i in range(6):box('Grip seam',(-.83+i*.33,0,.331),(.028,1.22,.015),black,.003)
def clear_selection():
    bpy.ops.object.select_all(action='DESELECT')
def exports(name,build,lod):
    before=set(bpy.data.objects);build(lod==1); objs=[o for o in bpy.data.objects if o not in before]
    clear_selection()
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    path=P/f'{name}_lod{lod}.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_apply=True,export_texcoords=True,export_normals=True,export_materials='EXPORT')
    # Native engine neutral triangle buffers, local meters, glTF equivalent Y-up basis.
    deps=bpy.context.evaluated_depsgraph_get(); groups={}
    for o in objs:
        ev=o.evaluated_get(deps);mesh=ev.to_mesh();mesh.calc_loop_triangles()
        for t in mesh.loop_triangles:
            m=mesh.materials[t.material_index];g=groups.setdefault(m.name,{'positions':[],'normals':[]})
            for idx in t.loops:
                loop=mesh.loops[idx];v=ev.matrix_world@mesh.vertices[loop.vertex_index].co
                n=(ev.matrix_world.to_3x3()@mesh.corner_normals[idx].vector).normalized()
                g['positions'].extend((round(v.x,5),round(v.z,5),round(-v.y,5)));g['normals'].extend((round(n.x,5),round(n.z,5),round(-n.y,5)))
        ev.to_mesh_clear()
    (P/f'{name}_lod{lod}.mesh.json').write_text(json.dumps(groups,separators=(',',':')))
    for o in objs:bpy.data.objects.remove(o,do_unlink=True)
    return sum(len(v['positions'])//9 for v in groups.values())
builds={'phase_gate':gate,'relay':relay,'sentinel':sentinel,'platform':platform}
result={}
for name,build in builds.items():
    result[name]=[exports(name,build,0),exports(name,build,1)]
# A single editable native Blender source scene, with the four highest detail assets for review.
for name,build,offset in [('phase_gate',gate,(-2.1,0,0)),('relay',relay,(.3,-.2,0)),('sentinel',sentinel,(2,.2,0)),('platform',platform,(.4,1.7,0))]:
    before=set(bpy.data.objects);build(False)
    for o in set(bpy.data.objects)-before:o.location+=Vector(offset)
bpy.ops.wm.save_as_mainfile(filepath=str(P/'timebreak-assets.blend'))
(P/'build-results.json').write_text(json.dumps(result,indent=2))
print('ASSET_TRIANGLES',result)
