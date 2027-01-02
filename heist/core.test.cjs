const assert=require('node:assert/strict'),G=require('./core.js');
function walk(s,x,z,secs){for(let t=0;t<secs&&s.mode==='run';t+=.02)G.step(s,.02,{x,z});return s;}
let s=G.create();walk(s,0,-1,.46);assert.equal(s.carry.length,1);assert.equal(G.carryValue(s),100);assert(s.started);assert(G.shift(s));assert(!G.shift(s));assert(G.dash(s));assert(!G.dash(s));
// Simulate a legitimate route to early extraction: down from core, left around end of wall, up to gate.
s=G.create();walk(s,0,-1,.43);walk(s,0,1,.58);walk(s,-1,0,1.25);walk(s,0,-1,.98);assert.equal(s.mode,'bank');assert.equal(s.secured,100);const gate=G.activeGate(s);assert(G.raidAgain(s));assert.notEqual(G.activeGate(s),gate);assert.equal(s.secured,100);assert.equal(s.mode,'run');s.elapsed=s.layout.budget;G.step(s,.02);assert.equal(s.mode,'lost');assert.equal(s.banked,100);
// Cash-out checkpoint freezes time and retains first secured score.
s=G.create();walk(s,0,-1,.43);walk(s,0,1,.58);walk(s,-1,0,1.25);walk(s,0,-1,.98);assert.equal(s.mode,'bank');const bankTime=s.elapsed;G.step(s,.05);assert.equal(s.elapsed,bankTime);assert(G.cashOut(s));assert.equal(s.mode,'won');assert.equal(s.banked,100);assert(!G.raidAgain(s));
// Different cargo earns a multiplier, with no silent scoring over time.
s=G.create();s.carry=[0,1];s.collected=new Set(s.carry);s.started=true;assert.equal(G.carryValue(s),390);assert.equal(G.pressure(s),3);
for(let i=0;i<3;i++){for(let seed=0;seed<3;seed++){s=G.create(i,seed);assert.equal(G.blocked(s,s.x,s.z),false);assert(s.layout.gates.every(g=>!G.blocked(s,g.x,g.z,0)&&!G.blocked(s,g.x,g.z,1)));for(const c of s.layout.cores)assert(!G.blocked(s,c.x,c.z,c.phase??0));}}
s=G.create();walk(s,0,-1,.42);walk(s,0,0,2.5/G.PRESSURE_RATE+.1);assert(s.hazard);assert(s.hazard.age<s.hazard.warn);const warning={...s.hazard};assert.equal(s.hits,0);walk(s,0,0,1.1);assert.equal(s.hits,1);assert.equal(s.mode,'run');assert.equal(s.carry.length,0);assert(s.invuln>0);
s=G.create();walk(s,0,-1,.42);walk(s,0,0,2.5/G.PRESSURE_RATE+.1);assert(G.shift(s));walk(s,0,0,1.1);assert.equal(s.hits,0);assert.equal(s.carry.length,1);
// Intentional last-moment phase dodge earns a bonus only whilst carrying.
s=G.create();walk(s,0,-1,.42);walk(s,0,0,2.5/G.PRESSURE_RATE+.7);assert(s.hazard);assert(s.hazard.threatened);assert(G.shift(s));walk(s,0,0,1.1);assert.equal(s.streak,1);assert.equal(G.carryValue(s),140);assert.equal(s.hits,0);
s=G.create();assert(G.dash(s,1,0));assert.equal(s.dashX,1);assert.equal(s.dashZ,0);walk(s,0,0,.15);assert(s.x>1.5);
console.log('PASS core extraction, risk multiplier, phase/dash cooldown, 3 layouts x 3 seed safety, telegraph and recovery.');
// Discrete reachability verification over half-step grid; phase transition only on stable floor.
for(let index=0;index<3;index++){
 const s=G.create(index),q=[[Math.round(s.x*2),Math.round(s.z*2),s.phase]],seen=new Set(q.map(p=>p.join(',')));
 for(let n=0;n<q.length;n++){const [x,z,p]=q[n];for(const [nx,nz,np]of [[x+1,z,p],[x-1,z,p],[x,z+1,p],[x,z-1,p],[x,z,1-p]]){const k=[nx,nz,np].join(',');if(!seen.has(k)&&!G.blocked(s,nx/2,nz/2,np)){seen.add(k);q.push([nx,nz,np]);}}}
 for(const c of s.layout.cores){assert(q.some(([x,z,p])=>(c.phase===null||p===c.phase)&&Math.hypot(x/2-c.x,z/2-c.z)<.7),`${s.layout.name} core ${c.value} unreachable`);}
 for(const g of s.layout.gates){assert(q.some(([x,z])=>Math.hypot(x/2-g.x,z/2-g.z)<.7),`${s.layout.name} gate unreachable`);}
 console.log(`Reachability: ${s.layout.name}: ${seen.size} states, 4 cores and 2 gates reachable.`);
}

// Last carried core can be confiscated after an earlier bank. Return to the lit gate rather than forcing a timeout.
{const s=G.create();s.collected=new Set([0,1,2,3]);s.carry=[3];s.started=true;s.secured=410;s.banked=410;s.legs=2;s.hazard={type:'hunter',phase:0,x:s.x,z:s.z,age:.94,warn:.95,active:.45,hit:false};G.step(s,.02);assert.equal(s.hits,1);assert.equal(s.carry.length,0);assert.equal(s.mode,'run');assert.equal(s.secured,410);walk(s,-1,0,1.14);walk(s,0,-1,.68);assert.equal(s.mode,'won');assert.equal(s.banked,410);assert.equal(s.secured,410);assert.match(s.report,/Confiscated cargo lost/);}
// An ordinary empty-cargo visit with cores still uncollected is not an extraction.
{const s=G.create();s.secured=s.banked=100;s.collected=new Set([0]);const gate=G.activeGate(s);s.x=gate.x;s.z=gate.z;G.step(s,.02);assert.equal(s.mode,'run');assert.equal(s.banked,100);}
console.log('PASS final-cargo confiscation permits secured-score extraction without awarding lost cargo.');
