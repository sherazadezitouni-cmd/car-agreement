# Usage (Mac et Windows) : node scripts/py.mjs out/relecture-prep.py "<vidéo.mp4>" <dossier>
# Extrait une image toutes les 0,5 s de la vidéo et fait des planches par tranche de ~22 s (avec l'heure de chaque image).
import subprocess, sys, os, glob
from PIL import Image, ImageDraw
video=sys.argv[1]; out=sys.argv[2]
os.makedirs(out+'/img',exist_ok=True)
for f in glob.glob(out+'/img/*.jpg')+glob.glob(out+'/planche-*.jpg'): os.remove(f)
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-i',video,'-vf','fps=2,scale=432:768','-q:v','4',out+'/img/%04d.jpg'],check=True)
fs=sorted(glob.glob(out+'/img/*.jpg'))
seg=44  # 22 s par planche
for k in range(0,len(fs),seg):
    part=fs[k:k+seg]; cols=11; rows=(len(part)+cols-1)//cols
    w,h=216,384
    S=Image.new('RGB',(cols*w,rows*(h+18)),'white'); d=ImageDraw.Draw(S)
    for i,f in enumerate(part):
        t=(k+i)*0.5
        x=(i%cols)*w; y=(i//cols)*(h+18)
        S.paste(Image.open(f).resize((w,h)),(x,y+18)); d.text((x+3,y+3),f"{int(t//60)}:{t%60:04.1f}",fill='black')
    S.save(f"{out}/planche-{k//seg+1}.jpg",quality=82)
print(len(fs),'images')
