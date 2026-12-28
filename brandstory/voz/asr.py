import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
for f in sys.argv[1:]:
    s,_=m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32),language='es',word_timestamps=True,beam_size=5);W=[(w.word.strip(),round(w.start,2),round(w.end,2)) for q in s for w in q.words]
    json.dump(W,open(f+'.json','w'),ensure_ascii=False);print(f,W[-1][2]);print(' '.join(f'{a}[{b}]' for a,b,c in W))
