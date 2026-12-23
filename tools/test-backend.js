const boot=require('./mock-backend'),A=require('assert');
const p=(o={})=>({action:'register',name:'測試者',gender:'女',birthday:'1990-01-01',phone:'0912345678',email:'a@example.com',size:'M',emergencyName:'家人',emergencyPhone:'02-12345678',consent:true,...o});
let b=boot();
A.equal(b.get().state,'paused');A.equal(b.post(p()).code,'paused');
b.set(3,'是');A.equal(b.get().state,'open');
const r=b.post(p({name:'=1+1王'}));A(r.ok);const row=b.sheets['報名資料'].g[1];
A.equal(row[3],'=1+1王');A.equal(row[6],'0912345678');A.match(row[12],/^已寄出/);
A.equal(b.post(p({name:'=1+1王'})).code,'duplicate');
A(!b.post(p({birthday:'2009-02-21'})).ok,'活動隔天才滿 18 歲，要代理人');A(b.post(p({birthday:'2009-02-20'})).ok,'活動當天滿 18 歲');
A(b.post(p({birthday:'2020-02-29',guardian:'家長'})).ok);
for(const x of [{phone:'912345678'},{email:'x'},{birthday:'2001-02-30'},{size:'?'},{consent:false},{website:'spam'},{name:''},{emergencyPhone:''}])A(!b.post(p({name:'壞',...x})).ok,JSON.stringify(x));
A.equal(b.post({action:'lookup',id:r.id.toLowerCase(),phone:'0912345678'}).status,'待確認');A(!b.post({action:'lookup',id:r.id,phone:'0900000000'}).ok);
// 550 人上限、取消釋出名額
b=boot();b.set(3,'是');for(let i=0;i<550;i++)A(b.post(p({name:'P'+i})).ok);
A.deepEqual([b.get().state,b.get().count],['full',550]);A.equal(b.post(p({name:'P550'})).code,'full');
const g=b.sheets['報名資料'];A.match(g.g[1][12],/已寄出/);A.match(g.g[300][12],/額度/);
g.getRange(5,3).setValue('取消');A.equal(b.get().state,'open');A(b.post(p({name:'候補'})).ok);A.equal(b.get().state,'full');
A.equal(new Set(g.g.slice(1).map(x=>x[0].slice(0,7))).size,551);
// 確認信：額度用完可重試、不重複寄
const ed=()=>b.ctx.onStatusEdit({range:g.getRange(2,3)});g.getRange(2,3).setValue('已確認');ed();A.match(g.g[1][13],/額度/);
b.setQuota(5);ed();A.match(g.g[1][13],/已寄出/);const n=b.mails.length;ed();A.equal(b.mails.length,n);
b.set(4,'2020-01-01');A.equal(b.get().state,'closed');
b=boot();b.set(3,'是');b.lock.tryLock=()=>false;A(!b.post(p()).ok);A.equal(b.get().count,0,'搶不到鎖定時不可寫入');
console.log('後台測試全部通過');
