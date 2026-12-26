import sherpa_onnx,numpy as np
D='/home/claude/work/dl/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
T3=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(D+'duration_predictor.int8.onnx',D+'text_encoder.int8.onnx',D+'vector_estimator.int8.onnx',D+'vocoder.int8.onnx',D+'tts.json',D+'unicode_indexer.bin',D+'voice.bin'),num_threads=2)))
def sup(t,l,sid,speed=1.0,steps=6):
    c=sherpa_onnx.GenerationConfig(); c.sid=sid; c.speed=speed; c.num_steps=steps; c.extra={'lang':l}
    r=T3.generate(t,c); return np.array(r.samples,np.float32),r.sample_rate
def f0(a,sr):
    v=[]; w=int(sr*.04)
    for i in range(0,len(a)-2*w,w):
        s=a[i:i+w]*1.0
        if np.sqrt((s*s).mean())<.02: continue
        c=np.array([ (s*a[i+k:i+k+w]).sum()/np.sqrt((s*s).sum()*(a[i+k:i+k+w]**2).sum()+1e-9) for k in range(sr//500,sr//70,2)])
        if c.max()>.8: v.append(sr/(sr//500+2*c.argmax()))
    return np.median(v) if v else 0
