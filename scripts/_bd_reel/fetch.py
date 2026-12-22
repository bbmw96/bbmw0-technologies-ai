import json,urllib.request,sys
E='quran-uthmani,en.sahih,zh.jian,ko.korean,ja.japanese,ms.basmeih,th.thai,es.cortes'
refs=sys.argv[1:]
out={}
for r in refs:
    s=[]
    for i in range(2):
        j=json.load(urllib.request.urlopen(f'https://api.alquran.cloud/v1/ayah/{r}/editions/{E}',timeout=30))
        s.append({x['edition']['identifier']:x['text'] for x in j['data']})
    assert s[0]==s[1],r
    out[r]=s[0]
    print('##',r)
    for k,v in s[0].items():
        if k!='quran-uthmani':print(k,'|',v)
json.dump(out,open('raw.json','w'),ensure_ascii=False,indent=1)
