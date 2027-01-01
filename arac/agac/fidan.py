import sys;sys.path.insert(0,'/tmp/claude-0/s/066385863360/scratchpad/agac')
from sahne import *
S=int(sys.argv[1])
for k in map(int,sys.argv[2].split(',')):
    new();M=mats();r=[.55,.55,.6,.6,.62,.65,.7,.72,.75,.78,.8,.82,.85][k];X=1.25
    zemin(M,[(X,0,r),(X,-.55,r*.8)],N=19000,far=34);toprak(M,X,0,r*1.12);put(tree('a%d'%max(k,7),M,[2.0,2.35,2.7,3.05,3.35,3.65,3.95,4.25,4.6,4.9,5.2,5.5,5.8][k]),(X,0,tepe(X,0)+.02));uc(M);gok()
    cek(A+'cikti/a%d.png'%k,*((1014,796) if S>15 else (507,398)),(0,-14.5,2.3),(0,0,3.02),58,S)
