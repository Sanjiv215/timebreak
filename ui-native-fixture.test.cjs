const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const files=['render-lab.js','phase-model.js','timebreak-world.js','timebreak-core.js','blender-meshes.js','timebreak-audio.js','campaign-visual.js','reliability.js','game.js'];
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
function createScene(w,h,level,phase,first=false){
 let raf,world,renderArgs,errors=[],clock=0,clicks={}; const elements={};
 function element(id){let handlers={};return{id,hidden:false,disabled:false,children:[],style:{},dataset:{},textContent:'',className:'',clientWidth:w,clientHeight:h,focus(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},addEventListener(e,fn){handlers[e]=fn},on(e,event={}){assert(handlers[e],id+':'+e);handlers[e](event)},getBoundingClientRect(){return{left:0,top:0,width:88,height:88}},setPointerCapture(){},setAttribute(k,v){this[k]=v}};}
 for(const id of ids)elements[id]=element(id);
 const doc={body:element('body'),getElementById:id=>elements[id]||null,addEventListener(e,f){clicks[e]=f},createElement:()=>element('dynamic'),hidden:false};
 const storage=new Map([['timebreak-unlocked',String(first?0:Math.max(4,level))],['timebreak-seen',first?'0':'1']]);
 const ctx={document:doc,performance:{now:()=>clock},innerWidth:w,innerHeight:h,atob,console:{error:e=>errors.push(String(e))},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},requestAnimationFrame:f=>{raf=f;return 1},matchMedia:()=>({matches:false}),addEventListener(e,f){clicks[e]=f}};
 ctx.window=ctx;vm.createContext(ctx);
 for(const f of files.slice(0,-1))vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
 ctx.CinematicPipeline={create(canvas,shaders,fixture){world=fixture;return{setWorld(staticGeo,offsets){world={...world,staticGeo,offsets}},render(args){renderArgs=args;return{}},dispose(){}}}};
 vm.runInContext(fs.readFileSync(path.join(__dirname,'game.js'),'utf8'),ctx,{filename:'game.js'});
 assert.equal(errors.length,0,errors.join(';'));assert(raf);assert.equal(elements.overlay.dataset.type,'menu');
 function frame(){clock+=1000/60;const call=raf;assert(call);call(clock);assert.equal(errors.length,0,errors.join(';'))}
 frame();
 if(first){elements.challenge.on('click');assert.equal(elements.challenge['aria-pressed'],'true');elements.challenge.on('click');assert.equal(elements.challenge['aria-pressed'],'false')}
 if(first){elements.help.on('click');assert.equal(elements.overlay.dataset.type,'how');assert.match(elements.primary.textContent,/BACK/);elements.primary.on('click');assert.equal(elements.overlay.dataset.type,'menu');elements.help.on('click');clicks.keydown({key:'Escape',code:'Escape',repeat:false,preventDefault(){}});assert.equal(elements.overlay.dataset.type,'menu');assert.equal(storage.get('timebreak-seen'),'0');elements.primary.on('click');assert.equal(elements.overlay.dataset.type,'how');assert.match(elements.primary.textContent,/BEGIN STAGE/);elements.primary.on('click');frame();assert(elements.overlay.hidden)}
 else{const select=elements.stageSelect.children;assert(select.length>=4&&select.length<=8);select.find(b=>Number(b.dataset.level)===level).on('click');frame();assert(elements.overlay.hidden)}
 const key=(k,code)=>clicks.keydown({key:k,code,repeat:false,preventDefault(){}});
 if(phase){key('q','KeyQ');frame();}
 assert.equal(elements.actionCue.dataset.ready,'true');assert.equal(elements.actionCue.textContent,'VAULT READY');assert.equal(elements.actBtn.dataset.ready,'true');assert.equal(elements.timeline.textContent,phase?'ECHO':'ORIGIN');assert.equal(elements.timerPill.dataset.pressure,'normal');assert.equal(elements.clockLabel.textContent,'COLLAPSE');assert(Number.parseFloat(elements.clockFill.style.width)>90);
 assert.equal(elements.stage.textContent.startsWith('STAGE '+String(level+1).padStart(2,'0')+' ·'),true);
 assert(world.staticGeo.length>0);assert.equal(world.offsets.length,66);assert(renderArgs.dynamic.length>0);
 for(const a of [world.staticGeo,world.instance,world.offsets,renderArgs.dynamic,renderArgs.particles])assert(a.every(Number.isFinite));
 assert(world.staticGeo.length%13===0);assert(renderArgs.dynamic.length%13===0);
 let actual={world,renderArgs,shaders:ctx.CinematicLab.shaders}; // capture exact scene before exercising pause
 key('Escape','Escape');assert.equal(elements.overlay.dataset.type,'pause');
 const beforeHelp=elements.stage.textContent;
 elements.help.on('click');assert.equal(elements.overlay.dataset.type,'how');
 elements.primary.on('click');assert.equal(elements.overlay.dataset.type,'pause');
 assert.equal(elements.stage.textContent,beforeHelp);
 key('Escape','Escape');assert(elements.overlay.hidden);
 const stick=elements.stick,knob=elements.knob;
 stick.on('pointerdown',{pointerId:1,clientX:70,clientY:44});const firstPointer=knob.style.transform;
 assert.notEqual(firstPointer,'');
 stick.on('pointerdown',{pointerId:2,clientX:10,clientY:44});
 stick.on('pointermove',{pointerId:2,clientX:15,clientY:15});
 stick.on('pointercancel',{pointerId:2});assert.equal(knob.style.transform,firstPointer);
 // Pause during drag, then resume and acquire a new pointer before any old pointerup.
 clicks.keydown({key:'Escape',code:'Escape',repeat:false,preventDefault(){}});assert.equal(knob.style.transform,'');
 stick.on('pointermove',{pointerId:1,clientX:10,clientY:44});assert.equal(knob.style.transform,'');
 elements.primary.on('click');stick.on('pointerdown',{pointerId:3,clientX:10,clientY:44});assert.notEqual(knob.style.transform,'');
 const newPointer=knob.style.transform;stick.on('pointerup',{pointerId:1});assert.equal(knob.style.transform,newPointer);
 stick.on('pointerup',{pointerId:3});assert.equal(knob.style.transform,'');
 let spacePrevented=false;const beforeScore=elements.score.textContent;
 clicks.keydown({key:' ',code:'Space',repeat:false,target:{tagName:'BUTTON'},preventDefault(){spacePrevented=true}});
 assert.equal(spacePrevented,false,'focused buttons retain native Space activation');
 assert.equal(elements.score.textContent,beforeScore,'Space on a control must not vault');
 elements.actBtn.on('click');frame();assert.equal(elements.actionCue.dataset.ready,'false');assert.match(elements.actionCue.textContent,/RECHARGE/);
 clicks.blur();assert.equal(elements.overlay.dataset.type,'pause');
 assert.equal(elements.returnMenu.hidden,false);const priorUnlock=storage.get('timebreak-unlocked');
 elements.returnMenu.on('click');assert.equal(elements.overlay.dataset.type,'menu');assert.equal(elements.returnMenu.hidden,true);assert.equal(storage.get('timebreak-unlocked'),priorUnlock);
 elements.stageSelect.children.find(b=>Number(b.dataset.level)===level).on('click');frame();assert(elements.overlay.hidden);assert.equal(elements.relics.textContent,'0/'+ctx.TimebreakWorld.make(level,451).anchors.length);
 if(first){
  // A second tab advances the saved campaign while this tab is already in a Stage 1 run.
  storage.set('timebreak-unlocked','9');
  const originalStep=ctx.TimebreakCore.step;
  ctx.TimebreakCore.step=(s,dt,input)=>{const g=s.world.gate;s.x=g[0];s.y=g[1]+.28;s.z=g[2];s.vx=s.vy=s.vz=0;s.anchorMask=(1<<s.world.anchors.length)-1;s.anchors=s.world.anchors.length;return originalStep(s,dt,input);};
  frame();if(elements.overlay.dataset.type!=='won')frame();
  assert.equal(elements.overlay.dataset.type,'won');assert.equal(storage.get('timebreak-unlocked'),'9','older stage completion must not erase newer saved unlocks');
  ctx.TimebreakCore.step=originalStep;elements.returnMenu.on('click');assert.equal(elements.overlay.dataset.type,'menu');
  assert(elements.stageSelect.children.some(b=>b.dataset.level==='9'&&!b.disabled),'stage selector should expose the latest saved progress');
 }
 console.log('PASS UI and captured geometry:',level+1,phase?'ECHO':'ORIGIN',w+'x'+h,'static tris',world.staticGeo.length/39,'dynamic tris',actual.renderArgs.dynamic.length/39);
 return actual;
}
const dest=process.argv[2],levels=process.env.ONLY_LEVELS?process.env.ONLY_LEVELS.split(',').map(Number):[0,1,2,3,4,5,6,7,19];for(let level of levels)for(let ph=0;ph<2;ph++){
 const desktop=createScene(1280,800,level,ph,level===0&&ph===0),mobile=createScene(390,844,level,ph,false);
 if(!dest)continue;
 const root=path.join(dest,'stage'+(level+1)+'-phase'+ph);fs.mkdirSync(root,{recursive:true});
 const {world,renderArgs:r,shaders}=desktop;
 const arr={staticGeo:world.staticGeo,instance:world.instance,offsets:world.offsets,dynamic:r.dynamic,fx:r.particles};
 for(const [k,v]of Object.entries(arr))fs.writeFileSync(path.join(root,k+'.bin'),Buffer.from(new Float32Array(v).buffer));
 for(const [k,v]of Object.entries(shaders))fs.writeFileSync(path.join(root,k+'.glsl'),v);
 function matrices(a){return Object.fromEntries(Object.entries(a.renderArgs.matrices).map(([k,v])=>[k,Array.from(v)]))}
 fs.writeFileSync(path.join(root,'scene.json'),JSON.stringify({theme:r.theme,phase:ph,lights:r.lights,power:r.power,counts:Object.fromEntries(Object.entries(arr).filter(([k])=>k!=='offsets').map(([k,v])=>[k,v.length/13])),instances:world.offsets.length/3,matrices:{desktop:matrices(desktop),mobile:matrices(mobile)}}));
}
