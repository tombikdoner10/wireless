import os
import numpy as np,miniaudio
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","kaynak","muzik_orijinal")+os.sep;SR=44100
def load(fn):
    d=miniaudio.decode(open(SRC+fn,'rb').read(),output_format=miniaudio.SampleFormat.FLOAT32,nchannels=2,sample_rate=SR)
    return np.frombuffer(d.samples,dtype=np.float32).reshape(-1,2).astype(np.float64)
for fn,beats in [('1. chapter.wav',32),('2. chapter.wav',64),('ana menü ve hikaye müziği.wav',None),('4. chapter.wav',None),('3. chapter.mp3',None),('final chapter müziği.mp3',None)]:
    x=load(fn);m=x.mean(axis=1)
    h=int(.005*SR);e=np.sqrt(np.convolve(m**2,np.ones(h)/h,'same'))[::h//1]  # 5ms env
    env=e;db=20*np.log10(env+1e-9)
    # where does music end (last time env > -40 dB)
    act=np.where(db>-45)[0];endt=act[-1]*h/SR if len(act) else 0
    on=np.maximum(0,np.diff(env));
    def ac_at(lag_s):
        L=int(round(lag_s*SR/h));a=on[:len(on)-L];b=on[L:];return np.dot(a-a.mean(),b-b.mean())/(np.linalg.norm(a-a.mean())*np.linalg.norm(b-b.mean())+1e-9)
    # fine tempo around 0.46*8 (2 bars)
    cands=np.arange(3.6,3.76,.0005);sc=[ac_at(c) for c in cands];bp2=cands[int(np.argmax(sc))]
    bpm=60/(bp2/8)
    print(fn,'dur',round(len(m)/SR,2),'music ends ~',round(endt,2),'s  bpm~',round(bpm,2),' 2bar',round(bp2,4),'score',round(max(sc),3))
