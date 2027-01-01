import sys;sys.path.insert(0,'/tmp/claude-0/s/066385863360/scratchpad/agac')
from sahne import *
S=int(sys.argv[1]);SIRA=[1,2,0,3,6,5,4,7,9,10,8,11]
for k in map(int,sys.argv[2].split(',')):
    new();M=mats();ms=[tree(g,M,h) for g,h in(('f8_222',2.1),('f8_11',2.4),('f10_222',2.65),('f10_11',2.9),('f12_222',3.05),('f12_11',3.2),('f12_222',3.0),('a9',2.9))];R=random.Random(8);P=[]
    for j in range(3):
        for i in range(4):
            y=-5.2+j*4.6;w=1.95+j*.62;P.append(((i-1.5)*w+(.5 if j%2 else -.3)*w*.55+R.uniform(-.2,.2),y+R.uniform(-.5,.5),R.randrange(4),R.uniform(.88,1.1),R.uniform(0,6.28)))
    zemin(M,[(x,y,.42) for x,y,*_ in P],near=-10.5,N=24000,half=8,far=36,h=.75)
    for n,i in enumerate(SIRA):
        x,y,t,s,r=P[i];toprak(M,x,y,.5)
        yas=k-1-n
        if yas>=0:put(ms[yas] if yas<5 else ms[5+t%3],(x,y,tepe(x,y)+.01),s,r)
    uc(M);gok()
    cek(A+'cikti/o%d.png'%k,*((1014,904) if S>15 else (507,452)),(0,-18,4.3),(0,0,2.1),50,S)
