import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import fs from 'node:fs';
const root=path.dirname(fileURLToPath(import.meta.url));
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'@playwright/test');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND','--proxy-server=http://127.0.0.1:1','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],outside=[];
p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(!r.url().startsWith(pathToFileURL(root+'/').href))outside.push(r.url())});
await p.goto(pathToFileURL(path.join(root,'index.html')).href);
await p.locator('#primary').click();await p.getByText('FIELD MANUAL').waitFor();await p.locator('#primary').click();
await p.waitForFunction(()=>document.getElementById('overlay').hidden);
await p.keyboard.press('q');await p.locator('#timeline').getByText('ECHO').waitFor();await p.keyboard.down('w');await p.waitForTimeout(300);await p.keyboard.up('w');await p.keyboard.press('Space');
let info=await p.evaluate(()=>{let c=document.querySelector('canvas'),g=c.getContext('webgl');return{protocol:location.protocol,gl:g?.getParameter(g.VERSION),glError:g?.getError(),width:c.width,height:c.height,score:document.querySelector('#score').textContent,phase:document.querySelector('#timeline').textContent}});
assert.equal(info.protocol,'file:');assert(info.gl);assert.equal(info.glError,0);assert.equal(info.phase,'ECHO');assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(outside.length,0,JSON.stringify(outside));console.log('PASS direct offline file entry:',JSON.stringify(info));
const out=path.join(root,'qa-output-final','browser');fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,'file-entry-desktop.png')});
}finally{await browser.close()}
