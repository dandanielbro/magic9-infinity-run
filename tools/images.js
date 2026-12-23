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
  // 主視覺：橫式給電腦，直式給手機
  const wide=src('主視覺-橫式.webp'),tall=src('主視覺-直式.webp');
  for(const [f,o] of [[wide,'hero.webp'],[tall,'hero-mobile.webp']]){const r=await sharp(f).webp({quality:88}).toFile(out(o));console.log(o,r.width,r.height,r.size)}
  // 水彩雲朵底紋（取自橫式上方）、分享縮圖
  await sharp(wide).extract({left:300,top:50,width:700,height:150}).resize({width:1440}).blur(3).webp({quality:75}).toFile(out('sky.webp'));
  await sharp(wide).resize({width:1200}).jpeg({quality:86}).toFile(out('og.jpg'));
})();
