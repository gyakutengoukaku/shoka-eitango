import openpyxl,json,collections,re
wb=openpyxl.load_workbook('/mnt/project-files/keio_sho_eigo/eitango_app/books/単語帳12冊_単語一覧.xlsx',read_only=True)
KEY=['t19','t19v5','t14','t12','sys','leap','leapo','leapb','tep','ou','pass1','ex1']
Y=json.load(open('/home/user/young-blood/words.json'));S=json.load(open('/home/user/keio-sho-eitango/saikou/app/words.json'))
def norm(w):
    w=str(w).strip().replace('’',"'").replace('〜','～').replace('~','～')
    w=re.split(r'（',w)[0].strip() or w
    return re.sub(r'\s+',' ',w)
def key(w):
    k=norm(w).lower()
    k=re.sub(r'\([^)]*\)','',k).replace('～','').replace('…','')
    k=re.sub(r'\bto do\b','to',k)
    return re.sub(r'\s+',' ',k).strip(' .') 
A={x['w'].lower():x for x in Y};B={x['w'].lower():x for x in S}
U=collections.OrderedDict();BK={}
for ws,k in zip(list(wb)[1:],KEY):
    ids=[]
    for no,w,m,a in list(ws.iter_rows(values_only=True))[1:]:
        q=key(w) or norm(w).lower()
        u=U.setdefault(q,{'w':norm(w),'g':[],'b':[]}); u['g'].append(str(m)); u['b'].append(k); ids.append(q)
        if len(norm(w))<len(u['w']) and '～' in u['w'] and '～' not in norm(w): u['w']=norm(w)
    BK[k]=ids
if __name__=='__main__':
    print(len(Y),{f:sum(1 for x in Y if x.get(f)) for f in Y[3000]}); print(json.dumps(Y[3000],ensure_ascii=False))
    print({f:sum(1 for x in S if x.get(f)) for f in S[0]})
    print({k:(len(v),len(set(v))) for k,v in BK.items()})
    mi=[q for q in U if q not in A and q not in B]
    print('union',len(U),'missing',len(mi),'phr',sum(' ' in q for q in mi))
    json.dump(mi,open('mi.json','w'))
    kj=lambda s:set(re.findall('[一-龥]',s))
    bad=[(q,(A.get(q) or B[q])['m'],U[q]['g'][0]) for q in U if (q in A or q in B) and kj(''.join(U[q]['g'])) and not kj((A.get(q) or B[q])['m'])&kj(''.join(U[q]['g']))]
    print('mismatch',len(bad))
    open('bad.txt','w').write('\n'.join('|'.join(x) for x in bad))
    print([U[q]['w'] for q in mi if not re.fullmatch(r"[a-z' -]+",q)])
