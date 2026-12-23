// 從原始素材產生網站用圖：node tools/images.js
const path=require('path');const root=path.join(__dirname,'..');
const sharp=require(path.join(root,'../../super-assistant/projects/meet-scheduler/node_modules/sharp'));
const src=f=>path.join(root,'原始素材',f), out=f=>path.join(root,'docs/assets',f);
(async()=>{
  // LOGO 去白底：越接近白色越透明，再還原邊緣原色
  const {data,info}=await sharp(src('品牌色票.webp')).extract({left:100,top:195,width:715,height:500}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(let i=0;i<data.length;i+=4){const m=Math.min(data[i],data[i+1],data[i+2]);const a=Math.max(0,Math.min(1,(250-m)/55));
    for(let k=0;k<3;k++)data[i+k]=a?Math.max(0,Math.min(255,(data[i+k]-255*(1-a))/a)):255;data[i+3]=Math.round(a*255);}
  const logo=await sharp(data,{raw:info}).png().toBuffer();
  const t=await sharp(logo).trim().png().toBuffer();
  await sharp(t).resize({width:480}).webp({quality:90,alphaQuality:95}).toFile(out('logo.webp'));
  await sharp(t).resize({width:170,height:170,fit:'contain',background:'#ffffff'}).extend({top:5,bottom:5,left:5,right:5,background:'#ffffff'}).flatten({background:'#fff'}).png().toFile(out('icon.png'));
  // 桌機主視覺
  await sharp(src('主視覺.webp')).webp({quality:88}).toFile(out('hero.webp'));
  // 手機主視覺：左半標題在上、右半跑者在下，中間用漸層融接
  const W=705,A={left:50,top:40,width:W,height:628},B={left:755,top:100,width:W,height:640};
  const fade=55,H=A.height+B.height-fade;
  const mask=Buffer.from(`<svg width="${W}" height="${B.height}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${fade/B.height}" stop-color="#fff"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const a=await sharp(src('主視覺.webp')).extract(A).png().toBuffer();
  const b=await sharp(src('主視覺.webp')).extract(B).ensureAlpha().composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
  await sharp({create:{width:W,height:H,channels:3,background:'#fff'}}).composite([{input:a,left:0,top:0},{input:b,left:0,top:A.height-fade}]).webp({quality:88}).toFile(out('hero-mobile.webp'));
  // 水彩天空底紋（主視覺右上角雲）、分享縮圖
  await sharp(src('主視覺.webp')).extract({left:770,top:0,width:480,height:170}).resize({width:1440}).blur(3).webp({quality:75}).toFile(out('sky.webp'));
  await sharp(src('主視覺.webp')).resize(1200,630,{fit:'cover'}).jpeg({quality:86}).toFile(out('og.jpg'));
  await sharp({create:{width:900,height:900,channels:3,background:'#eee'}}).composite([{input:await sharp(out('hero-mobile.webp')).resize({height:880}).png().toBuffer(),left:10,top:10},{input:await sharp(out('logo.webp')).resize({width:380}).flatten({background:'#dfc8f0'}).png().toBuffer(),left:500,top:20},{input:await sharp(out('sky.webp')).resize({width:380}).png().toBuffer(),left:500,top:400}]).png().toFile(process.argv[2]);
})();
