"""Titres des menus et noms des boutons : tout se lit à voix haute. python titres.py [part total]"""
import os,sys
def lire(f='titres.txt'): return {f[0]:dict(zip(('fr','en','id','es'),f[1:])) for f in (l.split('|') for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f)).read().strip().split('\n'))}
def phrases():
    for k,v in lire().items(): yield 'u_'+k,v
    for k,v in lire('dessiner.txt').items(): yield 'dd_'+k,v
    for k,v in lire('temps.txt').items(): yield 'tt_'+k,v
    for k,v in lire('codes.txt').items(): yield 'cc_'+k,v
