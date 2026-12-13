"""String Theory digital ambient media. Original music, motion preview score and sonic accents."""
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io.wavfile import write
sr=48000
N=sr*24
R=np.random.default_rng(86128)
pi=np.pi
tau=2*pi
def time(d):return np.arange(round(d*sr))/sr
def sine(x):return np.sin(x*tau)
def env(t,a=.004,d=1,r=.035):return (1-np.exp(-t/a))*np.exp(-t/d)*np.clip((t[-1]-t)/r,0,1)
def hz(n):return 440*2**((n-69)/12)
def filt(y,f,mode='low',n=2):return sosfilt(butter(n,f,mode,fs=sr,output='sos'),y,axis=0)
def noise(t,lo=3000,hi=13000):
 y=filt(R.standard_normal(len(t)),[lo,hi],'bandpass')
 return y/np.std(y)
def blank():return np.zeros((N,2))
drums=blank(); fx=blank(); synth=blank(); bass=blank();verb=blank();delay=blank()
def put(bus,start,y,gain,pan=0,space=0,echo=0):
 j=round(start*sr)
 if j>=N:return
 if j<0:y=y[-j:];j=0
 if y.ndim==1:y=y[:,None]
 pan=np.broadcast_to(np.array(pan),(len(y),))
 yy=gain*y*np.column_stack((np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)))
 end=min(N,j+len(y))
 bus[j:end]+=yy[:end-j]
 if space:verb[j:end]+=yy[:end-j]*space
 if echo:delay[j:end]+=yy[:end-j]*echo
def kick(t0,g=.94):
 t=time(.39)
 ph=50*t+3.35*(1-np.exp(-t*31))+1.02*(1-np.exp(-t*416))
 y=np.tanh(1.58*(sine(ph)+.11*sine(ph*2.03))*env(t,.00058,.109,.07))
 y+=.17*noise(t,520,6400)*env(t,.0003,.004)
 put(drums,t0,y,g)
def snap(t0,g=.45):
 t=time(.26)
 for a,pan in [(0,-.22),(.009,.35),(.018,-.15),(.021,.18)]:
  sh=noise(t,850,8800)*.43+noise(t,840,1880)*.53
  y=sh*env(t,.00015,.008 if a<.018 else .038)
  put(drums,t0+a,y,g*.73,pan,.26)
 put(drums,t0+.007,sine(t*199+1.1*(1-np.exp(-t*91)))*env(t,.0003,.039),g*.68,0,.2)
def hat(t0,g=.10,pan=0,tail=.028):
 t=time(.24)
 n=noise(t,6100,16600)+.27*sine(9217*t)*sine(3164*t)
 put(drums,t0,n*env(t,.00017,tail),g,pan,.14)
def basshit(t0,n,d,g=.58,slide=.04):
 t=time(d)
 x=hz(n)*(t+slide*.014*(1-np.exp(-t/.014)))
 bright=np.exp(-t/.09)
 y=sine(x)+.38*sine(2*x-.05)+.18*sine(3*x)*(.58+bright)+.14*sine(4*x+.1)*bright+.065*sine(5*x)*bright
 y=np.tanh(y*1.14)*env(t,.004,1.22,.055)
 put(bass,t0,y,g)
def keys(t0,n,d,g,pan=0,space=.25,echo=.12,sharpness=1):
 t=time(d)
 freq=hz(n)
 x=freq*t+.03*np.exp(-t*55)
 hammer=sine(x*2.003)*np.exp(-t/.054)*sharpness
 y=(sine(x+.25*hammer)+.35*sine(x*2.001+.02*hammer)*np.exp(-t/.16)+.14*sine(x*3.002)*np.exp(-t/.13))
 y+=.06*sine(x*5.005)*np.exp(-t/.073)+.024*noise(t,3000,9000)*np.exp(-t/.025)
 y*=env(t,.0025,.26,.08)
 put(synth,t0,y,g,pan,space,echo)
def chords(t0,notes,d,g=.15,fast=False):
 t=time(d)
 for j,n in enumerate(notes):
  pad=t+.00022*sine(.7*t+j*.22)
  e=env(t,.018 if fast else .052,1.55,.135)
  for k in [-1,1]:
   x=pad*hz(n)*(1+k*.0023)+R.random()
   snd=sine(x)+.30*sine(x*2+.1)+.13*sine(x*3+.12)+.081*sine(x*4)+.041*sine(x*6)
   snd+=sum(.038*sine(x*i)*np.exp(-t*8) for i in [5,7,8,9,10,11,12])
   put(synth,t0+j*.004,snd*e,g*.68,k*.63,.37,.04)
def sweep(t0,d,g=.23,up=True,pan=.6,glass=0):
 t=time(d);f=t/d;u=f if up else 1-f
 sound=noise(t,180,720)*.72+noise(t,790,3210)*.28+noise(t,4400,12500)*(.12+.34*u)
 peak=.795 if up else .12
 e=np.exp(-((f-peak)/np.where(f<peak,.39 if up else .115,.154 if up else .36))**2)*np.sin(pi*f)**.62
 tonal=sine(np.cumsum(89+u**3*560)/sr)+.34*sine(np.cumsum(178+u**3*1200)/sr)
 sig=filt((sound+glass*tonal)*e,11500)
 put(fx,t0,sig,g,pan*(f*2-1),.27)
def tap(t0,g=1,pan=.08,pitch=1):
 t=time(.095)
 y=noise(t,930,11440)*env(t,.00017,.0035)*.65
 for fi,c,du in [(754,.6,.009),(1462,.38,.005),(2519,.225,.018),(3680,.19,.004)]:
  y+=c*sine(fi*t*pitch)*env(t,.0001,du)
 put(fx,t0,y,g,pan,.14)
def pip(t0,midi,g=.4,pan=.15):
 t=time(.23)
 x=t*hz(midi)
 y=sine(x+.14*(1-np.exp(-t*56)))+.16*sine(2.01*x)*np.exp(-t/.04)
 put(fx,t0,y*env(t,.0037,.04),g,pan,.19,.055)
def bell(t0,n,amp,pan):
 t=time(1.34);x=t*hz(n)
 snd=sine(x+.035*sine(x*2.0)*np.exp(-t*12))*.80+.24*sine(x*2.002)*np.exp(-t*7)+.17*sine(x*3.003)*np.exp(-t*8)+.12*sine(x*4.005)*np.exp(-t*20)
 put(synth,t0,snd*env(t,.0027,.31,.18),amp,pan,.42,.19)
D=[50,57,61,64,66]
Bm=[47,54,57,61,62]
G=[43,50,54,57,59]
A=[45,52,57,59,62]
# A quiet score built to the three cuts, then the campaign interaction.
onsets=[]
for j,(ch,root,notes) in enumerate([
 (D,38,[74,81,78,73]), (Bm,35,[73,69,78,74]),
 (G,31,[71,74,76,81]), (A,33,[73,76,69,71]),
 (D,38,[74,78,81,86]), (G,31,[83,81,74,78]),
 (Bm,35,[81,74,78,73]),(D,38,[74,81,78,86])
]):
 st=3*j
 chords(st,ch,3,.119)
 if j!=4:chords(st+1.5,[n+12 for n in ch[2:]],1.48,.04)
 basshit(st,root,2.4 if j in [4,7] else 1.22,.36)
 if j not in [4,7]:
  basshit(st+1.5,root,.608,.39)
  basshit(st+2.25,root+7,.63,.32)
 for k,n in enumerate(notes):
  off=[0,.375,.56,1.5][k] if j<4 else [0,.19,.375,.75][k]
  if j not in [4,7]:keys(st+off,n,1.23,[.235,.154,.153,.19][k],[-.3,.15,.25,.1][k],.67,.28,.65)
  else:bell(st+off,n,.19-k*.022,-.37+k*.23)
 if j not in (4,7):
  for off,g in [(0,.83),(.375,.24),(1.5,.62),(2.125,.61),(2.62,.34)]:
   kick(st+off,g);onsets.append(st+off)
  for off in [.75,2.25]:
   snap(st+off,.164)
  for k in [1,3,5,7,9,11,13,14,15]:
   hat(st+k*.1875,.058 if k%4==1 else .039,.43*(-1)**(k//2),.031)
 else:kick(st,.68);onsets.append(st)
 if j<3:
  sweep(st+1.47,.85,.224,True,(-1)**j*.87,.34)
  sweep(st+2.13,.715,.173,False,(-1)**j*-.73,.27)
  tap(st+2.135,.29,.26,1+j*.19)
  bell(st+2.18,notes[1]+12,.123,-.33)
for j,at in enumerate([11.14,13.55,17.41,19.93,22.3]):
 sweep(at-.48,.63,.124,True,(-1)**j*.57,.115)
 tap(at,.12,.1,1.25)
for k in range(10):tap(14.45+k*.071,.062,.05,1+.16*R.random())
kick(22.53,.54)
chords(22.5,[50,57,62,64,66],1.48,.115,True)
bell(22.52,74,.21,-.21)
bell(22.67,81,.16,.22)
# Reflections and a stereo tempo delay
for i in range(1,4):
 n=round(sr*.1875*i)
 synth[n:]+=filt(delay[:-n,::(-1)**i],4000*.72**(i-1))*.5**(i-1)
ir_t=time(1.7)
for ch in (0,1):
 ir=R.normal(0,1,len(ir_t))*np.exp(-ir_t*4.4)*np.clip((ir_t-.018)/.04,0,1)
 ir=filt(ir,[200,7800],'band',2)
 ir/=np.linalg.norm(ir)
 synth[:,ch]+=fftconvolve(verb[:,ch],ir,mode='full')[:N]*.67
tm=time(24)
sc=np.ones(N)
for tick in onsets:
 x=tm-tick
 sc=np.minimum(sc,1-.63*np.exp(-np.maximum(x,0)*14)*np.clip((x+.012)/.012,0,1))
music=drums*.91+fx*.93+synth*sc[:,None]**.58+bass*sc[:,None]
music=filt(music,27,'high',2)
music*=np.clip((24-tm[:,None])/.66,0,1)**1.35
music=np.tanh(music*.807)*.89
write('/tmp/score.wav',sr,np.int16(np.clip(music,-1,1)*32765))
