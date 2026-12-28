# 新しい語・熟語の一覧 new/*.txt → new.json（ID 20000〜、行の順。足すときは末尾にだけ）
import glob,json,re
from merge import *
mi=json.load(open('mi.json'));ph=[q for q in mi if ' ' in q]
O=[];FIX={'devide':'divide','businesss':'business','tale on':'take on'}
def add(q,w,pos,m,idi,e,ej):
    O.append(dict(id=20000+len(O),q=q,w=w,pos=pos,m=m,idi=idi,e=e,ej=ej))
for f in sorted(glob.glob('new/0*.txt')):
    for l in open(f):
        w,pos,m,i,e,ej=l.rstrip('\n').split('|')
        pp=''.join({'助':'助','代':'代'}.get(x,x) for x in pos.split('・'))
        add(key(w),FIX.get(w,w),'・'.join(pos.split('・')),m,[x.split('=',1) for x in i.split(';')],e,ej)
for f in sorted(glob.glob('new/p*.txt')):
    for l in open(f):
        n,m,e,ej=l.rstrip('\n').split('|');q=ph[int(n)]
        w=U[q]['w'].replace('tale on','take on');add(q,w,'熟',m,[],e,ej)
bad=[o['w'] for o in O for i in o['idi'] if len(i)!=2]
assert not bad,bad
json.dump(O,open('new.json','w'),ensure_ascii=False);print(len(O))
