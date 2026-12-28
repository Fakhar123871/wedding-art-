import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import net from "node:net";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const TEMPLATE = "haveli";
const DRAFT_KEY = `invitation-arts-html-next:${TEMPLATE}`;
const SIBLING_KEY = `invitation-arts-html-next:shalimar`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function freePort() { return await new Promise((res, rej) => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const a = s.address(); s.close((e) => e ? rej(e) : res(a.port)); }); }); }
function launchChrome(port, profileDir) {
  return spawn(CHROME, ["--headless=new","--disable-gpu","--no-first-run","--no-default-browser-check",`--remote-debugging-port=${port}`,`--user-data-dir=${profileDir}`,"about:blank"], { stdio: ["ignore","ignore","pipe"] });
}
async function waitForJson(port, timeoutMs=15000) { const start=Date.now(); while(Date.now()-start<timeoutMs){ try{ const res=await fetch(`http://127.0.0.1:${port}/json/version`); if(res.ok) return res.json(); } catch {} await sleep(150);} throw new Error("CDP not ready"); }

async function main(){
  const port = await freePort();
  const profileDir = await mkdtemp(path.join(tmpdir(),"haveli-smoke-"));
  const chrome = launchChrome(port, profileDir);
  const results=[];
  const rec=(name,ok,detail="")=>{ results.push({name,ok,detail}); console.log(`${ok?"PASS":"FAIL"} ${name}${detail?` :: ${detail}`:""}`); };
  let ws;
  try {
    const version = await waitForJson(port);
    ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{ ws.addEventListener('open',resolve,{once:true}); ws.addEventListener('error',reject,{once:true}); });
    let nextId=0; const pending=new Map();
    ws.addEventListener('message',(event)=>{ const msg=JSON.parse(String(event.data)); if(msg.id && pending.has(msg.id)){ const p=pending.get(msg.id); pending.delete(msg.id); if(msg.error) p.reject(new Error(msg.error.message||JSON.stringify(msg.error))); else p.resolve(msg.result);} });
    const call=(method,params={},sessionId)=>{ const msgId=++nextId; const payload=JSON.stringify({id:msgId,method,params,sessionId}); return new Promise((resolve,reject)=>{ pending.set(msgId,{resolve,reject}); ws.send(payload); }); };
    const {targetId} = await call('Target.createTarget',{url:'about:blank'});
    const {sessionId} = await call('Target.attachToTarget',{targetId,flatten:true});
    const evalp = async (expression) => {
      const r = await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true},sessionId);
      if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description) || r.exceptionDetails.text || 'eval error');
      return r.result?.value;
    };
    const nav = async (url) => { await call('Page.navigate',{url},sessionId); };
    const waitFor = async (fn, timeoutMs=25000, label=fn) => { const start=Date.now(); while(Date.now()-start<timeoutMs){ let ok=false; try{ ok = await evalp(fn); } catch { ok=false; } if(ok) return true; await sleep(200);} throw new Error('timeout: '+String(label).slice(0,120)); };

    await nav(`${BASE}/editor/html/${TEMPLATE}`);
    await waitFor(`document.querySelectorAll('aside[data-editor-panel] ol li > div > button:first-child').length > 0`);
    await sleep(600);

    // click-to-edit popup
    const clicked = await evalp(`(() => { const f=[...document.querySelectorAll('iframe')].find(x=>(x.getAttribute('src')||'').includes('/preview')); const el=f?.contentDocument?.querySelector('[data-ia-field="couple.groom"]'); if(!el) return false; el.click(); return true; })()`);
    await sleep(400);
    const popup = await evalp(`(() => { const p=document.querySelector('[data-click-edit]'); const i=p?.querySelector('input'); return p?{label:p.querySelector('p')?.textContent?.trim(), value:i?.value}:null; })()`);
    rec('click-to-edit opens popup', !!clicked && popup?.label === 'Groom (short name)', JSON.stringify(popup));

    // save via popup
    await evalp(`(() => { const p=document.querySelector('[data-click-edit]'); const i=p.querySelector('input'); const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(i,'HAVELI_SMOKE'); i.dispatchEvent(new Event('input',{bubbles:true})); [...p.querySelectorAll('button')].find(b=>b.textContent.trim()==='Save').click(); return true; })()`);
    await sleep(1400);
    const afterEdit = await evalp(`(() => { const f=[...document.querySelectorAll('iframe')].find(x=>(x.getAttribute('src')||'').includes('/preview')); const byField=[...f?.contentDocument?.querySelectorAll('[data-ia-field="couple.groom"]')||[]].map(e=>e.textContent.trim()); const raw=localStorage.getItem(${JSON.stringify(DRAFT_KEY)}); const groom=raw?JSON.parse(raw).couple?.groom:null; return {byField,groom,popup:!!document.querySelector('[data-click-edit]')}; })()`);
    rec('popup save updates draft + preview', afterEdit.groom==='HAVELI_SMOKE' && afterEdit.byField.includes('HAVELI_SMOKE') && afterEdit.popup===false, JSON.stringify(afterEdit));

    // persist after reload
    await nav(`${BASE}/editor/html/${TEMPLATE}`);
    await waitFor(`document.querySelectorAll('aside[data-editor-panel] ol li > div > button:first-child').length > 0`);
    await sleep(700);
    const persisted = await evalp(`(() => { const raw=localStorage.getItem(${JSON.stringify(DRAFT_KEY)}); const groom=raw?JSON.parse(raw).couple?.groom:null; const f=[...document.querySelectorAll('iframe')].find(x=>(x.getAttribute('src')||'').includes('/preview')); const byField=[...f?.contentDocument?.querySelectorAll('[data-ia-field="couple.groom"]')||[]].map(e=>e.textContent.trim()); return {groom,byField}; })()`);
    rec('draft persists after reload', persisted.groom==='HAVELI_SMOKE' && persisted.byField.includes('HAVELI_SMOKE'), JSON.stringify(persisted));

    // image replacement controls + live update
    await evalp(`(() => { const btn=[...document.querySelectorAll('nav[aria-label="Editor sections"] button')].find(b=>b.textContent.trim().toLowerCase()==='design'); btn?.click(); return true; })()`);
    await sleep(300);
    const imgControls = await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const uploadBtns=[...panel.querySelectorAll('button')].filter(b=>/Replace image|Upload image/i.test(b.textContent)).length; const fileInputs=panel.querySelectorAll('input[type="file"][accept="image/*"]').length; return {uploadBtns,fileInputs}; })()`);
    rec('image replacement controls present', imgControls.uploadBtns >= 2 && imgControls.fileInputs >= 2, JSON.stringify(imgControls));
    await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const input=panel.querySelector('#s0-art-names'); const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(input,'/templates/haveli/art/em-dua.svg'); input.dispatchEvent(new Event('input',{bubbles:true})); return true; })()`);
    await sleep(300);
    const imgLive = await evalp(`(() => { const f=[...document.querySelectorAll('iframe')].find(x=>(x.getAttribute('src')||'').includes('/preview')); return f?.contentDocument?.querySelector('.em-names img')?.getAttribute('src') || null; })()`);
    rec('image live update in preview', imgLive === '/templates/haveli/art/em-dua.svg', String(imgLive));

    // font control + live update
    const fontCtl = await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const font=panel.querySelector('input[list]'); if(!font) return null; const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(font,'Cinzel'); font.dispatchEvent(new Event('input',{bubbles:true})); return {hasDatalist:!!font.getAttribute('list'), value:font.value}; })()`);
    await sleep(300);
    const fontLive = await evalp(`(() => { const f=[...document.querySelectorAll('iframe')].find(x=>(x.getAttribute('src')||'').includes('/preview')); return f?.contentDocument?.querySelector('.nm')?.style.fontFamily || null; })()`);
    rec('font control + live update', fontCtl?.hasDatalist && fontLive === 'Cinzel', JSON.stringify({fontCtl,fontLive}));

    // color control + live update
    await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const color=panel.querySelector('#s0-style-gold'); const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(color,'#c0392b'); color.dispatchEvent(new Event('input',{bubbles:true})); return true; })()`);
    await sleep(300);
    const colorLive = await evalp(`(() => { const f=[...document.querySelectorAll('iframe')].find(x=>(x.getAttribute('src')||'').includes('/preview')); return getComputedStyle(f.contentDocument.documentElement).getPropertyValue('--gold').trim(); })()`);
    rec('color control + live update', colorLive === '#c0392b', String(colorLive));

    // music panel
    await evalp(`(() => { const btn=[...document.querySelectorAll('nav[aria-label="Editor sections"] button')].find(b=>b.textContent.trim().toLowerCase()==='music'); btn?.click(); return true; })()`);
    await sleep(300);
    const music = await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const tracks=panel.querySelectorAll('ul li').length; const upload=[...panel.querySelectorAll('button')].filter(b=>/Upload/i.test(b.textContent)).length; const record=!![...panel.querySelectorAll('button')].find(b=>/Record/i.test(b.textContent)); const fileInputs=panel.querySelectorAll('input[type="file"]').length; return {tracks,upload,record,fileInputs}; })()`);
    rec('music panel (tracks/upload/record)', music.tracks >= 3 && music.upload >= 2 && music.record && music.fileInputs >= 2, JSON.stringify(music));

    // link panel
    await evalp(`(() => { const btn=[...document.querySelectorAll('nav[aria-label="Editor sections"] button')].find(b=>b.textContent.trim().toLowerCase()==='link'); btn?.click(); return true; })()`);
    await sleep(300);
    const link = await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const input=panel.querySelector('input[aria-label="Invitation link"]'); const copy=[...panel.querySelectorAll('button')].find(b=>/Copy/i.test(b.textContent)); const wa=panel.querySelector('a[href*="wa.me"]'); return {value:input?.value||null,copy:!!copy,wa:!!wa}; })()`);
    rec('link generation + whatsapp share', (link.value||'').endsWith('/signature/haveli') && link.copy && link.wa, JSON.stringify(link));

    // toggle
    await evalp(`(() => { const btn=[...document.querySelectorAll('nav[aria-label="Editor sections"] button')].find(b=>b.textContent.trim().toLowerCase()==='contents'); btn?.click(); return true; })()`);
    await sleep(300);
    const toggle = await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const rows=[...panel.querySelectorAll('ol li')]; const wishes=rows.find(li=>li.textContent.includes('Wishes and prayers')); const sw=wishes?.querySelector('[role="switch"]'); const label=sw?.getAttribute('aria-label'); const before=sw?.getAttribute('aria-checked'); sw?.click(); return {label,before}; })()`);
    await sleep(1400);
    const toggleAfter = await evalp(`(() => { const raw=localStorage.getItem(${JSON.stringify(DRAFT_KEY)}); const draft=raw?JSON.parse(raw):null; return {draftWishes:draft?.wishes?.enabled}; })()`);
    rec('section toggle works (wishes)', toggle.before==='true' && toggle.label==='Disable wishes' && toggleAfter.draftWishes===false, JSON.stringify({toggle,toggleAfter}));

    // reset
    await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const reset=[...panel.querySelectorAll('button')].find(b=>b.textContent.includes('Reset to original')); reset?.scrollIntoView({block:'center'}); reset?.click(); return true; })()`);
    await sleep(200);
    await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const confirm=[...panel.querySelectorAll('button')].find(b=>b.textContent.trim()==='Reset'); confirm?.click(); return true; })()`);
    await sleep(1400);
    const reset = await evalp(`(() => { const key=localStorage.getItem(${JSON.stringify(DRAFT_KEY)}); const f=[...document.querySelectorAll('iframe')].find(x=>(x.getAttribute('src')||'').includes('/preview')); const groom=[...f?.contentDocument?.querySelectorAll('[data-ia-field="couple.groom"]')||[]].map(e=>e.textContent.trim())[0]; return {keyNull:key===null,groom}; })()`);
    rec('reset clears draft + restores preview', reset.keyNull === true && reset.groom === 'Saad', JSON.stringify(reset));

    // isolation
    await evalp(`(() => { localStorage.setItem(${JSON.stringify(SIBLING_KEY)}, JSON.stringify({sentinel:true})); return true; })()`);
    await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const reset=[...panel.querySelectorAll('button')].find(b=>b.textContent.includes('Reset to original')); reset?.click(); return true; })()`);
    await sleep(100);
    await evalp(`(() => { const panel=document.querySelector('aside[data-editor-panel]'); const confirm=[...panel.querySelectorAll('button')].find(b=>b.textContent.trim()==='Reset'); if(confirm) confirm.click(); return true; })()`);
    await sleep(900);
    const isolation = await evalp(`(() => { const sib=localStorage.getItem(${JSON.stringify(SIBLING_KEY)}); return {sib: sib?JSON.parse(sib):null}; })()`);
    rec('draft isolation (sibling untouched)', isolation.sib?.sentinel === true, JSON.stringify(isolation));

    // mobile
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true},sessionId);
    await nav(`${BASE}/editor/html/${TEMPLATE}`);
    await waitFor(`document.querySelector('nav[aria-label="Editor sections"]') && document.querySelector('iframe[src*="/preview"]')`);
    await sleep(900);
    const mobile = await evalp(`(() => {
      const navs=[...document.querySelectorAll('nav[aria-label="Editor sections"]')];
      const railVisible = navs.some(n => { const r=n.getBoundingClientRect(); return r.width>0 && r.height>0 && r.left < 100 && r.width < 100; });
      const mobileVisible = navs.some(n => { const r=n.getBoundingClientRect(); return r.width>200 && r.top > 300; });
      const panel = document.querySelector('aside[data-editor-panel]');
      const pv = panel ? (()=>{const r=panel.getBoundingClientRect(); return r.width>0 && r.height>0;})() : false;
      const noHOverflow = document.documentElement.scrollWidth <= window.innerWidth + 2;
      return {railVisible,mobileVisible,panelVisible:pv,noHOverflow};
    })()`);
    await evalp(`(() => { const tab=[...document.querySelectorAll('nav[aria-label="Editor sections"] button')].find(b=>b.textContent.trim().toLowerCase()==='design'); tab?.click(); return true; })()`);
    await sleep(300);
    const sheet = await evalp(`(() => { const sheet=document.querySelector('[data-editor-sheet]'); if(!sheet) return {open:false}; const r=sheet.getBoundingClientRect(); return {open:r.height>100, noHOverflow: document.documentElement.scrollWidth <= window.innerWidth + 2}; })()`);
    rec('mobile layout (rail hidden, tab bar, no overflow)', mobile.mobileVisible===true && mobile.railVisible===false && mobile.panelVisible===false && mobile.noHOverflow===true, JSON.stringify(mobile));
    rec('mobile editor sheet opens', sheet.open===true && sheet.noHOverflow===true, JSON.stringify(sheet));

    // cleanup test keys
    await evalp(`(() => { try{localStorage.removeItem(${JSON.stringify(DRAFT_KEY)}); localStorage.removeItem(${JSON.stringify(SIBLING_KEY)});}catch{} return true; })()`);

    const failed = results.filter(r=>!r.ok);
    console.log(`\n${results.length-failed.length}/${results.length} passed`);
    try{ws?.close();}catch{} try{chrome.kill();}catch{}
    await sleep(300);
    try{ await rm(profileDir,{recursive:true,force:true}); } catch {}
    process.exit(failed.length?1:0);
  } finally {
    try{ws?.close();}catch{}
    try{ if(!chrome.killed) chrome.kill(); }catch{}
  }
}

main().catch(e=>{ console.error(e); process.exit(2); });
