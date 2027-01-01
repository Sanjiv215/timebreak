'use strict';
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--disable-background-networking','--proxy-server=http://127.0.0.1:1','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const errors=[],external=[];
for(const mobile of [false,true]){const p=await b.newPage(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800}});p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href);const action=async id=>mobile?p.locator(id).tap():p.locator(id).click(),kind=()=>p.locator('#overlay').getAttribute('data-type');assert.equal(await kind(),'menu');
await action('#help');assert.equal(await kind(),'how');assert.match(await p.locator('#primary').textContent(),/BACK/);await action('#primary');assert.equal(await kind(),'menu');
await action('#help');await p.keyboard.press('Escape');assert.equal(await kind(),'menu');
assert.notEqual(await p.evaluate(()=>localStorage.getItem('timebreak-seen')),'1');
await action('#primary');assert.equal(await kind(),'how');assert.match(await p.locator('#primary').textContent(),/BEGIN STAGE/);await action('#primary');assert(await p.locator('#overlay').isHidden());
await p.waitForTimeout(300);await action('#pause');assert.equal(await kind(),'pause');const clock=await p.locator('#timer').textContent();await action('#help');assert.equal(await kind(),'how');await p.keyboard.press('Escape');assert.equal(await kind(),'pause');assert.equal(await p.locator('#timer').textContent(),clock);
await action('#help');await action('#primary');assert.equal(await kind(),'pause');await action('#primary');assert(await p.locator('#overlay').isHidden());
console.log((mobile?'Mobile':'Desktop')+' explicit manual back, Escape, first-run tutorial and pause-help navigation PASS');await p.close();
}assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
