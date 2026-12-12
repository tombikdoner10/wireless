import os
import numpy as np,miniaudio,sys
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","kaynak","muzik_orijinal")+os.sep
SR=44100
for fn,le in [('1. chapter.wav',15),('2. chapter.wav',30)]:
    d=miniaudio.decode(open(SRC+fn,'rb').read(),output_format=miniaudio.SampleFormat.FLOAT32,nchannels=2,sample_rate=SR)
    x=np.frombuffer(d.samples,dtype=np.float32).reshape(-1,2).mean(axis=1)
    h=int(.05*SR);env=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)])
    db=20*np.log10(env+1e-9)
    L=int(le/.05)
    print(fn,'start 0-1s:',np.round(db[:20]).astype(int).tolist())
    print('   end-1s..end:',np.round(db[L-20:L]).astype(int).tolist(),' after:',np.round(db[L:L+10]).astype(int).tolist())
    # onset/tempo: autocorrelation of onset envelope
    h2=int(.01*SR);e2=np.array([np.sqrt(np.mean(x[i:i+h2]**2)) for i in range(0,len(x)-h2,h2)]);on=np.maximum(0,np.diff(e2))
    ac=np.correlate(on-on.mean(),on-on.mean(),'full')[len(on)-1:];lags=np.arange(len(ac))*.01
    m=(lags>.3)&(lags<2.0);bp=lags[m][np.argmax(ac[m])];print('   beat period ~',round(bp,3),'s =',round(60/bp,1),'bpm')
    # best loop length near target: similarity of x[L:L+w] to x[0:w] (onset env)
    best=[]
    for Lc in range(int((le-2)/.01),int((le+2)/.01)):
        a=on[:300];b=on[Lc:Lc+300]
        if len(b)<300:continue
        best.append((np.dot(a,b)/(np.linalg.norm(a)*np.linalg.norm(b)+1e-9),Lc*.01))
    best.sort(reverse=True);print('   best loop lens:',[(round(s,3),round(l,2)) for s,l in best[:6]])
    sim_at=[s for s,l in best if abs(l-le)<.006];print('   sim at target',sim_at)
