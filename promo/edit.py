# Cuts the filmed shots to the Shape Rush anthem. python3 edit.py wide|tall [frame ...] (frames only: writes ed-*.jpg)
import cv2,numpy as np,json,random,subprocess,sys,os
random.seed(9);F=sys.argv[1];W,H=(1920,1080) if F=='wide' else (1080,1920);FPS=30;PER=60/132;DROP=2.4
SR='/home/user/ragnahhhhrock/shaperush/public/';LM=json.load(open(SR+'lightmap.json'))
AUD0=LM['phase']+96*PER-DROP;beat=lambda k:DROP+k*PER;END=beat(42)+.5
KICKS=[k-AUD0 for k in LM['kick'] if AUD0<=k<=AUD0+END]
# shot, first beat, how it comes in
CUT=[('open',None,''),('car',0,'drop'),('pinball',6,'zoom'),('draw',10,'whip'),('rally',12,'zoom'),('plane',14,'whip'),('tabla',18,'zoom'),('skate',20,'whip'),('dance',22,'zoom')]+[(f'q{i+1}',24+i*.5,'stab') for i in range(8)]+[('fly',28,'flash'),('end',32,'flash')]
INNER={'car':4,'pinball':2,'plane':2} # beats into the shot where it cuts to the player's seat
CAP=[('walk',beat(-4.4),beat(-.6)),('wheel',beat(0),beat(6)),('flip',beat(6),beat(10)),('draw',beat(10),beat(12)),('bend',beat(12),beat(14)),('fly',beat(14),beat(18)),('tabla',beat(18),beat(20)),('board',beat(20),beat(22)),('pads',beat(22),beat(24)),('own',beat(24),beat(28)),('end',beat(33),END+1)]
fr=lambda t:int(round(t*FPS));segs=[]
for i,(n,b,k) in enumerate(CUT):
    a=0 if b is None else fr(beat(b));e=fr(beat(CUT[i+1][1])) if i+1<len(CUT) else fr(END);segs.append((n,a,e,k))
CI={k:cv2.imread(f'caps/{F}-{k}.png',-1).astype(np.float32) for k,_,_ in CAP}
eo=lambda x:1-(1-min(1,max(0,x)))**3
def aff(im,z,dx=0,dy=0,rot=0,b=cv2.BORDER_REFLECT_101):
    M=cv2.getRotationMatrix2D((W/2,H/2),rot,z);M[0,2]+=dx;M[1,2]+=dy
    return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=b)
def zblur(im,s,n=13): # radial streaks, as in a crash zoom
    if s<.01:return im
    acc=np.zeros(im.shape,np.float32)
    for i in range(n):acc+=aff(im,1+s*i/(n-1))
    return (acc/n).astype(np.uint8)
def hblur(im,k):
    k=int(k)|1
    return im if k<3 else cv2.blur(im,(k,1))
def split(im,d):
    d=int(round(d))
    if d<1:return im
    o=im.copy();o[:,d:,2]=im[:,:-d,2];o[:,:-d,0]=im[:,d:,0];return o
def glitch(im,n):
    im=im.copy()
    for _ in range(n):
        y=random.randrange(0,H-120);h=random.randrange(14,110);im[y:y+h]=np.roll(im[y:y+h],random.randrange(-90,90),axis=1)
    return im
def flash(im,a,c=(226,243,255)):return im if a<.01 else cv2.addWeighted(im,1-a,np.full_like(im,c),a,0)
def cap(im,k,sc,a,d):
    s=CI[k]
    M=cv2.getRotationMatrix2D((W/2,(H*.71 if F=='tall' else H*.85)),0,sc);r=cv2.warpAffine(s,M,(W,H),flags=cv2.INTER_LINEAR)
    if d>=1:
        d=int(d);q=r.copy();q[:,d:,2]=r[:,:-d,2];q[:,:-d,0]=r[:,d:,0];q[:,:,3]=np.maximum(r[:,:,3],np.maximum(np.roll(r[:,:,3],d,1),np.roll(r[:,:,3],-d,1)));r=q
    al=r[:,:,3:4]/255*a;return (im*(1-al)+r[:,:,:3]*al).astype(np.uint8)
def kick(t):return max([1-(t-k)/.17 for k in KICKS if 0<=t-k<.17]+[0])
def frame(f):
    n,a,e,how=next(s for s in segs if s[1]<=f<s[2]);i=f-a;t=f/FPS;u=i/FPS;left=e-f;si=[s[0] for s in segs].index(n)
    im=cv2.imread(f'f/{F}-{n}/{i:04d}.jpg');k=kick(t)
    if im is None:raise SystemExit(f'missing {n} {i}')
    v=u;inner=False
    if n in INNER:
        c=fr(beat(CUT[si][1]+INNER[n]))-a
        if i>=c:v=(i-c)/FPS;inner=True
        elif c-i<=3:left=c-i
    z=1+.03*k;sp=4*k
    if n=='open':
        z=1+.015*k;q=max(0,(t-beat(-1))/(DROP-beat(-1)))
        im=zblur(im,.35*q*q);im=split(im,26*q*q)
    elif n=='end':z=1+.012*k+.25*(1-eo(v/.3));sp=2*k+14*(1-eo(v/.25))
    elif how=='stab':
        z+=.2*(1-eo(v/.16));sp+=14*(1-eo(v/.14))
    else:
        if how=='whip' and not inner:
            q=1-eo(v/.2);d=1 if si%2 else -1;im=aff(im,1.02,dx=d*W*.32*q);im=hblur(im,W*.16*q);sp+=8*q
        else:
            q=1-eo(v/.22);im=zblur(im,.4*q);z+=.32*q;sp+=12*q
    # crash zoom out of the shot in its last three frames
    if left<=3 and how!='stab' and n not in('end','open'):
        q=(4-left)/3;im=zblur(im,.3*q);z+=.16*q
    im=aff(im,z,random.uniform(-1,1)*9*k if n!='end' else 0,random.uniform(-1,1)*9*k if n!='end' else 0);im=split(im,sp)
    if how=='stab' and i<2:im=glitch(im,7)
    elif how in('whip','drop') and i<1:im=glitch(im,5)
    if how=='drop' and not inner:im=flash(im,.85*max(0,1-u/.26))
    elif how=='flash':im=flash(im,.6*max(0,1-u/.22))
    elif inner:im=flash(im,.22*max(0,1-v/.12),(134,47,255))
    for c,t0,t1 in CAP:
        if t0<=t<t1:
            v=t-t0;l=t1-t;big=c not in('walk','end');A=min(eo(v/(.08 if big else .3)),eo(l/.08));im=cap(im,c,1+(.6*(1-eo(v/.15)) if big else 0)+(.025*k if big else 0),A,16*(1-eo(v/.16)) if big else 0)
    return im
only=[int(x) for x in sys.argv[2:]]
if only:
    for f in only:cv2.imwrite(f'ed-{F}-{f:04d}.jpg',cv2.resize(frame(f),None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA))
    sys.exit()
N=fr(END);out=f'malcade-promo-{F}.mp4'
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-ss',f'{AUD0:.4f}','-t',f'{N/FPS:.4f}','-i',SR+'shape-rush-anthem.mp3','-filter_complex',f'[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v];[1:a]volume={os.environ.get("GAIN","14")}dB,alimiter=limit=0.84:level=0,afade=t=in:d=0.05,afade=t=out:st={N/FPS-1.3:.3f}:d=1.3,aresample=48000[a]','-map','[v]','-map','[a]','-c:v','libx264','-preset','medium','-crf','18','-maxrate','18M','-bufsize','27M','-profile:v','high','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',out],stdin=subprocess.PIPE)
for f in range(N):ff.stdin.write(frame(f).tobytes())
ff.stdin.close();ff.wait();print(out,N,'frames',N/FPS)
