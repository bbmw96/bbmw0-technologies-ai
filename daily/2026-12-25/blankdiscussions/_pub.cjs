const fs=require('fs');const D='daily/2026-12-25/blankdiscussions';
const base='https://raw.githubusercontent.com/bbmw96/bbmw0-technologies-ai/main/'+D+'/renders/';
for(const [slug,mediaId,code,at] of [['quran-62-10','18121729658124961','DhYFTDQlLDO','2026-12-25T15:18:51Z'],['quran-42-25','18123537049799459','DhYIaLYFHdQ','2026-12-25T15:46:02Z']]){
 const p=`${D}/${slug}.meta.json`,m=JSON.parse(fs.readFileSync(p,'utf8'));
 m.status='published';
 m.published={mediaId,permalink:`https://www.instagram.com/p/${code}/`,publishedAt:at,hostingUrls:[1,2,3,4,5,6,7].map(n=>`${base}${slug}-slide-0${n}.png`),publishedVia:'Composio INSTAGRAM_CREATE_CAROUSEL_CONTAINER + INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH (account BlankDiscussions)'};
 fs.writeFileSync(p,JSON.stringify(m,null,2),'utf8');
}
const s=new Set();for(const d of fs.readdirSync('daily')){const q='daily/'+d+'/blankdiscussions';if(!fs.existsSync(q))continue;for(const f of fs.readdirSync(q))if(f.endsWith('.meta.json')){try{if(JSON.parse(fs.readFileSync(q+'/'+f)).status==='published')s.add(f)}catch(e){}}}
console.log('published slugs in repo',s.size);
