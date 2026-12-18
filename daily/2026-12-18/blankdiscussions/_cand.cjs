const E='en.sahih,zh.jian,ko.korean,ja.japanese';
(async()=>{for(const r of process.argv.slice(2)){const j=await (await fetch(`https://api.alquran.cloud/v1/ayah/${r}/editions/${E}`)).json();console.log('##',r);for(const x of j.data)console.log(x.edition.identifier,'|',x.text);}})();
