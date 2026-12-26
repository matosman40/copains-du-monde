# thèmes originaux des personnages et instruments du xylophone (FluidR3 GM)
import mido,subprocess,random
P='/home/claude/work/app/public/'
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def ch(s): r=N[s[0]]; q=s[1:]; return [r,r+(3 if q.startswith('m') else 4),r+7]+([r+10] if '7' in q else [])
class S:
    def __init__(s,bpm): s.e=[];s.bpm=bpm;s.pr={}
    def n(s,c,t,d,p,v): s.e+=[(t,1,c,p,v),(t+d*.94,0,c,p,0)]
    def out(s,name,total,vol,db=0):
        m=mido.MidiFile(ticks_per_beat=480);t=mido.MidiTrack();m.tracks.append(t);t.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm)))
        for c,p in s.pr.items():
            if c!=9: t.append(mido.Message('program_change',channel=c,program=p))
            t.append(mido.Message('control_change',channel=c,control=7,value=vol.get(c,90))); t.append(mido.Message('control_change',channel=c,control=10,value={0:64,1:40,2:88,3:64,4:30,5:98}.get(c,64))); t.append(mido.Message('control_change',channel=c,control=91,value=50))
        last=0
        for tm,on,c,p,v in sorted(s.e,key=lambda x:(x[0],x[1])):
            k=round(tm*480); t.append(mido.Message('note_on' if on else 'note_off',channel=c,note=p,velocity=max(1,min(127,int(v))) if on else 0,time=k-last)); last=k
        t.append(mido.MetaMessage('end_of_track',time=960)); m.save('/tmp/z.mid'); sec=total*60/s.bpm
        subprocess.run('fluidsynth -ni -g 0.7 -R 1 -C 1 -F /tmp/z.wav -r 44100 /usr/share/sounds/sf2/FluidR3_GM.sf2 /tmp/z.mid >/dev/null 2>&1',shell=True)
        # la queue de réverbération est remise au début : la boucle ne s'entend pas
        subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/z.wav','-filter_complex',f'[0]asplit[a][b];[a]atrim=0:{sec:.4f},asetpts=PTS-STARTPTS[x];[b]atrim={sec:.4f}:{sec+1.6:.4f},asetpts=PTS-STARTPTS,afade=t=out:d=1.6[y];[x][y]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-20:TP=-2[o]','-map','[o]','-ar','44100','-b:a','96k',P+f'm/{name}.mp3'],check=True)
H=lambda: random.randint(-6,6)
def mel(s,c,t0,txt,octv,v): # « degré:durée », . = silence ; degrés MIDI relatifs à do
    t=t0
    for tok in txt.split():
        p,d=tok.split(':'); d=float(d)
        if p!='.': s.n(c,t,d,int(p)+octv,v+H())
        t+=d
    return t-t0
random.seed(4)
# --- Shabila : ukulélé et sifflet, ensoleillé
s=S(104); s.pr={0:78,1:24,2:9,3:32,9:0}; pr=['C','G','Am','F','C','G','F','C']*2+['Am','F','C','G','Am','F','G','G']+['C','G','Am','F','C','G','F','C']
A='7:1 4:.5 7:.5 9:1 7:1 | 7:.5 9:.5 11:1 7:2 | 12:1 9:.5 12:.5 9:1 4:1 | 5:.5 9:.5 9:1 7:2 | 7:1 4:.5 7:.5 9:1 7:1 | 7:.5 9:.5 11:1 14:2 | 12:.5 9:.5 5:1 9:.5 7:.5 5:1 | 4:.5 2:.5 0:3'.replace('| ','')
B='12:1.5 9:.5 12:1 16:1 | 14:.5 12:.5 9:3 | 7:1.5 4:.5 7:1 12:1 | 11:.5 9:.5 7:3 | 12:1.5 9:.5 12:1 16:1 | 17:.5 16:.5 14:.5 12:.5 9:2 | 11:1 9:1 7:1 5:1 | 7:4'.replace('| ','')
for b,c in enumerate(pr):
    t=b*4; k=ch(c)
    for x,v in((0,74),(1,58),(1.5,64),(2.5,66),(3,60),(3.5,62)):
        for i,p in enumerate([k[0]+60,k[1]+60,k[2]+60,k[0]+72]): s.n(1,t+x+i*.018,.42,p if p<77 else p-12,v+H())
    s.n(3,t,1.4,k[0]+36,84); s.n(3,t+2,.9,k[2]+36 if k[2]+36<50 else k[2]+24,76); s.n(3,t+3.5,.45,k[0]+36,70)
    for x in(1,3): s.n(9,t+x,.2,39,56)
    for x in range(8): s.n(9,t+x/2,.1,82 if x%2 else 70,44)
    s.n(9,t,.2,36,66); s.n(9,t+2.5,.2,36,58)
mel(s,0,0,A,72,84); mel(s,0,32,A,72,84); mel(s,2,32,A,84,50); mel(s,0,64,B,72,86); mel(s,0,96,A,72,86); mel(s,2,96,A,84,56)
s.out('shabila',128,{0:80,1:86,2:62,3:98,9:84})
# --- Fira : marimba, steel drum et percussions, dansant
s=S(126); s.pr={0:114,1:12,2:4,3:38,4:56,9:0}; pr=['Am','F','C','G']*4+['F','G','Am','Am','F','G','C','C']+['Am','F','C','G']*2
A='9:.5 12:.5 .:.5 9:.5 12:.5 14:.5 16:1 | 12:.5 9:.5 .:.5 9:.5 12:1 9:1 | 7:.5 12:.5 .:.5 7:.5 12:.5 14:.5 16:1 | 14:.5 11:.5 .:.5 11:.5 14:2'.replace('| ','')
C='12:.5 12:.5 9:.5 12:1 9:.5 5:1 | 14:.5 14:.5 11:.5 14:1 11:.5 7:1 | 16:.5 16:.5 14:.5 16:1 14:.5 12:1 | 9:.5 12:.5 16:.5 12:.5 9:2'.replace('| ','')
for b,c in enumerate(pr):
    t=b*4;k=ch(c)
    for i in range(16):
        if i%8 in(0,3,6): s.n(1,t+i/4,.22,k[(i//3)%3]+60,72+H())
        elif i%2==0: s.n(1,t+i/4,.2,k[i%3]+72,46+H())
    for x in(0,.75,1.5,2.5,3): s.n(3,t+x,.4,k[0]+33 if k[0]>6 else k[0]+36,88)
    if b>=4:
        for x in range(4): s.n(9,t+x,.2,36,92)
        for x in(1,3): s.n(9,t+x,.2,39,70)
    for x,n,v in((0,64,80),(.5,62,60),(.75,63,70),(1.5,63,76),(2,64,74),(2.75,62,64),(3,63,78),(3.5,62,70)): s.n(9,t+x,.15,n,v+H())
    for x in range(8): s.n(9,t+x/2+.25,.1,70,40)
for i in range(4): mel(s,0,i*16,A,60,90); 
for i in(2,3): mel(s,4,i*16,A,72,48)
mel(s,0,64,C,60,92); mel(s,0,80,C,60,92); mel(s,0,96,A,72,84); mel(s,0,112,A,72,84); mel(s,4,96,A,60,54); mel(s,4,112,A,60,54)
s.out('fira',128,{0:84,1:88,3:92,4:54,9:82})
# --- Nena : flûte de bambou et métallophones, doux
s=S(78); s.pr={0:75,1:11,2:108,3:14,4:89}; pr=['C','Am','F','G','C','Am','F','C']+['Am','G','F','C','Am','G','F','G']+['C','Am','F','G','C','Am','F','C']
A='7:1.5 9:.5 12:2 | 9:1 7:1 4:2 | 2:1 4:.5 7:.5 9:2 | 7:3 .:1 | 7:1.5 9:.5 12:1 14:1 | 16:1 14:1 12:2 | 9:1 7:1 4:1 2:1 | 0:3 .:1'.replace('| ','')
B='12:1.5 14:.5 16:2 | 14:1 12:1 9:2 | 12:1 9:1 7:1 9:1 | 7:3 .:1 | 12:1.5 14:.5 16:1 19:1 | 16:1 14:1 12:2 | 9:1 12:1 9:1 7:1 | 9:1 7:3'.replace('| ','')
for b,c in enumerate(pr):
    t=b*4;k=ch(c); pt=[k[0]+60,k[2]+60,k[0]+72,k[2]+60,k[1]+72 if k[1]%12 not in(5,11) else k[0]+72,k[2]+60,k[0]+72,k[2]+60]
    for i,p in enumerate(pt): s.n(1,t+i/2,.9,p,50+H()+(10 if i==0 else 0)); 
    for i in(1,3,5,7): s.n(2,t+i/2+.25,.5,pt[i]+12,42+H())
    if b%2==0: s.n(3,t,4,k[0]+36,54)
    for p in k: s.n(4,t,3.9,p+48,34)
mel(s,0,0,A,72,72); mel(s,0,32,B,72,76); mel(s,0,64,A,72,72)
s.out('nena',96,{0:88,1:84,2:74,3:70,4:46})
# --- Doudou : boîte à musique, valse
s=S(132); s.pr={0:10,1:45,2:8,4:89}; pr=['C','C','F','F','G','G','C','C','Am','Am','F','F','G7','G7','C','C']+['F','F','C','C','G','G','C','C','F','F','Am','Am','G','G','G7','G7']+['C','C','F','F','G','G','C','C','Am','Am','F','F','G7','G7','C','C']
A='7:2 4:1 | 7:2 4:1 | 9:1 12:1 9:1 | 5:3 | 7:2 5:1 | 2:1 5:1 7:1 | 4:3 | .:3 | 12:2 9:1 | 4:1 9:1 12:1 | 9:2 5:1 | 9:3 | 7:1 9:1 7:1 | 5:1 4:1 2:1 | 0:3 | .:3'.replace('| ','')
B='9:1 12:1 17:1 | 16:1 14:1 12:1 | 7:1 12:1 16:1 | 12:3 | 11:1 14:1 11:1 | 7:1 11:1 14:1 | 12:3 | 7:3 | 9:1 12:1 17:1 | 16:1 14:1 12:1 | 9:1 12:1 16:1 | 12:3 | 14:2 12:1 | 11:2 9:1 | 7:3 | 7:3'.replace('| ','')
for b,c in enumerate(pr):
    t=b*3;k=ch(c); s.n(1,t,.8,k[0]+48,66); 
    for x in(1,2): 
        for p in k[1:3]: s.n(1,t+x,.5,p+60,48+H())
    if b%2==0:
        for p in k[:3]: s.n(4,t,5.8,p+60,30)
mel(s,0,0,A,72,84); mel(s,0,48,B,72,84); mel(s,0,96,A,84,74); mel(s,2,96,A,72,56)
s.out('doudou',144,{0:96,1:82,2:70,4:44})
# --- Paco : montuno et trompette bouchée
s=S(116); s.pr={0:59,1:0,3:33,4:74,9:0}; pr=['Dm','G7','C','Am']*2+['F','G','Em','Am','Dm','G7','C','C']+['Dm','G7','C','Am']*2
A='.:.5 9:.5 14:.5 12:.5 9:1 5:1 | 7:.5 11:1 9:.5 7:2 | .:.5 7:.5 12:.5 11:.5 7:1 4:1 | 9:.5 12:1 11:.5 9:2'.replace('| ','')
B='12:1 9:.5 12:1 9:.5 5:1 | 14:1 11:.5 14:1 11:.5 7:1 | 16:1.5 14:.5 11:2 | 12:.5 11:.5 9:3 | 14:1 12:.5 9:1 12:.5 14:1 | 17:1 14:.5 11:1 14:.5 17:1 | 16:1 14:.5 12:1.5 7:1 | 12:3 .:1'.replace('| ','')
for b,c in enumerate(pr):
    t=b*4;k=ch(c)
    for x,i in((0,0),(.5,2),(1,1),(1.5,2),(2,0),(2.5,1),(3,2),(3.5,1)): s.n(1,t+x,.4,k[i]+60,64+H()); s.n(1,t+x,.4,k[i]+72,54+H())
    for x,p in((0,k[0]),(1.5,k[2]),(3,k[0])): s.n(3,t+x,1,p+36 if p<8 else p+24,86)
    for x in((0,1.5,3) if b%2==0 else(1,2)): s.n(9,t+x,.15,75,70)
    for x in range(8): s.n(9,t+x/2,.1,69 if x%2 else 70,46)
    for x,n in((.5,62),(1,63),(1.5,64),(2.5,62),(3,63),(3.5,64)): s.n(9,t+x,.15,n,66+H())
mel(s,0,0,A,72,80); mel(s,0,16,A,72,80); mel(s,0,32,B,72,84); mel(s,4,64,A,72,82); mel(s,0,80,A,72,84); mel(s,4,80,A,84,56)
s.out('paco',96,{0:78,1:80,3:94,4:76,9:80})
# --- instruments : 8 notes chacun
for name,pg,o,sh in(('piano',0,60,0),('boite',10,72,0),('flute',73,72,0),('bambou',13,60,1),('acier',114,60,0),('gong',11,48,0)):
    for i,n in enumerate([0,2,4,5,7,9,11,12]):
        m=mido.MidiFile(ticks_per_beat=480);t=mido.MidiTrack();m.tracks.append(t);t.append(mido.Message('program_change',channel=0,program=pg)); t.append(mido.MetaMessage('set_tempo',tempo=500000))
        if sh:
            for k in range(7): t.append(mido.Message('note_on',channel=0,note=n+o,velocity=104-k*9,time=0 if k==0 else 0)); t.append(mido.Message('note_off',channel=0,note=n+o,time=62))
        else: t.append(mido.Message('note_on',channel=0,note=n+o,velocity=104)); t.append(mido.Message('note_off',channel=0,note=n+o,time=900 if pg in(11,0,114,10) else 480))
        t.append(mido.MetaMessage('end_of_track',time=700)); m.save('/tmp/n.mid')
        subprocess.run(f'fluidsynth -ni -g 0.9 -F /tmp/n.wav -r 44100 /usr/share/sounds/sf2/FluidR3_GM.sf2 /tmp/n.mid >/dev/null 2>&1; ffmpeg -y -v error -i /tmp/n.wav -t 1.6 -af "silenceremove=start_periods=1:start_threshold=-55dB,loudnorm=I=-15:TP=-1.5,afade=t=out:st=1.0:d=0.6" -ar 44100 -ac 1 -b:a 64k {P}s/{name}{i}.mp3',shell=True)
