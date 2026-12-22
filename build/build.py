import json, base64, re, os, sys
sys.path.insert(0,'.')
from script import S
HERE=os.path.dirname(os.path.abspath(__file__))
OUT=os.path.join(HERE,'..','TWW 2027 Kick-Off - Jaya Suria Prakash (ft. Muthusamy).html')
src=open('deck.src.html',encoding='utf-8').read()
aud=json.load(open('audio.json'))
KEEP={'coughs':'(coughs)','coughs loudly':'(coughs)','exhausted sigh':'(sighs)','sighs':'(sighs)','laughs':'(laughs)','laughs hysterically':'(laughs)','laughing':''}
def cap(t):
    t=re.sub(r'\[([^\]]+)\]',lambda m:KEEP.get(m.group(1),''),t)
    t=t.replace("'Muthusamy","“Muthusamy").replace("poster.'","poster.”").replace("portal.'","portal.”").replace("change!'","change!”").replace("'did you see the email?'","“did you see the email?”")
    return re.sub(r'\s+',' ',t).strip()
data={}
import difflib
vis=json.load(open('visemes.json',encoding='utf-8')); ph=json.load(open('phones.json'))
sys.path.insert(0,'genie3d'); from pack import genie_data
rd=lambda f:open(f,encoding='utf-8').read()
TOK=re.compile(r"[A-Za-z0-9'’]+")
def norm(w): return re.sub(r"[^a-z0-9]","",w.lower())
def word_times(c,rec,dur):
    toks=[norm(m.group()) for m in TOK.finditer(c)]
    rw=[norm(w[2]) for w in rec]
    tm=[None]*len(toks)
    sm=difflib.SequenceMatcher(None,toks,rw,autojunk=False)
    for a,b,n in sm.get_matching_blocks():
        for i in range(n): tm[a+i]=rec[b+i][0]
    # fill gaps by interpolating between matched neighbours
    known=[(i,t) for i,t in enumerate(tm) if t is not None]
    if not known: return [round(dur*i/max(1,len(toks)),2) for i in range(len(toks))]
    for i in range(len(tm)):
        if tm[i] is None:
            prev=max([k for k in known if k[0]<i],default=(-1,0.0),key=lambda k:k[0])
            nxt=min([k for k in known if k[0]>i],default=(len(tm),dur),key=lambda k:k[0])
            tm[i]=prev[1]+(nxt[1]-prev[1])*(i-prev[0])/(nxt[0]-prev[0])
    return [round(x,2) for x in tm]
for k,t in S:
    a=aud[k]; c=cap(t)
    data[k]={'d':a['d'],'e':a['e'],'a':a['a'],'c':c,'v':vis[k]['v'],'ph':ph[k],'wt':word_times(c,vis[k]['w'],a['d'])}
def b64(path,mime): return f"data:{mime};base64,"+base64.b64encode(open(path,'rb').read()).decode()
FONTDIR=r"C:/Users/cikle/Documents/ROG V2/Project TriangleWW/2026-12/Company Handbook V2 - 10122026/assets/fonts"
fonts=''.join(f"@font-face{{font-family:'Poppins';font-weight:{w};src:url({b64(os.path.join(FONTDIR,f'Poppins-{n}.ttf'),'font/ttf')}) format('truetype');font-display:block}}\n" for n,w in [('Light',300),('Regular',400),('Medium',500),('SemiBold',600),('Bold',700),('ExtraBold',800)])
P='<svg viewBox="0 0 24 24"'
ICONS={
'mega':P+'><path d="M3 10v4h3l5 4V6l-5 4H3zm13-2.5v9c1.9-.9 3.2-2.7 3.2-4.5S17.9 8.4 16 7.5z"/></svg>',
'shield':P+'><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3zm-1.2 13.6-3.4-3.4 1.4-1.4 2 2 4.8-4.8 1.4 1.4-6.2 6.2z"/></svg>',
'truck':P+'><path d="M2 5h12v10H2zM15 8h4l3 4v3h-7z"/><circle cx="6" cy="17.5" r="2.3"/><circle cx="18" cy="17.5" r="2.3"/></svg>',
'spark':P+'><path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4z"/></svg>',
'pen':P+'><path d="M3 17.2V21h3.8L18 9.8 14.2 6 3 17.2zM20.7 7.1a1 1 0 0 0 0-1.4l-2.4-2.4a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8 1.8-1.8z"/></svg>',
'ban':P+'><path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 0 1 4.3 1.5L6.5 16.3A7 7 0 0 1 12 5zm0 14a7 7 0 0 1-4.3-1.5l9.8-9.8A7 7 0 0 1 12 19z"/></svg>',
'check':P+'><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
'alert':P+'><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
'chat':P+'><path d="M4 3h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8l-5 4V4a1 1 0 0 1 1-1z"/></svg>',
'user':P+'><circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c0-4.6 3.8-7.3 8.5-7.3s8.5 2.7 8.5 7.3z"/></svg>',
'heart':P+'><path d="M12 21s-8.5-5.2-8.5-11.3A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8.5 2.7C20.5 15.8 12 21 12 21z"/></svg>',
'cal':P+'><path fill-rule="evenodd" d="M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2V2zM5 9v11h14V9H5zm2 2h4v4H7z"/></svg>',
'rocket':P+'><path fill-rule="evenodd" d="M12 1.5c3.3 2.2 5.2 6.2 5.2 10.4l-2.2 4.6H9l-2.2-4.6C6.8 7.7 8.7 3.7 12 1.5zM12 7.6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9.3 18h5.4L12 22.5z"/></svg>',
'clock':P+'><path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 4.5h2v5.9l4.2 2.5-1 1.7-5.2-3.1z"/></svg>',
'org':P+'><path d="M9 2h6v5h-2v3h6v4h2v6h-6v-6h2v-2H7v2h2v6H3v-6h2v-4h6V7H9z"/></svg>',
'trophy':P+'><path d="M6 3h12v3h3v3a4 4 0 0 1-4 4h-.4A6 6 0 0 1 13 16.9V19h4v2H7v-2h4v-2.1A6 6 0 0 1 7.4 13H7a4 4 0 0 1-4-4V6h3V3zm-1 5v1a2 2 0 0 0 1 1.7V8H5zm13 0v2.7A2 2 0 0 0 19 9V8h-1z"/></svg>',
}
APEX='<svg width="250" height="215" viewBox="0 0 260 220"><defs><linearGradient id="apg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2ee6d6"/><stop offset=".55" stop-color="#9b7bff"/><stop offset="1" stop-color="#ff5fa2"/></linearGradient></defs><path d="M130 8 L252 212 H188 L130 112 L72 212 H8 Z" fill="url(#apg)"/><path d="M98 170 H162 L148 146 H112 Z" fill="#fff"/><circle cx="130" cy="60" r="10" fill="#fff"/></svg>'
icon_html=lambda n: ICONS[n].replace('<svg','<svg style="width:50px;height:50px;fill:#0b0820"')
genie=open('genie.svg',encoding='utf-8').read()
_e=open('tww_emblem.svg',encoding='utf-8').read();EMBSYM=_e[_e.index('<g id="Layer_2"'):_e.rindex('</g>')+4].replace(' class="cls-1"',' fill-rule="evenodd"')
raw64=lambda path: base64.b64encode(open(path,'rb').read()).decode()
SFX={os.path.splitext(f)[0]:raw64(os.path.join('sfx',f)) for f in sorted(os.listdir('sfx')) if f.endswith('.mp3')}
MUSIC={k:raw64(os.path.join('music',k+'.mp3')) for k in ('genie',)}
out=(src.replace('/*@@FONTS@@*/',fonts)
 .replace('@@LOGO@@',b64('tww_logo.svg','image/svg+xml'))
 .replace('@@EMBLEM@@',b64('tww_emblem.svg','image/svg+xml'))
 .replace('@@FOOTER@@',b64('footer.svg','image/svg+xml'))
 .replace('@@GENIE@@',genie)
 .replace('@@EMBSYM@@',EMBSYM)
 .replace('/*@@GENIE3D@@*/','window.DECK_GENIE='+genie_data()+';\n'+rd('genie3d/genie3d.js'))
 .replace('/*@@RIG3D@@*/',rd('genie3d/rig3d.head.js')+rd('genie3d/rig3d.shared.js')+rd('genie3d/rig3d.body.js')+"\nmood('neutral');requestAnimationFrame(rig);\n")
 .replace('/*@@RIG2D@@*/',rd('rig.js'))
 .replace('/*@@WORLD@@*/',open('world.js',encoding='utf-8').read())
 .replace('/*@@SHOW@@*/',open('show.js',encoding='utf-8').read()+'\n'+rd('genie3d/emotions.js'))
 .replace('/*@@SHOWCSS@@*/',open('show.css',encoding='utf-8').read())
 .replace('@@IC_MEGA@@',icon_html('mega')).replace('@@IC_SHIELD@@',icon_html('shield')).replace('@@IC_TRUCK@@',icon_html('truck')).replace('@@IC_SPARK@@',icon_html('spark'))
 .replace('/*@@DATA@@*/','window.DECK_DATA='+json.dumps(data)+';\nwindow.DECK_ICONS='+json.dumps(ICONS)+';\nwindow.DECK_SFX='+json.dumps(SFX)+';\nwindow.DECK_MUSIC='+json.dumps(MUSIC)+';\nwindow.DECK_FR8='+json.dumps(b64('fr8labs.png','image/png'))+';\nwindow.DECK_MAP='+open('mymap.json').read()+';'))
assert '@@' not in out.replace('@@FONTS','').replace('@@DATA','').replace('@@RIG',''), re.findall(r'@@\w+@@',out)
open(OUT,'w',encoding='utf-8').write(out)
print('wrote',os.path.abspath(OUT),round(len(out)/1e6,1),'MB')
for k,_ in S: print(k,'|',data[k]['c'][:100].encode('ascii','replace').decode())
