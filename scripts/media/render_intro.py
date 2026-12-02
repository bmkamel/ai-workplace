#!/usr/bin/env python3
"""Reproducible bilingual motion-graphics introduction; original illustrations and score.
Requires Pillow with RAQM, DejaVu Sans, Noto Sans Arabic, FFmpeg/ffprobe.
No personal data, external assets, model API, or paid service."""
from PIL import Image, ImageDraw, ImageFont, features
from pathlib import Path
import math, tempfile, subprocess, wave, array, json
W,H,FPS=1280,720,24
DUR=8
OUT=Path("public/media")
NAVY=(6,17,34); GOLD=(238,198,112); WHITE=(246,247,249); MUTED=(173,195,215); TEAL=(74,212,190)
# All graphical panels are illustrations, not fabricated screenshots or real outcomes.
SCENES=[
("01 / Discover", "From learning to practice", "Experience a virtual workplace designed for professional development.", ["Learn", "Practice", "Reflect"], "01 / البداية", "من التعلّم إلى التطبيق", "استكشف بيئة عمل افتراضية مصممة لتطوير مهاراتك المهنية.", ["تعلّم","تدرّب","راجع"], "journey"),
("02 / Career readiness","Find your starting point","Explore skill assessments, interview practice and career guidance.",["Skills assessment","Interview practice","Career guidance"],"02 / الاستعداد المهني","حدّد نقطة انطلاقك","استكشف تقييم المهارات ومحاكاة المقابلات والتوجيه المهني.",["تقييم المهارات","المقابلات","التوجيه المهني"],"assessment"),
("03 / Virtual enterprise","Enter a virtual company","Explore departments, roles, tasks and business scenarios in a simulated workplace.",["Departments","Role-based tasks","Business scenarios"],"03 / الشركة الافتراضية","اعمل داخل شركة افتراضية","استكشف الإدارات والأدوار والمهام وسيناريوهات الأعمال في بيئة محاكاة.",["الإدارات","المهام الوظيفية","سيناريوهات الأعمال"],"enterprise"),
("04 / Digital workplace","Make work feel familiar","Practice professional communication, document workflows and daily responsibilities.",["Digital office","Communication","Documents & tasks"],"04 / المكتب الرقمي","تدرّب على تفاصيل العمل","مارس التواصل المهني وسير عمل المستندات والمسؤوليات اليومية.",["المكتب الرقمي","التواصل","المستندات والمهام"],"office"),
("05 / Finance & ERP","Understand business numbers","Explore accounting workflows, financial reports and enterprise-system training simulations.",["Accounting cycle","Financial reporting","ERP simulations"],"05 / المحاسبة والأنظمة","افهم لغة الأرقام","استكشف الدورة المحاسبية والتقارير المالية ومحاكيات أنظمة تخطيط الموارد.",["الدورة المحاسبية","التقارير المالية","محاكيات الأنظمة"],"finance"),
("06 / AI assistance","Learn with intelligent support","Use AI-powered guidance to explore concepts, tasks and decisions. Review its answers critically.",["AI assistance","Practice guidance","Decision support"],"06 / الذكاء الاصطناعي","تعلّم بدعم ذكي","استفد من الإرشاد الذكي لفهم المفاهيم والمهام والقرارات، وراجع الإجابات بعناية.",["المساعد الذكي","إرشاد التدريب","دعم القرارات"],"ai"),
("07 / Professional academies","Build your knowledge","Explore structured learning, accounting concepts and professional practice exercises.",["Learning pathways","Knowledge checks","Practical exercises"],"07 / الأكاديميات","طوّر معرفتك المهنية","استكشف مسارات التعلّم والمفاهيم المحاسبية والتمارين المهنية التطبيقية.",["مسارات التعلّم","اختبارات المعرفة","تمارين تطبيقية"],"learning"),
("08 / Growth","See how you develop","Track training progress and use feedback to identify what to practice next.",["Training progress","Feedback","Skill development"],"08 / التطور","تابع تطوّر مهاراتك","تابع تقدّمك في التدريب واستفد من الملاحظات لتحديد ما تحتاج إلى ممارسته.",["تقدّم التدريب","الملاحظات","تطوير المهارات"],"growth"),
("09 / Start exploring","Your next step starts here","Explore Career Simulation. Practice, learn and develop at your own pace.",["Explore the platform","careersimulation.org","Simulation is not employment."],"09 / ابدأ رحلتك","خطوتك المهنية التالية","استكشف المنصة وتدرّب وتعلّم وطوّر مهاراتك وفق وتيرتك.",["استكشف المنصة","careersimulation.org","المحاكاة ليست وظيفة فعلية."],"start"),
]
def run(args):
    subprocess.run(args,check=True,stdout=subprocess.DEVNULL)
def font(sz,bold=False,ar=False):
    if ar:
        p="/usr/share/fonts/truetype/noto/NotoSansArabic-"+("Bold" if bold else "Regular")+".ttf"
    else:
        p="/usr/share/fonts/truetype/dejavu/DejaVuSans"+("-Bold" if bold else "")+".ttf"
    return ImageFont.truetype(p,sz)
def txt(d,xy,t,sz=30,color=WHITE,bold=False,ar=False,anchor=None):
    # Domain and Latin numerals use LTR even on Arabic cards.
    rtl=ar and any("\u0600"<=c<="\u06ff" for c in t)
    d.text(xy,t,font=font(sz,bold,rtl),fill=color,anchor=anchor or ("ra" if ar else "la"),direction="rtl" if rtl else "ltr")
def wrap(d,t,sz,width,ar=False,bold=False):
    lines=[]; line=""
    f=font(sz,bold,ar)
    for word in t.split():
        cand=(line+" "+word).strip()
        if line and d.textlength(cand,font=f,direction="rtl" if ar else "ltr")>width:
            lines.append(line);line=word
        else:line=cand
    return lines+[line]
def box(d,coords,fill=(13,34,56),outline=(43,75,99),radius=22,width=2):
    d.rounded_rectangle(coords,radius,fill=fill,outline=outline,width=width)
def icon(d,x,y,kind,col=TEAL):
    # Simple original vector motifs, centered in a 68px square.
    if kind in ("assessment","learning","office"):
        d.rounded_rectangle((x-20,y-24,x+20,y+24),5,outline=col,width=4)
        for j in range(3):d.line((x-11,y-12+j*12,x+11,y-12+j*12),fill=col,width=3)
    elif kind=="enterprise":
        d.rectangle((x-22,y-24,x+22,y+24),outline=col,width=4)
        for j in range(3):
            for k in range(2):d.rectangle((x-12+k*17,y-15+j*14,x-5+k*17,y-8+j*14),fill=col)
    elif kind in ("finance","growth"):
        for j,h in enumerate([14,25,42]):d.rounded_rectangle((x-25+j*19,y+22-h,x-12+j*19,y+22),4,fill=col)
        d.line((x-25,y+23,x+26,y+23),fill=col,width=3)
    elif kind=="ai":
        for dx,dy in [(-23,-20),(23,-20),(-23,20),(23,20)]:
            d.line((x,y,x+dx,y+dy),fill=col,width=3);d.ellipse((x+dx-5,y+dy-5,x+dx+5,y+dy+5),fill=col)
        d.ellipse((x-9,y-9,x+9,y+9),fill=col)
    else:
        d.ellipse((x-24,y-24,x+24,y+24),outline=col,width=4)
        d.line((x-9,y,x-1,y+8,x+13,y-10),fill=col,width=4)
def background():
    im=Image.new("RGB",(W,H)); p=im.load()
    for y in range(H):
        for x in range(W):
            glow=max(0,1-math.hypot((x-950)/950,(y-250)/660))
            p[x,y]=(int(6+9*glow),int(17+22*glow),int(34+31*glow))
    return im
BG=background()
def slide(scene,i,ar):
    en_label,en_title,en_desc,en_items,ar_label,ar_title,ar_desc,ar_items,kind=scene
    label,title,desc,items=(ar_label.split(" / ",1)[1],ar_title,ar_desc,ar_items) if ar else (en_label,en_title,en_desc,en_items)
    im=BG.copy();d=ImageDraw.Draw(im)
    for x in range(40,W,48):d.line((x,106,x,618),fill=(15,32,51),width=1)
    for y in range(106,619,48):d.line((40,y,1240,y),fill=(15,32,51),width=1)
    d.rounded_rectangle((50,36,114,100),18,outline=GOLD,width=2)
    txt(d,(82,68),"BMK",20,GOLD,True,anchor="mm")
    txt(d,(132,42),"CAREER SIMULATION",23,WHITE,True)
    txt(d,(132,74),"LEARN  /  PRACTICE  /  DEVELOP",16,MUTED)
    txt(d,(1230,55),f"{i+1:02d} / {len(SCENES):02d}",24,GOLD,True,anchor="ra")
    d.line((50,113,1230,113),fill=(48,72,91),width=2)
    # Mirrored composition. Spacious, high-contrast typography for phones.
    tx=1220 if ar else 64; px=64 if ar else 706
    txt(d,(tx,146),label,26,GOLD,True,ar)
    y=200
    for line in wrap(d,title,51,560,ar,True):
        txt(d,(tx,y),line,51,WHITE,True,ar); y+=70
    y+=17
    for line in wrap(d,desc,31,560,ar):
        txt(d,(tx,y),line,31,MUTED,False,ar);y+=49
    # Illustrative product panel: module stack and visual motifs, not a screenshot.
    box(d,(px,147,px+510,594),fill=(10,26,44),outline=(56,91,110),radius=30)
    txt(d,(px+28 if not ar else px+482,175),"PLATFORM JOURNEY" if not ar else "رحلة داخل المنصة",23,GOLD,True,ar)
    d.line((px+28,215,px+482,215),fill=(46,76,96),width=2)
    for j,item in enumerate(items):
        yy=235+j*106
        box(d,(px+26,yy,px+484,yy+86),fill=(18,43,65),outline=(49,81,101),radius=15)
        ix=px+435 if ar else px+74
        icon(d,ix,yy+43,kind if j==0 else ("growth" if j==1 else "journey"),GOLD if j==0 else TEAL)
        lines=wrap(d,item,26,342,ar,True)
        for k,line in enumerate(lines):
            txt(d,(px+377 if ar else px+120,yy+18+k*31),line,26,WHITE,True,ar)
    txt(d,(px+28 if not ar else px+482,555),"ILLUSTRATIVE VISUAL" if not ar else "عرض توضيحي",17,MUTED,False,ar)
    # Gold progress indicator, with legible caveat throughout.
    d.line((64,635,1216,635),fill=(51,77,97),width=4)
    d.line((64,635,64+int(1152*(i+1)/len(SCENES)),635),fill=GOLD,width=5)
    txt(d,(64,656),"careersimulation.org",22,GOLD,True)
    txt(d,(1216,655),"Simulation is not employment or a job guarantee." if not ar else "المحاكاة ليست وظيفة فعلية ولا تضمن التوظيف.",21,MUTED,False,True,anchor="ra")
    return im
def score(path,duration):
    # Original, gentle ambient chord progression, no sampled music.
    rate=24000;data=array.array("h")
    chords=[(130.81,164.81,196.00),(110,130.81,164.81),(87.31,130.81,174.61),(98,146.83,196)]
    for n in range(rate*duration):
        t=n/rate; step=int(t/4)%4; local=t%4
        env=min(1,t/2,(duration-t)/2)
        fade=min(1,local/.55,(4-local)/.55)
        chord=sum(math.sin(2*math.pi*f*t)*0.025+math.sin(2*math.pi*2*f*t)*0.006 for f in chords[step])
        beat=t%0.5;f=chords[step][int(t*2)%3]*2
        pluck=math.sin(2*math.pi*f*t)*math.exp(-beat*9)*0.023
        data.append(int(max(-1,min(1,(chord*fade+pluck)*env))*32767))
    with wave.open(str(path),"wb") as w:w.setparams((1,2,rate,0,"NONE","not compressed"));w.writeframes(data.tobytes())
def main():
    assert features.check("raqm"),"Arabic RAQM shaping required"
    OUT.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        temp=Path(td); music=temp/"original-score.wav";score(music,len(SCENES)*DUR)
        for lang in ("en","ar"):
            parts=[]
            for i,s in enumerate(SCENES):
                im=slide(s,i,lang=="ar")
                png=temp/f"{lang}-{i}.png";im.save(png)
                if i==0: im.save(OUT/f"career-intro-{lang}.jpg",quality=92,optimize=True)
                out=temp/f"{lang}-{i}.mp4";parts.append(out)
                run(["ffmpeg","-hide_banner","-loglevel","error","-y","-loop","1","-i",str(png),"-vf",f"scale=2560:1440,zoompan=z='1+0.00008*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1280x720:fps={FPS},fade=t=in:st=0:d=0.32,fade=t=out:st={DUR-.32}:d=0.32","-t",str(DUR),"-an","-c:v","libx264","-pix_fmt","yuv420p","-preset","fast","-crf","23","-threads","2",str(out)])
            lst=temp/f"{lang}.txt";lst.write_text("".join("file '"+str(p)+"'\n" for p in parts))
            video=OUT/f"career-intro-{lang}.mp4"
            run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",str(lst),"-i",str(music),"-c:v","copy","-c:a","aac","-b:a","96k","-movflags","+faststart","-shortest",str(video)])
            probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(video)]))
            streams=probe["streams"]; v=next(s for s in streams if s["codec_type"]=="video"); a=next(s for s in streams if s["codec_type"]=="audio")
            assert v["codec_name"]=="h264" and v["pix_fmt"]=="yuv420p" and a["codec_name"]=="aac"
            assert abs(float(probe["format"]["duration"])-len(SCENES)*DUR)<1
            assert video.stat().st_size<12*1024*1024
            run(["ffmpeg","-v","error","-i",str(video),"-f","null","-"])
            print(lang,video.stat().st_size,probe["format"]["duration"],flush=True)
if __name__=="__main__":main()
