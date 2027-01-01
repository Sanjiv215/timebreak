'use strict';
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--disable-background-networking','--proxy-server=http://127.0.0.1:1','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const errors=[],external=[];
 for(const mobile of [false,true]){
  const p=await browser.newPage(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800}});
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
  await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
  const click=async locator=>mobile?locator.tap():locator.click();
  const selected=async()=>{const active=p.locator('[data-arena][aria-pressed=true]');assert.equal(await active.count(),1);return active.getAttribute('data-arena')};
  await click(p.locator('[data-arena="2"]'));assert.equal(await selected(),'2');
  await click(p.locator('[data-arena="0"]'));assert.equal(await selected(),'0');
  await click(p.locator('#start'));assert.match(await p.locator('#arenaTitle').textContent(),/THE DROP/);
  const stick=p.locator('#stick'),cdp=mobile?await p.context().newCDPSession(p):null;let pointer=0;
  async function hold(key){
   if(!mobile){await p.keyboard.down(key);return ()=>p.keyboard.up(key)}
   const r=await stick.boundingBox(),v={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]}[key],id=++pointer;
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id,x:r.x+r.width/2+v[0]*r.width*.39,y:r.y+r.height/2+v[1]*r.height*.39}]});
   return ()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  async function move(key,axis,c,less){const release=await hold(key);try{await p.waitForFunction(({axis,c,less})=>less?Number(document.querySelector('#scene').dataset[axis])<c:Number(document.querySelector('#scene').dataset[axis])>c,{axis,c,less},{timeout:10000});}catch(e){console.error('Failed movement',key,await p.locator('#scene').getAttribute('data-world-x'),await p.locator('#scene').getAttribute('data-world-z'),await p.locator('#overlay').getAttribute('data-mode'));throw e;}finally{await release()}}
  await move('w','worldZ',3.5,true);assert.match(await p.locator('#cores').textContent(),/^1 /);
  await move('s','worldZ',5.2,false);await move('a','worldX',-5.85,true);
  const release=await hold('w');try{await p.waitForFunction(()=>document.querySelector('#overlay').dataset.mode==='bank',null,{timeout:10000})}finally{await release()}
  assert.match(await p.locator('#title').textContent(),/Bank secured: 100/);
  await click(p.locator('#start'));assert.equal(await p.locator('#overlay').getAttribute('data-mode'),'won');
  await click(p.locator('#start'));assert.match(await p.locator('#arenaTitle').textContent(),/CROSSFIRE/);assert.equal(await selected(),'1');
  if(mobile)await click(p.locator('#pause'));else await p.keyboard.press('Escape');
  assert.equal(await p.locator('#overlay').getAttribute('data-mode'),'pause');
  await click(p.locator('#start'));assert(await p.locator('#overlay').isHidden());assert.equal(await selected(),'1');
  console.log((mobile?'Mobile touch':'Desktop keyboard')+' actual collect, bank 100, cash out, next arena and matching selected control PASS');await p.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
