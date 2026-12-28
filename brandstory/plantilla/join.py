import subprocess,sys,numpy as np,wave
d=sys.argv[1];tempo=sys.argv[2];SR=24000;out=[]
gap=[.24,.2,.24,.22,.24,.24,.26,.36,.3,.55,.25,0]
for i in range(12):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'../voz/{d}/{i}.wav','-af',f'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,silenceremove=stop_periods=-1:stop_duration=0.36:stop_threshold=-42dB:stop_silence=0.3,loudnorm=I=-18:TP=-2,highpass=f=65,atempo={tempo}','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.int16).astype(float);n=min(200,len(a));a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n);print(i,round(len(a)/SR,2));out+=[a,np.zeros(int(gap[i]*SR))]
a=np.concatenate(out);w=wave.open('ep01/voz.wav','wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes(a.astype('<i2').tobytes());print('total',len(a)/SR)
