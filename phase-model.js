/* Timebreak concept engine: deterministic two-world progression and stage reachability.
 * This is a graph/model prototype, not a finished real-time browser game. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TimebreakModel=api;})(typeof globalThis==='object'?globalThis:this,function(){'use strict';
const stages=[
{id:'fracture-yard',name:'Fracture Yard',theme:'Sunset shattered transit yard; oxidized metal, amber lamps, deep indigo sky',objective:'collect',goal:2,budget:32,
nodes:{S:[0,0,0],A:[0,0,5],B:[-4,0,9],C:[4,0,9],D:[-4,1,14],E:[4,1,14],F:[0,1,18],X:[0,0,24]},
anchors:[{node:'D',phase:0},{node:'E',phase:1}],edges:[['S','A',3,'walk'],['A','B',1,'walk'],['A','C',2,'walk'],['B','D',1,'vault'],['C','E',2,'vault'],['D','F',3,'dash'],['E','F',3,'dash'],['F','X',3,'walk'],['B','C',3,'dash',1]],enemy:'Watcher',mechanics:'Learn instant phase switch to traverse missing bridges, vault and collect two anchors in different worlds.'},
{id:'mirror-conduit',name:'Mirror Conduit',theme:'Midnight flooded power station; midnight navy, cobalt glass, amber relay lamps, water gaps',objective:'sequence',goal:3,budget:39,
nodes:{S:[0,0,0],A:[-5,0,4],B:[-5,0,11],C:[0,0,7],D:[5,0,4],E:[5,1,11],F:[-4,2,18],G:[5,2,18],H:[0,0,24],X:[0,0,28]},
anchors:[{node:'B',phase:1},{node:'G',phase:0},{node:'F',phase:1}],edges:[['S','A',3,'walk'],['S','D',3,'walk'],['A','B',2,'vault'],['D','E',1,'dash'],['A','C',1,'walk'],['D','C',2,'walk'],['C','E',1,'vault'],['C','B',3,'walk'],['B','F',2,'vault'],['E','G',1,'vault'],['F','H',3,'dash'],['G','H',3,'dash'],['F','G',3,'dash',1],['H','X',3,'walk']],enemy:'Phase Lock Warden',mechanics:'Activate three relays in order; different worlds reveal alternate paths, water hazards and timed gate.'},
{id:'gravity-spire',name:'Gravity Spire',theme:'High-altitude copper signal towers; warm sunset, violet storm, vertically layered sky platforms',objective:'escape',goal:1,budget:29,
nodes:{S:[0,0,0],A:[0,1,4],B:[-4,3,7],C:[4,3,7],D:[-6,6,12],E:[6,5,12],F:[0,8,17],G:[-4,9,21],H:[4,10,21],X:[0,12,27]},
anchors:[{node:'F',phase:1}],edges:[['S','A',3,'vault'],['A','B',1,'vault'],['A','C',2,'vault'],['B','D',1,'dash'],['C','E',2,'dash'],['D','F',3,'vault'],['E','F',3,'vault'],['F','G',2,'dash'],['F','H',1,'dash'],['G','X',2,'vault'],['H','X',1,'vault'],['D','E',3,'dash',1]],enemy:'Aerial Sentinel',mechanics:'Race against pressure, phase between alternate vertical platforms and make chained timed traversal moves.'},
{id:'sentinel-core',name:'Sentinel Core',theme:'Enclosed reactor chamber; slate metal, orange molten conduits, stark red/blue phase illumination',objective:'boss',goal:3,budget:46,
nodes:{S:[0,0,0],A:[0,0,5],W:[-5,0,9],E:[5,0,9],C:[0,0,15],D:[-5,1,19],F:[5,1,19],X:[0,0,25]},
anchors:[{node:'W',phase:0},{node:'E',phase:1}],edges:[['S','A',3,'walk'],['A','W',1,'walk'],['A','E',2,'walk'],['W','C',1,'vault'],['E','C',2,'vault'],['C','D',1,'dash'],['C','F',2,'dash'],['D','F',3,'vault',1],['C','X',3,'walk']],enemy:'Chrono Guardian',mechanics:'Disable both shield nodes, then face three boss phase windows. Phase switch near core disrupts vulnerable timeline; each hit rotates its weakness. Escape only after final boss defeat.'}
];
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296;};}
function cloneStage(stage){return JSON.parse(JSON.stringify(stage));}
const MAX_LEVEL=Number.MAX_SAFE_INTEGER-2;
function validLevel(i){return Number.isSafeInteger(i)&&i>=0&&i<=MAX_LEVEL;}
function mixSeed(level,seed){return ((seed|0)+Math.imul(level|0,997)+Math.imul(Math.floor(level/4294967296)|0,7919))|0;}
function difficultyFor(index){return index<4?index:Math.min(4.65,3.1+(index-4)*.045);}
const expeditionNames=['Echo Junction','Sundown Reservoir','Skyline Relay','Rift Guardian'];
const expeditionObjectives=['collect','sequence','escape','boss'];
// Four expedition types begin at stage 5 and recur with newly seeded branching
// layouts. Each ring has two independent routes and a stable central pad where
// the player can safely change timelines. Complexity and difficulty are bounded.
function expedition(index,seed){
 const r=rng(mixSeed(index,seed)),style=(index-4)%4,difficulty=difficultyFor(index),rings=index<8?2+(style===2?1:0):3+(index>=12&&r()>(index<20?.55:.25)?1:0);
 const nodes={S:[0,0,0],A:[0,0,4]},edges=[['S','A',3,'walk']],anchors=[],choices=[];
 let hub='A',z=4,height=0;
 for(let j=0;j<rings;j++){
  const left='L'+j,right='R'+j,to=j===rings-1?'C':'H'+j,span=3.7+Math.floor(r()*3)*.5,depth=3.7+Math.floor(r()*3)*.45;
  const up=style===2?(.55+r()*.5):style===3?(r()<.25?.35:0):r()<.30?.25:0;
  const branchHeight=height+up*.48;
  // Later expeditions use staggered/asymmetric branches and off-centre hubs.
  // The centre-to-branch span stays bounded to preserve safe physical routes.
  const varied=index>=12,leftOffset=varied?(r()-.5)*.6:0,rightOffset=varied?(r()-.5)*.6:0,stagger=varied?(r()-.5)*.9:0;
  nodes[left]=[-span+leftOffset+(r()-.5)*.5,branchHeight,z+depth+stagger];nodes[right]=[span+rightOffset+(r()-.5)*.5,branchHeight,z+depth-stagger];
  const nextHeight=height+up,zNext=z+depth*2;nodes[to]=[(r()-.5)*(varied?1.5:.45),nextHeight,zNext];
  const orientation=r()<.5?0:1,leftPhase=orientation,rightPhase=1-orientation;
  const easyEntry=j===0?'walk':r()<.50?'vault':'walk';
  const entryL=easyEntry,entryR=j>0&&r()<.58?'dash':'walk';
  const exitL=r()<.48?'dash':'walk',exitR=r()<.43?'vault':'walk';
  edges.push([hub,left,1<<leftPhase,entryL],[hub,right,1<<rightPhase,entryR],[left,to,3,exitL],[right,to,3,exitR]);
  // Optional cross-route gives a meaningful alternate approach without ever
  // removing the guaranteed two-lane progression.
  if(r()<.55)edges.push([left,right,3,'dash',1]);
  choices.push([{node:left,phase:leftPhase},{node:right,phase:rightPhase}]);hub=to;z=zNext;height=nextHeight;
 }
 nodes.X=[0,height,z+4.3];edges.push(['C','X',3,'walk']);
 const pick=j=>choices[j][r()<.5?0:1];
 if(style===3){anchors.push(choices[0][0],choices[0][1]);}
 else if(style===2){anchors.push({node:'C',phase:1});}
 else if(style===1){anchors.push(pick(0),pick(Math.min(1,rings-1)));if(rings>2)anchors.push(pick(rings-1));else anchors.push(choices[0].find(a=>a.node!==anchors[0].node));}
 else {anchors.push(pick(0),pick(rings-1));if(rings>=3&&index>=12)anchors.push(pick(1));}
 // Later expeditions introduce slightly more traversal choices and patrol
 // pressure; time budgets remain generous enough for route reading.
 const budget=23+rings*3+anchors.length*2+(style===3?4:0)-Math.min(3,(index-4)*.11);
 return {id:'expedition-'+(index+1),name:expeditionNames[style],theme:['Sunset relay junction','Midnight flooded relay','Copper skyline platforms','Deep reactor gates'][style],objective:expeditionObjectives[style],goal:style===3?3:anchors.length,budget,nodes,anchors,edges,enemy:style===3?'Chrono Guardian':'Patrol drone',mechanics:style===3?'Disable shield nodes, dodge the shockwave, and pulse rotating weaknesses.':'Shift at stable pads, read both branches, and reach the active relays.',index,style,difficulty};
}
function make(stageIndex,seed=1){
 if(!validLevel(stageIndex))throw RangeError('Unknown stage');
 const base=stageIndex<stages.length?stages[stageIndex]:expedition(stageIndex,seed);
 let out=cloneStage(base),r=rng(mixSeed(stageIndex,seed));out.seed=seed|0;
 out.index=stageIndex;out.style=stageIndex<4?stageIndex:base.style;out.difficulty=difficultyFor(stageIndex);
 out.edges=out.edges.filter(e=>!e[4]||r()>.42);
 if(stageIndex<4)out.variation=out.edges.map(e=>({delay:e[3]==='dash'&&r()<.38?.45:0,guardian:r()<.24&&e[0]!=='S'&&e[1]!=='X'}));
 else {
  // One guard per selected edge, no guards on the entrance, exit, cross
  // shortcuts or vault barriers. A fixed cap avoids runaway enemy counts.
  const eligible=out.edges.map((e,i)=>({e,i,key:r()})).filter(({e})=>e[0]!=='S'&&e[1]!=='X'&&!e[4]&&e[3]!=='vault').sort((a,b)=>a.key-b.key);
  const selected=new Set(eligible.slice(0,Math.min(4,stageIndex<8?2:stageIndex<16?3:4)).map(x=>x.i));
  out.variation=out.edges.map((e,i)=>({delay:e[3]==='dash'&&r()<.30?.35:0,guardian:selected.has(i)}));
 }
 if(!findSolution(out)){
  out=cloneStage(base);out.seed=seed|0;out.index=stageIndex;out.style=stageIndex<4?stageIndex:base.style;out.difficulty=difficultyFor(stageIndex);
  out.variation=out.edges.map(()=>({delay:0,guardian:false}));
  if(!findSolution(out))throw Error('Unreachable level');
 }
 return out;
}
function create(level,unlocked=0){return {stage:level,node:'S',phase:0,mask:0,sequence:0,bossHP:3,elapsed:0,hits:0,status:'run',unlocked,steps:0,transition:0,last:'Enter the fractured timeline.'};}
function bit(n){return 1<<n;}
function own(s){return s.mask===((1<<s.stage.anchors.length)-1);}
function activate(s){for(let i=0;i<s.stage.anchors.length;i++){const a=s.stage.anchors[i];if(a.node!==s.node||a.phase!==s.phase||s.mask&bit(i))continue;if(s.stage.objective==='sequence'&&i!==s.sequence)continue;s.mask|=bit(i);s.sequence++;s.last=s.stage.objective==='boss'?'Shield node disabled.':'Timeline anchor activated.';}}
function cost(s,n){s.elapsed+=n;s.steps++;if(s.elapsed>s.stage.budget){s.status='lost';s.last='Timeline collapsed. Retry current stage.';}}
function action(s,act){if(s.status!=='run')return false;let phase=s.phase;if(act.kind==='phase'){s.phase=1-s.phase;s.transition++;cost(s,.6);if(s.status!=='run')return true;activate(s);
if(s.stage.objective==='boss'&&s.node==='C'&&own(s)&&s.bossHP>0){let weak=(3-s.bossHP+1)%2;if(s.phase===weak){s.bossHP--;s.hits++;s.last=s.bossHP?'Guardian disrupted; weakness rotated.':'Guardian defeated. Exit unlocked.';}else{s.last='Guardian shielded in this timeline.';}}
return true;}
if(act.kind==='move'){const k=s.stage.edges.findIndex(e=>((e[0]===s.node&&e[1]===act.to)||(e[1]===s.node&&e[0]===act.to))&&(e[2]&(1<<phase))&&(e[3]==='walk'||act.move===e[3]));if(k<0){s.last='Geometry is solid in this timeline or needs a stunt.';return false;}const e=s.stage.edges[k],v=s.stage.variation?.[k]??{delay:0,guardian:false};s.node=act.to;cost(s,{walk:1.0,vault:1.4,dash:1.2}[e[3]]+v.delay+(v.guardian?.25:0));if(s.status!=='run')return true;activate(s);if(s.node==='X'){const ok=own(s)&&(s.stage.objective!=='boss'||s.bossHP===0);if(ok){s.status='won';s.unlocked=Math.max(s.unlocked,s.stage.index+1);s.last='Stage cleared.';}else{s.last='Finish the objective before exiting.';}}return true;}
return false;}
function retry(s){return create(s.stage,s.unlocked);}
function next(s,seed=s.stage.seed){if(s.status!=='won')return null;let n=s.stage.index+1;return validLevel(n)?create(make(n,seed),s.unlocked):null;}
function key(s){return [s.node,s.phase,s.mask,s.sequence,s.bossHP].join(':');}
function findSolution(stage){let q=[{s:create(stage),path:[]}],seen=new Map();while(q.length){q.sort((a,b)=>a.s.elapsed-b.s.elapsed);let {s,path}=q.shift();if(s.status==='won')return {path,time:s.elapsed};if(s.status!=='run')continue;let k=key(s);if((seen.get(k)??Infinity)<=s.elapsed+1e-9)continue;seen.set(k,s.elapsed);let actions=[{kind:'phase'},...stage.edges.filter(e=>e[0]===s.node||e[1]===s.node).map(e=>({kind:'move',to:e[0]===s.node?e[1]:e[0],move:e[3]}))];for(let a of actions){let n={...s};if(action(n,a)&&n.status!=='lost')q.push({s:n,path:[...path,a]});}}return null;}
return{stages,make,create,action,retry,next,findSolution,validLevel,MAX_LEVEL,difficultyFor};});
