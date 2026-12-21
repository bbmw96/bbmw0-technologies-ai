const {bundle}=require('@remotion/bundler');const {renderStill,selectComposition}=require('@remotion/renderer');const fs=require('fs'),path=require('path');
(async()=>{const D='2026-12-21';const b=await bundle({entryPoint:path.resolve('src/compositions/registry.tsx')});
for(const s of ['quran-16-18','quran-11-114'])for(let n=1;n<=7;n++){const nn='0'+n;const props=JSON.parse(fs.readFileSync(`daily/${D}/blankdiscussions/${s}.slide-${nn}.json`,'utf8'));
const comp=await selectComposition({serveUrl:b,id:'IslamicSlide',inputProps:props});
await renderStill({composition:comp,serveUrl:b,output:`out/blankdiscussions/${D}/${s}-slide-${nn}.png`,inputProps:props});console.log('ok',s,nn);}
console.log('DONE');})().catch(e=>{console.error(e);process.exit(1)});
