const fs=require('fs');
const D='daily/2026-12-25/blankdiscussions', DATE='2026-12-25';
const pol=JSON.parse(fs.readFileSync('scripts/data/compliance-policy.json','utf8'));
const words=[];(function w(o){if(Array.isArray(o))o.forEach(x=>typeof x==='string'?words.push(x.toLowerCase()):w(x));else if(o&&typeof o==='object')Object.entries(o).forEach(([k,v])=>{if(k[0]!=='_')w(v)})})(pol.halal);
const src=fs.readFileSync('src/compositions/IslamicCarouselSlide.tsx','utf8');
const posts=[{ref:"62:10",slug:"quran-62-10",surah:"Al-Jumu'ah",theme:"chaste-110",cap:"And when the prayer has been concluded, disperse within the land and seek from the bounty of Allah, and remember Allah often that you may succeed.",fixes:{"ko.korean":[["너 희가","너희가"]]}},{ref:"42:25",slug:"quran-42-25",surah:"Ash-Shura",theme:"chaste-111",cap:"And it is He who accepts repentance from his servants and pardons misdeeds, and He knows what you do.",fixes:{"ko.korean":[["회개 함을","회개함을"],["주 시며","주시며"]]}}];
for(const p of posts){
 for(const d of fs.readdirSync('daily')){const q='daily/'+d+'/blankdiscussions/'+p.slug+'.meta.json';if(d!=='2026-12-25'&&fs.existsSync(q))throw new Error('duplicate '+q);}
 if(!src.includes('"'+p.theme+'"')) throw new Error('theme');
 const raw=JSON.parse(fs.readFileSync(`${D}/_raw-${p.ref.replace(':','-')}.json`,'utf8'));const get=id=>raw.find(x=>x.id===id).t;
 const fixed={},fixLog=[];
 for(const id of ['quran-uthmani','en.sahih','zh.jian','ko.korean','ja.japanese']){let t=get(id);const r=t;
  for(const [a,b] of (p.fixes[id]||[])){ if(!t.includes(a)) throw new Error('missing fix '+a); t=t.replace(a,b); fixLog.push(`${id}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);}
  const ns=s=>s.replace(/[\s.]+/g,''); if(ns(t)!==ns(r)) throw new Error('wording changed '+id);
  fixed[id]={raw:r,text:t};}
 const all=Object.values(fixed).map(x=>x.text).join(' ').toLowerCase();
 const sub=words.filter(x=>x.length>2&&all.includes(x));const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const hits=sub.filter(x=>/^[a-z ]+$/.test(x)?new RegExp('(^|[^a-z])'+esc(x)+'([^a-z]|$)').test(all):true);if(sub.length)console.log('substring-only hits (checked by word boundary):',JSON.stringify(sub),'whole-word hits:',JSON.stringify(hits));console.log(p.slug,'halal words',words.length,'hits',JSON.stringify(hits));
 if(hits.length) throw new Error('halal hit');
 const [s,a]=p.ref.split(':');const T=7,base={theme:p.theme};
 const slides=[
 {kind:'cover',...base,kicker:'QURAN',title:p.surah,subtitle:p.ref,slideNumber:1,slideTotal:T},
 {kind:'text',...base,lang:'ar',text:fixed['quran-uthmani'].text,note:`Uthmani script, Qur'an ${p.ref}`,slideNumber:2,slideTotal:T},
 {kind:'text',...base,lang:'en',text:fixed['en.sahih'].text,note:'Saheeh International',slideNumber:3,slideTotal:T},
 {kind:'text',...base,lang:'zh',text:fixed['zh.jian'].text,note:'Ma Jian translation',slideNumber:4,slideTotal:T},
 {kind:'text',...base,lang:'ko',text:fixed['ko.korean'].text,note:'Translator not specified by source',slideNumber:5,slideTotal:T},
 {kind:'text',...base,lang:'ja',text:fixed['ja.japanese'].text,note:'Translator not specified by source',slideNumber:6,slideTotal:T},
 {kind:'citation',...base,lines:[`Qur'an ${p.ref}, Surah ${p.surah}`,'Arabic: Uthmani script','English: Saheeh International','Chinese: Ma Jian translation','Korean and Japanese: translator not specified by source','Source: alquran.cloud'],handle:'@blankdiscussions',slideNumber:7,slideTotal:T}];
 slides.forEach((x,i)=>fs.writeFileSync(`${D}/${p.slug}.slide-0${i+1}.json`,JSON.stringify(x,null,2),'utf8'));
 const caption=`${p.cap}\n\nSurah ${p.surah} (${p.ref}). Swipe through for the Arabic, then English, Mandarin, Korean and Japanese renderings.\n\nSources on the final slide.\n\n#Quran #IslamicReminder #Ayah #Deen #IslamicGuidance`;
 const meta={slug:p.slug,date:DATE,channel:'ig-blankdiscussions',platform:'instagram',handle:'@blankdiscussions',mediaFormat:'carousel',caption,tags:['Quran','IslamicReminder','Ayah','Deen','IslamicGuidance','MuslimReminder','QuranicVerses','Alhamdulillah'],theme:p.theme,slides:slides.map((_,i)=>`${p.slug}.slide-0${i+1}.json`),
 sourcing:{primary_text:`Qur'an, Surah ${p.surah} (${s}), Ayah ${a}`,
 arabic:`Uthmani script (quran-uthmani), api.alquran.cloud. Two independent live fetches this session (${DATE}) of GET /v1/ayah/${p.ref}/editions/quran-uthmani,en.sahih,zh.jian,ko.korean,ja.japanese, HTTP 200 each, diffed: byte-identical. Verbatim: `+JSON.stringify(fixed['quran-uthmani'].raw),
 english:'Saheeh International (en.sahih). Verbatim: '+JSON.stringify(fixed['en.sahih'].raw),
 chinese:'Ma Jian (zh.jian). Raw: '+JSON.stringify(fixed['zh.jian'].raw)+(p.fixes['zh.jian']?'. Punctuation/spacing-only fix (stray space after comma removed). No wording changed.':'. Used verbatim.'),
 korean:"ko.korean; source metadata lists translator as 'Unknown', credited on-slide as not specified. Raw: "+JSON.stringify(fixed['ko.korean'].raw)+(p.fixes['ko.korean']?'. Spacing-only fix: '+p.fixes['ko.korean'].map(f=>`'${f[0]}' -> '${f[1]}'`).join('; ')+'. Whitespace-stripped text verified identical to raw. No wording changed.':'. Used verbatim.'),
 japanese:"ja.japanese; source metadata lists translator as 'Unknown', cited as such. Verbatim: "+JSON.stringify(fixed['ja.japanese'].raw),
 verification_note:`All renderings from two live api.alquran.cloud fetches this session, diffed identical; none from memory. Edition metadata re-checked via /v1/edition (en.sahih Saheeh International, zh.jian Ma Jian, ko.korean Unknown, ja.japanese Unknown). Halal compliance check against scripts/data/compliance-policy.json halal wordlists (${words.length} terms): typography only, no imagery, 0 whole-word hits. Dupcheck against local daily/*/blankdiscussions meta files: quran:${s}:${a} NEW. Fixes applied: ${fixLog.join('; ')}.`},
 renderCommand:`npx remotion still src/compositions/registry.tsx IslamicSlide out/blankdiscussions/${DATE}/${p.slug}-slide-NN.png --props=daily/${DATE}/blankdiscussions/${p.slug}.slide-NN.json`,
 status:'sourced_pending_render'};
 fs.writeFileSync(`${D}/${p.slug}.meta.json`,JSON.stringify(meta,null,2),'utf8');
 console.log('built',p.slug,fixLog.length,'fixes');}



