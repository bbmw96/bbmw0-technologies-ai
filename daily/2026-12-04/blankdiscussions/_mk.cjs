const fs=require('fs');
// 1) mark 31:18 published
const m3='daily/2026-12-03/blankdiscussions/quran-31-18.meta.json';
const m=JSON.parse(fs.readFileSync(m3,'utf8'));
m.status='published';
m.published={mediaId:'18134133535842772',permalink:'https://www.instagram.com/p/DghQX0RoahX/',publishedAt:'2026-12-04T08:17:24Z',
 hostingUrls:[1,2,3,4,5,6,7].map(i=>`https://raw.githubusercontent.com/bbmw96/bbmw0-technologies-ai/main/daily/2026-12-03/blankdiscussions/renders/quran-31-18-slide-0${i}.png`),
 publishedVia:'Composio INSTAGRAM_CREATE_CAROUSEL_CONTAINER + INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH, account instagram_willed-pried (published 2026-12-04 after the 2026-12-03 queued task did not publish; sources re-fetched and diffed identical on 2026-12-04)'};
fs.writeFileSync(m3,JSON.stringify(m,null,2),'utf8');
// 2) today's build script from yesterday's
let b=fs.readFileSync('daily/2026-12-03/blankdiscussions/_build.cjs','utf8');
b=b.split('2026-12-03').join('2026-12-04');
const posts=[{ref:"3:134",slug:"quran-3-134",surah:"Aal-i-Imraan",theme:"chaste-77",
 cap:"Who spend [in the cause of Allah] during ease and hardship and who restrain anger and who pardon the people - and Allah loves the doers of good.",
 fixes:{"ko.korean":[["노하지 아니 하며","노하지 아니하며"],["베푸는자 는","베푸는자는"]]}}];
b=b.replace(/const posts=\[.*\];\r?\n/,'const posts='+JSON.stringify(posts)+';\n');
fs.writeFileSync('daily/2026-12-04/blankdiscussions/_build.cjs',b,'utf8');
// 3) theme
let t=fs.readFileSync('src/compositions/IslamicCarouselSlide.tsx','utf8');
if(!t.includes('| "chaste-76";')) throw new Error('type tail');
t=t.replace('| "chaste-76";','| "chaste-76" | "chaste-77";');
t=t.replace(/(  "chaste-76": \{[^\n]*\n)/,'$1  "chaste-77": { bg: "#2b2420", ink: "#f6f1ea", accent: "#8fd0b0", muted: "#a8998c", label: "Chastity series 77" },\n');
fs.writeFileSync('src/compositions/IslamicCarouselSlide.tsx',t,'utf8');
console.log('theme77 count',(t.match(/chaste-77/g)||[]).length);
