const {chromium}=require('playwright');const fs=require('fs');
const L=(a,b,t)=>a+(b-a)*t;
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('E',e.message));await p.goto('file://'+__dirname+'/p2.html');await p.waitForFunction('window.hazir');fs.mkdirSync('geo',{recursive:true});
// birim: sahne birimi (son ağaç ~7). ez-tree de aynı birimde üretilir.
const mk=(k,seed)=>{const g=k/12,h=[.75,1.1,1.55,2.05,2.6,3.15,3.7,4.2,4.7,5.2,5.65,6.1,6.5][k];const lv=k<2?1:k<5?2:3;const o={seed,bark:{tint:0xffffff,textureScale:{x:1,y:1}},branch:{levels:lv,force:{strength:.006},
 children:{0:k<2?3+k*2:k<5?5+k:Math.round(L(9,13,g)),1:k<5?3:Math.round(L(4,5,g)),2:3},angle:{1:k<2?52:58,2:48,3:40},
 length:{0:h*.86,1:k<2?h*.2:h*L(.3,.40,g),2:k<5?h*.14:h*.2,3:h*.1},radius:{0:L(.022,.2,g**1.25),1:.62,2:.62,3:.7},
 start:{1:k<2?.45:L(.3,.27,g),2:.15,3:.1},gnarliness:{0:.03,1:.08,2:.12,3:.1},taper:{0:.78,1:.7,2:.7,3:.75},twist:{0:.05,1:0,2:0,3:0},sections:{0:12,1:8,2:5,3:3},segments:{0:k>5?14:8,1:7,2:5,3:3}},
 leaves:{angle:48,start:k<2?.35:.1,count:k<2?3:k<5?6:Math.round(L(8,15,g)),size:k<2?.26:.25,sizeVariance:.5}};return o};
for(let k=0;k<13;k++)fs.writeFileSync(`geo/a${k}.json`,await p.evaluate(o=>geo('Oak Medium',o),mk(k,35729)));
for(const k of [2,4,6,8,10,12])for(const s of [11,222])fs.writeFileSync(`geo/f${k}_${s}.json`,await p.evaluate(o=>geo('Oak Medium',o),mk(k,s)));
await b.close()})()
