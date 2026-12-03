const fs=require('fs');
let b=fs.readFileSync('daily/2026-12-02/blankdiscussions/_build.cjs','utf8');
b=b.split('2026-12-02').join('2026-12-03');
const posts=[{ref:"33:70",slug:"quran-33-70",surah:"Al-Ahzaab",theme:"chaste-75",cap:"O you who have believed, fear Allah and speak words of appropriate justice.",fixes:{}},
{ref:"31:18",slug:"quran-31-18",surah:"Luqman",theme:"chaste-76",cap:"And do not turn your cheek [in contempt] toward people and do not walk through the earth exultantly. Indeed, Allah does not like everyone self-deluded and boastful.",fixes:{"ko.korean":[["하 나님","하나님"],["하 시지","하시지"],["아니 하니라","아니하니라"]]}}];
b=b.replace(/const posts=\[.*\];\r?\n/,'const posts='+JSON.stringify(posts)+';\n');
b=b.replace("'. Spacing-only fix: '+(p.fixes['ko.korean']||[]).map(f=>`'${f[0]}' -> '${f[1]}'`).join('; ')+'. Whitespace-stripped text verified identical to raw. No wording changed.'","(p.fixes['ko.korean']?'. Spacing-only fix: '+p.fixes['ko.korean'].map(f=>`'${f[0]}' -> '${f[1]}'`).join('; ')+'. Whitespace-stripped text verified identical to raw. No wording changed.':'. Used verbatim.')");
fs.writeFileSync('daily/2026-12-03/blankdiscussions/_build.cjs',b,'utf8');
// themes
let t=fs.readFileSync('src/compositions/IslamicCarouselSlide.tsx','utf8');
t=t.replace('| "chaste-74";','| "chaste-74" | "chaste-75" | "chaste-76";');
t=t.replace(/(  "chaste-74": \{[^\n]*\n)/,'$1  "chaste-75": { bg: "#232a1c", ink: "#f2f4ea", accent: "#e0a35f", muted: "#9ba68f", label: "Chastity series 75" },\n  "chaste-76": { bg: "#1c2733", ink: "#eef2f7", accent: "#c9a0e0", muted: "#8fa0b3", label: "Chastity series 76" },\n');
fs.writeFileSync('src/compositions/IslamicCarouselSlide.tsx',t,'utf8');
console.log(/chaste-76/.test(t), (t.match(/chaste-7[56]/g)||[]).length);
