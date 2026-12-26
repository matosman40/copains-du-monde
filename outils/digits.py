import numpy as np,gzip,json,base64,jax,jax.numpy as jnp
from scipy import ndimage as ndi
D='/home/claude/work/dl/'
rd=lambda f,o:np.frombuffer(gzip.open(D+f).read(),np.uint8,offset=o)
X=rd('train-images-idx3-ubyte.gz',16).reshape(-1,28,28)/255.; Y=rd('train-labels-idx1-ubyte.gz',8)
XT=rd('t10k-images-idx3-ubyte.gz',16).reshape(-1,28,28)/255.; YT=rd('t10k-labels-idx1-ubyte.gz',8)
G=json.load(open('glyphs.json'))['G']; rng=np.random.default_rng(1)
yy,xx=np.mgrid[0:28,0:28]
def raster(strokes):   # identique à digits.js
    P=np.vstack(strokes); lo,hi=P.min(0),P.max(0); s=20/max(hi-lo); 
    A=[];B=[]
    for t in strokes:
        t=np.array(t)
        if len(t)==1: t=np.vstack([t,t+.01])
        A.append(t[:-1]);B.append(t[1:])
    A=np.vstack(A);B=np.vstack(B); L=np.hypot(*(B-A).T)+1e-6; c=(((A+B)/2*L[:,None]).sum(0)/L.sum())
    A=(A-c)*s+13.5;B=(B-c)*s+13.5
    px=np.c_[xx.ravel(),yy.ravel()][:,None]; d=B-A; t=np.clip(((px-A)*d).sum(2)/((d*d).sum(1)+1e-9),0,1)
    dd=np.sqrt((((A+t[...,None]*d)-px)**2).sum(2)).min(1); return np.clip(1.75-dd,0,1).reshape(28,28)
def syn(k):
    st=[np.array(s,float) for s in G[str(k)]]
    if k==1:
        r=rng.random()
        if r<.35: st=st[1:]
        elif r<.5: st.append(np.array([[24,100],[68,100.]]))
        elif r<.7: st[0]=np.array([[46,0],[rng.uniform(5,25),rng.uniform(30,60)]])
    if k==7 and rng.random()<.45: st=st[:2]
    if k==4 and rng.random()<.35: st=[np.array([[14,0],[10,55],[70,55.]]),np.array([[56,5],[54,100.]])]
    if k==9 and rng.random()<.4: st=[np.array([[64,26],[50,2],[20,4],[10,28],[22,52],[50,50],[64,26],[62,100.]])]
    j=rng.normal(0,5,(len(st),2)); out=[]
    th=rng.normal(0,.16); sh=rng.normal(0,.15); sx=rng.uniform(.6,1.25); M=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]])@np.array([[sx,sh],[0,1]])
    fx=rng.normal(0,1,(2,4)); 
    for s,o in zip(st,j):
        n=max(4,int(np.hypot(*np.diff(s,axis=0).T).sum()/6)); q=np.r_[0,np.cumsum(np.hypot(*np.diff(s,axis=0).T))]; t=np.linspace(0,q[-1],n); s=np.c_[np.interp(t,q,s[:,0]),np.interp(t,q,s[:,1])]
        w=np.stack([sum(fx[a,b]*4.5*np.sin((s[:,b%2]/100*(1+b)+b)*2.2) for b in range(4)) for a in range(2)],1)
        nz=ndi.gaussian_filter1d(rng.normal(0,rng.uniform(1,7),s.shape),1.5,axis=0,mode='nearest')
        a,b=(0,len(s)) ; out.append((s+o*.8+w+nz)@M.T)
    return raster(out)
def aug(X):
    o=np.empty_like(X)
    for i,x in enumerate(X):
        a=rng.normal(0,.15);s=rng.uniform(.85,1.15);k=rng.normal(0,.12); m=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])@np.array([[1,k],[0,1]])/s
        c=np.array([13.5,13.5]); o[i]=ndi.affine_transform(x,m,c-m@(c+rng.normal(0,.8,2)),order=1)
    return o
def init(k):
    ks=jax.random.split(k,4); f=lambda k,s,n:jax.random.normal(k,s)*np.sqrt(2/n)
    return [f(ks[0],(5,5,1,12),25),jnp.zeros(12),f(ks[1],(3,3,12,24),108),jnp.zeros(24),f(ks[2],(1176,64),1176),jnp.zeros(64),f(ks[3],(64,10),64),jnp.zeros(10)]
def fwd(p,x,key=None):
    c=lambda x,w,b:jax.nn.relu(jax.lax.conv_general_dilated(x,w,(2,2),'SAME',dimension_numbers=('NHWC','HWIO','NHWC'))+b)
    x=c(c(x[...,None],p[0],p[1]),p[2],p[3]).reshape(x.shape[0],-1)
    h=jax.nn.relu(x@p[4]+p[5]); 
    if key is not None: h=h*jax.random.bernoulli(key,.75,h.shape)/.75
    return h@p[6]+p[7]
def loss(p,x,y,k): return -jnp.take_along_axis(jax.nn.log_softmax(fwd(p,x,k)),y[:,None],1).mean()
@jax.jit
def step(p,m,v,t,x,y,k,lr):
    g=jax.grad(loss)(p,x,y,k); m=[.9*a+.1*b for a,b in zip(m,g)]; v=[.999*a+.001*b*b for a,b in zip(v,g)]
    return [a-lr*(b/(1-.9**t))/(jnp.sqrt(c/(1-.999**t))+1e-8) for a,b,c in zip(p,m,v)],m,v
import time; t0=time.time()
ys=np.arange(40000)%10; XS=np.stack([syn(k) for k in ys]); yv=np.arange(3000)%10; XV=np.stack([syn(k) for k in yv]); print('syn',time.time()-t0,flush=True)
p=init(jax.random.PRNGKey(0)); m=[jnp.zeros_like(a) for a in p]; v=m; t=0; E=9; pred=jax.jit(lambda p,x:fwd(p,x).argmax(1))
for ep in range(E):
    XA=np.concatenate([aug(X),XS]).astype(np.float32); YA=np.concatenate([Y,ys]).astype(np.int32); o=rng.permutation(len(XA))
    for i in range(0,len(o)-128,128):
        t+=1; lr=2e-3*.5*(1+np.cos(np.pi*(ep+i/len(o))/E))+1e-5; p,m,v=step(p,m,v,t,XA[o[i:i+128]],YA[o[i:i+128]],jax.random.PRNGKey(t),lr)
    print(ep,'mnist',float((pred(p,XT.astype(np.float32))==YT).mean()),'traits',float((pred(p,XV.astype(np.float32))==yv).mean()),round(time.time()-t0),flush=True)
out=[]
for a in p:
    a=np.array(a); s=float(np.abs(a).max()/127) or 1; out.append({'s':s,'d':base64.b64encode(np.round(a/s).astype(np.int8).tobytes()).decode()})
json.dump(out,open('digits.json','w'))
