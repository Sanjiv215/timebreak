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
function make(stageIndex,seed=1){const base=stages[stageIndex];if(!base)throw RangeError('Unknown stage');let out=cloneStage(base),r=rng((seed|0)+997*stageIndex);out.seed=seed|0;
out.edges=out.edges.filter(e=>!e[4]||r()>.42);out.variation=out.edges.map((e,i)=>({edge:i,delay:e[3]==='dash'&&r()<.38?.45:0,guardian:r()<.24&&e[0]!=='S'&&e[1]!=='X'}));
if(!findSolution(out)) {out=cloneStage(base);out.seed=seed|0;out.variation=out.edges.map((e,i)=>({edge:i,delay:0,guardian:false}));}
return out;}
function create(level,unlocked=0){return {stage:level,node:'S',phase:0,mask:0,sequence:0,bossHP:3,elapsed:0,hits:0,status:'run',unlocked,steps:0,transition:0,last:'Enter the fractured timeline.'};}
function bit(n){return 1<<n;}
function own(s){return s.mask===((1<<s.stage.anchors.length)-1);}
function activate(s){for(let i=0;i<s.stage.anchors.length;i++){const a=s.stage.anchors[i];if(a.node!==s.node||a.phase!==s.phase||s.mask&bit(i))continue;if(s.stage.objective==='sequence'&&i!==s.sequence)continue;s.mask|=bit(i);s.sequence++;s.last=s.stage.objective==='boss'?'Shield node disabled.':'Timeline anchor activated.';}}
function cost(s,n){s.elapsed+=n;s.steps++;if(s.elapsed>s.stage.budget){s.status='lost';s.last='Timeline collapsed. Retry current stage.';}}
function action(s,act){if(s.status!=='run')return false;let phase=s.phase;if(act.kind==='phase'){s.phase=1-s.phase;s.transition++;cost(s,.6);if(s.status!=='run')return true;activate(s);
if(s.stage.objective==='boss'&&s.node==='C'&&own(s)&&s.bossHP>0){let weak=(3-s.bossHP+1)%2;if(s.phase===weak){s.bossHP--;s.hits++;s.last=s.bossHP?'Guardian disrupted; weakness rotated.':'Guardian defeated. Exit unlocked.';}else{s.last='Guardian shielded in this timeline.';}}
return true;}
if(act.kind==='move'){const k=s.stage.edges.findIndex(e=>((e[0]===s.node&&e[1]===act.to)||(e[1]===s.node&&e[0]===act.to))&&(e[2]&(1<<phase))&&(e[3]==='walk'||act.move===e[3]));if(k<0){s.last='Geometry is solid in this timeline or needs a stunt.';return false;}const e=s.stage.edges[k],v=s.stage.variation?.[k]??{delay:0,guardian:false};s.node=act.to;cost(s,{walk:1.0,vault:1.4,dash:1.2}[e[3]]+v.delay+(v.guardian?.25:0));if(s.status!=='run')return true;activate(s);if(s.node==='X'){const ok=own(s)&&(s.stage.objective!=='boss'||s.bossHP===0);if(ok){s.status='won';s.unlocked=Math.max(s.unlocked,stages.findIndex(x=>x.id===s.stage.id)+1);s.last='Stage cleared.';}else{s.last='Finish the objective before exiting.';}}return true;}
return false;}
function retry(s){return create(s.stage,s.unlocked);}
function next(s,seed=s.stage.seed){if(s.status!=='won')return null;let n=stages.findIndex(x=>x.id===s.stage.id)+1;return n<stages.length?create(make(n,seed),s.unlocked):null;}
function key(s){return [s.node,s.phase,s.mask,s.sequence,s.bossHP].join(':');}
function findSolution(stage){let q=[{s:create(stage),path:[]}],seen=new Map();while(q.length){q.sort((a,b)=>a.s.elapsed-b.s.elapsed);let {s,path}=q.shift();if(s.status==='won')return {path,time:s.elapsed};if(s.status!=='run')continue;let k=key(s);if((seen.get(k)??Infinity)<=s.elapsed+1e-9)continue;seen.set(k,s.elapsed);let actions=[{kind:'phase'},...stage.edges.filter(e=>e[0]===s.node||e[1]===s.node).map(e=>({kind:'move',to:e[0]===s.node?e[1]:e[0],move:e[3]}))];for(let a of actions){let n={...s};if(action(n,a)&&n.status!=='lost')q.push({s:n,path:[...path,a]});}}return null;}
return{stages,make,create,action,retry,next,findSolution};});
