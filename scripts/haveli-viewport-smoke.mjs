import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import net from "node:net";
import path from "node:path";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function freePort() { return await new Promise((res, rej) => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const a = s.address(); s.close((e) => e ? rej(e) : res(a.port)); }); }); }
function launchChrome(port, profileDir) { return spawn(CHROME, ["--headless=new","--disable-gpu","--no-first-run","--no-default-browser-check",`--remote-debugging-port=${port}`,`--user-data-dir=${profileDir}`,"about:blank"], { stdio: ["ignore","ignore","pipe"] }); }
async function waitForJson(port, timeoutMs=15000) { const start=Date.now(); while(Date.now()-start<timeoutMs){ try{ const res=await fetch(`http://127.0.0.1:${port}/json/version`); if(res.ok) return res.json(); } catch {} await sleep(150);} throw new Error("CDP not ready"); }
async function main(){
  const port = await freePort();
  const profileDir = await mkdtemp(path.join(tmpdir(),"haveli-vp-"));
  const chrome = launchChrome(port, profileDir);
  const results=[]; const rec=(name,ok,detail="")=>{ results.push({name,ok,detail}); console.log(`${ok?"PASS":"FAIL"} ${name}${detail?` :: ${detail}`:""}`); };
  let ws;
  try {
    const version = await waitForJson(port);
    ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{ ws.addEventListener('open',resolve,{once:true}); ws.addEventListener('error',reject,{once:true}); });
    let nextId=0; const pending=new Map();
    ws.addEventListener('message',(event)=>{ const msg=JSON.parse(String(event.data)); if(msg.id && pending.has(msg.id)){ const p=pending.get(msg.id); pending.delete(msg.id); if(msg.error) p.reject(new Error(msg.error.message||'cdp')); else p.resolve(msg.result);} });
    const call=(method,params={},sessionId)=>{ const msgId=++nextId; const payload=JSON.stringify({id:msgId,method,params,sessionId}); return new Promise((resolve,reject)=>{ pending.set(msgId,{resolve,reject}); ws.send(payload); }); };
    const {targetId} = await call('Target.createTarget',{url:'about:blank'});
    const {sessionId} = await call('Target.attachToTarget',{targetId,flatten:true});
    const evalp = async (expression) => { const r = await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true},sessionId); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text||'eval'); return r.result?.value; };
    const nav = async (url) => { await call('Page.navigate',{url},sessionId); };
    const waitFor = async (fn, timeoutMs=25000) => { const start=Date.now(); while(Date.now()-start<timeoutMs){ let ok=false; try{ ok=await evalp(fn);}catch{} if(ok) return true; await sleep(200);} throw new Error('timeout'); };
    for (const vp of [{w:360,h:800,m:true,name:'360x800'},{w:390,h:844,m:true,name:'390x844'},{w:430,h:932,m:true,name:'430x932'},{w:1440,h:900,m:false,name:'1440x900'}]){
      await call('Emulation.setDeviceMetricsOverride',{width:vp.w,height:vp.h,deviceScaleFactor:vp.m?3:1,mobile:vp.m},sessionId);
      await nav(`${BASE}/editor/html/haveli`);
      await waitFor(`!!document.querySelector('iframe[src*="/preview"]') && !!document.querySelector('nav[aria-label="Editor sections"]')`);
      await sleep(900);
      const m = await evalp(`(() => {
        const navs=[...document.querySelectorAll('nav[aria-label="Editor sections"]')];
        const railVisible = navs.some(n => { const r=n.getBoundingClientRect(); return r.width>0 && r.height>0 && r.left < 100 && r.width < 100; });
        const mobileVisible = navs.some(n => { const r=n.getBoundingClientRect(); return r.width>200 && r.top > (${vp.h}-120); });
        const panel = document.querySelector('aside[data-editor-panel]');
        const pv = panel ? (()=>{const r=panel.getBoundingClientRect(); return r.width>0 && r.height>0;})() : false;
        const noHOverflow = document.documentElement.scrollWidth <= window.innerWidth + 2;
        const frame = !!document.querySelector('iframe[src*="/preview"]');
        return {railVisible,mobileVisible,panelVisible:pv,noHOverflow,frame};
      })()`);
      if (vp.m) {
        rec(`${vp.name} mobile layout`, m.mobileVisible===true && m.railVisible===false && m.panelVisible===false && m.noHOverflow===true && m.frame===true, JSON.stringify(m));
        await evalp(`(() => { const tab=[...document.querySelectorAll('nav[aria-label="Editor sections"] button')].find(b=>b.textContent.trim().toLowerCase()==='contents'); tab?.click(); return true; })()`);
        await sleep(300);
        const sheet = await evalp(`(() => { const s=document.querySelector('[data-editor-sheet]'); if(!s) return {open:false}; const r=s.getBoundingClientRect(); return {open:r.height>100,noHOverflow:document.documentElement.scrollWidth <= window.innerWidth+2}; })()`);
        rec(`${vp.name} sheet opens`, sheet.open===true && sheet.noHOverflow===true, JSON.stringify(sheet));
      } else {
        rec(`${vp.name} desktop layout`, m.railVisible===true && m.panelVisible===true && m.noHOverflow===true && m.frame===true, JSON.stringify(m));
      }
    }
    const failed=results.filter(r=>!r.ok);
    console.log(`\n${results.length-failed.length}/${results.length} passed`);
    try{ws?.close();}catch{} try{chrome.kill();}catch{} await sleep(300); try{await rm(profileDir,{recursive:true,force:true});}catch{}
    process.exit(failed.length?1:0);
  } finally { try{ws?.close();}catch{} try{if(!chrome.killed) chrome.kill();}catch{} }
}
main().catch(e=>{ console.error(e); process.exit(2); });
