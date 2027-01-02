# usage: cards.py <config.json> <outdir>   -> cover.png, card-<lang>.png, sources.png (transparent 1080x1920)
import json,sys,html,asyncio,os
from playwright.async_api import async_playwright
cfg=json.load(open(sys.argv[1]));out=sys.argv[2];os.makedirs(out,exist_ok=True)
data=json.load(open('data.json'));FD=os.path.abspath('node_modules/@fontsource')
import base64
def b64(p): return base64.b64encode(open(p,'rb').read()).decode()
def ff(fam,w,p,fmt): return "@font-face{font-family:'%s';font-weight:%s;src:url(data:font/%s;base64,%s)}"%(fam,w,fmt,b64(p))
FF="\n".join([ff('AmiriQ',400,'fonts/AmiriQuran.ttf','ttf'),ff('Amiri',400,'fonts/Amiri-Regular.ttf','ttf'),ff('Amiri',700,'fonts/Amiri-Bold.ttf','ttf'),
 ff('Noto Sans Thai',400,FD+'/noto-sans-thai/files/noto-sans-thai-thai-400-normal.woff2','woff2'),ff('Noto Sans Thai',700,FD+'/noto-sans-thai/files/noto-sans-thai-thai-700-normal.woff2','woff2')])
LANGS=[ # key, edition, tag, dir, font, main label, credit local, credit en
 ('ar','quran-uthmani','العربية','rtl',"'AmiriQ','Amiri'",'الآية الرئيسية','النص: الرسم العثماني','Text: Uthmani script'),
 ('en','en.sahih','ENGLISH','ltr',"'Noto Sans CJK JP','DejaVu Sans'",'MAIN VERSE','Translation: Saheeh International',''),
 ('zh','zh.jian','中文','ltr',"'Noto Sans CJK SC'",'主要经文','译者：马坚','Translation: Ma Jian'),
 ('ko','ko.korean','한국어','ltr',"'Noto Sans CJK KR'",'주요 구절','번역자: 출처에 명시되지 않음','Translation: translator not specified by source'),
 ('ja','ja.japanese','日本語','ltr',"'Noto Sans CJK JP'",'主要な一節','翻訳者：出典に記載なし','Translation: translator not specified by source'),
 ('ms','ms.basmeih','MELAYU','ltr',"'Noto Sans CJK JP','DejaVu Sans'",'Ayat utama','Terjemahan: Abdullah Muhammad Basmeih','Translation: Abdullah Muhammad Basmeih'),
 ('th','th.thai','ไทย','ltr',"'Noto Sans Thai'",'โองการหลัก','คำแปล: King Fahad Quran Complex','Translation: King Fahad Quran Complex'),
 ('es','es.cortes','ESPAÑOL','ltr',"'Noto Sans CJK JP','DejaVu Sans'",'Versículo principal','Traducción: Julio Cortés','Translation: Julio Cortés'),
]
TAG_EN={'ar':' · ARABIC','zh':' · CHINESE','ko':' · KOREAN','ja':' · JAPANESE','ms':' · MALAY','th':' · THAI','es':' · SPANISH'}
CSS=f"""
{FF}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:1080px;height:1920px;background:transparent;color:#f6f1e4;overflow:hidden}}
.wrap{{position:absolute;left:70px;right:70px;top:200px;bottom:250px;display:flex;flex-direction:column}}
.tag{{color:#d9b45a;letter-spacing:6px;font-size:34px;font-weight:700;margin-bottom:34px;font-family:'Noto Sans CJK JP','Noto Sans Thai','Amiri'}}
.body{{flex:1;display:flex;flex-direction:column;justify-content:center;gap:34px;overflow:hidden}}
.v{{padding:6px 26px;opacity:.62;line-height:1.5;font-size:var(--s)}}
.v .ref{{display:block;font-size:.55em;color:#d9b45a;letter-spacing:3px;margin-bottom:4px;opacity:.9}}
.v.main{{opacity:1;border-left:10px solid #d9b45a;font-size:calc(var(--s)*1.18);font-weight:700;background:linear-gradient(90deg,rgba(217,180,90,.16),rgba(217,180,90,0))}}
.rtl .v.main{{border-left:0;border-right:10px solid #d9b45a;background:linear-gradient(270deg,rgba(217,180,90,.16),rgba(217,180,90,0))}}
.rtl .v{{line-height:1.95}}
.rtl .v.main{{font-weight:400}}
.ml{{font-size:.5em;color:#d9b45a;letter-spacing:3px;font-weight:700;display:block;margin-bottom:6px}}
.foot{{position:absolute;left:70px;right:70px;bottom:70px;font-size:27px;color:#c9c3b4;line-height:1.45;border-top:1px solid rgba(217,180,90,.45);padding-top:18px;font-family:'Noto Sans CJK JP','Noto Sans Thai','Amiri'}}
.foot b{{color:#f6f1e4;font-weight:400;display:block}}
.foot .h{{position:absolute;right:0;top:18px;color:#d9b45a;font-size:28px}}
"""
def verse_html(l,ref,main):
    t=html.escape(data[ref][l[1]]['text'])
    lab=f'<span class="ml" style="direction:ltr;text-align:{"right" if l[3]=="rtl" else "left"}"><bdi>{html.escape(l[5])}</bdi>{"" if l[0]=="en" else " · MAIN VERSE"}</span>' if main else ''
    return f'<div class="v{" main" if main else ""}"><span class="ref">{ref}</span>{lab}{t}</div>'
def card(l):
    vs=''.join(verse_html(l,r,r==cfg['main']) for r in cfg['refs'])
    cred=f'<b>{html.escape(l[6])}</b>'+(f'<div>{html.escape(l[7])}</div>' if (l[7] and l[7]!=l[6]) else '')
    if l[0]=='en': cred=f'<b>{html.escape(l[6])}</b>'
    return f"""<html><head><meta charset=utf-8><style>{CSS}</style></head><body class="{'rtl' if l[3]=='rtl' else ''}" style="direction:{l[3]};font-family:{l[4]}">
<div class="wrap"><div class="tag" style="direction:ltr;text-align:{'right' if l[3]=='rtl' else 'left'}"><bdi>{html.escape(l[2])}</bdi>{TAG_EN.get(l[0],'')}</div><div class="body" id="b" style="--s:46px">{vs}</div></div>
<div class="foot" style="direction:ltr">{cred}<span class="h">@blankdiscussions</span></div></body></html>"""
def cover():
    return f"""<html><head><meta charset=utf-8><style>{CSS}
.c{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:26px;background:rgba(3,5,14,.35)}}
.k{{color:#d9b45a;letter-spacing:10px;font-size:40px;font-weight:700;font-family:'Noto Sans CJK JP'}}
.ar{{margin-top:{36 if cfg.get('kicker') else 0}px;font-family:'Amiri';font-size:{130 if cfg.get('kicker') else 190}px;font-weight:700;line-height:1.25;color:#f6f1e4;direction:rtl}}
.en{{font-size:84px;font-weight:700;font-family:'Noto Sans CJK JP'}}
.sub{{font-size:36px;color:#d8d2c2;max-width:860px;line-height:1.5;font-family:'Noto Sans CJK JP'}}
.l{{margin-top:50px;color:#d9b45a;letter-spacing:8px;font-size:36px;font-weight:700;font-family:'Noto Sans CJK JP';border:2px solid #d9b45a;padding:14px 36px;border-radius:60px}}
.hd{{font-size:34px;color:#d8d2c2;font-family:'Noto Sans CJK JP'}}
.bar{{width:160px;height:4px;background:#d9b45a;margin:6px 0}}
</style></head><body><div class=c><div class=k>{cfg.get('kicker') or 'QURAN · '+cfg['main']}</div><div class=ar>{html.escape(cfg['surah_ar'])}</div><div class=en>{html.escape(cfg['surah_en'])}</div><div class=bar></div><div class=sub>“{html.escape(cfg['subtitle'])}”</div><div class=l>8 LANGUAGES</div><div class=hd>@blankdiscussions</div></div></body></html>"""
def sources():
    rows=''.join(f"<div style='margin:14px 0'><b style='color:#d9b45a;font-size:26px;letter-spacing:3px;display:block'>{html.escape(l[2])}</b>{html.escape(l[6])}"+(f"<br><span style='color:#aaa493;font-size:26px'>{html.escape(l[7])}</span>" if l[7] and l[7]!=l[6] and l[0]!='ar' else (f"<br><span style='color:#aaa493;font-size:26px'>{html.escape(l[7])}</span>" if l[0]=='ar' else ''))+"</div>" for l in LANGS)
    return f"""<html><head><meta charset=utf-8><style>{CSS}</style></head><body style="font-family:'Noto Sans CJK JP','Noto Sans Thai','Amiri'"><div class="wrap" style="top:150px;bottom:190px"><div class="tag">SOURCES</div>
<div style="font-size:34px;font-weight:700;margin-bottom:16px">Qur'an {html.escape(cfg['range'])}, Surah {html.escape(cfg['surah_en'])}</div><div style="font-size:30px;line-height:1.35">{rows}</div>
<div style="font-size:26px;color:#aaa493;margin-top:10px">Source: alquran.cloud</div></div><div class="foot" style="text-align:center;border:0"><span class="h" style="position:static">@blankdiscussions</span></div></body></html>"""
FIT="""()=>{const b=document.getElementById('b');let s=52;const max=b.clientHeight;
 for(;s>16;s-=1){b.style.setProperty('--s',s+'px');if(b.scrollHeight<=max)break;}return s}"""
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch();pg=await br.new_page(viewport={'width':1080,'height':1920})
        for name,h,fit in [('cover',cover(),False),('sources',sources(),False)]+[('card-'+l[0],card(l),True) for l in LANGS]:
            await pg.set_content(h);await pg.wait_for_timeout(600);await pg.evaluate("document.fonts.ready")
            if fit: s=await pg.evaluate(FIT);print(name,'font',s)
            await pg.screenshot(path=f'{out}/{name}.png',omit_background=True)
        await br.close()


had=json.load(open('had.json'))
OWN={'ar':('النص العربي: hadith-api (ara-bukhari)','Arabic text: hadith-api (ara-bukhari)'),
'en':('English: hadith-api (eng-bukhari)',''),
'zh':('译文：根据经核对的阿拉伯文和英文原文，为本帖翻译','Translated for this post from the verified Arabic and English'),
'ko':('번역: 검증된 아랍어·영어 본문을 바탕으로 이 게시물을 위해 번역함','Translated for this post from the verified Arabic and English'),
'ja':('翻訳：確認済みのアラビア語と英語の本文に基づき、本投稿のために翻訳','Translated for this post from the verified Arabic and English'),
'ms':('Terjemahan untuk hantaran ini daripada teks Arab dan Inggeris yang disahkan','Translated for this post from the verified Arabic and English'),
'th':('คำแปลสำหรับโพสต์นี้ จากตัวบทภาษาอาหรับและอังกฤษที่ตรวจสอบแล้ว','Translated for this post from the verified Arabic and English'),
'es':('Traducido para esta publicación a partir del árabe y el inglés verificados','Translated for this post from the verified Arabic and English')}
HEAD={'ar':'حديث','en':'HADITH','zh':'圣训','ko':'하디스','ja':'ハディース','ms':'Hadis','th':'หะดีษ','es':'Hadiz'}
def hcard(l):
    k=l[0];t=had[k]
    if k=='ar':
        i=t.index('قَالَ أَخَذَ');j=t.index('وَكَانَ ابْنُ عُمَرَ')
        small=lambda x:f'<div class="v" style="opacity:.8;font-size:calc(var(--s)*.82)">{html.escape(x)}</div>'
        body=small(t[:i])+f'<div class="v main" style="font-size:calc(var(--s)*1.3)">{html.escape(t[i:j])}</div>'+small(t[j:])
    else: body=f'<div class="v main">{html.escape(t)}</div>'
    c=OWN[k];cred=f'<b>{html.escape(c[0])}</b>'+(f'<div>{c[1]}</div>' if c[1] else '')
    r='rtl' if l[3]=='rtl' else 'ltr';al='right' if r=='rtl' else 'left'
    return f"""<html><head><meta charset=utf-8><style>{CSS}</style></head><body class="{'rtl' if r=='rtl' else ''}" style="direction:{r};font-family:{l[4]}">
<div class="wrap"><div class="tag" style="direction:ltr;text-align:{al}"><bdi>{l[2]}</bdi>{TAG_EN.get(k,'')}<div style="font-size:28px;letter-spacing:2px;margin-top:8px;color:#d8d2c2"><bdi>{HEAD[k]}</bdi>{'' if k=='en' else ' · HADITH'} · <bdi>Sahih al-Bukhari 6416</bdi></div></div><div class="body" id="b" style="--s:46px">{body}</div></div>
<div class="foot" style="direction:ltr">{cred}<span class="h" style="top:auto;bottom:-44px">@blankdiscussions</span></div></body></html>"""
def hsources():
    rows=''.join(f"<div style='margin:14px 0'><b style='color:#d9b45a;font-size:26px;letter-spacing:3px;display:block'>{l[2]}</b>{t}</div>" for l,t in [
     (LANGS[0],'Arabic (full text with chain of narrators): hadith-api, ara-bukhari 6416'),(LANGS[1],'English: hadith-api, eng-bukhari 6416')])
    return f"""<html><head><meta charset=utf-8><style>{CSS}</style></head><body style="font-family:'Noto Sans CJK JP','Noto Sans Thai'"><div class="wrap"><div class="tag">SOURCES</div>
<div style="font-size:40px;font-weight:700;margin-bottom:10px">Sahih al-Bukhari 6416</div><div style="font-size:28px;color:#d8d2c2;margin-bottom:30px">Book 81, Hadith 5 · Narrated by 'Abdullah bin 'Umar</div><div style="font-size:30px;line-height:1.4">{rows}
<div style='margin:30px 0'><b style='color:#d9b45a;font-size:26px;letter-spacing:3px;display:block'>中文 · 한국어 · 日本語 · MELAYU · ไทย · ESPAÑOL</b>Translated for this post by Claude (AI) from the verified Arabic and English. Not a scholar's translation.</div></div>
<div style="font-size:26px;color:#aaa493">cdn.jsdelivr.net/gh/fawazahmed0/hadith-api</div></div><div class="foot" style="text-align:center;border:0"><span class="h" style="position:static">@blankdiscussions</span></div></body></html>"""
card=hcard;sources=hsources
asyncio.run(main())
