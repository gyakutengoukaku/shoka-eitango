import json,sys,wave,io,subprocess,os,array,re
from piper import PiperVoice
from piper.config import SynthesisConfig
import onnxruntime
k=int(sys.argv[1]);v=PiperVoice.load('/tmp/dl/piper/en-us-lessac-medium.onnx')
def clean(w):
    w=re.sub(r'\([^)]*[^\x00-\x7f][^)]*\)','somebody',w);w=re.sub(r'\[[^\]]*\]','',w);w=w.replace('(','').replace(')','').replace('～',' something ').replace('…',' something ')
    w=re.sub(r'\bS V\b','','%s'%w);w=re.sub(r'something\s*$','',re.sub(r'\s+',' ',w).strip());return w.strip()
for x in json.load(open('new.json')):
    if x['id']%4!=k: continue
    for kind in 'we':
        p=f"tts/{kind}/{x['id']}.mp3"
        if os.path.exists(p): continue
        t=clean(x['w']) if kind=='w' else x['e']
        cfg=SynthesisConfig(length_scale=1.1 if kind=='w' else 1.05,noise_scale=0.6)
        b=io.BytesIO()
        with wave.open(b,'wb') as wf: v.synthesize_wav(t,wf,syn_config=cfg)
        b.seek(0);r=wave.open(b);sr=r.getframerate();a=array.array('h',r.readframes(r.getnframes()))
        pk=max(1,max(abs(s) for s in a));g=min(4.0,0.89*32767/pk);a=array.array('h',(int(s*g) for s in a))
        o=io.BytesIO()
        with wave.open(o,'wb') as wf: wf.setnchannels(1);wf.setsampwidth(2);wf.setframerate(sr);wf.writeframes(a.tobytes())
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','wav','-i','-','-af','adelay=80,apad=pad_dur=0.12,highpass=f=50,aresample=44100:resampler=soxr','-ac','1','-c:a','libmp3lame','-b:a','64k' if kind=='w' else '56k',p],input=o.getvalue(),check=True)
print('done',k)
