// 字幕產生器 v2：換行(|)、關鍵詞金色({..})、柔化底板+文字陰影、輸出三種透明度(淡入淡出用)
const sharp=require('/Users/dan/Desktop/ubo-life-system/super-assistant/projects/meet-scheduler/node_modules/sharp');
const fs=require('fs');
const OUT='/private/tmp/claude-501/s/381116688135/scratchpad/caps';
fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const W=1080,H=1920;
const GOLD='#FFD27A';
// [sc, text(|換行,{關鍵詞}金), 中心y, 字級]
const caps=[
 [1,'對有些孩子來說，|『做夢』是一種{奢侈}',1150,54],
 [2,'他們想看看世界，|卻怎麼也走不出去',1150,50],
 [3,'直到有人，|願意{牽起他的手}',360,50],
 [4,'我們不只出現一天，|而是陪他走很長的路',360,44],
 [5,'帶著他往前跑，|陪他{飛向天際}',360,50],
 [6,'讓他第一次相信——|『原來，我{也可以}』',1360,46],
 [7,'我們不幫他圓夢，|我們讓他{敢夢}',1170,50],
 [8,'現在，|換我們為他們{跑一段}',360,52],
 [9,'2027.2.20　臺北・大佳河濱公園',1380,38],
];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function tspans(line){
  let out='', re=/\{([^}]*)\}/g, last=0, m;
  while((m=re.exec(line))){ out+=esc(line.slice(last,m.index)); out+=`<tspan fill="${GOLD}">${esc(m[1])}</tspan>`; last=m.index+m[0].length; }
  out+=esc(line.slice(last)); return out;
}
const plain=line=>line.replace(/[{}]/g,'');
(async()=>{
 for(const [sc,txt,cy,fsz] of caps){
   const lines=txt.split('|');
   const maxLen=Math.max(...lines.map(l=>[...plain(l)].length));
   const padX=36, padY=24, lineH=Math.round(fsz*1.42);
   const cw=Math.min(W-100, maxLen*fsz+padX*2);
   const bh=lines.length*lineH+padY*2 - Math.round(lineH-fsz*1.1);
   const bx=(W-cw)/2, by=cy-bh/2;
   let texts='';
   lines.forEach((l,i)=>{ const ty=by+padY+fsz*0.92+lineH*i;
     texts+=`<text x="${W/2}" y="${ty}" font-family="PingFang TC, Heiti TC, STHeiti, sans-serif" font-weight="700" font-size="${fsz}" letter-spacing="1.5" fill="#ffffff" text-anchor="middle" filter="url(#sh)">${tspans(l)}</text>`; });
   const svgInner=`
     <rect x="${bx}" y="${by}" width="${cw}" height="${bh}" rx="${Math.round(bh*0.30)}" fill="#241b36" opacity="0.30"/>
     ${texts}`;
   const defs=`<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.55"/></filter></defs>`;
   for(const [suf,op] of [['',1],['@66',0.66],['@33',0.33]]){
     const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${defs}<g opacity="${op}">${svgInner}</g></svg>`;
     await sharp(Buffer.from(svg)).png().toFile(`${OUT}/cap${sc}${suf}.png`);
   }
 }
 console.log('caps v2 done');
})();
