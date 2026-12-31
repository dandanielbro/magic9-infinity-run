// 逐幀算圖（取代 zoompan）。兩種模式：smooth / stop
// node gen-frames.js <mode> <stageDir> <framesOutDir> [onlyScene]
const sharp=require('/Users/dan/Desktop/ubo-life-system/super-assistant/projects/meet-scheduler/node_modules/sharp');
const fs=require('fs');
const MODE=process.argv[2];               // smooth | stop
const STAGE=process.argv[3];
const FR=process.argv[4];
const ONLY=process.argv[5]?parseInt(process.argv[5]):0;
const CAPS='/private/tmp/claude-501/s/381116688135/scratchpad/caps';
const LOGO='/Users/dan/Desktop/ubo-life-system/work/2026-12-23-公益路跑網站/影片素材/logo-完整版-去背.png';
const W=1080,H=1920;
const DUR=[5.5,5,4.5,4.5,5,4,4.5,4.5,5];
const CFG = MODE==='stop'
  ? {FPS:12,HOLD:2,JIT:12,ROT:2.4,z0:1.05,z1:1.12}
  : {FPS:24,HOLD:1,JIT:0,ROT:0,  z0:1.02,z1:1.09};
const {FPS,HOLD,JIT,ROT,z0,z1}=CFG;
const rnd=n=>{const x=Math.sin(n*12.9898)*43758.5453; return x-Math.floor(x);};

(async()=>{
 if(!ONLY) fs.rmSync(FR,{recursive:true,force:true});
 fs.mkdirSync(FR,{recursive:true});
 const zmax=z1;
 const logoBuf=await sharp(LOGO).resize(760).toBuffer();
 const lm=await sharp(logoBuf).metadata();
 for(let i=0;i<9;i++){
   const sc=i+1;
   if(ONLY && sc!==ONLY) continue;
   const dir=`${FR}/sc${sc}`; fs.mkdirSync(dir,{recursive:true});
   const nframes=Math.round(DUR[i]*FPS);
   const npose=Math.max(1,Math.ceil(nframes/HOLD));
   // base: cover at zmax, kept as RAW for fast per-frame downscale
   const bw=Math.round(W*zmax), bh=Math.round(H*zmax);
   const base=await sharp(`${STAGE}/sc${sc}.png`).resize(bw,bh,{fit:'cover'}).raw().toBuffer({resolveWithObject:true});
   const baseRaw=base.data, bInfo=base.info;
   const capPath=`${CAPS}/cap${sc}.png`;
   const hasCap=fs.existsSync(capPath);
   const capFull=hasCap?await sharp(capPath).toBuffer():null;
   const cap66=fs.existsSync(`${CAPS}/cap${sc}@66.png`)?await sharp(`${CAPS}/cap${sc}@66.png`).toBuffer():capFull;
   const cap33=fs.existsSync(`${CAPS}/cap${sc}@33.png`)?await sharp(`${CAPS}/cap${sc}@33.png`).toBuffer():capFull;
   // 開場鉤子(sc1)幾乎第0秒就上；結尾(sc9)日期最後才淡出；其餘從0.25s進、尾端0.35s出
   let capOnF, capOffF;
   if(sc===1){ capOnF=Math.round(0.08*FPS); capOffF=nframes-Math.round(0.3*FPS); }
   else if(sc===9){ capOnF=nframes-Math.round(2.3*FPS); capOffF=nframes; }
   else { capOnF=Math.round(0.25*FPS); capOffF=nframes-Math.round(0.35*FPS); }
   const pickCap=(f)=>{ const rel=f-capOnF, relEnd=capOffF-1-f;
     if(rel===0||relEnd===0) return cap33; if(rel===1||relEnd===1) return cap66; return capFull; };
   for(let f=0;f<nframes;f++){
     const pose=Math.floor(f/HOLD);
     const t=npose>1?pose/(npose-1):0;
     const z=z0+(z1-z0)*t;
     const dx=JIT?Math.round((rnd(sc*100+pose*2+1)-0.5)*JIT):0;
     const dy=JIT?Math.round((rnd(sc*100+pose*2+7)-0.5)*JIT):0;
     const rot=ROT?(rnd(sc*100+pose*2+3)-0.5)*ROT:0;
     const sw=Math.round(W*z), sh=Math.round(H*z);
     let pipe=sharp(baseRaw,{raw:{width:bInfo.width,height:bInfo.height,channels:bInfo.channels}}).resize(sw,sh,{fit:'fill'});
     let curW=sw,curH=sh;
     if(rot){ const rb=await pipe.rotate(rot,{background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer();
       const rm=await sharp(rb).metadata(); pipe=sharp(rb); curW=rm.width; curH=rm.height; }
     const left=Math.max(0,Math.min(curW-W,Math.round((curW-W)/2+dx)));
     const top=Math.max(0,Math.min(curH-H,Math.round((curH-H)/2+dy)));
     pipe=pipe.extract({left,top,width:W,height:H});
     const comps=[];
     if(hasCap && f>=capOnF && f<capOffF) comps.push({input:pickCap(f),left:0,top:0});
     if(sc===9 && f>=Math.round(0.5*FPS)){
       const lx=Math.max(0,Math.round((W-lm.width)/2+dx)), ly=Math.max(0,Math.round((H-lm.height)/2+dy));
       comps.push({input:logoBuf,left:lx,top:ly});
     }
     if(comps.length) pipe=pipe.composite(comps);
     await pipe.jpeg({quality:90}).toFile(`${dir}/f${String(f+1).padStart(4,'0')}.jpg`);
   }
   console.log(`scene ${sc} ${nframes}f done`);
 }
 console.log('FRAMES DONE mode='+MODE);
})();
