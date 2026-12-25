// 整合測試：真的 Chrome ＋ 網站 ＋ Code.gs（假的 Google Sheet）。分三組，可同時跑：node tools/test-e2e.js flow｜layout｜demo
const boot=require('./mock-backend'),A=require('assert'),{spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const PART=process.argv[2],PORT={flow:8144,layout:8154,demo:8164}[PART];if(!PORT)throw Error('請指定 flow、layout 或 demo');
const S=`http://127.0.0.1:${PORT}/`;let ws,seq=0;const pend=new Map();
const send=(method,params={},sessionId)=>new Promise((ok,no)=>{const id=++seq;pend.set(id,{ok,no});ws.send(JSON.stringify({id,method,params,sessionId}))});
async function tab(w=1280,h=900){
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
  const c=(m,p)=>send(m,p,sessionId);await c('Page.enable');await c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<800});
  const t={c,ev:async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(x+' → '+r.exceptionDetails.exception.description);return r.result.value},
    until:async(x,m)=>{for(let i=0;i<80;i++){try{if(await t.ev(x))return}catch(e){}await wait(100)}throw Error('等不到：'+(m||x))},
    go:async u=>{await c('Page.navigate',{url:S+u});await wait(150);await t.until(`document.readyState!=='loading'&&!!window.RUN_CONFIG`)},
    ready:()=>t.until(`!!document.documentElement.dataset.reg`,'名額狀態'),
    fill:o=>t.ev(`(()=>{const f=document.querySelector('form');for(const [k,v] of Object.entries(${JSON.stringify(o)})){if(k==='gender')f.querySelector('[name=gender][value="'+v+'"]').click();else if(k==='consent'){if(!f.elements.consent.checked)f.elements.consent.click()}else{f.elements[k].value=v;f.elements[k].dispatchEvent(new Event('change',{bubbles:true}))}}})()`),
    // 真正的滑鼠點擊，不是呼叫函式
    click:async s=>{const p=await t.ev(`(()=>{const e=document.querySelector(${JSON.stringify(s)});e.scrollIntoView({block:'center',behavior:'instant'});const b=e.getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]})()`);
      for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,x:p[0],y:p[1],button:'left',clickCount:1})}};
  return t;
}
const P=(o={})=>({name:'王小明',gender:'男',birthday:'1990-05-06',size:'L',phone:'0912345678',email:'runner@example.com',emergencyName:'王媽媽',emergencyPhone:'0922333444',consent:true,...o});
const vis=s=>`(()=>{const e=document.querySelector('${s}');return !!e&&!e.hidden&&e.offsetHeight>0})()`;
const err=`document.querySelector('[data-error]').hidden?'':document.querySelector('[data-error]').textContent`;
let pass=0;const step=async(n,f)=>{await f();pass++;console.log('✓ '+n)};
(async()=>{
  const b=boot(4),srv=boot.serve(b,PORT,{demo:PART==='demo'}),rows=()=>b.sheets['報名資料'].g.slice(1);
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'run-e2e-'));
  const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});
  let code=0;
  try{
    const url=await new Promise((ok,no)=>{let s='';ch.stderr.on('data',d=>{s+=d;const m=s.match(/ws:\/\/\S+/);if(m)ok(m[0])});setTimeout(()=>no(Error('Chrome 沒有啟動')),20000)});
    ws=new WebSocket(url);await new Promise(r=>ws.onopen=r);ws.onmessage=e=>{const d=JSON.parse(e.data),p=pend.get(d.id);if(p){pend.delete(d.id);d.error?p.no(Error(d.error.message)):p.ok(d.result)}};
    const t=await tab();
    if(PART==='flow'){
    await step('尚未開放：按鈕反灰、表單不顯示',async()=>{await t.go('');await t.ready();A.equal(await t.ev(`document.querySelector('[data-register] b').textContent`),'報名尚未開放');await t.go('register.html');await t.ready();A(!await t.ev(vis('#register-form')))});
    b.set(3,'是');
    await step('首頁按「我要報名」進入報名表',async()=>{await t.go('');await t.ready();await t.click('aside [data-register]');await t.until(`location.pathname==='/register.html'`);await t.ready()});
    await step('空白或錯誤手機：擋下，不寫入',async()=>{await t.click('#register-form [type=submit]');await wait(300);await t.fill(P({phone:'12345'}));await t.click('#register-form [type=submit]');await wait(300);A.equal(rows().length,0)});
    await step('未滿 18 歲：出現法定代理人欄位且必填',async()=>{await t.fill({birthday:'2015-01-01'});A(await t.ev(vis('#guardian-field')));A(await t.ev(`document.querySelector('#guardian').required`));await t.fill({birthday:'1990-05-06'});A(!await t.ev(vis('#guardian-field')))});
    let id;
    await step('送出報名（連點兩下）：只寫入一筆，欄位全部正確，寄出通知信',async()=>{srv.delay=500;await t.fill(P());await t.click('#register-form [type=submit]');await t.click('#register-form [type=submit]');await t.until(vis('#register-done'));srv.delay=0;id=await t.ev(`document.querySelector('[data-result-id]').textContent`);
      A.equal(rows().length,1);const r=rows()[0];A.equal(r[0],id);A.deepEqual(r.slice(2,12),['待確認','王小明','男','1990-05-06','0912345678','runner@example.com','L','王媽媽','0922333444','']);A.equal(b.mails.length,1);A.equal(b.mails[0].to,'runner@example.com');A(b.mails[0].b.includes(id))});
    await step('跨網域送出沒有觸發 Apps Script 不支援的預檢',async()=>A.equal(srv.options,0));
    await step('幫家人報名：保留聯絡資料；同一人重複報名會被擋',async()=>{await t.click('#register-again');A.equal(await t.ev(`document.querySelector('#phone').value+document.querySelector('#name').value`),'0912345678');await t.fill(P());await t.click('#register-form [type=submit]');await t.until(err);A((await t.ev(err)).includes('已經報名過'));A.equal(rows().length,1);
      await t.fill(P({name:'王小妹',birthday:'2018-03-03',size:'兒童 120',guardian:'王媽媽'}));await t.click('#register-form [type=submit]');await t.until(vis('#register-done'));A.equal(rows()[1][11],'王媽媽')});
    await step('查詢：待確認 → 後台改已確認 → 查到已確認並寄確認信；手機錯誤查不到',async()=>{await t.go('lookup.html');await t.fill({id,phone:'0912345678'});await t.click('[type=submit]');await t.until(vis('#lookup-result'));A.equal(await t.ev(`document.querySelector('[data-l-status]').textContent+document.querySelector('[data-l-name]').textContent`),'待確認王○明');
      const c=b.sheets['報名資料'].getRange(2,3);c.setValue('已確認');b.ctx.onStatusEdit({range:c});A(b.mails.at(-1).s.includes('已確認'));await t.click('[type=submit]');await t.until(`document.querySelector('[data-l-status]').textContent==='已確認'`);
      await t.fill({phone:'0900000000'});await t.click('[type=submit]');await t.until(err);A(!await t.ev(vis('#lookup-result')))});
    await step('斷線：顯示提醒、按鈕恢復可按、內容保留',async()=>{await t.go('register.html');await t.ready();await t.fill(P({name:'斷線'}));await t.c('Network.enable');const off=o=>t.c('Network.emulateNetworkConditions',{offline:o,latency:0,downloadThroughput:-1,uploadThroughput:-1});await off(true);await t.click('#register-form [type=submit]');await t.until(err);A((await t.ev(err)).includes('連線中斷'));A(!await t.ev(`document.querySelector('[type=submit]').disabled`));A.equal(await t.ev(`document.querySelector('#name').value`),'斷線');await off(false)});
    await step('最後一個名額兩人同時搶：只收一人，另一人看到額滿',async()=>{A(b.post({action:'register',...P({name:'第三人'})}).ok);const u=await tab();for(const x of [t,u]){await x.go('register.html');await x.ready()}await t.fill(P({name:'甲'}));await u.fill(P({name:'乙'}));await Promise.all([t,u].map(x=>x.click('#register-form [type=submit]')));
      for(const x of [t,u])await x.until(`${vis('#register-done')}||${vis('#register-blocked')}`);const d=await Promise.all([t,u].map(x=>x.ev(vis('#register-done'))));A.equal(d.filter(Boolean).length,1);A.equal(rows().length,4)});
    await step('額滿：電腦與手機的報名按鈕都反灰且點了不會跳頁，報名頁關閉',async()=>{for(const w of [1280,375]){const x=await tab(w,812);await x.go('');await x.ready();const s=await x.ev(`[...document.querySelectorAll('[data-register]')].map(a=>[a.hasAttribute('href'),a.getAttribute('aria-disabled'),a.querySelector('b').textContent,getComputedStyle(a).backgroundColor])`);A.equal(s.length,2);s.forEach(v=>A.deepEqual(v,[false,'true','報名已額滿','rgb(213, 210, 216)']));await x.click('aside [data-register]');await wait(300);A.equal(await x.ev('location.pathname'),'/');await x.go('register.html');await x.ready();A(await x.ev(vis('#register-blocked')));A(!await x.ev(vis('#register-form')))}});
    await step('後台取消一筆：名額釋出，按鈕恢復',async()=>{b.sheets['報名資料'].getRange(3,3).setValue('取消');await t.go('');await t.ready();A(await t.ev(`document.querySelector('aside [data-register]').hasAttribute('href')`))});
    }
    if(PART==='layout'){
    await step('三個頁面在 320／375／768／1280 寬度都沒有橫向溢出或破圖',async()=>{for(const w of [320,375,768,1280]){const x=await tab(w,800);for(const p of ['','register.html','lookup.html']){await x.go(p);await x.until(`document.readyState==='complete'`);A(await x.ev('document.documentElement.scrollWidth<=innerWidth'),w+' '+p);await x.ev(`document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')`);await x.until(`[...document.images].every(i=>i.complete)`);A(await x.ev('[...document.images].every(i=>i.naturalWidth>0)'),w+' '+p)}}});
    await step('站內連結與錨點都存在',async()=>{for(const p of ['index.html','register.html','lookup.html']){await t.go(p);const bad=await t.ev(`(async()=>{const o=[];for(const a of document.querySelectorAll('a[href]')){const u=new URL(a.href);if(u.origin!==location.origin)continue;const r=await fetch(u.pathname);const h=await r.text();if(!r.ok||(u.hash&&!h.includes('id="'+u.hash.slice(1)+'"')))o.push(a.href)}return o})()`);A.deepEqual(bad,[])}});
    }
    if(PART==='demo')
    await step('示範模式：完全不呼叫後台，也標明不會儲存',async()=>{await t.go('register.html');await t.ready();A(await t.ev(vis('.warn')));await t.fill(P());await t.click('#register-form [type=submit]');await t.until(vis('#register-done'));A.equal(await t.ev(`document.querySelector('[data-result-id]').textContent`),'示範-0001');A.equal(srv.api,0)});
    console.log(`整合測試 ${PART}：${pass} 項全部通過`);
  }catch(e){console.error('✗ 失敗：',e);code=1}finally{ch.kill();await wait(500);fs.rmSync(dir,{recursive:true,force:true,maxRetries:5});process.exit(code)}
})();
