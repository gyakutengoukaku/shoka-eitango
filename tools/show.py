import json,re
from merge import *
mi=json.load(open('mi.json'))
w=[q for q in mi if ' ' not in q]; p=[q for q in mi if ' ' in q]
def show(l): return ' '.join(U[q]['w'].replace(' ','_') for q in l)
print(len(w)); print(show(w)); print('=====',len(p)); print(' / '.join(U[q]['w'] for q in p))
