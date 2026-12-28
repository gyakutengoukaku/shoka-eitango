import re
# 句を読み上げ用の英文にする。〜 は途中なら something、最後なら読まない。A・B は文字の名前で読む
RAW={'A':'[[ ˈeɪ ]]','B':'[[ bˈiː ]]'}
FIX=[(r'^object to','[[ əbdʒˈɛkt ]] to'),(r'\btear\b','[[ tˈɛɹ ]]'),(r'^bow to','[[ bˈaʊ ]] to'),(r'^conflict with','[[ kənflˈɪkt ]] with'),(r'^convict\b','[[ kənvˈɪkt ]]'),
  (r'^decrease by','[[ dᵻkɹˈiːs ]] by'),(r'^increase (in|by)','[[ ɪnkɹˈiːs ]] \\1'),(r'^excuse\b','[[ ɛkskjˈuːz ]]'),(r'^live\b','[[ lˈɪv ]]'),(r'^present\b','[[ pɹɪzˈɛnt ]]'),
  (r'^protest against','[[ pɹətˈɛst ]] against'),(r'^rebel against','[[ ɹɪbˈɛl ]] against'),(r'^separate\b','[[ sˈɛpɚɹˌeɪt ]]'),(r'^suspect\b','[[ səspˈɛkt ]]'),
  (r"(heart's) content",'\\1 [[ kəntˈɛnt ]]'),(r'^close in','[[ klˈoʊz ]] in')]   # つづりが同じで読みの違う語
def clean(w):
    w=re.sub(r'\s*\([A-Z]\)$','',w);w=w.replace('〜','～').replace('~','～').replace('［','[').replace('］',']').replace('’',"'")
    w=re.sub(r'\(人\)','somebody',w)
    w=re.sub(r'\([^)]*[ぁ-ヿ一-龥][^)]*\)|（[^）]*）','',w)
    w=re.sub(r'\s*\[[^\]]*\]','',w);w=re.sub(r'\bS V\b.*$|\bS\b(?= can)','～',w) if 'S can' not in w else w.replace(' S can',' you can')
    w=w.replace('(','').replace(')','').replace('...','…')
    w=re.sub(r'[ぁ-ヿ一-龥]+','～',w.replace('…','～').replace('～',' ～ '))
    w=re.sub(r'\s+',' ',w).strip();w=re.sub(r"(?:\s*～)+[\s.,]*$",'',w)
    w=re.sub(r"^～'s","somebody's",w).replace("～ 's","somebody's");w=re.sub(r'～( ～)+','～',w).replace('～','something')
    w=re.sub(r"\bA's","somebody's",w);w=re.sub(r"\bB's","somebody else's",w)
    ab=re.search(r'\bB\b',w) or re.search(r'(?<!^)\bA\b',w)
    if ab:w=re.sub(r'\b([AB])\b',lambda m:RAW[m[1]],w)
    for a,b in FIX:w=re.sub(a,b,w)
    return w.strip(' ,;')
if __name__=='__main__':
    import json
    P=sorted({x[2] for x in json.load(open('phr.json'))});W=json.load(open('site/words.json'))['w']
    H=[w[0] for w in W if ' ' in w[0]]
    odd=[(p,clean(p)) for p in P+H if re.search(r'[^A-Za-z \']',p)]
    print(len(P),len(H),len(odd));print([o for o in odd if not re.fullmatch(r"[A-Za-z' ]+ ?[〜～]",o[0])][::4])
    print('残った記号',[c for p in P+H for c in [clean(p)] if re.search(r"[^A-Za-z0-9 '.,!?é-]",re.sub(r'\[\[.*?\]\]','',c)) or not c][:20])
    het='object tear record present content close live lead minute wind bow row subject conduct project contract refuse use excuse produce abuse desert permit increase separate estimate read house conflict contrast progress export import protest rebel suspect transport upset decrease insult convict perfect advocate associate appropriate moderate deliberate'.split()
    from piper import PiperVoice
    v=PiperVoice.load('/tmp/dl/piper/en-us-lessac-medium.onnx')
    for p in P+H:
        if set(p.lower().split())&set(het):print(p,'|',''.join(''.join(x) for x in v.phonemize(clean(p))))
