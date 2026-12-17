// Usage (from the repo root): node scripts/video/raster-flags.mjs <out-dir> dk is ru au
import {chromium} from 'playwright';import fs from 'fs';
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const c of process.argv.slice(3)){const svg=fs.readFileSync(`public/flags/${c}.svg`,'utf8');
await p.setViewportSize({width:480,height:320});
await p.setContent(`<body style="margin:0;background:transparent"><img id=i style="width:480px;display:block" src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}"></body>`);
await p.locator('#i').screenshot({path:`${process.argv[2]}/${c}.png`,omitBackground:true});}
await b.close()})();
