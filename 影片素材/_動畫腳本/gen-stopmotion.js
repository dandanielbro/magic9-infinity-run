// 剪紙風定格動畫 frame generator
// node gen-stopmotion.js <stageDir-with-sc1..9.png> <framesOutDir>
const sharp=require('/Users/dan/Desktop/ubo-life-system/super-assistant/projects/meet-scheduler/node_modules/sharp');
const fs=require('fs');
const STAGE=process.argv[2];
const FR=process.argv[3];
const CAPS='/private/tmp/claude-501/s/381116688135/scratchpad/caps';
const LOGO='/Users/dan/Desktop/ubo-life-system/work/2026-12-23-公益路跑網站/影片素材/logo-完整版-去背.png';
const W=1080,H=1920, FPS=12, HOLD=2; // 6 poses/sec
const DUR=[5.5,5,4.5,4.5,5,4,4.5,4.5,5];
fs.rmSync(FR,{recursive:true,force:true}); fs.mkdirSync(FR,{recursive:true});
const rnd=n=>{const x=Math.sin(n*12.9898)*43758.5453; return x-Math.floor(x);};

(async()=>{
 // pre-render logo buffer (scaled)
 const logoBuf=await sharp(LOGO).resize(760).toBuffer();
 const logoMeta=await sharp(logoBuf).metadata();
 let g=0;
 for(let i=0;i<9;i++){
   const sc=i+1;
   const nframes=Math.round(DUR[i]*FPS);
   const npose=Math.ceil(nframes/HOLD);
   const z0=1.05, z1=1.12;
   const capPath=`${CAPS}/cap${sc}.png`;
   const hasCap=fs.existsSync(capPath);
   const capBuf=hasCap?await sharp(capPath).toBuffer():null;
   // caption visible window (snappy): from 0.3s to dur-0.35s
   const capOnF=Math.round(0.3*FPS), capOffF=nframes-Math.round(0.35*FPS);
   for(let f=0;f<nframes;f++){
     const pose=Math.floor(f/HOLD);
     const t=npose>1?pose/(npose-1):0;
     const z=z0+(z1-z0)*t;
     const dx=Math.round((rnd(sc*100+pose*2+1)-0.5)*12);
     const dy=Math.round((rnd(sc*100+pose*2+7)-0.5)*12);
     const rot=(rnd(sc*100+pose*2+3)-0.5)*2.4;
     const sw=Math.round(W*z), sh=Math.round(H*z);
     // scene image -> cover to sw×sh, rotate, extract center window
     let layer=sharp(`${STAGE}/sc${sc}.png`).resize(sw,sh,{fit:'cover'});
     layer=layer.rotate(rot,{background:{r:0,g:0,b:0,alpha:0}});
     const rb=await layer.png().toBuffer();
     const rm=await sharp(rb).metadata();
     const left=Math.round((rm.width-W)/2+dx);
     const top=Math.round((rm.height-H)/2+dy);
     let frame=sharp(rb).extract({left:Math.max(0,left),top:Math.max(0,top),width:W,height:H});
     const comps=[];
     if(hasCap && f>=capOnF && f<capOffF) comps.push({input:capBuf,left:0,top:0});
     if(sc===9){ // logo reveal with its own little jitter, appear after 0.5s
       if(f>=Math.round(0.5*FPS)){
         const lx=Math.round((W-logoMeta.width)/2+dx), ly=Math.round((H-logoMeta.height)/2+dy);
         comps.push({input:logoBuf,left:Math.max(0,lx),top:Math.max(0,ly)});
       }
     }
     if(comps.length) frame=frame.composite(comps);
     g++;
     await frame.jpeg({quality:90}).toFile(`${FR}/f${String(g).padStart(5,'0')}.jpg`);
   }
   console.log(`scene ${sc} done (${nframes}f)`);
 }
 console.log('TOTAL_FRAMES',g,'DUR_S',(g/FPS).toFixed(2));
})();
