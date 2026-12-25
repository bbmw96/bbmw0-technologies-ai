const fs=require('fs');
const refs=process.argv.slice(2);const E='quran-uthmani,en.sahih,zh.jian,ko.korean,ja.japanese';
(async()=>{
 for(const r of refs){
  const outs=[];await new Promise(z=>setTimeout(z,5000));
  for(let i=0;i<2;i++){const res=await fetch(`https://api.alquran.cloud/v1/ayah/${r}/editions/${E}`);if(res.status!==200)throw new Error('http '+res.status);const j=await res.json();outs.push(j.data.map(x=>({id:x.edition.identifier,t:x.text})));}
  const same=JSON.stringify(outs[0])===JSON.stringify(outs[1]);
  console.log('=====',r,'two fetches identical:',same); for(const x of outs[0]) console.log(x.id,JSON.stringify(x.t));
  if(!same) throw new Error('diff');
  fs.writeFileSync(`daily/2026-12-25/blankdiscussions/_raw-${r.replace(':','-')}.json`,JSON.stringify(outs[0]),'utf8');
 }
 const ed=await (await fetch('https://api.alquran.cloud/v1/edition')).json();
 for(const id of ['quran-uthmani','en.sahih','zh.jian','ko.korean','ja.japanese']){const e=ed.data.find(x=>x.identifier===id);console.log(id,e.englishName,'|',e.language,'|',e.type);}
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});

