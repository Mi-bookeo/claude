import torch,soundfile as sf,time,os,sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base",device_map="cpu",dtype=torch.float32)
P=m.create_voice_clone_prompt(ref_audio='voz/t1.wav',ref_text="¿Cómo se arruina la empresa que inventó la cámara digital? En 1976, nueve de cada diez carretes vendidos en Estados Unidos eran de Kodak.")
J=[a.split(':') for a in sys.argv[1:]] or [(e,'') for e in('wd40','kleenex','ikea','netflix')]
for j in J:
    e=j[0];L=[l.split('|||')[-1].strip() for l in open(f'voz/{e}.txt') if l.strip()];idx=[int(x) for x in j[1].split(',')] if j[1] else range(len(L));seed=int(j[2]) if len(j)>2 else 100
    for i in idx:
        t=time.time();torch.manual_seed(seed+i);w,sr=m.generate_voice_clone(text=L[i],language="Spanish",voice_clone_prompt=P,max_new_tokens=230)
        sf.write(f'voz/{e}/{i}.wav',w[0],sr);print('OK',e,i,round(len(w[0])/sr,2),round(time.time()-t),flush=True)
print('FIN')
