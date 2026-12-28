# words.json・dr.json・音声(aw/ae)を作る。実行場所はこのフォルダ
import json,re,glob,os,base64,sys
from merge import *
SITE='site';os.makedirs(SITE,exist_ok=True)
KO='/home/user/keio-sho-eitango'
new={(n['q'] if 'q' in n else n['w']).lower():n for n in json.load(open('new.json'))}
# 熟語と使い方
IDI={}
for f in sorted(glob.glob('idi/*.txt')):
    for l in open(f):
        w,i=l.rstrip('\n').split('|');IDI.setdefault(w,[]).extend([x.split('=',1) for x in i.split(';')])
CHU={}
for f in sorted(glob.glob('chu/*.txt')):
    for l in open(f):w,r=l.rstrip('\n').split('|');CHU[w]=r.split(';')
sysx={x['word'].lower():x for x in json.load(open('/mnt/project-files/chuo_hou_eigo/sys_chuo.json'))}
import cmudict
cd=cmudict.dict()
M=dict(AA='ɑ',AE='æ',AH='ʌ',AO='ɔː',AW='aʊ',AY='aɪ',B='b',CH='tʃ',D='d',DH='ð',EH='e',ER='ər',EY='eɪ',F='f',G='g',HH='h',IH='ɪ',IY='iː',JH='dʒ',K='k',L='l',M='m',N='n',NG='ŋ',OW='oʊ',OY='ɔɪ',P='p',R='r',S='s',SH='ʃ',T='t',TH='θ',UH='ʊ',UW='uː',V='v',W='w',Y='j',Z='z',ZH='ʒ')
IP={'up-to-date':'ˌʌptəˈdeɪt','self-esteem':'ˌselfɪˈstiːm','stomachache':'ˈstʌməkeɪk','game-changer':'ˈgeɪmˌtʃeɪndʒər','future-oriented':'ˈfjuːtʃərˌɔːrientɪd','impudent':'ˈɪmpjədənt','VCR':'ˌviːsiːˈɑːr','white-collar':'ˌwaɪtˈkɑːlər','résumé':'ˈrezəmeɪ','on-the-job':'ˌɑːnðəˈdʒɑːb','gargle':'ˈgɑːrgəl','underfed':'ˌʌndərˈfed','scurvy':'ˈskɜːrvi','biodiesel':'ˈbaɪoʊˌdiːzəl','toll-free':'ˌtoʊlˈfriː'}
def ipa(w):
    if w in IP:return IP[w]
    ps=cd.get(w.lower())
    if not ps:return ''
    p=ps[0];syl=sum(x[-1].isdigit() for x in p);o=[]
    for i,x in enumerate(p):
        s=x[-1] if x[-1].isdigit() else '';b=x.rstrip('012');v=M[b]
        if b=='AH' and s=='0':v='ə'
        if b=='ER' and s!='0':v='ɜːr'
        if b=='AA':v='ɑː' if s!='0' else 'ɑ'
        if b=='IY' and s=='0':v='i'
        if syl>1 and s=='1':
            j=len(o);LG={'pr','br','tr','dr','kr','gr','fr','θr','ʃr','pl','bl','kl','gl','fl','sl','tw','kw','dw','sw','sp','st','sk','sm','sn','spr','str','skr','spl','skw','pj','bj','kj','fj','mj','vj','hj'}
            while j>0 and o[j-1][1]==0:
                c=''.join(x for x,_ in o[j-1:])
                if len(o)-j+1==1 and c!='ŋ' or c in LG or not any(x[1] for x in o[:j-1]):j-=1   # 語頭の子音はすべて、語中は英語にある組だけ
                else:break
            o.insert(j,('ˈ',0))
        o.append((v,1 if s else 0))
    return ''.join(x for x,_ in o)
W=[];qid={};src={}
order=list(U)
def sp(x):return re.sub(r'\s+',' ',x or '').strip()
for i,q in enumerate(order):
    a=A.get(q);b=B.get(q);n=new.get(q)
    if a or b:
        z=a or b
        w=dict(id=0,w=z['w'],ipa=z.get('ipa') or ipa(z['w']),pos=z.get('pos',''),m=z['m'],e=z.get('e',''),ej=z.get('ej',''),k=(a or {}).get('k') or (b or {}).get('k') or '',
            pa=sp((a or {}).get('pa')) or ('≒ '+b['syn'] if b and b.get('syn') else ''),rel=sp((a or {}).get('rel') or (b or {}).get('fam')))
        ph=[[z['ph'],z['phj']]] if z.get('ph') and z.get('phj') else []
        nt=(a or {}).get('n') or (b or {}).get('pt') or ''
        src[i]=('A',a['id']) if a else ('B',b['id'],b['a'])
    else:
        assert n,q
        w=dict(id=0,w=n['w'],ipa=ipa(n['w']) if ' ' not in n['w'] else '',pos=n['pos'],m=n['m'],e=n['e'],ej=n['ej'],k='',pa='',rel='');ph=[list(x) for x in n['idi']];nt=''
        src[i]=('N',n['id'])
    w['id']=i+1
    idi=[];seen=set()
    norm2=lambda s:re.sub(r"\b(a|b|one's|a's|to do|doing|be)\b|[^a-z ]",' ',s.lower()).split()
    for x in IDI.get(q,[])+ph:
        k=' '.join(norm2(x[0]))
        if k in seen or (len(k.split())<2 and ' ' not in x[0].strip()):continue
        seen.add(k);idi.append([x[0].strip(),x[1].strip()])
    w['i']=idi[:9]
    c=CHU.get(q)
    w['c']=c if c else (['n:'+nt] if nt else [])
    W.append(w);qid[q]=i+1
# 熟語の見出し(複数語)を、中の語の「熟語」にも足す
for w in W:
    if ' ' in w['w'] and w['w'][0]!='-':
        for t in w['w'].lower().split():
            t=t.strip('.,()~〜')
            if t in qid and t not in('a','the','to','of','in','on','at','for','by','with','and','be','it','one','up','out','off','as','do','not','no','or','so','that','his','from'):
                h=W[qid[t]-1]
                if len(h['i'])<8 and all(w['w'].lower() not in x[0].lower() for x in h['i']):h['i'].append([w['w'],re.split('[；]',w['m'])[0]])
# 書き足した覚え方と言い換え(memo/*.txt = 語|覚え方|言い換え)。もとからある語は変えない
BW={}
for w in W:BW.setdefault(w['w'],[]).append(w)
for f in sorted(glob.glob('memo/*.txt')):
    for l in open(f):
        q,k,p=l.rstrip('\n').split('|');
        for w in BW[q]:
            if not w['k']:w['k']=k
            if p and not w['pa']:w['pa']='≒ '+p
books={b:[qid[k] for k in BK[b]] for b in KEY}
# ---- 使い方の問題
D={}
def lemma(t):
    t=t.lower().strip("'")
    c=[t]
    for s,r in(('ies','y'),('ied','y'),('es',''),('s',''),('ed',''),('ed','e'),('d',''),('ing',''),('ing','e'),('ly','')):
        if t.endswith(s) and len(t)-len(s)>=3:c.append(t[:-len(s)]+r)
    if len(t)>5 and t.endswith('ed') and t[-3]==t[-4]:c.append(t[:-3])
    if len(t)>6 and t.endswith('ing') and t[-4]==t[-5]:c.append(t[:-4])
    return c
def find(*texts):
    for t in texts:
        c=[x for w in re.findall(r"[A-Za-z']+",t) for x in lemma(w)]
        c=[x for x in c if x in sysx and x in qid]
        if c:return max(c,key=lambda x:sysx[x]['no'])
    return None
def add(q,it):
    if q is None:
        ts=[it.get('a') if isinstance(it.get('a'),str) else '',it.get('c',[''])[0],it.get('s') if isinstance(it.get('s'),str) else ' '.join(it.get('s'))]
        for t in ts:
            c=[x for w in re.findall(r"[A-Za-z']+",t or '') for x in lemma(w) if x in qid]
            if c:q=max(c,key=lambda x:(len(x),qid[x]));break
        else:MISS.append(it);return
    D.setdefault(qid[q],[]).append(it)
MISS=[];AS=set()
R=lambda f:[l.rstrip('\n').split('|') for l in open(f'dr/{f}.txt')]
for w,a,aj,b,bj,x in R('poly'):add(w if w in qid else None,dict(t='poly',a=w,s=[a,b],j=[aj,bj],x=x))
for w,s,j,x in R('ord'):add(w if w in qid else find(s),dict(t='ord',s=s,j=j,x=x))
for s,c,j,x in R('sim'):
    c=c.split(',');add(find(c[0],s),dict(t='sim',s=s,c=c,j=j,x=x))
for s,c,j,x in R('con'):
    c=c.split(',');q=c[0].lower();add(q if q in qid else find(c[0],s),dict(t='con',s=s,c=c,j=j,x=x))
for s,i,c,j,x in R('err'):
    u=re.findall(r'\{(.*?)\}',s);add(find(c,u[int(i)-1],s),dict(t='err',s=s,n=int(i)-1,r=c,j=j,x=x))
for s,b,a,j,x in R('frm'):add(find(b,a.split(',')[0],s),dict(t='frm',s=s,b=b,a=a.split(','),j=j,x=x))
for w,s,c,j,x in R('ctx'):add(w if w in qid else find(s),dict(t='ctx',s=s,c=c.split(','),j=j,x=x))
fin=[]
for l,a,b,ws,x in R('rol'):fin.append(dict(t='rol',w=l,s=a,c=[b]+ws.split(';'),x=x))
for s,c,j,x in R('ref'):fin.append(dict(t='ref',s=s,c=c.split(','),j=j,x=x))
for s,o,ws,j,x in R('nom'):fin.append(dict(t='nom',s=s,c=[o]+ws.split(';'),j=j,x=x))
for w,s,j,x in R('trn'):fin.append(dict(t='trn',s=s,j=j,x=x))
for w,j,s,x in R('wri'):fin.append(dict(t='wri',s=j,j=s,x=x))
for w,tp,s,x in R('thr'):fin.append(dict(t='thr',w=w.split(','),s=tp,j=s,x=x))
bl=open('dr/clz.txt').read().strip().split('#')[1:]
for b in bl:
    L=b.strip().split('\n');u=re.findall(r'\[(.*?)\]',L[1]);fin.append(dict(t='clz',h=L[0],s=re.sub(r'\[.*?\]','( )',L[1]),a=u,z=L[2][1:],j=L[3]))
# 1日1題が偏らないよう、種類を順番に回す
by={};[by.setdefault(x['t'],[]).append(x) for x in fin];seqs=[];cyc=['trn','wri','nom','rol','clz','trn','wri','ref','thr'];k=0
while any(by.values()):
    t=cyc[k%len(cyc)];k+=1
    if by.get(t):seqs.append(by[t].pop(0))
au=[];[au.append(i) for b in ['sys','t19','ex1','leap','tep','ou']+KEY for i in books[b] if i not in AS and not AS.add(i)]
chu={qid[q]:[x['exams'],x['gakubu']] for q,x in sysx.items() if q in qid and x['exams']}
ch=[sum(1 for x in sysx.values() if x['ch']<=i) for i in(1,2,3,4)]
json.dump(dict(w=[[w[k] for k in('w','ipa','pos','m','e','ej','k','pa','rel','i','c')] for w in W],b=books,d=D,f=seqs,u=chu,ch=ch,o=au),open(SITE+'/words.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(dict(src=src,o=au,ids=[w['w'] for w in W]),open('src.json','w'))
if __name__=='__main__':
    print(len(W),os.path.getsize(SITE+'/words.json')//1024,'KB','drills',sum(map(len,D.values())),'words',len(D),'miss',len(MISS),[m['s'] for m in MISS][:5],'final',len(seqs),ch)
    print('no ipa',[w['w'] for w in W if not w['ipa'] and ' ' not in w['w']][:60],sum(1 for w in W if not w['ipa'] and ' ' not in w['w']))
    print('no e',sum(1 for w in W if not w['e']),'idi',sum(1 for w in W if w['i']),'note',sum(1 for w in W if w['c']))
    print({b:len(v) for b,v in books.items()})
    S=books['sys'];print('sys idi',sum(1 for i in S if W[i-1]['i']),'note',sum(1 for i in S if W[i-1]['c']),'either',sum(1 for i in S if W[i-1]['c'] or W[i-1]['i'] or W[i-1]['rel']))
    print(json.dumps(W[qid['consider']-1],ensure_ascii=False));print(json.dumps(W[qid['take']-1],ensure_ascii=False)[:600]);print([ (w['w'],w['ipa']) for w in W if w['id']-1 in src and src[w['id']-1][0]=='N' and w['ipa']][::70])
