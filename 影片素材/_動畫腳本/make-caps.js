const sharp=require('/Users/dan/Desktop/ubo-life-system/super-assistant/projects/meet-scheduler/node_modules/sharp');
const fs=require('fs');
const OUT='/private/tmp/claude-501/s/381116688135/scratchpad/caps';
fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const W=1080,H=1920;
// idx, text (use | to split into 2 lines), center-y of block
const caps=[
 [1,'有些孩子，心裡也藏著一個夢',1160],
 [2,'卻沒有勇氣和力量，|走出去看看世界',1150],
 [3,'直到有一群人，|願意牽起他的手',360],
 [4,'我們不只出現一天，|陪他走很長的路',360],
 [5,'帶著他往前跑，陪他飛向天際',360],
 [6,'讓他相信——原來，我也可以',1380],
 [7,'我們不圓夢，我們讓他「敢夢」',1170],
 [8,'2/20，用一場 6 公里，|為他們跑一段',360],
];
const fsz=50, lineH=70, pad=30;
(async()=>{
 for(const [idx,txt,cy] of caps){
   const lines=txt.split('|');
   const maxLen=Math.max(...lines.map(l=>[...l].length));
   const cw=maxLen*fsz+pad*2;
   const bh=lines.length*lineH+pad*0.8;
   const bx=(W-cw)/2, by=cy-bh/2;
   let texts='';
   lines.forEach((l,i)=>{ const ty=by+pad*0.4+lineH*(i+0.72); texts+=`<text x="${W/2}" y="${ty}" font-family="PingFang TC, Heiti TC, STHeiti, sans-serif" font-weight="700" font-size="${fsz}" fill="#fff" text-anchor="middle">${l}</text>`; });
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
     <rect x="${bx}" y="${by}" width="${cw}" height="${bh}" rx="${bh*0.28}" fill="#2b2140" opacity="0.40"/>
     ${texts}</svg>`;
   await sharp(Buffer.from(svg)).png().toFile(`${OUT}/cap${idx}.png`);
 }
 console.log('caps done');
})();
