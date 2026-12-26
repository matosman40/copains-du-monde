import numpy as np
from tts import *
def gapcut(a,sr):
    """garde ce qui suit le plus long silence interne"""
    w=int(sr*.01); n=len(a)//w; e=np.sqrt((a[:n*w].reshape(n,w)**2).mean(1)); on=e>e.max()*.035; i=np.nonzero(on)[0]; lo,hi=i[0],i[-1]
    best=(0,0,0); s=None
    for k in range(lo,hi+1):
        if not on[k]:
            if s is None: s=k
        elif s is not None:
            if k-s>=best[0]: best=(k-s,s,k)
            s=None
    return best[0]*.01, a[max(0,(best[2]-4))*w:]
CAR={'en':['Listen to the word: {}.','Now, say it with me... {}.','Look at this one. {}.'],'es':['Escucha la palabra: {}.','Repite conmigo... {}.','Mira esto. {}.'],'id':['Dengarkan kata ini: {}.','Ikuti aku... {}.','Lihat ini. {}.'],'fr':['Écoute le mot : {}.','Répète après moi... {}.','Regarde bien. {}.']}
