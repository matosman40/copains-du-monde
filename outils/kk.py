import sys,numpy as np,sherpa_onnx
from tts import save
from verif import nz,ld,W
from kokoro_onnx import Kokoro
K=Kokoro('/home/claude/work/dl/kokoro-v1.0.onnx','/home/claude/work/dl/voices-v1.0.bin')
LK={'en':'en-gb','es':'es','fr':'fr-fr','en-us':'en-us'}
def rec(l): return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language=l,num_threads=2)
def hear(r,p):
    a=ld(p); g=np.zeros(9600,np.float32); s=r.create_stream(); s.accept_waveform(16000,np.concatenate([g,a,g,a,g])); r.decode_stream(s); return s.result.text
if __name__=='__main__':
    l=sys.argv[1]; r=rec(l); ws=sys.argv[3].split(',')
    for v in sys.argv[2].split(','):
        sc=0;out=[]
        for w in ws:
            a,sr=K.create(w+'.',voice=v,speed=.82,lang='en-us' if v[0]=='a' else LK[l]); save(a,sr,'/tmp/k.mp3'); h=''.join(nz(hear(r,'/tmp/k.mp3'))); q=h in(''.join(nz(w)),''.join(nz(w))*2); sc+=q
            if not q: out.append(w+'→'+h[:20])
        print(l,v,sc,'/',len(ws),out,flush=True)
