import sys,glob,os,numpy as np
from PIL import Image
for d in sys.argv[1:]:
    for c in sorted(glob.glob(d+'/*-c.jpg')):
        b=c[:-6];I=lambda e,m='RGB':np.asarray(Image.open(b+e).convert(m)).astype(np.float32)
        C=I('-c.jpg');A=I('-a.png','L')[...,None]/255;G=I('-g.jpg')
        Image.fromarray(np.clip(np.where(A>.996,C,C+G*(1-A)),0,255).astype(np.uint8)).save(b+'.jpg',quality=96,subsampling=0)
