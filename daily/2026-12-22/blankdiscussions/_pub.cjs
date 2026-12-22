const fs=require('fs');const D='daily/2026-12-22/blankdiscussions';
const base='https://raw.githubusercontent.com/bbmw96/bbmw0-technologies-ai/main/'+D+'/renders/';
for(const [slug,mediaId,code,at] of [['quran-13-29','17987700921132509','DhP9sVRoAYE','2026-12-22T11:38:29Z'],['quran-31-12','17903375550406177','DhQAggSoUEi','2026-12-22T12:03:06Z']]){
 const p=`${D}/${slug}.meta.json`,m=JSON.parse(fs.readFileSync(p,'utf8'));
 m.status='published';
 m.published={mediaId,permalink:`https://www.instagram.com/p/${code}/`,publishedAt:at,hostingUrls:[1,2,3,4,5,6,7].map(n=>`${base}${slug}-slide-0${n}.png`),publishedVia:'Composio INSTAGRAM_CREATE_CAROUSEL_CONTAINER + INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH (account BlankDiscussions)'};
 fs.writeFileSync(p,JSON.stringify(m,null,2),'utf8');
}
const s=new Set();for(const d of fs.readdirSync('daily')){const q='daily/'+d+'/blankdiscussions';if(!fs.existsSync(q))continue;for(const f of fs.readdirSync(q))if(f.endsWith('.meta.json')){try{if(JSON.parse(fs.readFileSync(q+'/'+f)).status==='published')s.add(f)}catch(e){}}}
console.log('published slugs in repo',s.size);
