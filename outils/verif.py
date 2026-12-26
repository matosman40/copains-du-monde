import sherpa_onnx,numpy as np,subprocess,re,unicodedata,difflib,sys
from tts import clips,LG,OUT
W='/home/claude/work/dl/sherpa-onnx-whisper-turbo/turbo-'
nz=lambda s:re.sub(r'[^a-z0-9 ]+','',unicodedata.normalize('NFD',s.lower().replace('-',' ').replace("'",' ').replace('’',' ').replace('œ','oe'))).split()
ld=lambda p:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
def run(sel=None):
    for l in LG:
        r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language=l,num_threads=2)
        c=[(k,t) for k,t in clips(l).items() if k[0] in 'witcnpr' and (not sel or f'{l}/{k}' in sel)]
        i=0;bad=[]
        while i<len(c):
            b=[];d=[];n=0
            while i<len(c) and n<24*16000:
                a=ld(f'{OUT}{l}/{c[i][0]}.mp3'); 
                if n+len(a)>27*16000 and b: break
                b+=[a,np.zeros(12800,np.float32)]; n+=len(a)+12800; d.append(c[i]); i+=1
            s=r.create_stream(); s.accept_waveform(16000,np.concatenate([np.zeros(4000,np.float32)]+b)); r.decode_stream(s); got=nz(s.result.text)
            exp=[];own=[]
            for j,(k,t) in enumerate(d):
                for w in nz(t): exp.append(w);own.append(j)
            miss={}
            for op,a0,a1,b0,b1 in difflib.SequenceMatcher(None,exp,got,autojunk=False).get_opcodes():
                if op!='equal':
                    for j in set(own[a0:a1]) or {own[min(a0,len(own)-1)]}: miss.setdefault(j,[]).append(' '.join(exp[a0:a1])+'→'+' '.join(got[b0:b1]))
            for j,m in miss.items(): bad.append((d[j][0],d[j][1],m)); print(l,d[j][0],'|',d[j][1],'|',m,flush=True)
        print('==',l,len(c),'écarts',len(bad),flush=True)
if __name__=='__main__': run(set(sys.argv[1:]))
