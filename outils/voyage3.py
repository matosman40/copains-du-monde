"""Quarante-six étapes de plus : texte (voyage3.txt), la photo vient de Wikipédia et reste sur le serveur"""
import os
LG=('fr','en','id','es'); L=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'voyage3.txt')).read().strip().split('\n'); P=[]
for i in range(0,len(L),5):
    c,k,w,l=L[i].split('|'); F=[x.split('|') for x in L[i+1:i+5]]; assert c in('fr','id','es','gb','us') and all(len(f)==3 for f in F),L[i]
    P.append({'c':c,'i':k,'w':w,'l':[x for x in l.split(',') if x],**{g:F[j][0] for j,g in enumerate(LG)},'f':{g:F[j][1:] for j,g in enumerate(LG)}})
def phrases():
    for p in P:
        yield 'y_'+p['i'],{g:p[g] for g in LG}
        for n in range(2): yield f"y_{p['i']}_{n}",{g:p['f'][g][n] for g in LG}
