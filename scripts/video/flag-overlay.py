"""Reference edit: the 2026-12-17 test video (flags in the hand, picture moved up, flag panel below).
The rules are in docs/video-edits.md. Copy this file per video and change the cues in the frame loop.
Usage: python3 flag-overlay.py <source video> <out.mp4> <dir of flag PNGs from raster-flags.mjs>
Needs ffmpeg, Pillow and numpy. Written for a 720x1280 source; scale the numbers for 1080x1920."""
import subprocess, sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC=sys.argv[1]; OUT=sys.argv[2]; FLAGS=sys.argv[3]
W,H,FPS=720,1280,30
def card(code,w):
    f=Image.open(f'{FLAGS}/{code}.png').convert('RGBA'); h=round(w*f.height/f.width)
    f=f.resize((w,h),Image.LANCZOS)
    m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),10,fill=255)
    f.putalpha(m)
    ImageDraw.Draw(f).rounded_rectangle((0,0,w-1,h-1),10,outline=(255,255,255,235),width=3)
    pad=28; c=Image.new('RGBA',(w+2*pad,h+2*pad),(0,0,0,0))
    sh=Image.new('RGBA',c.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((pad,pad+8,pad+w,pad+h+8),10,fill=(0,0,0,150))
    c=Image.alpha_composite(c,sh.filter(ImageFilter.GaussianBlur(10))); c.alpha_composite(f,(pad,pad)); return c
DK,IS,RU,AU=card('dk',200),card('is',230),card('ru',330),card('au',330)
cl=lambda x:max(0.0,min(1.0,x))
def back(x): x=cl(x); c=1.70158; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def eio(x): x=cl(x); return x*x*(3-2*x)
def put(dst,img,cx,cy,sx=1,sy=1,a=1):
    if a<=0.01 or sx<=0.02 or sy<=0.02: return
    im=img if (sx==1 and sy==1) else img.resize((max(1,round(img.width*sx)),max(1,round(img.height*sy))),Image.BILINEAR)
    if a<1: im=im.copy(); im.putalpha(im.getchannel('A').point(lambda v:int(v*a)))
    dst.alpha_composite(im,(round(cx-im.width/2),round(cy-im.height/2))) if 0<=round(cx-im.width/2) and 0<=round(cy-im.height/2) and round(cx+im.width/2)<=W and round(cy+im.height/2)<=H else dst.paste(im,(round(cx-im.width/2),round(cy-im.height/2)),im)
SHIFT=300
panel=Image.new('RGBA',(W,SHIFT),(10,13,22,255))
pd=ImageDraw.Draw(panel)
for y in range(SHIFT): pd.line((0,y,W,y),fill=(10+int(8*(1-y/SHIFT)),13+int(9*(1-y/SHIFT)),22+int(14*(1-y/SHIFT)),255))
pd.line((0,0,W,0),fill=(255,255,255,70),width=2)
dec=subprocess.Popen(['ffmpeg','-v','error','-i',SRC,'-f','rawvideo','-pix_fmt','rgba','-r',str(FPS),'-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',SRC,'-map','0:v','-map','1:a','-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',OUT],stdin=subprocess.PIPE)
n=0
while True:
    buf=dec.stdout.read(W*H*4)
    if len(buf)<W*H*4: break
    t=n/FPS; n+=1
    src=Image.frombuffer('RGBA',(W,H),buf,'raw','RGBA',0,1)
    s=round(SHIFT*eio((t-18.2)/0.7))
    if s:
        fr=Image.new('RGBA',(W,H)); fr.paste(src,(0,-s)); fr.paste(panel,(0,H-s))
    else: fr=src.copy()
    bob=4*math.sin(t*2.6)
    # Denmark in the open hand 5.5 -> swiped off at 10.0
    if 5.5<=t<10.5:
        k=back((t-5.5)/0.35); o=eio((t-10.0)/0.3)
        put(fr,DK,455+420*o*o,690+bob-40*o,k,k,1-o)
    # Iceland over cupped hands 12.4 -> squeezed shut by the clap at 15.2
    if 12.4<=t<15.5:
        k=back((t-12.4)/0.35); o=eio((t-15.2)/0.22)
        put(fr,IS,320,690+bob+60*o,k*(1-o),k*(1-0.3*o),1-0.5*o)
    # Russia below him 22.4 -> swiped away 28.3, Australia in 30.9
    py=H-SHIFT/2+2
    if 22.4<=t<29.0:
        k=back((t-22.4)/0.4); o=cl((t-28.3)/0.45); o=o*o
        put(fr,RU,360+760*o,py,k,k,1)
    if t>=30.9:
        i=1-back((t-30.9)/0.5)
        put(fr,AU,360-640*i,py)
    enc.stdin.write(fr.tobytes())
enc.stdin.close(); enc.wait(); print('frames',n)
