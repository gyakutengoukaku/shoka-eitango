# 句(前置詞・熟語の問題)と、2語以上の見出し語の音声。tts/p/<通し番号>.mp3
import json,sys,wave,io,subprocess,os,array,warnings;warnings.filterwarnings('ignore')
from ptext import clean
P=sorted({x[2] for x in json.load(open('phr.json'))}|{w[0] for w in json.load(open('site/words.json'))['w'] if ' ' in w[0]})
T=sorted({clean(p) for p in P})
if __name__=='__main__':
    from piper import PiperVoice
    from piper.config import SynthesisConfig
    k=int(sys.argv[1]);v=PiperVoice.load('/tmp/dl/piper/en-us-lessac-medium.onnx');os.makedirs('tts/p',exist_ok=True)
    if k==0:json.dump({p:T.index(clean(p)) for p in P},open('phrid.json','w'),ensure_ascii=False)
    for i,t in enumerate(T):
        if i%4!=k or os.path.exists(f'tts/p/{i}.mp3'):continue
        b=io.BytesIO()
        with wave.open(b,'wb') as wf:v.synthesize_wav(t,wf,syn_config=SynthesisConfig(length_scale=1.1,noise_scale=0.6))
        b.seek(0);r=wave.open(b);sr=r.getframerate();a=array.array('h',r.readframes(r.getnframes()))
        g=min(4.0,0.89*32767/max(1,max(abs(s) for s in a)));a=array.array('h',(int(s*g) for s in a))
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-af','adelay=80,apad=pad_dur=0.12,highpass=f=50','-ar','22050','-c:a','libmp3lame','-b:a','48k',f'tts/p/{i}.mp3'],input=a.tobytes(),check=True)
    print('done',k,len(T))
