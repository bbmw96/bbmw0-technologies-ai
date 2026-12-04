const fs=require('fs');
const D='daily/2026-12-04/blankdiscussions';
const eds='quran-uthmani,en.sahih,zh.jian,ko.korean,ja.japanese';
const refs=process.argv.slice(2);
async function pull(r){const x=await fetch('https://api.alquran.cloud/v1/ayah/'+r+'/editions/'+eds);if(x.status!==200)throw new Error(r+' '+x.status);const j=await x.json();return j.data.map(d=>({id:d.edition.identifier,tr:d.edition.englishName,s:d.surah.englishName,t:d.text}));}
(async()=>{const e=await (await fetch('https://api.alquran.cloud/v1/edition')).json();
console.log(e.data.filter(x=>['ko.korean','ja.japanese','zh.jian','en.sahih'].includes(x.identifier)).map(x=>x.identifier+':'+x.englishName).join(' | '));
fs.mkdirSync(D,{recursive:true});
for(const r of refs){const A=await pull(r);const B=await pull(r);console.log('==',r,'IDENTICAL',JSON.stringify(A)===JSON.stringify(B),A[0].s);
fs.writeFileSync(D+'/_raw-'+r.replace(':','-')+'.json',JSON.stringify(A,null,1),'utf8');
for(const x of A)console.log(x.id,JSON.stringify(x.t));
const ko=A.find(x=>x.id==='ko.korean').t;console.log('KO odd spaces:',JSON.stringify([...ko.matchAll(/\S\s\S{1,2}\s/g)].map(m=>m[0])),'badchars:',/[\\\u0000-\u001f�]/.test(A.map(x=>x.t).join('')));}})();
