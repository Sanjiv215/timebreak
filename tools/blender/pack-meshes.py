"""Pack deterministic Blender triangle geometry into compact portable game JS.
Run after build-assets.py. 16-bit coordinates, 1 mm precision; normalized int16 normals.
"""
import pathlib, json, struct, base64, sys
p=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else pathlib.Path(__file__).parent
out=pathlib.Path(__file__).parents[2]/'blender-meshes.js'
M={
'Brushed midnight alloy':[[.045,.075,.12],[.5,0,.72,1]],
'Weathered copper casing':[[.5,.19,.075],[.48,0,.66,1]],
'Graphite ceramic':[[.18,.2,.25],[.66,0,.12,1]],
'Present timeline amber':[[.95,.28,.035],[.24,4,.12,1]],
'Alternate timeline indigo':[[.18,.23,.95],[.22,3.5,.18,1]],
'Void polymer':[[.015,.018,.026],[.74,0,.02,1]]}
data={}
for f in sorted(p.glob('*.mesh.json')):
    groups=json.loads(f.read_text()); packed=[]
    for name,g in sorted(groups.items()):
        vals=[]
        for i in range(0,len(g['positions']),3):
            vals.extend(round(v*1000) for v in g['positions'][i:i+3])
            vals.extend(round(max(-1,min(1,v))*32767) for v in g['normals'][i:i+3])
        raw=struct.pack('<'+'h'*len(vals),*vals)
        packed.append([name,base64.b64encode(raw).decode()])
    data[f.name.removesuffix('.mesh.json')]=packed
assert len(data)==8
out.write_text('/* Generated from original Blender 4.3.2 geometry. Rebuild with tools/blender/pack-meshes.py. */\n(function(root){const M='+json.dumps(M,separators=(',',':'))+',DATA='+json.dumps(data,separators=(',',':'))+''' ;const CACHE={};function get(key){if(CACHE[key])return CACHE[key];return CACHE[key]=DATA[key].map(([name,b64])=>{const raw=atob(b64),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),v=new DataView(bytes.buffer),a=[];for(let i=0;i<bytes.length;i+=12)a.push([v.getInt16(i,true)/1000,v.getInt16(i+2,true)/1000,v.getInt16(i+4,true)/1000,v.getInt16(i+6,true)/32767,v.getInt16(i+8,true)/32767,v.getInt16(i+10,true)/32767]);return {name,mesh:a,color:M[name][0],mat:M[name][1]}})};const api={get,keys:Object.keys(DATA)};if(typeof module==='object'&&module.exports)module.exports=api;else root.TimebreakAssets=api})(typeof globalThis==='object'?globalThis:this);\n''')
print(out.name, out.stat().st_size)
