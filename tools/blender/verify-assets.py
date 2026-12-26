import bpy, pathlib, json, struct, math
from mathutils import Vector
P=pathlib.Path(__file__).parent
rows=[]
for f in sorted(P.glob('*.glb')):
    raw=f.read_bytes(); magic,ver,sz=struct.unpack('<4sII',raw[:12]);chunk,kind=struct.unpack('<I4s',raw[12:20]);j=json.loads(raw[20:20+chunk])
    assert magic==b'glTF' and ver==2 and sz==len(raw) and kind==b'JSON'
    assert all('uri' not in b for b in j['buffers'])
    assert all('uri' not in b for b in j.get('images',[]))
    assert any(m.get('normalTexture') for m in j['materials'])
    assert any(m.get('pbrMetallicRoughness',{}).get('metallicRoughnessTexture') for m in j['materials'])
    assert any(m.get('emissiveFactor') for m in j['materials'])
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(f))
    tri=0;bb=[]
    for o in bpy.data.objects:
        if o.type!='MESH':continue
        o.data.calc_loop_triangles();tri+=len(o.data.loop_triangles)
        bb.extend(o.matrix_world@Vector(c) for c in o.bound_box)
    g=json.loads(f.with_suffix('.mesh.json').read_text())
    neutral=sum(len(v['positions'])//9 for v in g.values())
    assert all(len(v['positions'])==len(v['normals']) and len(v['positions'])%9==0 for v in g.values())
    assert tri==neutral, (f.name,tri,neutral)
    assert 0<tri<2000 and all(math.isfinite(q) for b in bb for q in b)
    rows.append({'file':f.name,'bytes':len(raw),'triangles':tri,'mesh_count':len(j['meshes']),'embedded_images':len(j.get('images',[])),'material_count':len(j['materials']),'bounds_m':[[round(min(b[i] for b in bb),3),round(max(b[i] for b in bb),3)] for i in range(3)]})
(P/'verification.json').write_text(json.dumps(rows,indent=2))
bpy.ops.wm.open_mainfile(filepath=str(P/'timebreak-assets.blend'))
scene=bpy.context.scene
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.001))
o=bpy.context.object;o.name='Preview sweep ground';m=bpy.data.materials.new('Preview neutral floor');m.diffuse_color=(.09,.105,.14,1);o.data.materials.append(m)
bpy.ops.object.camera_add(location=(6,-9,6.4))
c=bpy.context.object;c.rotation_euler=(Vector((-.05,.15,1.0))-c.location).to_track_quat('-Z','Y').to_euler();c.data.type='ORTHO';c.data.ortho_scale=7.4;scene.camera=c
scene.render.engine='BLENDER_WORKBENCH';sh=scene.display.shading;sh.light='STUDIO';sh.studiolight_rotate_z=1;sh.color_type='MATERIAL';sh.show_shadows=True;sh.show_cavity=True;sh.cavity_type='BOTH';sh.show_object_outline=False;sh.background_type='WORLD';scene.world=bpy.data.worlds.new('Preview world');scene.world.color=(.035,.04,.055)
scene.render.resolution_x=1280;scene.render.resolution_y=820;scene.render.resolution_percentage=100
scene.render.filepath=str(P/'asset-preview.png');bpy.ops.render.render(write_still=True)
print('VERIFIED_GLBS',len(rows))
