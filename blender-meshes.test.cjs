const assert=require('node:assert/strict'),A=require('./blender-meshes.js');
const expected={phase_gate_lod0:1564,phase_gate_lod1:612,relay_lod0:920,relay_lod1:268,sentinel_lod0:1012,sentinel_lod1:384,platform_lod0:528,platform_lod1:264};
assert.deepEqual([...A.keys].sort(),Object.keys(expected).sort());
let all=0;
for(let key of A.keys){const groups=A.get(key);assert(groups.length>1);assert.equal(A.get(key),groups);let n=0;
for(const g of groups){assert.equal(g.mesh.length%3,0);assert(g.color.length===3&&g.mat.length===4);assert(g.color.every(Number.isFinite)&&g.mat.every(Number.isFinite));for(let v of g.mesh){assert(v.length===6&&v.every(Number.isFinite));assert(v.slice(0,3).every(x=>Math.abs(x)<4));assert(Math.abs(Math.hypot(...v.slice(3))-1)<.002)}n+=g.mesh.length/3;}assert.equal(n,expected[key]);all+=n;}
assert.equal(all,5552);console.log('PASS: 8 original Blender LOD packs, 5552 triangles, normalized finite positions/normals, material groups and cached decode.');
