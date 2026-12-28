import torch,soundfile as sf,time,sys,os
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base",device_map="cpu",dtype=torch.float32)
P=m.create_voice_clone_prompt(ref_audio='voz/t1.wav',ref_text="¿Cómo se arruina la empresa que inventó la cámara digital? En 1976, nueve de cada diez carretes vendidos en Estados Unidos eran de Kodak.")
L=[l.strip() for l in open('voz/guion01.txt') if l.strip()]
d=sys.argv[1];seed=int(sys.argv[2]);which=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(len(L));os.makedirs('voz/'+d,exist_ok=True)
for i in which:
    t=time.time();torch.manual_seed(seed+i)
    w,sr=m.generate_voice_clone(text=L[i],language="Spanish",voice_clone_prompt=P,max_new_tokens=260)
    sf.write(f'voz/{d}/{i}.wav',w[0],sr);print('OK',i,round(len(w[0])/sr,2),round(time.time()-t),flush=True)
print('FIN')
