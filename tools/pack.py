# 音声をまとめる: 並びは words.json の o(シス単の番号順が先)。単語80語ずつ aw/NNN.json、例文40語ずつ ae/NNN.json(base64のMP3、キーは語のid)
import json,base64,os
KO='/home/user/keio-sho-eitango';J=json.load(open('src.json'));src=J['src'];O=J['o'];C={}
def g(p):
    if p not in C:
        C[p]=json.load(open(p))
        if len(C)> 90:C.pop(next(iter(C)))
    return C[p]
miss=[];PH=json.load(open('phrid.json'));WS=json.load(open('site/words.json'))['w'];b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
for k,n in(('w',80),('e',40)):
    os.makedirs(f'site/a{k}',exist_ok=True)
    for b in range(0,len(O),n):
        o={}
        for i in(x-1 for x in O[b:b+n]):
            s=src[str(i)]
            if k=='w' and WS[i][0] in PH:v=b64(f'tts/p/{PH[WS[i][0]]}.mp3')   # 2語以上の見出し語
            elif s[0]=='N':v=base64.b64encode(open(f'tts/{k}/{s[1]}.mp3','rb').read()).decode()
            elif s[0]=='A':v=g(f'{KO}/app/a{k}/{s[1]//100:02d}.json').get(str(s[1]))
            else:v=g(f'{KO}/saikou/app/a{k}/{s[2]:02d}.json').get(str(s[1]))
            if v:o[str(i+1)]=v
            else:miss.append((k,i+1))
        json.dump(o,open(f'site/a{k}/{b//n:03d}.json','w'),separators=(',',':'))
# 前置詞・熟語の句 ap/NNN.json: 80語ずつ、キーは 語のid_熟語の番号
by={}
for w,i,x in json.load(open('phr.json')):by.setdefault(w,[]).append((i,x))
os.makedirs('site/ap',exist_ok=True)
for b in range(0,len(O),80):json.dump({f'{w}_{i}':b64(f'tts/p/{PH[x]}.mp3') for w in O[b:b+80] for i,x in by.get(w,[])},open(f'site/ap/{b//80:03d}.json','w'),separators=(',',':'))
print('miss',len(miss),miss[:10])
