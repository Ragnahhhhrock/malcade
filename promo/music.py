# Original 20s synthwave bed, 120bpm, A minor: Am F C G ... all synthesised here
import numpy as np, wave, sys
SR=48000;D=20.5;n=int(SR*D);L=np.zeros(n);R=np.zeros(n);rng=np.random.default_rng(7)
f=lambda m:440*2**((m-69)/12)
def add(s,t,g=1,pan=0):
    i=int(t*SR);k=min(len(s),n-i)
    if k<=0:return
    L[i:i+k]+=s[:k]*g*np.sqrt((1-pan)/2)*1.414;R[i:i+k]+=s[:k]*g*np.sqrt((1+pan)/2)*1.414
def T(d):return np.arange(int(d*SR))/SR
def saw(fr,t,k=24):
    y=np.zeros_like(t)
    for h in range(1,k):
        if fr*h>15000:break
        y+=np.sin(2*np.pi*fr*h*t)/h
    return y*.6
def lp(x,c):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/np.sqrt(1+(q/c)**6),len(x))
def hp(x,c):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*(q/c)**3/np.sqrt(1+(q/c)**6),len(x))
def kick():
    t=T(.32);return np.sin(2*np.pi*(46*t+34*(1-np.exp(-t*32))/32*4))*np.exp(-t*11)
def snare():
    t=T(.3);return hp(rng.normal(size=len(t)),900)*np.exp(-t*16)*.5+np.sin(2*np.pi*190*t)*np.exp(-t*26)*.5
def hat(d=.05):
    t=T(d*3);return hp(rng.normal(size=len(t)),7000)*np.exp(-t/d*2.2)*.35
bar=2.0;ch=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]];root=[33,29,36,31]
pump=np.ones(n)
for b in range(10):
    c=ch[b%4];r=root[b%4];t0=b*bar;last=b==9
    # pad
    t=T(bar*1.05 if not last else 2.4);e=np.minimum(1,t/.08)*np.minimum(1,(t[-1]-t)/.12) if not last else np.exp(-t*1.1)
    if last:c=[57,60,64,69];r=33
    for i,m in enumerate(c):
        for dt,p in((-.06,-.6),(.07,.6)):add(lp(saw(f(m+dt),t),1500 if b>1 else 900)*e,t0,.085,p)
    if last:
        add(lp(saw(f(33),t),500)*np.exp(-t*1.5),t0,.4);add(kick(),t0,.9);tt=T(2);add(hp(rng.normal(size=len(tt)),4000)*np.exp(-tt*2.6),t0,.13);break
    # bass eighths
    if b>=1:
        for k in range(8):
            t=T(.23);add(lp(saw(f(r+(12 if k%4==3 else 0)),t),650)*np.exp(-t*7)*np.minimum(1,t/.004),t0+k*.25,.42)
    # arp, square, sixteenths
    if b>=0:
        seq=[c[0]+12,c[1]+12,c[2]+12,c[0]+24,c[2]+12,c[1]+12]
        for k in range(16):
            m=seq[k%6];t=T(.2);s=np.sign(np.sin(2*np.pi*f(m)*t))*np.exp(-t*17);add(lp(s,3200 if b>1 else 1800),t0+k*.125,.1,.5*(-1)**k);add(lp(s,1500),t0+k*.125+.375,.035,-.6*(-1)**k)
    if b>=2:
        for k in range(4):
            add(kick(),t0+k*.5,.95);i=int((t0+k*.5)*SR);q=T(.3);pump[i:i+len(q)]=np.minimum(pump[i:i+len(q)],.45+.55*q/.3)
            add(hat(),t0+k*.5+.25,.5,.2)
        for k in(1,3):add(snare(),t0+k*.5,.55)
    # lead hook through the playing part and the finish
    if 2<=b<9:
        H=[(0,76),(.5,72),(.75,74),(1,76),(1.5,79)] if b%2==0 else [(0,77),(.5,76),(.75,72),(1,74),(1.5,71)]
        for a,m in H:
            t=T(.42);v=saw(f(m)*1,t+.0006*np.sin(2*np.pi*5.5*t));add(lp(v,2600)*np.exp(-t*5)*np.minimum(1,t/.006),t0+a,.11);add(lp(v,1800)*np.exp(-t*5),t0+a+.375,.04,.5)
# rise into 4s, then 16s
for at in(4,16):
    t=T(1.0);add(hp(rng.normal(size=len(t)),2500)*(t/1.0)**2.5,at-1,.1)
L*=pump*.35+.65;R*=pump*.35+.65
# effects: coin at the start, bumper pings with the pinball shot
def coin():
    t=T(.6);return np.where(t<.08,np.sin(2*np.pi*784*t),np.sin(2*np.pi*1568*t))*np.where(t<.08,1,np.exp(-(t-.08)*7))
add(lp(np.sign(coin())*abs(coin())**.5,6000),.15,.13)
def swell(t,d):return np.minimum(1,t/.12)*np.minimum(1,(d-t)/.15)
t=T(3);rev=70+55*(t/3)**.6+6*np.sin(2*np.pi*.8*t);add(lp(saw(1,np.cumsum(rev)/SR)+.5*saw(1,np.cumsum(rev*1.5)/SR),900)*swell(t,3),6,.13)
t=T(3);nz=rng.normal(size=len(t));add((lp(nz,900)*(.4+.6*np.minimum(1,t/.8))+.08*np.sin(2*np.pi*(1500*t+260*t*t/2)))*swell(t,3),11,.17)
for a,m in[(.2,88),(.45,91),(.55,88),(.95,93),(1.2,88),(1.3,95),(1.45,91),(1.7,96)]:
    t=T(.35);add((np.sin(2*np.pi*f(m)*t)+.4*np.sin(2*np.pi*f(m)*2.76*t))*np.exp(-t*13),9+a,.13,.5*np.sin(a*9))
m=max(abs(L).max(),abs(R).max());S=np.tanh(np.stack([L,R],1)/m*1.5)*.8
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((S*32767).astype('<i2').tobytes())
