(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./phase-model.js'):root.TimebreakModel);if(typeof module==='object'&&module.exports)module.exports=api;else root.TimebreakWorld=api;})(typeof globalThis==='object'?globalThis:this,function(Model){'use strict';
// V1.4.2: 15% lower time/hostile pressure rate; route geometry is unchanged.
const PRESSURE_RATE=.85;
const themes=[{set:'yard'},{set:'water'},{set:'spire'},{set:'core'}];
function pos(v){return[v[0]*1.05,v[1]*1.28,-v[2]*2.15]}
function make(index,seed=1,challenge=false){if(!Model.validLevel(index))throw RangeError('Unknown stage');const model=Model.make(index,seed),raw=model,nodes={},pressureRate=challenge===true?1:PRESSURE_RATE;for(const[id,v]of Object.entries(raw.nodes))nodes[id]=pos(v);
const pads=Object.keys(nodes).map(id=>({kind:'pad',id,x:nodes[id][0],y:nodes[id][1],z:nodes[id][2],w:3.8,l:3.8,phase:3}));
const bridges=[[],[]],obstacles=[],edgeInfo=[];
for(let i=0;i<model.edges.length;i++){const e=model.edges[i],a=nodes[e[0]],b=nodes[e[1]],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),v=model.variation[i]||{delay:0,guardian:false};let parts=e[3]==='dash'?[{side:-1},{side:1}]:[{side:0}];
for(let part of parts){let gap=e[3]==='dash'?1.0:0,segLen=e[3]==='dash'?(length-gap)*.5:length,off=e[3]==='dash'?part.side*(segLen+gap)*.5:0,cx=(a[0]+b[0])*.5+Math.sin(yaw)*off,cz=(a[2]+b[2])*.5+Math.cos(yaw)*off,cy=(a[1]+b[1])*.5;
let p={kind:'bridge',from:e[0],to:e[1],x:cx,y:cy+off/Math.max(.1,length)*(b[1]-a[1]),z:cz,w:2.15,l:segLen+.3,yaw,phase:e[2],style:e[3],edge:i,rise:(b[1]-a[1])*segLen/Math.max(.1,length)};for(let ph=0;ph<2;ph++)if(e[2]&(1<<ph))bridges[ph].push({...p,phase:ph});}
if(e[3]==='vault')obstacles.push({kind:'vault',x:(a[0]+b[0])*.5,y:(a[1]+b[1])*.5,z:(a[2]+b[2])*.5,w:1.65,h:.8,l:1.05,phase:e[2],edge:i});
if(v.guardian)obstacles.push({kind:'drone',x:a[0]*.35+b[0]*.65,y:(a[1]+b[1])*.5+.9,z:a[2]*.35+b[2]*.65,phase:((i+seed)>>>0)%2,edge:i});
edgeInfo.push({from:e[0],to:e[1],kind:e[3],phaseMask:e[2],delay:v.delay||0,guardian:!!v.guardian});}
const anchors=raw.anchors.map((a,i)=>({...a,pos:nodes[a.node],index:i}));
let enemies=obstacles.filter(o=>o.kind==='drone');if(index<3){let edge=model.edges[Math.min(model.edges.length-1,2+index*2)],a=nodes[edge[0]],b=nodes[edge[1]];enemies.push({kind:'drone',x:(a[0]+b[0])*.5,y:(a[1]+b[1])*.5+1.05,z:(a[2]+b[2])*.5,phase:((seed+index)>>>0)%2});}
return{index,id:raw.id,name:raw.name,objective:raw.objective,goal:raw.goal,budget:raw.budget*1.35/pressureRate,pressureRate,challenge:challenge===true,theme:themes[model.style],style:model.style,difficulty:model.difficulty,mechanics:model.mechanics,seed:seed|0,nodes,pads,bridges,obstacles,enemies,anchors,gate:nodes.X,boss:nodes.C||nodes.X,edgeInfo};}
return{make,themes,pos,PRESSURE_RATE};
});
