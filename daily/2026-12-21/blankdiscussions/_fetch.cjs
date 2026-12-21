const fs=require('fs');
const refs=['16:18','11:114'];const E='quran-uthmani,en.sahih,zh.jian,ko.korean,ja.japanese';
(async()=>{
 for(const r of refs){
  const outs=[];
  for(let i=0;i<2;i++){const res=await fetch(`https://api.alquran.cloud/v1/ayah/${r}/editions/${E}`);if(res.status!==200)throw new Error('http '+res.status);const j=await res.json();outs.push(j.data.map(x=>({id:x.edition.identifier,t:x.text})));}
  const same=JSON.stringify(outs[0])===JSON.stringify(outs[1]);
  console.log(r,'two fetches identical:',same);
  if(!same) throw new Error('diff');
  fs.writeFileSync(`_raw-${r.replace(':','-')}.json`,JSON.stringify(outs[0]),'utf8');
 }
 const ed=await (await fetch('https://api.alquran.cloud/v1/edition')).json();
 for(const id of ['quran-uthmani','en.sahih','zh.jian','ko.korean','ja.japanese']){const e=ed.data.find(x=>x.identifier===id);console.log(id,e.englishName,'|',e.language,'|',e.type);}
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
