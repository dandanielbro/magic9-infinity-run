// 本機測試：用假的 Google Sheet 執行真正的 後台/Code.gs，並把網站接上去
//   CAP=2 node tools/mock-backend.js 8134   （網站 8134、後台 8135）
const fs=require('fs'),path=require('path'),vm=require('vm'),http=require('http');
const root=path.join(__dirname,'..');
function boot(cap=550){
  const mk=name=>{const g=[];const cell=(r,c)=>(g[r]=g[r]||[])[c]??'';
    const sh={getName:()=>name,g,getMaxRows:()=>1000,getLastRow:()=>{let n=g.length;while(n&&!(g[n-1]||[]).some(x=>x!==''&&x!=null))n--;return n},setFrozenRows(){},
      getDataRange:()=>sh.getRange(1,1,sh.getLastRow(),3),
      getRange:(r,c,h=1,w=1)=>{const o={getSheet:()=>sh,getRow:()=>r,getColumn:()=>c,getLastRow:()=>r+h-1,getLastColumn:()=>c+w-1,
        getValues:()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>cell(r-1+i,c-1+j))),
        getDisplayValues:()=>o.getValues().map(x=>x.map(String)),
        setValues:v=>{v.forEach((x,i)=>x.forEach((y,j)=>{cell(r-1+i,c-1+j);g[r-1+i][c-1+j]=typeof y==='string'&&y[0]==="'"?y.slice(1):(typeof y==='string'&&y[0]==='='?'#FORMULA':y)}));return o},
        setValue:v=>o.setValues([[v]]),setNumberFormat:()=>o,setFontWeight:()=>o,setBackground:()=>o,setDataValidation:()=>o};return o}};return sh};
  const sheets={},mails=[],trig=[];let quota=100;
  const ss={setSpreadsheetTimeZone(){},getSheetByName:n=>sheets[n]||null,insertSheet:n=>sheets[n]=mk(n)};
  const dv={requireValueInList:()=>dv,setAllowInvalid:()=>dv,build:()=>dv};const lock={tryLock:()=>true,waitLock(){},releaseLock(){}};
  const tb={forSpreadsheet:()=>tb,onEdit:()=>tb,create(){trig.push({getHandlerFunction:()=>'onStatusEdit'})}};
  const ctx={console:{...console,error(){}},SpreadsheetApp:{getActive:()=>ss,flush(){},newDataValidation:()=>dv},ScriptApp:{getProjectTriggers:()=>trig,newTrigger:()=>tb},
    LockService:{getScriptLock:()=>lock,getDocumentLock:()=>lock},ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this}})},
    MailApp:{getRemainingDailyQuota:()=>quota,sendEmail:(to,s,b)=>{quota--;mails.push({to,s,b})}},
    Utilities:{formatDate:(d,z,f)=>{const p=new Date(+d+288e5).toISOString();return f.replace('yyyy',p.slice(0,4)).replace('MM',p.slice(5,7)).replace('dd',p.slice(8,10)).replace('HH',p.slice(11,13)).replace('mm',p.slice(14,16)).replace('ss',p.slice(17,19))}}};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'後台/Code.gs'),'utf8'),ctx);ctx.setup();
  sheets['設定'].getRange(2,2).setValue(cap);
  return {ctx,sheets,mails,lock,setQuota:q=>quota=q,set:(r,v)=>sheets['設定'].getRange(r,2).setValue(v),post:d=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(d)}}).t),get:()=>JSON.parse(ctx.doGet().t)};
}

const ty={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
// 後台放在另一個埠，並仿照 Apps Script：不支援 OPTIONS、執行後以 302 轉到另一個網址取回 JSON
function serve(b,port,{demo=false}={}){
  const apiPort=port+1,api=`http://127.0.0.1:${apiPort}/exec`,replies=new Map();let n=0;
  const log={api:0,options:0,delay:0,site:null,apiServer:null};
  log.site=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
    const f=path.join(root,'docs',path.normalize(u.pathname==='/'?'/index.html':u.pathname));
    if(!fs.existsSync(f)){r.statusCode=404;return r.end()}
    let d=fs.readFileSync(f);if(f.endsWith('config.js'))d=d.toString().replace(/API_URL: "[^"]*"/,`API_URL: "${demo?'':api}"`);
    r.setHeader('Content-Type',ty[path.extname(f)]||'text/plain');r.setHeader('Cache-Control','no-store');r.end(d)}).listen(port,'127.0.0.1');
  log.apiServer=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
    if(q.method==='OPTIONS'){log.options++;r.statusCode=405;return r.end()}
    r.setHeader('Access-Control-Allow-Origin','*');
    if(u.pathname==='/echo'){r.setHeader('Content-Type','application/json');return r.end(replies.get(u.searchParams.get('k')))}
    log.api++;let s='';q.on('data',c=>s+=c).on('end',()=>setTimeout(()=>{
      const o=q.method==='POST'?b.ctx.doPost({postData:{contents:s}}):b.ctx.doGet();
      const k=String(++n);replies.set(k,o.t);r.statusCode=302;r.setHeader('Location',`http://localhost:${apiPort}/echo?k=${k}`);r.end()},log.delay))}).listen(apiPort);
  return log;
}
module.exports=boot;module.exports.serve=serve;
if(require.main===module){const b=boot(+process.env.CAP||2);b.set(3,'是');serve(b,+process.argv[2]||8134)}
