import json,re
raw={**json.load(open('raw1.json')),**json.load(open('raw2.json'))}
FIX={ # spacing-only replacements, verified below to leave whitespace-stripped text identical
 '20:129':{'ko.korean':[('것이 라','것이라')]},
 '20:130':{'ko.korean':[('뜨 고','뜨고')]},
 '20:131':{'ko.korean':[('말 라','말라')]},
 '41:30':{'en.sahih':[('Allah " and','Allah" and')],'ko.korean':[('하나 님이시라','하나님이시라'),('있 는','있는'),('그 들에게','그들에게')],'zh.jian':[('来 临','来临'),('被 预许','被预许')]},
 '41:31':{'ko.korean':[('너 희의','너희의'),('그 안 에서','그 안에서'),('것 과','것과')]},
 '41:32':{},
}
ns=lambda s:re.sub(r'\s+','',s)
out={};log=[]
for ref,eds in raw.items():
    if ref not in FIX: continue
    out[ref]={}
    for k,v in eds.items():
        t=v
        for a,b in FIX[ref].get(k,[]):
            if a not in t: log.append(f'MISSING {ref} {k} {a!r}'); continue
            t=t.replace(a,b); log.append(f'{ref} {k}: {a!r} -> {b!r}')
        assert ns(t)==ns(v),(ref,k)
        out[ref][k]={'raw':v,'text':t}
json.dump(out,open('data.json','w'),ensure_ascii=False,indent=1)
print('\n'.join(log))
for ref in out:
    for k in ('ko.korean','zh.jian'):
        print(ref,k,out[ref][k]['text'])
