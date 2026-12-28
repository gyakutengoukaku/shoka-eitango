# head.html + app.js + 音声部(最高水準英単語と同じ) + 字を絞った書体 → site/index.html
import re,base64,os
from fontTools.ttLib import TTFont
from fontTools import subset
o=open('/home/user/keio-sho-eitango/saikou/app/index.html',encoding='utf8').read()
h=open('head.html',encoding='utf8').read();j=open('app.js',encoding='utf8').read()
ff=[x for x in re.findall(r'@font-face\{.*?\}',o) if 'ZenM' not in x]
chars=''.join(sorted(set(re.findall('[぀-ヿ一-龥々〜。、・（）「」；]',re.sub(r'/\*.*?\*/','',h+j,flags=re.S)))|set(map(chr,range(32,127)))))
# 日→英では意味を明朝で大きく出すので、第1・2の意味に出る字も入れる
import json
W=json.load(open('site/words.json'))['w'];big=set(''.join('；'.join(w[3].split('；')[:2]) for w in W))|set(''.join(x[1] for w in W for x in w[9]));chars=''.join(sorted(set(chars)|big))
f=TTFont('/tmp/f/zen.ttf');op=subset.Options();op.flavor='woff2';op.layout_features=['kern','palt','vert'];op.hinting=False;s=subset.Subsetter(op);s.populate(text=chars);s.subset(f);subset.save_font(f,'zen.woff2',op)
ff.append('@font-face{font-family:ZenM;font-weight:600;font-display:swap;src:url(zen.woff2) format("woff2")}')
import shutil;shutil.copy('zen.woff2','site/zen.woff2')
s0=o.index('/* ---------- 音声 ---------- */');s1=o.index('/* ---------- 復習の間隔 ---------- */');au=o[s0:s1]
au=au.replace("const pack=(k,n)=>PK[k+n]||(PK[k+n]=fetch(`a${k}/${pad(n)}.json`)","const pack=(k,id)=>{const n=Math.floor(AO.get(id)/(k==='e'?40:80));return PK[k+n]||(PK[k+n]=fetch(`a${k}/${String(n).padStart(3,'0')}.json`)").replace("delete PK[k+n];return{}}));","delete PK[k+n];return{}}))};").replace("await pack(k,w.a)","await pack(k,id)")
au=au.replace("async function say(id,k='w',btn){const my=++sayNo,w=BY[id],key=k+id;","async function say(id,k='w',btn,sub){const my=++sayNo,ik=k==='p'?id+'_'+sub:id,key=k+ik;").replace("(await pack(k,id))[id]","(await pack(k,id))[ik]")
assert "[ik]" in au and "sub){" in au and "pack(k,id)" in au and "padStart(3" in au
# 声が読めないときは鳴らさない(ブラウザの読み上げは使わない)
au=re.sub(r"if\(!b\)\{try\{speechSynthesis.*?return\}\n","if(!b){end();return}\n",au,flags=re.S);assert 'speechSynthesis' not in au
open('site/index.html','w',encoding='utf8').write(h.replace('/*FONTS*/','\n'.join(ff))+'<script>\n{\n'+j.replace('/*AUDIO*/',au)+'\n}\n</script>\n</body>\n</html>\n')
print(os.path.getsize('site/index.html')//1024,'KB zen',os.path.getsize('zen.woff2')//1024,'KB',len(chars))
