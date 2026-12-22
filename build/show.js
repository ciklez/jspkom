/* ===================== GENIE SHOW v3 =====================
   - every line is a seekable clip: ←/→ jump to sentence starts, even mid-show
   - ElevenLabs sound effects + two original music tracks (ducked under the voice)
   - themed animated backdrops, glass cards, kinetic titles, keyword pops        */
const NS='http://www.w3.org/2000/svg';

/* ---------- audio: ElevenLabs sound effects ---------- */
let AC=null,master=null;const SFXB={};
function b64buf(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;}
function ac(){
 if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.38;master.connect(AC.destination);
  const S=window.DECK_SFX||{};for(const k in S)AC.decodeAudioData(b64buf(S[k])).then(b=>{SFXB[k]=b;},()=>{});}catch(e){}}
 if(AC&&AC.state==='suspended')AC.resume();
 return AC;}
/* [start offset (s) to skip silence, gain] per effect */
const SFXCFG={pop:[.05,.42],whoosh:[.08,.4],sparkle:[.2,4.5],boom:[.15,.95],poof:[0,.75],tvoff:[.12,1.3],drumroll:[0,.7],ding:[0,.5],stamp:[.86,.85],snap:[.03,2],appear:[.12,.75],buzz:[0,.38]};
let QUIET=false,quietUntil=0,lastPop=0;
function quiet(){return QUIET||performance.now()<quietUntil;}
function sfx(type){if(quiet()||!AC)return;const b=SFXB[type];if(!b)return;const n=performance.now();
 if(type==='pop'){if(n-lastPop<85)return;lastPop=n;}
 try{const s=AC.createBufferSource();s.buffer=b;if(type==='pop'||type==='whoosh')s.playbackRate.value=.88+Math.random()*.28;
  const c=SFXCFG[type]||[0,.6],g=AC.createGain();g.gain.value=c[1];s.connect(g);g.connect(master);SFXON.add(s);s.onended=()=>SFXON.delete(s);s.start(0,c[0]);}catch(e){}}
const SFXON=new Set();function stopSfx(){SFXON.forEach(s=>{try{s.stop();}catch(e){}});SFXON.clear();}

/* ---------- music: 'jaya' (calm, under Jaya's slides) and 'genie' (after he appears) ---------- */
const MUS={on:true};const MV=.3;   // genie track level (ducks to 30% of this while he talks)
for(const k of['jaya','genie']){const src=(window.DECK_MUSIC||{})[k];if(!src)continue;const a=new Audio('data:audio/mpeg;base64,'+src);a.loop=true;a.volume=0;a.preload='auto';MUS[k]={a,want:0,v:0,rate:1};}
function music(k,lvl,rate=1,restart=false){const m=MUS[k];if(!m)return;if(restart&&m.v<.02){try{m.a.currentTime=0;}catch(e){}}m.want=lvl;m.rate=rate;}
let lastMT=performance.now();
function musicTick(){const now=performance.now(),dt=Math.min(.1,(now-lastMT)/1000);lastMT=now;const speaking=!!(curAudio&&!curAudio.paused);
 for(const k of['jaya','genie']){const m=MUS[k];if(!m)continue;let t=(MUS.on&&!paused)?m.want:0;if(k==='genie'&&speaking)t*=.3;
  m.v+=(t-m.v)*Math.min(1,dt*m.rate*2);if(t===0&&m.v<.006)m.v=0;
  if(m.v===0){if(!m.a.paused)m.a.pause();}else if(m.a.paused){m.a.play().catch(()=>{});}
  m.a.volume=Math.max(0,Math.min(1,m.v));}}

/* ---------- fx ---------- */
const FX=$('#fx');
function burst(x,y,n=26,cols=['#ffc83d','#2ee6d6','#9b7bff','#ff5fa2','#fff'],spread=260){if(quiet())return;for(let i=0;i<n;i++){const c=document.createElementNS(NS,'circle');const a=Math.random()*Math.PI*2,d=spread*(.4+Math.random()*.8),r=3+Math.random()*7;
 c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',r);c.setAttribute('fill',cols[i%cols.length]);FX.appendChild(c);
 c.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+60}px)`,opacity:0}],{duration:900+Math.random()*700,easing:'cubic-bezier(.1,.8,.3,1)'}).onfinish=()=>c.remove();}}
function smoke(x,y,n=14,col='#b9a8ff'){if(quiet())return;if(GN.ok){for(let i=0;i<n;i++)WISP.push({x:x+(Math.random()-.5)*110,y:y+(Math.random()-.5)*60,vx:(Math.random()-.5)*190,vy:-60-Math.random()*130,life:-Math.random()*.12,max:1+Math.random()*.9,size:34+Math.random()*40,grow:70,a:.5});return;}for(let i=0;i<n;i++){const c=document.createElementNS(NS,'circle');const r=30+Math.random()*50;c.setAttribute('cx',x+(Math.random()-.5)*80);c.setAttribute('cy',y+(Math.random()-.5)*40);c.setAttribute('r',r);c.setAttribute('fill',col);c.setAttribute('opacity','.0');FX.appendChild(c);
 c.animate([{opacity:.0,transform:'scale(.3)'},{opacity:.55,transform:'scale(1)',offset:.25},{opacity:0,transform:`translate(${(Math.random()-.5)*200}px,${-120-Math.random()*200}px) scale(1.8)`}],{duration:1400+Math.random()*900,easing:'ease-out',fill:'forwards'}).onfinish=()=>c.remove();}}
function flash(o=.9,d=500){if(quiet())return;W3.pulse(1.6);$('#flash').animate([{opacity:o},{opacity:0}],{duration:d,easing:'ease-out'});}
function confetti(n=120){if(quiet())return;for(let i=0;i<n;i++){const r=document.createElementNS(NS,'rect');const x=-200+Math.random()*2320;r.setAttribute('x',x);r.setAttribute('y',-30);r.setAttribute('width',10+Math.random()*10);r.setAttribute('height',6+Math.random()*8);r.setAttribute('fill',['#ffc83d','#2ee6d6','#9b7bff','#ff3b2f','#fff','#ff5fa2'][i%6]);FX.appendChild(r);
 r.animate([{transform:'translate(0,0) rotate(0)'},{transform:`translate(${(Math.random()-.5)*300}px,${1200}px) rotate(${Math.random()*900}deg)`}],{duration:2200+Math.random()*2200,delay:Math.random()*600,easing:'cubic-bezier(.3,.2,.6,1)',fill:'forwards'}).onfinish=()=>r.remove();}}
function fireworks(n=5){if(quiet())return;for(let i=0;i<n;i++)later(i*360,()=>{const x=200+Math.random()*1000,y=200+Math.random()*380;burst(x,y,44,undefined,300);sparkleAt(x,y);sfx('pop');});}
function hearts(n=14){if(quiet())return;for(let i=0;i<n;i++)later(i*90,()=>{const h=el(`<div class="heart">${['💚','💙','💛','💜','🧡'][i%5]}</div>`);h.style.left=(150+Math.random()*1000)+'px';h.style.top='980px';$('#gsafe').appendChild(h);
 h.animate([{transform:'translateY(0) scale(.6)',opacity:0},{opacity:1,offset:.15},{transform:`translate(${(Math.random()-.5)*160}px,-${520+Math.random()*300}px) scale(1.2)`,opacity:0}],{duration:2600+Math.random()*1200,easing:'cubic-bezier(.2,.6,.4,1)'}).onfinish=()=>h.remove();});}
/* a giant word that punches in over the slide, in content coordinates */
function kw(txt,o={}){if(quiet())return;W3.pulse(1.3);const e=el(`<div class="kwpop" style="left:${90+(o.x??635)}px;top:${150+(o.y??400)}px;font-size:${o.size||200}px">${txt}</div>`);$('#gsafe').appendChild(e);setTimeout(()=>e.remove(),1700);}
/* sparkle trail from the genie's hand across the stage (scene changes) */
function swirl(){if(quiet())return;const f=fingertip('L'),tx=380,ty=520;for(let i=0;i<34;i++){const t=i/33;const cx=f.x+(tx-f.x)*t,cy=f.y+(ty-f.y)*t-Math.sin(t*Math.PI)*260;
 const s=document.createElementNS(NS,'circle');s.setAttribute('cx',cx);s.setAttribute('cy',cy);s.setAttribute('r',2+Math.random()*5);s.setAttribute('fill',['#ffe27a','#fff','#c9b8ff','#2ee6d6'][i%4]);s.style.transformBox='fill-box';s.style.transformOrigin='center';FX.appendChild(s);
 s.animate([{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.5)',offset:.3},{opacity:0,transform:`translate(${(Math.random()-.5)*60}px,${30+Math.random()*60}px) scale(.3)`}],{duration:900,delay:i*14,easing:'ease-out',fill:'both'}).onfinish=()=>s.remove();}}
/* timing helpers that respect seeking: instant while fast-forwarding, dropped if the user jumped away */
function later(ms,fn){const ep=EPOCH;if(quiet()||!ms){try{fn()}catch(e){console.error(e)}return;}setTimeout(()=>{if(ep===EPOCH)try{fn()}catch(e){console.error(e)}},ms);}
function stag(arr,ms,fn){arr.forEach((x,i)=>later(i*ms,()=>fn(x,i)));}
function show(e){if(!e)return;e.style.opacity=1;e.classList.remove('pop','lit');void e.offsetWidth;e.classList.add('pop');if(e.classList.contains('gcard'))e.classList.add('lit');W3.pulse(.55);sfx('pop');}
function finishAll(){try{frame.getAnimations({subtree:true}).forEach(a=>{const t=a.effect&&a.effect.getComputedTiming&&a.effect.getComputedTiming();if(t&&isFinite(t.endTime)){try{a.finish()}catch(e){}}});}catch(e){}}

/* ---------- clock, timer, captions ---------- */
const CLK={base:0,run:false,acc:0};
function clkNow(){return CLK.acc+(CLK.run?(performance.now()-CLK.base)/1000:0);}
function clkStart(){CLK.base=performance.now();CLK.run=true;}
function clkPause(){if(!CLK.run)return;CLK.acc=clkNow();CLK.run=false;}
function clkResume(){if(CLK.run)return;CLK.base=performance.now();CLK.run=true;}
let T0=null;const TOTAL=480,CLOSE_AT=465;
function tick(){if(T0!==null){const left=Math.max(0,Math.min(TOTAL,TOTAL-(clkNow()-T0)));const m=Math.floor(left/60),s=Math.floor(left%60);$('#tval').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');$('#timer').classList.toggle('warn',left<=60);}
 musicTick();try{W3.frame();hudTick();}catch(e){if(!tick.err){tick.err=1;console.error(e);}}requestAnimationFrame(tick);}
requestAnimationFrame(tick);
let paused=false,capsOn=true;
let KAR=null;
function caption(txt,id,i0){const c=$('#cap');KAR=null;if(!txt||!capsOn){c.classList.remove('on');return;}
 c.innerHTML='<i class="vu"><u></u><u></u><u></u><u></u><u></u></i>';const sp=document.createElement('span');c.appendChild(sp);
 if(id==null)sp.textContent=txt;else{KAR=[];let at=0,m;const re=/\S+/g,T=toks(id),W=DATA[id].wt||[];while((m=re.exec(txt))){if(m.index>at)sp.appendChild(document.createTextNode(txt.slice(at,m.index)));const e=document.createElement('b');e.textContent=m[0];sp.appendChild(e);at=m.index+m[0].length;
  const k=T.findIndex(x=>x>=i0+m.index&&x<i0+at);KAR.push({e,t:k<0?(KAR.length?KAR[KAR.length-1].t:0):W[k]});}}
 c.classList.add('on');}
function karTick(t){if(!KAR)return;let k=-1;while(k+1<KAR.length&&KAR[k+1].t<=t+.04)k++;if(KAR.k===k)return;KAR.k=k;KAR.forEach((w,i)=>w.e.className=i<k?'sp':i===k?'sp now':'');}
/* heads-up display: section progress, where in the world we are, voice meter */
const SECT=[['Marketing',['b0','b1','b2']],['SSHE',['c1','c2','c2b','c3','c4']],['Fr8labs',['d1','d2','d3']],['APEX',['e0','e1','e2','e2b','e3','e4','e5','e6','e7','e8','e9']],['Finale',['f1','f2','g1','g2']]];
$('#hnav').innerHTML=SECT.map(s=>`<span><b>${s[0]}</b><i><u></u></i></span>`).join('');let hudN=0;
W3.onloc=n=>{const e=$('#hloc');$('b',e).textContent=n;e.classList.remove('in');void e.offsetWidth;e.classList.add('in');};
function hudTick(){if(!genieMode)return;const vu=$('#cap .vu');if(vu&&W3.ok){const v=W3.voice;[...vu.children].forEach((u,i)=>u.style.transform=`scaleY(${(.18+Math.min(1,v*1.2)*(.45+.55*Math.abs(Math.sin(performance.now()/90+i*1.7)))).toFixed(2)})`);}
 if(++hudN%8)return;const p=navPos();if(W3.ok){const c=W3.cam.p;$('#hloc small').textContent=`X ${c[0].toFixed(1)}  Y ${c[1].toFixed(1)}  Z ${c[2].toFixed(1)}  ·  ${W3.speed.toFixed(0)} m/s`;}
 if(!p.id)return;$$('#hnav span').forEach((e,i)=>{const L=SECT[i][1],k=L.indexOf(p.id),cur=k>=0,done=!cur&&ORDER.indexOf(p.id)>ORDER.indexOf(L[L.length-1]);let f=done?1:0;if(cur){const tot=L.reduce((a,x)=>a+DATA[x].d,0);f=(L.slice(0,k).reduce((a,x)=>a+DATA[x].d,0)+p.t)/tot;}
  e.className=cur?'cur':done?'done':'';$('u',e).style.transform=`scaleX(${f.toFixed(3)})`;});}

/* map a word in the caption to a time inside the clip (forced-aligned word times) */
function cueTime(id,anchor){const d=DATA[id];if(typeof anchor==='number')return anchor<0?d.d+anchor:anchor;
 const idx=d.c.toLowerCase().indexOf(anchor.toLowerCase());if(idx<0){console.warn('cue not found',id,anchor);return 0;}return timeAtIdx(id,idx);}
const TOKRE=/[A-Za-z0-9'\u2019]+/g;const TOKS={};
function toks(id){if(!TOKS[id]){const out=[];let m;const re=new RegExp(TOKRE.source,'g');while((m=re.exec(DATA[id].c)))out.push(m.index);TOKS[id]=out;}return TOKS[id];}
function timeAtIdx(id,idx){const d=DATA[id],T=toks(id),W=d.wt||[];for(let i=0;i<T.length;i++){if(T[i]>=idx)return W[i]!=null?W[i]:d.d*idx/d.c.length;}return d.d;}
const AUD={};
function audioFor(id){if(!AUD[id]){const a=new Audio('data:audio/mpeg;base64,'+DATA[id].a);a.preload='auto';AUD[id]=a;}return AUD[id];}
Object.keys(DATA).forEach(audioFor);
function chunks(id){const t=DATA[id].c;const parts=t.match(/[^.!?…]+[.!?…]+["'”’)]*\s*|[^.!?…]+$/g)||[t];const out=[];let buf='',start=0,pos=0;
 for(const p of parts){if(buf&&(buf+p).length>95&&!/^\s*[,;]/.test(p)){out.push({i:start,txt:buf.trim()});buf='';start=pos;}if(!buf)start=pos;buf+=p;pos+=p.length;}if(buf.trim())out.push({i:start,txt:buf.trim()});
 return out.map(c=>({t:timeAtIdx(id,c.i),txt:c.txt,i:c.i}));}
let curLine=null;  // {a, starts} for resume-from-sentence
const SS={};
function sentStarts(id){if(SS[id])return SS[id];const t=DATA[id].c,out=[0];const re=/[.!?…]+["'”’)]*\s+(?=["'“(]?[A-Z0-9])/g;let m;
 while((m=re.exec(t))){const before=t.slice(Math.max(0,m.index-4),m.index+1);if(/\b(Mr|Mrs|Ms|Dr|St|Sr|Jr|vs)\.$/i.test(before))continue;const s=timeAtIdx(id,m.index+m[0].length);if(s>out[out.length-1]+.4)out.push(s);}return SS[id]=out;}

/* ---------- playback (epoch-aware) ---------- */
let EPOCH=0,curPlay=null,NAV={id:null,t:0};const ABORT=new Error('abort');
function playClip(id,cues=[],ep=EPOCH,t0=0){return new Promise((res,rej)=>{
 const a=audioFor(id);a.pause();try{a.currentTime=t0;}catch(e){}a._id=id;curAudio=a;curEnv=DATA[id].e;curVis=DATA[id].v;curLine={a,starts:sentStarts(id)};const caps=chunks(id);let ci=-2,shotK=-1;const curShots=sentStarts(id);W3.go(id);
 const list=cues.map(([an,fn])=>({t:cueTime(id,an),fn,done:false})).sort((x,y)=>x.t-y.t);
 const fire=c=>{c.done=true;try{c.fn()}catch(e){console.error(e)}};
 const wasFF=QUIET;list.forEach(c=>{if(c.t<t0-.01)fire(c);});
 if(wasFF){finishAll();lockReact=performance.now()+700;}QUIET=false;quietUntil=wasFF?performance.now()+450:0;
 const P={id,a,ep,fin:false,jump(t){QUIET=true;list.forEach(c=>{if(!c.done&&c.t<t)fire(c);});finishAll();QUIET=false;quietUntil=performance.now()+450;a.currentTime=t;ci=-2;}};
 curPlay=P;NAV={id,t:t0};
 const end=ok=>{if(P.fin)return;P.fin=true;if(ok){list.forEach(c=>{if(!c.done)fire(c);});caption('');}
  if(curPlay===P){curPlay=null;curAudio=null;curLine=null;}ok?res():rej(ABORT);};
 a.onended=()=>end(true);
 (function loop(){if(P.fin)return;if(ep!==EPOCH){end(false);return;}
  for(const c of list){if(!c.done&&a.currentTime>=c.t)fire(c);}
  let k=-1;while(k+1<caps.length&&a.currentTime>=caps[k+1].t-0.15)k++;if(k!==ci){ci=k;k>=0?caption(caps[k].txt,id,caps[k].i):caption('');}karTick(a.currentTime);
  let sk=0;while(sk+1<curShots.length&&a.currentTime>=curShots[sk+1]-.25)sk++;if(sk!==shotK){shotK=sk;W3.shot(id,sk);}
  requestAnimationFrame(loop);})();
 (function go(){if(P.fin)return;if(paused){setTimeout(go,60);return;}a.play().catch(err=>console.warn('play failed',err));})(); // never start a line while paused
});}
/* replay a short piece of a clip (little reactions) */
function playSeg(id,t0,dur,ep){return new Promise((res,rej)=>{const a=audioFor(id);a.pause();a.currentTime=t0;a._id=id;curAudio=a;curEnv=DATA[id].e;curVis=DATA[id].v;curLine={a,starts:[t0]};
 const P={fin:false};
 const end=ok=>{if(P.fin)return;P.fin=true;if(ok)a.pause();if(curAudio===a&&!curPlay){curAudio=null;curLine=null;}ok?res():rej(ABORT);};
 (function loop(){if(P.fin)return;if(ep!==EPOCH){end(false);return;}if(a.currentTime>=t0+dur||a.ended){end(true);return;}requestAnimationFrame(loop);})();
 (function go(){if(P.fin)return;if(paused){setTimeout(go,60);return;}a.play().catch(()=>end(true));})();});}

/* L = the per-run toolkit. While L.ff is set we are fast-forwarding to a sentence: no waiting, no sound */
function mkL(ep,ff){const L={ff};const ok=()=>{if(ep!==EPOCH)throw ABORT;};L.ok=ok;
 L.wait=async ms=>{ok();if(L.ff)return;const end=clkNow()+ms/1000;while(clkNow()<end){await wait(25);ok();}};
 L.pad=s=>L.wait(s*1000);
 L.until=async t=>{ok();if(L.ff)return;while(clkNow()<t){await wait(30);ok();}};
 L.tween=async(ms,fn)=>{ok();if(L.ff){fn(1);return;}const st=clkNow();await new Promise(res=>{(function f(){if(ep!==EPOCH)return res();const p=Math.min(1,(clkNow()-st)*1000/ms);fn(p);if(p<1)requestAnimationFrame(f);else res();})();});ok();};
 L.clip=async(id,cues=[])=>{ok();
  if(L.ff&&L.ff.clip!==id){QUIET=true;cues.map(([an,fn])=>({t:cueTime(id,an),fn})).sort((a,b)=>a.t-b.t).forEach(c=>{try{c.fn()}catch(e){console.error(e)}});NAV={id,t:DATA[id].d};return;}
  let t0=0;if(L.ff){t0=L.ff.t;L.ff=null;}
  await playClip(id,cues,ep,t0);ok();NAV={id,t:DATA[id].d};};
 L.seg=async(id,at,dur,txt)=>{ok();if(L.ff)return;const t0=typeof at==='number'?at:cueTime(id,at);if(txt)caption(txt);await playSeg(id,t0,dur,ep);caption('');ok();};
 L.swap=async html=>{ok();if(L.ff){C.innerHTML='';return scene(html);}wipe();swirl();clearScene();await L.wait(520);sfx('whoosh');return scene(html);};
 L.fly=async(x,y,s=1)=>{ok();if(L.ff){gpos(x,y,s,false,true);return;}const a=chestXY();smoke(a.x,a.y,8,'#cbbcff');sfx('whoosh');if(!GN.ok)R.lean.vel+=(x<parseFloat(G.wrap.style.left)?-1:1)*-160;gpos(x,y,s);await L.wait(500);};
 L.turn=async()=>{ok();if(L.ff)return;const w=G.wrap;if(GN.ok)spinTurn();else w.animate([{transform:w.style.transform||'none'},{transform:(w.style.transform||'')+' scaleX(.1)'},{transform:w.style.transform||'none'}],{duration:420,easing:'ease-in-out'});sfx('whoosh');await L.wait(420);};
 return L;}

/* ---------- scene helpers ---------- */
const C=$('#content');
function kinetic(e,base=0){const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);const nodes=[];while(w.nextNode())nodes.push(w.currentNode);let i=0;
 nodes.forEach(n=>{const parts=n.textContent.split(/(\s+)/);const fr=document.createDocumentFragment();parts.forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){fr.appendChild(document.createTextNode(p));return;}
  const sp=document.createElement('span');sp.className='kw3';sp.textContent=p;sp.style.animationDelay=(base+i++*.07).toFixed(2)+'s';fr.appendChild(sp);});n.parentNode.replaceChild(fr,n);});}
function scene(html){C.innerHTML='';const s=el(`<div class="scene"><div class="drift">${html}</div></div>`);C.appendChild(s);
 $$('.gk',s).forEach((e,i)=>{e.classList.add('enter');e.style.animationDelay=(i*.1)+'s';});$$('.gt1:not(.nok)',s).forEach(e=>kinetic(e,.12));return s;}
function clearScene(){const old=C.firstElementChild;if(!old)return;if(quiet()){old.remove();return;}
 old.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'scale(1.9)',filter:'blur(10px)'}],{duration:520,easing:'cubic-bezier(.6,0,.9,.5)',fill:'forwards'});setTimeout(()=>{if(old.parentNode)old.remove();},520);}
function on(e){e&&e.classList.add('on');}
const ICON=window.DECK_ICONS;
function ic(name){return ICON[name]||'';}
function ring(pct,col,size=300,stroke=14,label='',sub=''){const r=50-stroke/2,c=2*Math.PI*r;return `<div class="gauge" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="${stroke}"/><circle class="arc" cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-c="${c}" style="transition:stroke-dashoffset 1.8s cubic-bezier(.2,.8,.2,1),stroke .6s"/></svg><div class="c"><b>${label}</b><span>${sub}</span></div></div>`;}
function setRing(g,pct,col){const a=$('.arc',g);a.style.strokeDashoffset=(a.dataset.c*(1-pct/100)).toFixed(1);if(col)a.style.stroke=col;}
function animNum(e,from,to,dur=1200,fmt=v=>Math.round(v)){if(!e)return;if(quiet()){e.textContent=fmt(to);return;}const t0=performance.now();(function f(n){const p=Math.min(1,(n-t0)/dur);e.textContent=fmt(from+(to-from)*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f);})(t0);}
function stampAt(parent,txt,x,y,col){const s=el(`<div class="stamp" style="left:${x}px;top:${y}px;${col?`border-color:${col};color:${col}`:''}">${txt}</div>`);parent.appendChild(s);W3.pulse(1);sfx('stamp');return s;}
const EMB=()=>$('#s1 .emb').src;
function apexLogo(h=170){return `<span class="apx" style="font-size:${h}px"><img src="${EMB()}" alt="A"><span>PEX</span></span>`;}
const THEMES={'':['#9b7bff','#ff5fa2','#2ee6d6'],mkt:['#ff3b2f','#ffc83d','#9b7bff'],rant:['#ffc83d','#ff3b2f','#ff5fa2'],sshe:['#2ee6d6','#1f8fff','#7dffb2'],fr8:['#ffc83d','#ff8a00','#ff3b2f'],dark:['#3b2196','#120c33','#2a1a6b'],apex:['#9b7bff','#ff5fa2','#2ee6d6'],fin:['#ffc83d','#ff5fa2','#9b7bff']};
function theme(n){const t=THEMES[n]||THEMES[''];const g=$('#gstage');g.style.setProperty('--c1',t[0]);g.style.setProperty('--c2',t[1]);g.style.setProperty('--c3',t[2]);$('#bgfx').dataset.t=n;if(W3.ok)W3.colors(t,n==='dark');}
/* chapter mark: giant outlined words that fly out of the distance and past the viewer */
function unstamp(x){if(!x||x._off)return;x._off=1;if(quiet()){x.style.display='none';return;}x.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'});}
function chapter(a,b){if(quiet())return;W3.pulse(1.5);const e=el(`<div class="chap"><small>${a}</small><span>${b}</span></div>`);$('#gsafe').appendChild(e);setTimeout(()=>e.remove(),2300);}
const rnd=(i,k)=>{const x=Math.sin(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);};
const LIMAX=Math.max(...LI);

/* ======================= THE SCENES ======================= */
async function sIntro(L){
 theme('');const s5=$('#s5 .body')||$('#s5');
 $('#timer').classList.remove('on','warn');T0=null;
 gpos(1300,170,1,false,true);G.genieAll.style.opacity=0;G.lamp.style.opacity=0;
 const glitch=()=>{if(quiet())return;s5.classList.remove('glitch');void s5.offsetWidth;s5.classList.add('glitch');};
 await L.clip('a0',[
  [0.05,()=>{glitch();if(!quiet())frame.animate([{transform:frame.style.transform},{transform:frame.style.transform+' translate(6px,-4px)'},{transform:frame.style.transform}],{duration:180,iterations:2});}],
  [0.3,()=>{G.lamp.style.opacity=1;G.lamp.animate([{transform:'translateY(80px) scale(.3)',opacity:0},{transform:'none',opacity:1}],{duration:500,easing:'cubic-bezier(.2,1.6,.4,1)'});{const l=lampXY();smoke(l.x,l.y,8);}}],
  [1.0,()=>{glitch();G.lamp.animate([{transform:'rotate(0)'},{transform:'rotate(-12deg)'},{transform:'rotate(10deg)'},{transform:'rotate(0)'}],{duration:400});{const l=spoutXY();smoke(l.x,l.y,10);}}],
  [2.15,()=>{G.genieAll.style.opacity=1;fxOn=true;G.genieAll.animate([{transform:'translateY(20px) scale(.05)',opacity:0},{transform:'none',opacity:1}],{duration:900,easing:'cubic-bezier(.2,1.3,.4,1)'});sfx('appear');
     {const l=spoutXY(),c=chestXY();smoke(l.x,l.y-60,18,'#cbbcff');burst(c.x,c.y-80,30);}mood('annoyed');look(-1,.4);}],
  [3.3,()=>{mood('point_jaya');lockReact=performance.now()+4500;pointAt({x:150,y:1010},{ms:3800,zap:false});R.browA.t=.8;bubble('Hey Jaya, stop right there.',3800);
     slides[cur].animate([{opacity:1,filter:'none'},{opacity:.12,filter:'blur(6px) grayscale(1)'}],{duration:900,fill:'forwards'});}],
 ]);
 await L.pad(.25);
 unbubble();await L.turn();look(0,0);mood('excited');
 const s=scene(`<div class="hi" id="hi"><span>Hello,</span> <span class="hl">Triangle Worldwide</span> <span>fam!</span></div>
  <div class="gcard idc" id="idc" style="opacity:0"><div class="idp">${GN.ok?'<canvas class="gnmini" width="360" height="400"></canvas>':'<svg viewBox="150 105 300 225"><use href="#g_head"/></svg>'}<u></u></div><div><div class="kicker" style="font-size:14px">Identity confirmed</div><div class="big" style="font-size:46px;margin:10px 0 14px">Muthusamy</div><div class="idr"><span>Role</span><b>Personal A.I. genie</b></div><div class="idr"><span>Works for</span><b>Mr. Jaya</b></div><div class="idr"><span>Lamp</span><b>Polished ✓</b></div></div></div>
  <div class="gcard spd" id="spd" style="opacity:0"><div style="display:flex;justify-content:space-between;font-weight:700;font-size:22px"><span id="spn">🐢 Jaya</span><b id="spx">0.5×</b></div><div class="wv" id="wv">${Array.from({length:34},(_,i)=>`<i style="--h:${(25+70*Math.abs(Math.sin(i*1.7)*Math.cos(i*.6))).toFixed(0)}%;--d:${(i*.09).toFixed(2)}s"></i>`).join('')}</div><div class="tko" id="tko"><span>Handing over control</span><i><u></u></i></div></div>
  <div class="minis" id="minis">${['Marketing','SSHE','Fr8labs','APEX'].map(t=>`<div class="mslide"><small>${t}</small><i></i><i></i><i></i></div>`).join('')}</div>`);
 await L.clip('a1',[
  [0,()=>{slides[cur].animate([{opacity:.12},{opacity:0}],{duration:350,fill:'forwards'});music('genie',MV,.5,true);const h=headStage();burst(h.x,h.y+40,20);sfx('sparkle');$('#hi',s).classList.add('on');}],
  ["I'm Muthusamy",()=>{show($('#idc',s));mood('neutral');gesture('R',[28,-146,-10,'open'],1800);R.smile.t=.8;}],
  ['personal A.I',()=>{gesture('L',[70,40,-15,'open'],1400);}],
  ['talks too slowly',()=>{mood('sneaky');show($('#spd',s));}],
  ['taking over',()=>{mood('excited');const d=$('#spd',s);d.classList.add('fast');$('#spn',s).textContent='🧞 Muthusamy';$('#spx',s).textContent='2.0×';W3.warp();sfx('whoosh');}],
  ['Same slides',()=>{mood('present');stag($$('.mslide',s),90,m=>{m.classList.add('on');sfx('pop');});}],
  ['hundred times',()=>{mood('excited');$('#minis',s).classList.add('up');sfx('sparkle');kw('×100',{size:240});}],
  ['keep me honest',()=>{mood('sneaky');stampAt(s,'🤞 Honest',430,694,'#2ee6d6');}],
  ['put a timer',()=>{pointAt($('#timer'),{side:'R',ms:2200,zap:false});R.lid.t=.2;}],
  [-0.3,()=>{sfx('snap');zap('R',$('#timer'));$('#timer').classList.add('on');{const t=stagePt($('#timer'));burst(t.x,t.y,30);}sfx('pop');T0=clkNow();slides[cur].style.display='none';$('#gchrome').classList.add('on');}],
 ]);
 mood('neutral');look(0,0);
}

async function sB0(L){theme('mkt');
 const s=await L.swap(`<div class="gk">Marketing · a second opinion</div><h2 class="gt1">Jaya's charts… <span class="hl">upgraded.</span></h2>
  <div class="gcard" id="mc" style="left:0;top:190px;width:610px;height:350px;transform:rotate(-3deg)">
   <div style="display:flex;justify-content:space-between"><span class="mut" style="font-size:18px">LinkedIn impressions · 2026</span><span style="font-size:18px;color:var(--yel);font-weight:700">43.5K total</span></div>
   <div class="minibars">${LI.map(v=>`<i data-h="${(v/LIMAX*100).toFixed(0)}"></i>`).join('')}</div>
   <div class="minilab">${MON.map(m=>`<span>${m[0]}</span>`).join('')}</div></div>
  <div style="position:absolute;left:0;top:590px;display:flex;gap:22px">
   <div class="gcard st stat" id="st1" style="opacity:0"><b>0</b><span>LinkedIn posts</span></div>
   <div class="gcard st stat" id="st2" style="opacity:0"><b>0</b><span>impressions</span></div></div>
  <div id="k1" style="position:absolute;left:700px;top:140px;opacity:0;transition:opacity .6s">${ring(0,'#ffc83d',440,9,'0','LinkedIn followers · 2027')}</div>
  <div id="ghost" style="position:absolute;left:650px;top:620px;display:flex;gap:16px;align-items:center;opacity:0"><div class="ghost">👻</div><div class="gcard st" style="padding:16px 22px;font-size:20px;font-weight:700;white-space:nowrap">Follow <span style="color:var(--teal)">Triangle Worldwide</span><span class="fbtn">+ Follow</span></div></div>`);
 mood('annoyed');look(-1,.3);
 const bars=$$('.minibars i',s);
 await L.clip('b0',[
  ['Nice charts',()=>stag(bars,55,b=>b.style.height=b.dataset.h+'%')],
  ['chart-y',()=>stampAt(s,'Very… chart-y',170,420,'#ff6a5f')],
  ['look closer',()=>{mood('present');look(-.8,.2);const m=$('#mc',s);m.style.transition='transform .7s cubic-bezier(.2,1.4,.3,1)';m.style.transform='rotate(0) scale(1.03)';$$('.stamp',s).forEach(unstamp);}],
  ['Seventy-four',()=>{const e=$('#st1',s);show(e);animNum($('b',e),0,74,900);}],
  ['Forty-three',()=>{const e=$('#st2',s);show(e);animNum($('b',e),0,43000,1100,v=>Math.round(v/1000)+'K');}],
  ['Next year',()=>{$('#k1',s).style.opacity=1;mood('excited');sfx('whoosh');}],
  ['One thousand',()=>{const k=$('#k1',s);setRing(k,100);animNum($('.c b',k),0,1000,1800,v=>Math.round(v).toLocaleString());sfx('sparkle');later(1800,()=>{const p=stagePt($('.c b',k));burst(p.x,p.y,40);sfx('ding');});}],
  ["if you're not",()=>{mood('sneaky');look(.2,.3);}],
  ['haunt',()=>{const g=$('#ghost',s);show(g);g.classList.add('haunt');}],
 ]);
 await L.pad(.35);
}

async function sB1(L){theme('rant');
 const MC=[20,14,14,26,28,29,22,19,40,44,18,21];
 const s=await L.swap(`<div class="gk">What Jaya made me do in 2026</div><h2 class="gt1">A genie, <span class="hl">overworked.</span></h2>
  <div id="chatcol" style="position:absolute;left:0;top:180px;width:500px"></div>
  <div class="gcard" style="left:540px;top:170px;width:720px;height:420px">
   <div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font-weight:700;font-size:22px">Project folders by month · 2026</div><div><span class="big glowtxt" id="tot" style="font-size:66px">?</span> <span class="mut">projects</span></div></div>
   <div style="display:flex;gap:10px;height:280px;margin-top:18px" id="mbars">${MC.map((v,i)=>`<div class="mbar"><b>${v}</b><i style="background:linear-gradient(180deg,${['#ff3b2f','#ffc83d','#2ee6d6','#9b7bff'][Math.floor(i/3)]},rgba(255,255,255,.06))" data-h="${v/44*82}"></i><span>${MON[i]}</span></div>`).join('')}</div></div>
  <div id="tags" style="position:absolute;left:0;top:604px;width:1240px;display:flex;gap:14px"></div>`);
 mood('tired');look(0,0);
 const times=['9:14 AM','4:47 PM','2:03 AM'];
 const chat=t=>{const n=$$('.bubbleJ',s).length;$('#chatcol',s).appendChild(el(`<div class="bubbleJ pop"><small>JAYA · ${times[n]}</small>${t}</div>`));sfx('pop');};
 const PC=['#ff5fa2,#9b7bff','#0f8a5f,#0b3d4f','#ff8a00,#c4153a','#c4153a,#0c5a3a','#1f8fff,#2ee6d6','#3a1f86,#ff5fa2','#ffc83d,#ff3b2f'];let tn=0;
 const tag=t=>{const[e,...r]=t.split(' ');$('#tags',s).appendChild(el(`<div class="mpost" style="--g:${PC[tn++%7]};--r:${((tn%3)-1)*2.5}deg"><b>${e}</b><span>${r.join(' ')}</span></div>`));sfx('pop');};
 const TAGS=[['Birthday posters','🎂 Birthday posters'],['Raya','🌙 Hari Raya'],['Deepavali','🪔 Deepavali'],['Christmas','🎄 Christmas'],['A calendar','📅 2027 Calendar'],['A handbook','📘 Company Handbook'],['Truck stickers','🚚 Truck stickers']];
 await L.clip('b1',[
  ['do you know',()=>{mood('annoyed');look(-.4,0);}],
  ['Every single day',()=>stag($$('.mbar',s),110,m=>{$('i',m).style.height=$('i',m).dataset.h+'%';$('b',m).style.opacity=1;})],
  ['make a poster',()=>chat('Muthusamy, make a poster.')],
  ['build a portal',()=>chat('Muthusamy, build a portal.')],
  ['two a.m.',()=>{chat('Muthusamy, it’s 2 a.m. One more change!');mood('annoyed');R.shake=1.2;later(700,()=>R.shake=0);}],
  ['Two hundred',()=>{mood('excited');pose({armR:-155});animNum($('#tot',s),0,295,1400);}],
  ['projects!',()=>{kw('295!',{x:900,y:380,size:210});flash(.18,300);sfx('boom');}],
  ...TAGS.map(([w,t])=>[w,()=>tag(t)]),
  ["I'm a genie",()=>{mood('annoyed');stampAt(s,'Genie ≠ printing shop',640,330);}],
 ]);
 await L.pad(.35);
}

async function sB2(L){theme('');
 const W=[['01','Safety','SSHE · 100% compliant','#2ee6d6','shield'],['02','Fr8labs','100% by 1 February','#ffc83d','truck'],['03','???','Something called…','#9b7bff','spark']];
 const s=await L.swap(`<div class="gk">2027 · the magic</div><h2 class="gt1">Three wishes for <span class="hl">2027</span></h2>
  <div class="wish3">${W.map((a,i)=>`<div class="gcard st w3" style="--c1:${a[3]};opacity:0"><div class="w3i" style="background:${a[3]}">${ic(a[4])}</div><div class="kicker" style="font-size:18px">Wish ${a[0]}</div><div class="w3t ${i==2?'myst':''}">${a[1]}</div><div class="mut" style="font-size:22px">${a[2]}</div></div>`).join('')}</div>`);
 const cs=$$('.w3',s);
 await L.clip('b2',[
  [0,()=>mood('tired')],
  ['I forgive',()=>{mood('neutral');R.smile.t=.7;const f=stampAt(s,'Forgiven ✓',420,330,'#2ee6d6');later(1900,()=>unstamp(f));}],
  ['three big wishes',()=>mood('excited')],
  ['Safety.',()=>{$$('.stamp',s).forEach(unstamp);show(cs[0]);}],['Fr8labs.',()=>show(cs[1])],['something called',()=>{show(cs[2]);mood('sneaky');}],
  ['Hold on',()=>{cs.forEach(c=>c.classList.add('shake'));later(800,()=>cs.forEach(c=>c.classList.remove('shake')));}],
  ["Let's go",()=>{W3.warp();mood('excited');burst(725,560,50);sfx('sparkle');}],
 ]);
 await L.pad(.3);
}

/* Peninsular Malaysia with real state borders (from the TWW calendar artwork) and the branches placed by longitude/latitude */
const MAP=window.DECK_MAP,LENS={cx:120,cy:610,r:128,k:3.05,ox:267,oy:519};   // the lens magnifies the Klang Valley, where three branches sit close together
const lensPt=([x,y])=>[LENS.cx+(x-LENS.ox)*LENS.k,LENS.cy+(y-LENS.oy)*LENS.k];
const sitePt=(k,L)=>L?lensPt(MAP.sites[k]):MAP.sites[k];
function pinSVG(k,lab,dx,dy,anc,o={}){const[x,y]=sitePt(k,o.lens),r=o.r||9;return `<g class="mpin" data-k="${k}" ${o.id?`id="pin${k}"`:''}><circle class="rip" cx="${x}" cy="${y}" r="${r+3}"/><circle class="rip r2" cx="${x}" cy="${y}" r="${r+3}"/><line class="stem" x1="${x}" y1="${y}" x2="${x}" y2="${y-34}"/><circle class="dot" cx="${x}" cy="${y}" r="${r}"/><circle class="cap" cx="${x}" cy="${y-34}" r="4"/>${lab?`<text x="${x+dx}" y="${y+dy}" text-anchor="${anc}">${lab}</text>`:''}</g>`;}
function mapSVG(id){const st=Object.values(MAP.states).map((d,i)=>`<path class="mst" style="--i:${i}" d="${d}"/>`).join(''),five=id==='c3';
 const land=Object.values(MAP.states).join('');
 return `<svg viewBox="-30 -20 720 800" class="msvg"><defs><pattern id="mg${id}" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="rgba(255,255,255,.12)"/></pattern>
  <linearGradient id="mf${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2ee6d6" stop-opacity=".34"/><stop offset="1" stop-color="#1f8fff" stop-opacity=".16"/></linearGradient>
  <linearGradient id="ms${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#9ffcf3" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient>
  <linearGradient id="lf${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ffcef" stop-opacity="0"/><stop offset=".22" stop-color="#7ffcef" stop-opacity=".5"/><stop offset="1" stop-color="#2ee6d6" stop-opacity=".75"/></linearGradient><clipPath id="mc${id}"><path d="${land}"/></clipPath><clipPath id="lc${id}"><circle cx="${LENS.cx}" cy="${LENS.cy}" r="${LENS.r}"/></clipPath></defs>
  <rect x="-30" y="-20" width="720" height="800" fill="url(#mg${id})"/>
  <g class="mside"><path d="${land}" transform="translate(7 12)"/></g>
  <g fill="url(#mf${id})">${st}</g>
  <g clip-path="url(#mc${id})"><rect class="landfill" fill="url(#lf${id})" x="-30" y="-20" width="720" height="800"/><rect class="mscan" x="-30" y="-140" width="720" height="120" fill="url(#ms${id})"/></g>
  <g class="mlinks"></g>
  ${five?`${pinSVG('Penang','Penang',18,7,'start')}${pinSVG('JB','Johor Bahru',-16,34,'end')}${pinSVG('HQ','',0,0,'start',{r:7})}${pinSVG('KLIA','',0,0,'start',{r:7})}${pinSVG('Klang','',0,0,'start',{r:7})}
   <g class="lens"><path class="lray" d="M${LENS.ox-30},${LENS.oy-32} L${LENS.cx-20},${LENS.cy-LENS.r+2} M${LENS.ox+30},${LENS.oy+36} L${LENS.cx+96},${LENS.cy+86}"/><circle class="ltgt" cx="${LENS.ox}" cy="${LENS.oy}" r="44"/>
    <circle class="lbg" cx="${LENS.cx}" cy="${LENS.cy}" r="${LENS.r}"/><g clip-path="url(#lc${id})"><g transform="translate(${LENS.cx-LENS.ox*LENS.k} ${LENS.cy-LENS.oy*LENS.k}) scale(${LENS.k})"><path class="lland" d="${land}"/></g></g><g class="llinks"></g>
    ${pinSVG('HQ','HQ',16,-8,'start',{lens:1,r:9})}${pinSVG('KLIA','KLIA',-16,22,'end',{lens:1,r:9})}${pinSVG('Klang','Klang',-12,-18,'middle',{lens:1,r:9})}
    <circle class="lrim" cx="${LENS.cx}" cy="${LENS.cy}" r="${LENS.r}"/><text class="lcap" x="${LENS.cx}" y="${LENS.cy+LENS.r+24}" text-anchor="middle">Klang Valley ×3</text></g>`
   :`${pinSVG('HQ','HQ',18,-8,'start',{id:1,r:11})}${pinSVG('KLIA','KLIA',18,26,'start',{id:1,r:11})}${pinSVG('Penang','Penang',20,8,'start',{id:1,r:11})}`}</svg>`;}
/* states light up one after another, then a scan line sweeps the country */
function drawMap(m){$('.msvg',m).classList.add('on');}
/* live links with packets running both ways */
function mapLinks(g,links,lens){links.forEach(([a,b,bend],i)=>{const A=sitePt(a,lens),B=sitePt(b,lens),dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1,cx=(A[0]+B[0])/2-dy/len*bend,cy=(A[1]+B[1])/2+dx/len*bend;
  const d=`M${A[0].toFixed(1)},${A[1].toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${B[0].toFixed(1)},${B[1].toFixed(1)}`;
  const mk=cl=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('class',cl);g.appendChild(p);return p;};
  mk('marc glow');const p=mk('marc'),l=p.getTotalLength();let an=null;if(!quiet()){p.style.strokeDasharray=l;an=p.animate([{strokeDashoffset:l},{strokeDashoffset:0}],{duration:800,delay:i*200,easing:'ease-in-out',fill:'both'});}
  later(quiet()?0:800+i*200,()=>{if(an)an.cancel();p.style.strokeDasharray='11 11';p.classList.add('flow');
   for(const rev of[0,1]){const c=document.createElementNS(NS,'circle');c.setAttribute('r',lens?'4.5':'6');c.setAttribute('class','mpk');c.innerHTML=`<animateMotion dur="${(1.6+i*.35).toFixed(2)}s" repeatCount="indefinite" ${rev?'keyPoints="1;0" keyTimes="0;1" calcMode="linear"':''} path="${d}"/>`;g.appendChild(c);}});});}

/* scene content waits in the distance until its chapter mark has flown by */
function reveal(s){s.classList.remove('hold');if(!quiet()){$('.drift',s).animate([{transform:'perspective(1400px) translateZ(-900px)',opacity:0,filter:'blur(12px)'},{transform:'none',opacity:1,filter:'none'}],{duration:800,easing:'cubic-bezier(.15,.9,.25,1)'});$$('.kw3',s).forEach(e=>{e.style.animation='none';void e.offsetWidth;e.style.animation='';});}}
async function sC1(L){theme('sshe');
 const MEET=[['16 Jun',0],['26 Jun',4],['31 Jul',19],['28 Aug',31],['2 Oct',46],['30 Oct',58],['18 Dec',83]];
 const s=await L.swap(`<div class="gk">Wish 01 · SSHE</div><h2 class="gt1">Safety, Security,<br><span class="hl">Health &amp; Environment</span></h2>
  <div class="gcard mapc" id="mapc" style="left:790px;top:0;width:440px;opacity:0;padding:16px 10px 8px"><div class="mapt"><span>SSHE Committee</span><b id="mcall">📹 One call</b></div>${mapSVG('c1')}</div>
  <div class="gcard" style="left:0;top:250px;width:740px;padding:26px 32px">
   <div style="font-size:22px;font-weight:700">Monthly meetings since June 2026</div>
   <div class="tl"><div class="ln"><i></i></div>${MEET.map((m,i)=>`<div class="nd${i==1?' up':''}" style="left:calc(30px + (100% - 60px) * ${m[1]/83})">${i+1}<span>${m[0]}</span></div>`).join('')}</div></div>
  <div style="position:absolute;left:0;top:545px;display:flex;gap:26px;align-items:center;opacity:0" id="seven"><div class="big glowtxt" style="font-size:150px">7/7</div><div style="font-size:32px;font-weight:700;line-height:1.25">meetings held.<br><span style="color:var(--yel)">Every single month.</span></div></div>`);
 s.classList.add('hold');if(L.ff&&L.ff.t>1.5)s.classList.remove('hold');
 await L.fly(1350,175,.95);
 mood('present');look(-.8,.2);
 const pin=k=>{$('#pin'+k,s).classList.add('on');sfx('pop');const p=$('#pin'+k+' .dot',s);if(p){const q=stagePt(p);sparkleAt(q.x,q.y);}};
 await L.clip('c1',[
  [0,()=>chapter('Wish','01')],
  ['SSHE',()=>{reveal(s);mood('excited');}],
  ['In June',()=>{$('.tl .ln i',s).style.width='100%';stag($$('.nd',s),520,n=>{n.classList.add('on');sfx('pop');});mood('present');}],
  ['HQ, KLIA',()=>{const m=$('#mapc',s);show(m);drawMap(m);later(250,()=>pin('HQ'));look(-.4,-.4);}],
  ['KLIA and',()=>pin('KLIA')],
  ['Penang, on',()=>pin('Penang')],
  ['one call',()=>{mapLinks($('.mlinks',s),[['HQ','Penang',-70],['Penang','KLIA',-120],['KLIA','HQ',-34]]);$$('.mpin.main',s).forEach(p=>p.classList.add('live'));$('#mcall',s).classList.add('on');sfx('ding');mood('excited');}],
  ['every month',()=>{const b=$('#mcall',s);b.textContent='📅 Every month';b.classList.remove('on');void b.offsetWidth;b.classList.add('on');mood('present');}],
  ['Seven meetings',()=>{show($('#seven',s));mood('excited');}],
  ['Seven!',()=>{kw('SEVEN!',{x:380,y:430,size:170});sfx('sparkle');}],
  ['Not one skipped',()=>{stampAt(s,'Not one skipped ✓',690,600,'#2ee6d6');burst(240,800,30,['#2ee6d6','#fff','#7dffb2']);}],
 ]);
 await L.pad(.35);
}

async function sC2(L){theme('sshe');
 const ACH=[['SSHE Policy','Signed 20 July 2026','var(--teal)','pen','SSHE Policy'],['Drug & Alcohol Policy','Signed and acknowledged by drivers','var(--red)','ban','Drug and Alcohol'],['iCOP daily checklists','Driver (Lampiran A2) and vehicle (Lampiran B)','var(--yel)','check','Daily checklists'],['Incident Reporting Portal','Any phone · EN/BM · about 3 minutes','var(--pur)','alert','Incident Reporting'],['SpeakUp','Raise a concern · reply in 3 working days','var(--teal)','chat','SpeakUp'],['Safety Induction','For every new joiner','var(--yel)','user','inductions'],['Driver medical checks','Results tracked and summarised','var(--red)','heart','medical'],['Truck safety kit','A checklist for every truck','var(--pur)','truck','safety kit']];
 const s=await L.swap(`<div class="gk">Wish 01 · SSHE · what came out of it</div><h2 class="gt1">Built in <span class="hl">2026</span></h2>
  <div class="achgrid">${ACH.map(a=>`<div class="flip"><div class="in ach gcard st" style="--c1:${a[2]}"><div class="i" style="background:${a[2]}">${ic(a[3])}</div><h4>${a[0]}</h4><p>${a[1]}</p></div></div>`).join('')}</div>`);
 mood('present');look(-.8,.3);
 const F=$$('.flip',s);const bits=(i,a)=>{const c=$('.in',F[i]);let b=$('.bits',c);if(!b){b=el('<div class="bits"></div>');const p=$('p',c);p.replaceWith(b);}a.forEach(t=>b.appendChild(el(`<span class="pop">${t}</span>`)));sfx('pop');};
 await L.clip('c2',[
  ['look what came',()=>mood('excited')],
  ...ACH.map((a,i)=>[a[4],()=>{on(F[i]);sfx('pop');const p=stagePt(F[i]);sparkleAt(p.x,p.y-70);if(i===1)mood('present');}]),
  ['every driver',()=>bits(2,['🧑‍✈️ Every driver'])],['every truck.',()=>bits(2,['🚚 Every truck'])],
  ['any phone',()=>bits(3,['📱 Any phone'])],['English or Malay',()=>bits(3,['EN · BM'])],['three minutes',()=>bits(3,['⏱ 3 min'])],
  ['Even anonymously',()=>{mood('sneaky');const c=$('.in',F[4]);c.appendChild(el(`<div class="anonb pop">🕶️ anonymous</div>`));}],
  ['Plus safety',()=>mood('present')],
 ]);
 await L.pad(.3);
}

async function sC2b(L){theme('sshe');
 const s=await L.swap(`<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center"><div class="gk">Wish 01 · SSHE</div><h2 class="gt1" style="font-size:100px">Thank you,<br><span class="hl">SSHE Committee.</span></h2>
  <div class="crowd" id="crowd">${Array.from({length:14},()=>`<i>${ic('user')}</i>`).join('')}</div>
  <div style="font-size:40px;margin-top:26px;font-weight:600;opacity:0" id="evr">Safety is not one man’s job.</div><div id="evj" style="font-size:30px;margin-top:12px;color:var(--yel);opacity:0">…even if that man is Jaya.</div></div>`);
 await L.fly(1170,170,1);mood('neutral');look(0,0);
 await L.clip('c2b',[
  [0.1,()=>stag($$('#crowd i',s),70,e=>e.classList.add('on'))],
  ['thank you',()=>{sfx('sparkle');hearts(18);mood('excited');R.smile.t=1;}],
  ['Safety is not',()=>{show($('#evr',s));mood('present');}],
  ['Even if',()=>{show($('#evj',s));mood('sneaky');look(-1,1);}],
 ]);
 await L.pad(.35);
}

async function sC34(L){theme('sshe');
 await L.fly(1300,170,1);
 const G3=[['HIRARC','High-Rack','<b>H</b>azard <b>I</b>dentification, <b>R</b>isk <b>A</b>ssessment &amp; <b>R</b>isk <b>C</b>ontrol'],['ERP','','<b>E</b>mergency <b>R</b>esponse <b>P</b>lan'],['iCOP','','Code of practice for every commercial vehicle']];
 const s=await L.swap(`<div class="gk" id="c3k">Wish 01 · SSHE · compliance today</div><h2 class="gt1" id="c3t">The <span class="hl">big three</span></h2>
  <div id="g3" class="g3">${G3.map(g=>`<div class="gcard st g3c" style="opacity:.18">${ring(0,'#ffc83d',240,10,'','')}<div class="big" style="font-size:46px;margin-top:14px">${g[0]}</div><div class="full">${g[2]}</div></div>`).join('')}</div>
  <div id="br5" class="br5"><div class="gcard mapc big5" id="map5" style="opacity:0"><div class="mapt"><span>Five branches · one standard</span><b id="lv5">● LIVE</b></div>${mapSVG('c3')}</div>
   <div class="gcard" id="ov5" style="left:0;top:500px;width:610px;opacity:0;padding:22px 28px"><div style="display:flex;align-items:center;gap:26px">${ring(0,'#ffc83d',190,11,'','')}<div><div class="kicker" style="font-size:15px">All five branches</div><div class="big glowtxt" style="font-size:66px;margin-top:8px">70–80%</div><div class="mut" style="font-size:20px">of the way there</div></div></div></div>
   <div id="bl5" class="bl5">${[['HQ','HQ'],['KLIA','KLIA'],['Klang','Klang'],['JB','Johor Bahru'],['Penang','Penang']].map(b=>`<span data-k="${b[0]}"><i></i>${b[1]}</span>`).join('')}</div></div>
  <div id="c4" style="position:absolute;inset:0;pointer-events:none"></div>`);
 mood('present');look(-.8,0);
 const cards=$$('.g3c',s);const lit=i=>{show(cards[i]);};
 await L.clip('c3',[
  ['the big three',()=>mood('excited')],
  ['HIRARC',()=>{lit(0);mood('neutral');look(-.8,.1);}],
  ['Hazard',()=>$('.full',cards[0]).classList.add('on')],
  ['ERP:',()=>lit(1)],['Emergency Response',()=>$('.full',cards[1]).classList.add('on')],
  ['And iCOP',()=>{lit(2);$('.full',cards[2]).classList.add('on');}],
  ['all five branches',()=>{$('#g3',s).classList.add('mini','up');const m=$('#map5',s);show(m);drawMap(m);look(-.5,-.3);
     stag(['HQ','KLIA','Klang','JB','Penang'],230,(k,i)=>{$$(`.mpin[data-k="${k}"]`,m).forEach(p=>p.classList.add('on','live'));$(`#bl5 [data-k="${k}"]`,s).classList.add('on');sfx('pop');const q=$(`.lens .mpin[data-k="${k}"] .dot`,m)||$(`.mpin[data-k="${k}"] .dot`,m);if(q&&!quiet()){const z=stagePt(q);sparkleAt(z.x,z.y);}});
     later(900,()=>{$('.lens',m).classList.add('on');mapLinks($('.mlinks',m),[['HQ','Penang',-70],['HQ','JB',80]]);mapLinks($('.llinks',m),[['HQ','KLIA',26],['HQ','Klang',-22],['Klang','KLIA',34]],'L');});}],
  ['seventy to eighty',()=>{show($('#ov5',s));setRing($('#ov5 .gauge',s),75);$('.landfill',s).classList.add('on');cards.forEach(c=>{setRing(c,75,'#ffc83d');$('.c b',c).textContent='70–80%';});}],
  ['Seventy!',()=>{mood('annoyed');sfx('buzz');const o=$('#ov5',s);o.classList.add('warnp');later(1200,()=>o.classList.remove('warnp'));}],
  ['My lamp',()=>{mood('sneaky');if(!quiet())G.lamp.animate([{filter:'brightness(1)'},{filter:'brightness(2.4) drop-shadow(0 0 20px #ffd76a)'},{filter:'brightness(1)'}],{duration:1000});sfx('sparkle');{const l=lampXY();burst(l.x,l.y,18,['#ffd76a','#fff']);}}],
 ]);
 await L.pad(.35);
 const C4=$('#c4',s);
 C4.innerHTML=`<div id="papers"></div><div class="mphone" id="mph" style="opacity:0"><div class="mnotch"></div><div class="mtitle">SSHE · today</div>${['Daily checklist','Truck inspection','Incident #0142'].map((t,i)=>`<div class="mrow"><span>${t}</span><b>${i==2?'Closed ✓':'Done ✓'}</b></div>`).join('')}<div class="mstat"><i></i>Tracked &amp; closed</div><div class="tap" id="tap"></div></div>`;
 await L.clip('c4',[
  ['2027 wish',()=>{mood('excited');$('#br5',s).classList.add('gone');$('#g3',s).classList.remove('mini','up');$('#c3k',s).textContent='Wish 01 · SSHE · Vision 2027';const t=$('#c3t',s);t.innerHTML='100% compliant. <span class="hl">Digital first.</span>';kinetic(t,0);}],
  ['One hundred percent',()=>{cards.forEach((c,i)=>{setRing(c,100,'#2ee6d6');animNum($('.c b',c),75,100,1500,x=>Math.round(x)+'%');});sfx('sparkle');kw('100%',{size:230});later(1300,()=>burst(635,420,40,['#2ee6d6','#fff']));}],
  ['Digital first',()=>{$('#g3',s).classList.add('mini');}],
  ['No more chasing',()=>{const P=$('#papers',s);if(!quiet())for(let i=0;i<10;i++){const p=el(`<div class="paper" style="left:${30+i*70}px;top:${560+(i%3)*40}px"><i></i><i></i><i style="width:30px"></i></div>`);P.appendChild(p);
     p.animate([{transform:'none',opacity:1},{transform:`translate(${1040-(30+i*70)}px,${-200-(i%3)*40}px) rotate(${360+i*40}deg) scale(.1)`,opacity:0}],{duration:1300,delay:300+i*90,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).onfinish=()=>p.remove();}
     show($('#mph',s));sfx('whoosh');}],
  ['Every checklist',()=>$$('#mph .mrow',s)[0].classList.add('ok')],
  ['every inspection',()=>$$('#mph .mrow',s)[1].classList.add('ok')],
  ['every incident',()=>$$('#mph .mrow',s)[2].classList.add('ok')],
  ['tracked and closed',()=>{$('#mph .mstat',s).classList.add('ok');sfx('ding');}],
  ['auditors',()=>{mood('sneaky');s.appendChild(el(`<div class="knock pop" style="left:60px;top:560px">🚪 knock knock…</div>`));}],
  ['We smile',()=>{stampAt(s,'Audit-ready ✓',330,650,'#2ee6d6');mood('excited');R.smile.t=1;}],
  ['one tap away',()=>{const t=$('#tap',s);t.classList.remove('go');void t.offsetWidth;t.classList.add('go');sfx('pop');}],
 ]);
 await L.pad(.35);
}

async function sD1(L){theme('fr8');
 const s=await L.swap(`<div class="gk">Wish 02 · Fr8labs integration</div>
  <div class="fr8logo" id="f8l" style="--logo:url('${window.DECK_FR8}')"><img src="${window.DECK_FR8}" alt="Fr8labs"></div>
  <div class="mut" style="font-size:28px;margin-top:4px">Our new freight system</div>
  <div class="yr" id="yr" style="opacity:0">${MON.map(m=>`<i>${m[0]}</i>`).join('')}<b>a full year of review ✓</b></div>
  <div class="ftiles" id="f8c">
   <div class="gcard st ftile" style="opacity:0"><div class="fsrch">🔍 <span id="fq"></span><b class="caret"></b></div><div class="frow"></div><div class="frow"></div><h5>Faster search</h5></div>
   <div class="gcard st ftile" style="opacity:0"><div class="ftools"><i>📦</i><i>🧾</i><i>🚢</i><i>✈️</i><i>🚚</i><i>📊</i></div><h5>Smarter tools</h5></div>
   <div class="gcard st ftile" style="opacity:0"><div class="fai"><i></i><i></i><i></i><b>A.I.</b></div><h5 id="fait">A.I. built in</h5></div></div>
  <div style="margin-top:26px;width:1000px"><div style="display:flex;justify-content:space-between;font-size:24px;font-weight:700;margin-bottom:14px"><span>Integration progress</span><span id="f8p" style="color:var(--yel)">0%</span></div>
  <div class="prog" id="f8bar"><i></i><div class="band" style="left:50%;width:10%"></div></div>
  <div style="display:flex;justify-content:space-between;color:var(--mut);font-size:18px;margin-top:10px"><span>0%</span><span>100%</span></div></div>`);
 mood('present');look(-.8,0);
 const ch=$$('#f8c .ftile',s);s.classList.add('hold');if(L.ff&&L.ff.t>1.5)s.classList.remove('hold');
 await L.clip('d1',[
  [0,()=>{mood('excited');chapter('Wish','02');}],
  ['Fr8labs',()=>{reveal(s);later(80,()=>$('#f8l',s).classList.add('on'));sfx('sparkle');W3.warp();}],
  ['full year',()=>{const y=$('#yr',s);y.style.opacity=1;stag($$('i',y),70,i=>i.classList.add('on'));}],
  ['Faster search',()=>{show(ch[0]);const q='Find my shipment';const f=$('#fq',s);if(quiet()){f.textContent=q;ch[0].classList.add('go');return;}stag([...q],35,(c,i)=>f.textContent=q.slice(0,i+1));later(620,()=>ch[0].classList.add('go'));}],['Smarter tools',()=>show(ch[1])],['A.I. built in',()=>show(ch[2])],
  ['Excuse me',()=>{mood('annoyed');sfx('buzz');look(-1,0);ch[2].classList.add('shake','bad');later(1100,()=>ch[2].classList.remove('shake'));}],
  ['I am the A.I.',()=>{gesture('R',[40,-130,0,'point'],1600);gesture('L',[40,-130,0,'point'],1600);$('#fait',s).textContent='🧞 A.I. = Muthusamy';show(ch[2]);}],
  ['Fine.',()=>{mood('tired');ch[2].classList.remove('bad');$('#fait',s).innerHTML='A.I. built in <small style="opacity:.6">(fine)</small>';}],
  ['fifty to sixty',()=>{mood('present');$('#f8bar i',s).style.width='55%';$('#f8bar .band',s).style.opacity=1;animNum($('#f8p',s),0,55,1500,x=>Math.round(x)>=54?'50–60%':Math.round(x)+'%');}],
 ]);
 await L.pad(.35);
}

async function sD2(L){theme('fr8');
 const s=await L.swap(`<div class="gk">Wish 02 · Fr8labs · the plan</div><h2 class="gt1">January decides. <span class="hl">February delivers.</span></h2>
  <div class="gcard" style="left:0;top:148px;width:700px;padding:22px 30px">
   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><div class="big" style="font-size:40px">January 2027</div><div class="phase" id="jphase"><span>Trained</span><span>Familiar</span><span>Comfortable</span></div></div>
   <div class="cal" id="cal">${['MON','TUE','WED','THU','FRI','SAT','SUN'].map(d=>`<div class="hd">${d}</div>`).join('')}${'<div class="x"></div>'.repeat(4)}${Array.from({length:31},(_,i)=>`<div>${i+1}</div>`).join('')}</div>
   <div id="qs" style="position:absolute;inset:0;pointer-events:none"></div></div>
  <div id="jqs" style="position:absolute;left:0;top:728px;display:flex;gap:12px">${['📦 Jobs','💬 Quotes','🚢 Shipments'].map(t=>`<span class="chip" style="opacity:0">${t}</span>`).join('')}<span class="mut" id="aio" style="font-size:22px;align-self:center;opacity:0;transition:opacity .4s">all in one place</span></div>
  <div id="feb" class="gcard" style="left:760px;top:180px;width:500px;opacity:0"><div class="kicker" style="font-size:18px">1 February 2027</div><div class="big glowtxt" style="font-size:120px;margin:14px 0 6px">100%</div><div style="font-size:34px;font-weight:700">Fr8labs. Everyone.</div><div class="mut" style="font-size:20px;margin-top:8px">No turning back.</div></div>
  <div id="road" style="position:absolute;left:760px;top:610px;width:500px;height:120px;opacity:0"><div class="roadl"></div><div style="position:absolute;right:10px;top:0;font-size:60px">🏁</div><div id="trk" style="position:absolute;left:0;top:10px;font-size:64px;transform:scaleX(-1)">🚚</div></div>`);
 mood('present');look(-.9,.2);
 const days=$$('#cal div:not(.hd):not(.x)',s),ph=$$('#jphase span',s);
 await L.clip('d2',[
  ['January is',()=>stag(days,60,d=>d.classList.add('h'))],
  ['trained',()=>ph[0].classList.add('on')],['familiar',()=>ph[1].classList.add('on')],['comfortable',()=>ph[2].classList.add('on')],
  ['Jobs, quotes',()=>{stag($$('#jqs .chip',s),250,c=>show(c));later(750,()=>$('#aio',s).style.opacity=1);}],
  ['Ask every question',()=>{mood('excited');const Q=$('#qs',s);if(!quiet())for(let i=0;i<9;i++)later(i*140,()=>{const q=el(`<div class="qb">?</div>`);q.style.left=(60+rnd(i,1)*560)+'px';q.style.top=(220+rnd(i,2)*300)+'px';Q.appendChild(q);setTimeout(()=>q.remove(),2300);});}],
  ['first of February',()=>{show($('#feb',s));sfx('stamp');flash(.3,300);}],
  ['No turning back',()=>{const r=$('#road',s);r.style.opacity=1;$('#trk',s).animate([{left:'0px'},{left:'370px'}],{duration:1600,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});sfx('whoosh');}],
  ['rub my lamp',()=>{mood('sneaky');if(!quiet())G.lamp.animate([{transform:'rotate(0)'},{transform:'rotate(-10deg)'},{transform:'rotate(10deg)'},{transform:'rotate(0)'}],{duration:500});later(200,()=>{const l=spoutXY();smoke(l.x,l.y,6);});}],
 ]);
 await L.pad(.35);
}

async function sD3(L){theme('fr8');
 const D=[['💼 Sales',40,230],['⚙️ Operations',40,560],['🎧 Customer Service',920,230],['💰 Finance',920,560]];
 const s=await L.swap(`<div class="gk">Wish 02 · Fr8labs · from February</div><h2 class="gt1">Fr8labs is <span class="hl">your desk.</span></h2>
  <svg style="position:absolute;left:0;top:0;overflow:visible" width="1270" height="820" id="dl"></svg>
  <div id="hub" class="hub"><img src="${window.DECK_FR8}" alt="Fr8labs"></div>
  ${D.map(d=>`<div class="gcard dept" style="left:${d[1]}px;top:${d[2]}px;width:310px;padding:22px;text-align:center;font-size:27px;font-weight:700;opacity:.15">${d[0]}</div>`).join('')}
  <div id="old" class="gcard" style="left:520px;top:690px;width:230px;padding:14px;text-align:center;font-size:20px;opacity:0;filter:grayscale(1)">🖥️ Old system</div>`);
 mood('present');look(-.6,0);
 const dl=$('#dl',s),depts=$$('.dept',s);
 const link=i=>{show(depts[i]);const x1=[195,195,1075,1075][i],y1=[268,598,268,598][i],path=`M${x1},${y1} C ${(x1+635)/2},${y1} ${(x1+635)/2},455 635,455`;
  const ln=document.createElementNS(NS,'path');ln.setAttribute('d',path);ln.setAttribute('class','flowln');dl.appendChild(ln);
  const dot=document.createElementNS(NS,'circle');dot.setAttribute('r','8');dot.setAttribute('fill','#fff');dot.setAttribute('filter','drop-shadow(0 0 6px #ffc83d)');dot.innerHTML=`<animateMotion dur="1.4s" repeatCount="indefinite" path="${path}"/>`;dl.appendChild(dot);};
 await L.clip('d3',[
  [0,()=>$('#hub',s).classList.add('on')],
  ...['Sales','Operations','Customer service','Finance'].map((w,i)=>[w,()=>link(i)]),
  ['your desk',()=>{mood('excited');$('#hub',s).classList.add('pulse');sfx('sparkle');}],
  ['old system',()=>{const o=$('#old',s);o.style.transition='opacity .4s';o.style.opacity=.85;mood('sneaky');pose({lid:.55});}],
  ['I will know',()=>{stampAt(s,'✕',600,660,'#ff3b2f');look(0,0);pose({lid:0,brow:-12});s.appendChild(el(`<div class="pop eye" style="left:800px;top:650px">👁️</div>`));}],
 ]);
 await L.pad(.5);
}

async function sE012(L){theme('dark');
 clearScene();if(!L.ff){wipe();await L.wait(420);}
 const m3=scene(`<div class="main3"><span>Wish</span><span>03</span></div><div class="mev">The main event</div>`);
 await L.fly(660,140,1.05);
 mood('sneaky');look(0,0);lockReact=performance.now()+6000;
 await L.clip('e0',[
  ['wish number three',()=>{$('.main3',m3).classList.add('on');W3.pulse(1.4);}],
  ['main event',()=>{mood('excited');$('.mev',m3).classList.add('on');}],
  ['Dim the lights',()=>{m3.classList.add('dimd');$('#dimmer').classList.add('on');mood('sneaky');}],
 ]);
 sfx('drumroll');gesture('L',[150,30,0,'open'],2600);gesture('R',[150,30,0,'open'],2600);if(!L.ff){R.shake=1.5;later(2400,()=>R.shake=0);}
 await L.pad(2.4);
 theme('apex');
 const PORT=[['Room Booking','cal','/room'],['Visitors','user','/visitor'],['Onboarding','rocket','/onboard'],['Incidents','alert','/incident'],['SpeakUp','chat','/speakup'],['Meetings','cal','/meeting'],['Minutes','pen','/minutes'],['Strength Test','spark','/strength'],['Truck Booking','truck','/truck-book'],['Truck Schedule','clock','/schedule'],['Org Chart','org','/orgchart'],['HR Contracts','pen','/contract'],['Training Survey','check','/survey'],['CEO Tasks','check','/ceo-task'],['Client Portal','user','/client'],['Fleet & Allowance','truck','/fleet']];
 const NAMED=[0,1,2,3,4,5,8];const COLS=['var(--red)','var(--teal)','var(--yel)','var(--pur)'];
 await L.fly(1340,170,1);
 // portals orbit "you" in two rings, while a browser on the left opens each one as he names it
 const ring=(ids,r,cls,off)=>`<div class="orb ${cls}">${ids.map((i,k)=>`<div class="ot" style="--a:${(off+k*360/ids.length).toFixed(1)}deg;--r:${r}px"><div class="oti"><div class="otc" data-i="${i}"><div class="pi" style="background:${COLS[i%4]}">${ic(PORT[i][1])}</div><span>${PORT[i][0]}</span><em>${PORT[i][2]}</em></div></div></div>`).join('')}</div>`;
 let s=scene(`<div class="gk">Wish 03 · the problem</div><h2 class="gt1">So. Many. <span class="hl">Portals.</span></h2>
  <div class="bw" id="bw"><div class="tabs" id="tabs"><span class="tab on"><i></i>New tab</span></div><div class="addr">🔒 <span id="url">triangleww.com</span><b class="caret"></b></div>
   <div class="bwb" id="bwb"><div class="bwi">🤔</div><div class="bwt">Which link was it again?</div><div class="skel"><i></i><i></i><i style="width:60%"></i></div></div></div>
  <div class="mem" id="mem"><span>Brain space</span><div class="mb"><i></i></div><b id="memv">12% used</b></div>
  <div class="orbW" id="orbW"><div class="ohalo"></div><div class="ohalo h2"></div><div class="you">🙂<small>you</small></div>${ring([0,3,5,8,11,14],160,'r1',-90)}${ring([1,2,4,6,7,9,10,12,13,15],278,'r2',-72)}</div>
  <div class="core" id="core" style="left:850px;top:455px"></div>`);
 $('#dimmer').classList.remove('on');
 mood('tired');
 const tiles=$$('.otc',s),tile=i=>tiles.find(t=>+t.dataset.i===i);
 const speed=k=>$$('.orb,.oti',s).forEach(e=>e.getAnimations().forEach(a=>{try{a.updatePlaybackRate(k)}catch(_){a.playbackRate=k}}));
 let typ=null;const typeUrl=txt=>{const u=$('#url',s);clearInterval(typ);if(quiet()){u.textContent=txt;return;}let k=0;const ep=EPOCH;typ=setInterval(()=>{if(ep!==EPOCH){clearInterval(typ);return;}u.textContent=txt.slice(0,++k);if(k>=txt.length)clearInterval(typ);},24);};
 const addTab=(name,on=true)=>{const T=$('#tabs',s);if(on)$$('.tab',T).forEach(t=>t.classList.remove('on'));T.appendChild(el(`<span class="tab${on?' on':''}"><i></i>${name}</span>`));};
 const setMem=v=>{const M=$('#mem',s);$('.mb i',M).style.width=v+'%';$('#memv',s).textContent=v>=100?'OVERLOAD':v+'% used';M.classList.toggle('hot',v>=60);M.classList.toggle('boom',v>=100);};
 let first=true;
 const open=(i,k)=>{const t=tile(i);t.classList.add('on','hot');later(1000,()=>t.classList.remove('hot'));const q=stagePt(t);sparkleAt(q.x,q.y);sfx('pop');
  if(first){first=false;$('#tabs',s).innerHTML='';}addTab(PORT[i][0]);typeUrl('triangleww.com'+PORT[i][2]);
  const b=$('#bwb',s);b.innerHTML=`<div class="bwi" style="background:${COLS[i%4]}">${ic(PORT[i][1])}</div><div class="bwt">${PORT[i][0]}</div><div class="skel"><i></i><i></i><i style="width:60%"></i></div>`;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');
  setMem(12+(k+1)*9);};
 await L.clip('e1',[
  ['built portals',()=>stag(tiles.filter(t=>!NAMED.includes(+t.dataset.i)),90,t=>{t.classList.add('on');sfx('pop');})],
  ['So many',()=>{mood('annoyed');speed(1.8);}],
  ...['Room booking','Visitors','Onboarding','Incidents','SpeakUp','Meetings','Truck booking'].map((w,k)=>[w,()=>open(NAMED[k],k)]),
  ['its own link',()=>{tiles.forEach(t=>t.classList.add('urls'));speed(3);stag(PORT.map((p,i)=>i).filter(i=>!NAMED.includes(i)),70,i=>{addTab(PORT[i][0],false);sfx('pop');});clearInterval(typ);stag(PORT,95,p=>$('#url',s).textContent='triangleww.com'+p[2]);setMem(86);}],
  ['Who remembers',()=>{setMem(100);sfx('buzz');mood('tired');tiles.forEach(t=>t.classList.add('shake'));$('#bw',s).classList.add('shake');speed(5);$('#bwb',s).innerHTML=`<div class="bwi">🤯</div><div class="bwt">404 · link not found</div>`;}],
  ['Not you',()=>pointAt({x:700,y:1060},{hand:'point',ms:1200,zap:false})],
  ['Barely me',()=>pose({lid:.6})],
 ]);
 await L.pad(.25);
 await L.clip('e2',[
  ['took everything',()=>{mood('excited');tiles.forEach(t=>t.classList.remove('shake','hot'));$('#bw',s).classList.remove('shake');speed(10);
     $('#bw',s).animate([{transform:'none',opacity:1},{transform:'translate(600px,80px) scale(.05) rotate(40deg)',opacity:0}],{duration:1100,easing:'cubic-bezier(.6,0,.4,1)',fill:'forwards'});
     $('#mem',s).animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'});}],
  ['into one',()=>{$('#orbW',s).animate([{transform:'scale(1)',filter:'blur(0)',opacity:1},{transform:'scale(0)',filter:'blur(6px)',opacity:0}],{duration:1100,easing:'cubic-bezier(.6,0,.4,1)',fill:'forwards'});later(700,()=>$('#core',s).classList.add('on'));sfx('whoosh');}],
  ['Introducing',()=>{pose({armR:-160,armL:120});$('#bgfx').classList.add('rays-on');sfx('sparkle');}],
  ['APEX',()=>{W3.warp();flash(1,900);sfx('boom');burst(725,450,90,undefined,560);
     s=scene(`<div class="apexrev"><div id="apl">${apexLogo(240)}</div><div class="tagl">One app. <span class="hl">Everything Triangle Worldwide.</span></div></div>`);
     if(!quiet()){$('#apl img',s).animate([{transform:'translateY(-260px) scale(.2) rotate(-40deg)',opacity:0},{transform:'none',opacity:1}],{duration:950,easing:'cubic-bezier(.2,1.5,.4,1)'});
      $('#apl .apx>span',s).animate([{letterSpacing:'.7em',opacity:0,filter:'blur(12px)'},{letterSpacing:'.05em',opacity:1,filter:'blur(0)'}],{duration:1100,delay:250,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});}
     later(200,()=>confetti(160));}],
 ]);
 await L.pad(.6);
 $('#bgfx').classList.remove('rays-on');
}

async function sE2b(L){theme('apex');
 const s=await L.swap(`<div class="gk">Wish 03 · why “APEX”?</div><h2 class="gt1">Look at <span class="hl">our logo.</span></h2>
  <div class="tribox"><img id="tri" src="${EMB()}" alt=""><svg viewBox="0 0 300.8 250.2" class="trisvg"><polygon id="triO" points="137.7,2 298,248 3,248"/></svg>
   <div id="climb" class="climb"></div><div id="apexG" class="apexG"></div><div id="apexT" class="apexT">▲ APEX<small>the highest point</small></div></div>
  <div id="whr" class="whr" style="opacity:0">That’s where <span class="hl">Triangle Worldwide</span> is going.</div>
  <div id="apl2" style="position:absolute;left:760px;top:560px;opacity:0">${apexLogo(120)}</div>`);
 mood('present');look(-.8,.1);
 await L.clip('e2b',[
  ['Look at our logo',()=>{$('#tri',s).classList.add('on');sfx('sparkle');}],
  ['A triangle',()=>{$('#triO',s).classList.add('on');sfx('whoosh');}],
  ['highest point',()=>$('#climb',s).classList.add('on')],
  ['the apex',()=>{$('#apexT',s).classList.add('on');$('#apexG',s).classList.add('on');const p=stagePt($('#apexG',s));burst(p.x,p.y,40,['#ffc83d','#fff','#ff5fa2']);sparkleAt(p.x,p.y);sfx('ding');mood('excited');}],
  ['very top',()=>{$('#bgfx').classList.add('rays-on');pointAt($('#apexG',s),{hand:'point',ms:1500});}],
  ["That's where",()=>{show($('#whr',s));mood('present');}],
  ['is going',()=>{show($('#apl2',s));sfx('sparkle');confetti(60);}],
 ]);
 await L.pad(.35);
 $('#bgfx').classList.remove('rays-on');
}

async function sPhone(L){theme('apex');
 const s=await L.swap(`<div class="pholo"></div><div id="phone"><div class="notch"></div><div class="scr"><div class="appbar">${apexLogo(30)}<span style="font-size:13px;color:var(--mut)">8:47</span></div><div class="notif" id="notif"><b>HR · Announcement</b><br>Kick-Off 2027 photos are up 📸</div><div id="panes"></div></div></div>
  <div class="side"><div class="gk" id="sk"></div><h2 id="sh"></h2><ul id="sl"></ul></div>`);
 later(100,()=>{on($('#phone',s));on($('.pholo',s));});
 gpos(1350,175,.92,false,!!L.ff);
 const panes=$('#panes',s);let curPane=null;
 const pane=html=>{const p=el(`<div class="pane pre">${html}</div>`);panes.appendChild(p);later(40,()=>p.classList.remove('pre'));if(curPane){const o=curPane;o.classList.add('out');later(600,()=>o.remove());}curPane=p;sfx('whoosh');return p;};
 const side=(k,h,items)=>{$$('.stamp,.eye',s).forEach(x=>{x.style.transition='opacity .4s';x.style.opacity=0;later(450,()=>x.remove());});$('#sk',s).textContent=k;const H=$('#sh',s);H.innerHTML=h;kinetic(H,0);$('#sl',s).innerHTML=items.map(i=>`<li>${i}</li>`).join('');};
 const li=i=>()=>{on($$('#sl li',s)[i]);sfx('pop');};
 // e3 profile
 side('APEX · step one','Your profile, <span class="hl">done once.</span>',['Photo &amp; full name','Contact &amp; emergency contact','Licence &amp; blood group']);
 let p=pane(`<div style="text-align:center;margin-bottom:14px"><div id="av" style="width:96px;height:96px;margin:0 auto;border-radius:50%;background:#2a2463;border:3px dashed #5a52a0;display:grid;place-items:center;font-size:44px;transition:all .5s">📷</div><div style="font-weight:700;margin-top:8px;font-size:18px" id="pn">Your name</div><div style="font-size:12px;color:var(--mut)">Profile <span id="ppct">0</span>% complete</div></div>
  ${[['Full name','Your full name'],['Phone','+60 1x-xxx xxxx'],['Emergency contact','Name · phone'],['Licence','Class D / E · exp. 2029'],['Blood group','O+']].map(f=>`<div class="fld"><span>${f[0]}</span><b>${f[1]}</b></div>`).join('')}`);
 const flds=$$('.fld',p);
 const fillF=i=>()=>{flds[i].classList.add('ok');sfx('pop');$('#ppct',s).textContent=[20,40,60,80,100][i];};
 mood('present');look(-1,0);
 await L.clip('e3',[
  ['One app',()=>mood('excited')],
  ['Step one',()=>{li(0)();mood('present');}],
  ['Photo',()=>{const a=$('#av',s);a.style.background='linear-gradient(135deg,#2ee6d6,#9b7bff)';a.style.border='3px solid #fff';a.textContent='🙂';$('#pn',s).textContent='You';sfx('pop');}],
  ['Full name',fillF(0)],['Contact details',()=>{fillF(1)();li(1)();}],['Emergency contact',fillF(2)],['Licence',()=>{fillF(3)();li(2)();}],['Blood group.',fillF(4)],
  ['Why blood',()=>{flds[4].style.background='rgba(255,59,47,.28)';flds[4].classList.add('pop');mood('sneaky');}],
  ['seconds matter',()=>{mood('present');kw('❤️ seconds matter',{x:380,y:380,size:70});}],
  ['Done.',()=>{const ph=stagePt($('#phone',s));burst(ph.x,ph.y-120,26);sfx('sparkle');stampAt(s,'Done ✓',780,560,'#2ee6d6');}],
 ]);
 await L.pad(.3);
 // e4 clock-in
 side('APEX · every morning','Clock in. <span class="hl">Counted.</span>',['Clock-in &amp; clock-out','Attendance recorded','On-time streak your HOD can see']);
 p=pane(`<div style="text-align:center;margin-top:20px"><div style="font-size:14px;color:var(--mut)">HQ · Glenmarie</div><div style="font-family:var(--hd);font-size:58px;font-weight:700;margin:6px 0 20px">8:52</div>
  <div id="cib" style="width:180px;height:180px;margin:0 auto;border-radius:50%;background:radial-gradient(circle,#3a7bff,#2042a8);display:grid;place-items:center;font-weight:800;font-size:24px;box-shadow:0 0 0 12px rgba(58,123,255,.18),0 0 50px rgba(58,123,255,.5);transition:all .4s">CLOCK IN</div>
  <div id="cio" style="margin-top:22px;font-weight:700;color:var(--teal);opacity:0;transition:opacity .4s">✓ Clocked in · on time</div>
  <div style="display:flex;gap:6px;justify-content:center;margin-top:22px" id="streak">${Array.from({length:10},()=>`<i style="width:18px;height:18px;border-radius:5px;background:#2a2463;display:block;transition:background .3s"></i>`).join('')}</div><div style="font-size:13px;color:var(--mut);margin-top:8px">🔥 <span id="stk">0</span>-day on-time streak</div></div>`);
 mood('present');
 await L.clip('e4',[
  ['magic starts',()=>mood('excited')],
  ['clock in',()=>{const b=$('#cib',s);b.style.transform='scale(.9)';later(180,()=>{b.style.transform='none';b.style.background='radial-gradient(circle,#2ee6d6,#119c92)';b.textContent='✓';b.style.fontSize='70px';$('#cio',s).style.opacity=1;});sfx('ding');li(0)();mood('present');}],
  ['Recorded',li(1)],
  ['on-time streak',()=>{stag($$('#streak i',s),110,(x,i)=>{x.style.background='#2ee6d6';$('#stk',s).textContent=i+1;});li(2)();}],
  ['Counting',()=>sfx('sparkle')],
  ['your HOD',()=>{mood('sneaky');look(-1,0);s.appendChild(el(`<div class="pop eye" style="left:760px;top:600px">👀</div>`));}],
 ]);
 await L.pad(.3);
 // e5 meetings
 side('APEX · meetings','Meetings <span class="hl">meet Outlook.</span>',['Created in APEX','Synced to your Outlook calendar','Conference room booked']);
 p=pane(`<div style="font-weight:700;margin-bottom:10px">Today · Mon 4 Jan</div>
  ${[['9:00','Daily huddle','HQ'],['10:00','Sales Meeting','Conference Room A'],['14:30','SSHE walkabout','Yard']].map((m,i)=>`<div class="fld mt" style="opacity:0;transition:all .4s;transform:translateX(30px);display:block"><div style="display:flex;justify-content:space-between"><b style="opacity:1">${m[1]}</b><span>${m[0]}</span></div><div style="font-size:12px;color:var(--mut);margin-top:4px">📍 ${m[2]} <span class="bk" style="color:var(--teal);opacity:0;transition:opacity .3s">${i===1?' · Room booked ✓':''}</span></div></div>`).join('')}
  <div id="ol" style="margin-top:18px;display:flex;align-items:center;gap:10px;justify-content:center;font-size:13px;color:var(--mut);opacity:0;transition:opacity .4s"><span style="background:#0a64d6;color:#fff;font-weight:800;border-radius:6px;padding:4px 8px">O</span> Synced with Outlook ⇄</div>`);
 await L.clip('e5',[
  ['Got a meeting',()=>{stag($$('.mt',s),200,m=>{m.style.opacity=1;m.style.transform='none';});li(0)();}],
  ['Outlook',()=>{$('#ol',s).style.opacity=1;li(1)();sfx('ding');}],
  ['Booked',()=>{$$('.bk',s).forEach(b=>b.style.opacity=1);li(2)();sfx('pop');}],
  ['Same app',()=>mood('excited')],
 ]);
 await L.pad(.3);
 // e6 kanban
 side('APEX · action items','From minutes <span class="hl">to your board.</span>',['You are the champion','It lands on your Kanban board','To do → In progress → Review → Done']);
 p=pane(`<div class="fld" style="display:block;margin-bottom:14px"><div style="font-size:12px;color:var(--mut)">Minutes · Sales Meeting</div><div style="font-size:14px;margin-top:4px">Action: Update HIRARC for KLIA<br><span style="color:var(--yel)">Champion: You</span></div></div>
  <div class="kb">${['TO DO','IN PROGRESS','REVIEW','DONE'].map(c=>`<div class="col" style="min-height:150px"><h5>${c}</h5></div>`).join('')}</div>`);
 const kc=el(`<div class="kcard">Update HIRARC · KLIA<small>Due Fri · You</small></div>`);
 const mv=k=>()=>{const cols=$$('.kb .col',s);cols[k].appendChild(kc);kc.classList.remove('pop');void kc.offsetWidth;kc.classList.add('pop');sfx('pop');};
 await L.clip('e6',[
  ['champion',()=>{li(0)();mood('present');}],
  ['Boom',()=>{mv(0)();li(1)();mood('excited');kw('BOOM!',{x:880,y:610,size:150});}],
  ['In progress',()=>{mv(1)();li(2)();}],['Review',mv(2)],
  ['Done',()=>{mv(3)();kc.style.background='#2ee6d6';sfx('ding');}],
 ]);
 await L.pad(.3);
 // e7 notifications + chat
 side('APEX · stay in the loop','You <span class="hl">saw it.</span>',['HR announcements: phone + email','Team messaging built in','No more “did you see the email?”']);
 p=pane(`<div class="ann" id="ann"><div class="annp">📸</div><small>HR · Announcement</small><b>Kick-Off 2027 photos are up</b><i></i><i style="width:70%"></i></div><div class="cht"><div style="font-weight:700;margin-bottom:12px">💬 SSHE Committee</div><div class="chat">${[['them','Toolbox talk moved to 9am tomorrow'],['me','Noted 👍'],['them','Bring the iCOP checklist'],['me','Already in APEX 😎']].map(c=>`<div class="${c[0]}">${c[1]}</div>`).join('')}</div></div>`);
 mood('present');
 await L.clip('e7',[
  ['HR has',()=>{on($('#notif',s));sfx('ding');li(0)();}],
  ['your phone',()=>{$('#ann',s).classList.add('on');sfx('pop');}],
  ['your email',()=>{const m=el(`<div class="gcard mailc" id="mailc"><div class="mli">✉️</div><div><small>Inbox · just now</small><b>HR: Kick-Off 2027 photos are up</b></div></div>`);s.appendChild(m);show(m);}],
  ['Need your team',()=>{$('#notif',s).classList.remove('on');$('#ann',s).classList.add('off');$('.cht',s).classList.add('on');unstamp($('#mailc',s));stag($$('.chat div',s),420,c=>{on(c);sfx('pop');});li(1)();}],
  ['No more',()=>{li(2)();mood('sneaky');}],
  ['You saw it',()=>stampAt(s,'Seen ✓✓',780,560,'#2ee6d6')],
 ]);
 await L.pad(.3);
 // e8 everything
 side('APEX · and everything else','One login. <span class="hl">One app.</span>',['Onboarding · grievances · strength test','Medical claims · staff directory','Points &amp; ranks: Novice → Legend']);
 const APPS=[['Onboarding','rocket','var(--teal)'],['Grievances','chat','var(--pur)'],['Strengths','spark','var(--yel)'],['Medical','heart','var(--red)'],['Directory','user','var(--teal)'],['Ranks','trophy','var(--yel)'],['Meetings','cal','var(--pur)'],['Tasks','check','var(--teal)'],['Attendance','clock','var(--red)']];
 p=pane(`<div class="appgrid">${APPS.map(a=>`<div><i style="background:${a[2]}">${ic(a[1])}</i>${a[0]}</div>`).join('')}</div><div class="ranks">${['Novice','Amateur','Semi-Pro','Pro','Pro Max','Ultra','Legend'].map(r=>`<span>${r}</span>`).join('')}</div>`);
 const apps=$$('.appgrid div',s);const ap=i=>()=>{on(apps[i]);sfx('pop');};
 await L.clip('e8',[
  ["there's more",()=>mood('excited')],
  ['Onboarding',()=>{ap(0)();li(0)();}],['Grievances',ap(1)],['Strength test',ap(2)],
  ['Medical claims',()=>{ap(3)();li(1)();}],['Staff directory',ap(4)],
  ['points and ranks',()=>{ap(5)();li(2)();const rs=$$('.ranks span',s);stag(rs,240,r=>{rs.forEach(x=>x.classList.remove('on'));r.classList.add('on');});}],
  ['One login',()=>stag(apps.slice(6),150,a=>{on(a);sfx('pop');})],
  ['One app',()=>{const ph=stagePt($('#phone',s));burst(ph.x,ph.y,30);sfx('sparkle');mood('excited');}],
 ]);
 await L.pad(.35);
}

async function sE9(L){theme('apex');
 await L.fly(1300,170,1);
 const Q=[['Q1','Build &amp; pilot','Profiles, attendance, meetings'],['Q2','Pilot &amp; refine','More departments, feedback'],['Q3','Test &amp; finalise','Company-wide testing'],['Q4','Launch 🎉','At the Annual Dinner']];
 const s=await L.swap(`<div class="gk">Wish 03 · APEX · roadmap</div><h2 class="gt1">From pilot <span class="hl">to party.</span></h2>
  <div class="chip andr" id="andr" style="opacity:0">🤖 Android first</div>
  <svg width="1270" height="820" style="position:absolute;left:0;top:0;overflow:visible"><path class="stairln" d="M40,770 L340,770 L340,660 L640,660 L640,550 L940,550 L940,440 L1230,440"/></svg>
  ${Q.map((q,i)=>`<div class="gcard step ${i==3?'star':''}" style="left:${40+i*300}px;top:${540-i*110}px;opacity:0"><div class="q">${q[0]}</div><div class="qt">${q[1]}</div><div class="qd">${q[2]}</div></div>`).join('')}
  <div id="rocket" class="rocket">🚀</div>
  <div id="outfit" class="gcard outfit" style="opacity:0">🤵 Outfit loading… <div class="ob"><i></i></div></div>`);
 mood('present');look(-.8,.2);
 const rc=$$('.step',s);
 await L.clip('e9',[
  ['Android first',()=>{show($('#andr',s));mood('excited');}],
  ['first half',()=>{show(rc[0]);later(500,()=>show(rc[1]));mood('present');}],
  ['In Q3',()=>show(rc[2])],
  ['the launch',()=>{mood('excited');W3.warp();const r=$('#rocket',s);r.style.opacity=1;later(30,()=>{r.style.left='1010px';r.style.top='150px';});sfx('whoosh');}],
  ['Annual Dinner',()=>{show(rc[3]);confetti(160);sfx('boom');fireworks(3);}],
  ['picking my outfit',()=>{mood('sneaky');pose({armR:-155});const o=$('#outfit',s);show(o);}],
 ]);
 await L.pad(.4);
}

async function sF1(L){theme('fin');
 const W=[['1K','LinkedIn followers','Fewer posts, better stories','#ff3b2f'],['100%','SSHE compliant','Digital first, audit-ready','#2ee6d6'],['100%','Fr8labs','From 1 February 2027','#ffc83d'],['LIVE','APEX','Launched at the Annual Dinner','#9b7bff']];
 const s=await L.swap(`<div class="gk">The 2027 wishes</div><h2 class="gt1"><span class="wn" id="wn"><span class="w3n">3</span><span class="w4n">4</span></span> wishes, <span class="hl">granted.</span></h2>
  <div class="wish">${W.map((w,i)=>`<div class="gcard st" style="opacity:0;--c1:${w[3]}"><div class="n" style="color:${w[3]};width:auto;min-width:150px;font-size:66px">${w[0]}</div><div><h4>${i==3?apexLogo(40):w[1]}</h4><p>${w[2]}</p></div></div>`).join('')}</div>`);
 const wc=$$('.wish .gcard',s);const win=i=>()=>show(wc[i]);
 mood('present');look(-.6,0);
 await L.clip('f1',[
  ['count the 2027',()=>mood('excited')],
  ['One thousand',win(0)],['SSHE compliance',win(1)],['Fr8labs by',win(2)],['And APEX',()=>{win(3)();sfx('sparkle');}],
  ['four wishes',()=>{$('#wn',s).classList.add('struck');sfx('stamp');mood('tired');later(400,()=>{const p=stagePt($('#wn',s));burst(p.x,p.y,24);});}],
  ['only grant three',()=>{const w=$('#wn',s);w.classList.remove('wig');void w.offsetWidth;w.classList.add('wig');gesture('R',[150,24,0,'open'],1200);}],
  ["You're welcome",()=>{mood('sneaky');pose({armR:-155});sfx('sparkle');R.nod.vel+=120;}],
 ]);
 await L.pad(.4);
}

async function sF2(L){theme('fin');
 const s=await L.swap(`<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center"><div class="gk">Muthusamy's last request</div>
  <h2 class="gt1" style="font-size:80px">No more <span class="clk2">2 a.m.</span> prompts.</h2>
  <div id="team" class="teamline" style="opacity:0">But this team made <span class="hl">2026</span> work.</div>
  <div id="leg" style="opacity:0"><div class="legend">2027…<br>legendary!</div></div></div>`);
 await L.fly(1180,150,1.04);
 mood('tired');look(-1,.6);
 await L.clip('f2',[
  ['No more two',()=>later(500,()=>$('.clk2',s).classList.add('x'))],
  ['his sleep',()=>{s.appendChild(el(`<div class="pop zz" style="left:860px;top:80px">💤</div>`));pose({lid:.7});}],
  ['But honestly',()=>{mood('neutral');look(0,0);R.smile.t=.6;}],
  ['This team',()=>{show($('#team',s));hearts(12);mood('present');}],
  ["let's make",()=>mood('excited')],
  ['legendary',()=>{show($('#leg',s));sfx('boom');flash(.5,500);$('#bgfx').classList.add('rays-on');fireworks(6);confetti(160);}],
 ]);
}

async function sClose(L){
 if(!L.ff){
  // he glances at the timer, decides it is far too long, and snaps it forward
  const slack=T0+CLOSE_AT-clkNow();
  if(slack>4){mood('neutral');lockReact=performance.now()+6000;look(1,-1);R.browL.t=.9;R.browR.t=-.2;await L.pad(.9);
   mood('sneaky');await L.seg('d1','Fine.',.75,'Fine.');
   pointAt($('#timer'),{side:'R',ms:2400,zap:false});await L.pad(.35);
   sfx('snap');zap('R',$('#timer'));sfx('whoosh');
   $('#timer').animate([{transform:'scale(1)'},{transform:'scale(1.25) rotate(-4deg)',offset:.3},{transform:'scale(1) rotate(3deg)',offset:.7},{transform:'scale(1)'}],{duration:1500});
   const from=T0,to=T0-(slack-.05);await L.tween(1400,p=>{T0=from+(to-from)*(1-Math.pow(1-p,3));});
   {const t=stagePt($('#timer'));burst(t.x,t.y,24);}mood('sneaky');R.smile.t=1;await L.pad(1.0);mood('neutral');}
  await L.until(T0+CLOSE_AT);
 }
 $('#bgfx').classList.remove('rays-on');theme('dark');clearScene();
 mood('point_jaya');lockReact=performance.now()+30000;
 await L.fly(1250,190,1);pointAt({x:150,y:1010},{ms:4400,zap:false});
 const mic=scene(`<div class="micc"><div class="micr"><i></i><i></i><i></i><b>🎤</b></div><div><div class="kicker" style="font-size:18px;color:#ff6a5f">● Live</div><div class="big" style="font-size:64px;margin-top:8px">Mr. Jaya</div><div class="mut" style="font-size:26px;margin-top:8px">The floor is yours</div></div></div>`);
 await L.clip('g1',[[0,()=>bubble('Mr. Jaya, 10 seconds. Anything?')],['ten seconds',()=>$('.micc',mic).classList.add('on')]]);
 music('genie',.04,1.5);   // quiet while Jaya says his piece
 // gap for "uh... thank you"
 gesture('R',[34,-150,-20,'open'],3000);R.tilt.t=-9;look(-1,.8);R.browL.t=.9;R.browR.t=.9;R.smile.t=.2;R.lid.t=0;
 await L.pad(3.0);
 unbubble();clearScene();music('genie',.2,.8);
 mood('laugh');look(0,0);
 await L.clip('g2',[[0,()=>{if(!quiet())R.shake=5;}],[3.75,()=>{R.shake=0;mood('excited');gesture('R',[150,20,0,'open'],1500);}]]);
 // vanish into the lamp, then the screen switches off like an old TV
 sfx('whoosh');fxOn=false;
 G.genieAll.animate([{transform:'none',opacity:1},{transform:'translateY(10px) scale(.02) rotate(720deg)',opacity:.2}],{duration:900,easing:'cubic-bezier(.6,0,.4,1)',fill:'forwards'});
 {const l=spoutXY();smoke(l.x,l.y-40,16);}
 await L.wait(820);
 sfx('poof');{const l=lampXY();burst(l.x,l.y,30);smoke(l.x,l.y,14,'#ffffff');}
 G.lamp.animate([{transform:'none',opacity:1},{transform:'scale(1.3)',opacity:1,offset:.3},{transform:'scale(0)',opacity:0}],{duration:450,fill:'forwards'});
 await L.wait(450);
 $('#timer').classList.remove('warn');music('genie',0,3);
 sfx('tvoff');frame.classList.add('tvoff');
 later(450,()=>$('#tvdot').animate([{opacity:0,transform:'scale(1)'},{opacity:1,transform:'scale(1.4)',offset:.2},{opacity:0,transform:'scale(0)'}],{duration:900,fill:'forwards'}));
 later(1100,()=>{$('#blackout').style.opacity=1;});
}

const SCENES=[
 {id:'intro',clips:['a0','a1'],run:sIntro},
 {id:'b0',clips:['b0'],run:sB0},{id:'b1',clips:['b1'],run:sB1},{id:'b2',clips:['b2'],run:sB2},
 {id:'c1',clips:['c1'],run:sC1},{id:'c2',clips:['c2'],run:sC2},{id:'c2b',clips:['c2b'],run:sC2b},{id:'c34',clips:['c3','c4'],run:sC34},
 {id:'d1',clips:['d1'],run:sD1},{id:'d2',clips:['d2'],run:sD2},{id:'d3',clips:['d3'],run:sD3},
 {id:'e012',clips:['e0','e1','e2'],run:sE012},{id:'e2b',clips:['e2b'],run:sE2b},{id:'phone',clips:['e3','e4','e5','e6','e7','e8'],run:sPhone},
 {id:'e9',clips:['e9'],run:sE9},{id:'f1',clips:['f1'],run:sF1},{id:'f2',clips:['f2'],run:sF2},{id:'close',clips:['g1','g2'],run:sClose}];
const ORDER=SCENES.flatMap(s=>s.clips);
/* nominal timeline (seconds after the timer appears) so the timer stays honest when you jump around */
const NOM={};(function(){let t=.8;for(const id of ORDER){if(id==='a0'||id==='a1'||id==='g1'||id==='g2')continue;NOM[id]=t;t+=DATA[id].d+.9;}NOM.g1=CLOSE_AT;NOM.g2=CLOSE_AT+DATA.g1.d+3.0;})();

const SHOW={started:false};
async function runFrom(si,ff){const ep=EPOCH;const L=mkL(ep,ff);if(ff)QUIET=true;
 try{for(let k=si;k<SCENES.length;k++){W3.go(SCENES[k].clips[0],!!L.ff);await SCENES[k].run(L);L.ok();}}catch(e){if(e!==ABORT)console.error(e);}finally{if(ep===EPOCH)QUIET=false;}}
async function startGenie(){
 if(genieMode)return;genieMode=true;ac();
 document.body.classList.add('gm');$('#gstage').classList.add('on');
 clkStart();SHOW.started=true;EPOCH++;runFrom(0,null);
}

/* ---------- navigation inside the genie show ---------- */
function navPos(){if(curPlay&&curPlay.ep===EPOCH&&!curPlay.fin)return{id:curPlay.id,t:curPlay.a.currentTime,live:true};return{id:NAV.id,t:NAV.t,live:false};}
/* back out of the genie show into Jaya's slides: everything goes quiet and he will arrive afresh next time */
function exitGenie(to){if(!genieMode)return;if(paused){paused=false;$('#pausebadge').style.display='none';clkResume();}
 EPOCH++;resetStage(0);NAV={id:null,t:0};T0=null;$('#timer').classList.remove('on','warn');stopSfx();music('genie',0,20);
 genieMode=false;SHOW.started=false;document.body.classList.remove('gm');$('#gstage').classList.remove('on');clearTimeout(genieTimer);go(to);}
function navSeek(dir){if(!SHOW.started)return;const p=navPos();if(dir<0&&(!p.id||p.id===ORDER[0])){exitGenie(slides.length-2);return;}if(!p.id)return;const i=ORDER.indexOf(p.id),st=sentStarts(p.id);let tg=null;
 if(dir>0){const nx=st.find(s=>s>p.t+.3);if(nx!=null&&p.live)tg={id:p.id,t:nx};else if(i+1<ORDER.length)tg={id:ORDER[i+1],t:0};}
 else{let k=0;st.forEach((s,j)=>{if(s<=p.t+.05)k=j;});
  if(p.t-st[k]>1.2)tg={id:p.id,t:st[k]};else if(k>0)tg={id:p.id,t:st[k-1]};else if(i>0){const pid=ORDER[i-1],ps=sentStarts(pid);tg={id:pid,t:ps[ps.length-1]};}else tg={id:p.id,t:0};}
 if(tg)goTo(tg);}
function navClip(dir){if(!SHOW.started)return;const p=navPos();if(dir<0&&(!p.id||p.id===ORDER[0])){exitGenie(slides.length-2);return;}if(!p.id)return;const i=ORDER.indexOf(p.id);
 if(dir>0){if(i+1<ORDER.length)goTo({id:ORDER[i+1],t:0});}else goTo(p.t>1.5||i===0?{id:p.id,t:0}:{id:ORDER[i-1],t:0});}
function resetStage(si){
 if(curAudio)curAudio.pause();curAudio=null;curPlay=null;curLine=null;caption('');unbubble();
 C.innerHTML='';FX.innerHTML='';$$('.kwpop,.heart,.chap').forEach(e=>e.remove());
 $('#dimmer').classList.remove('on');$('#bgfx').classList.remove('rays-on');
 frame.classList.remove('tvoff');$('#blackout').style.opacity=0;
 [G.genieAll,G.lamp,G.wrap,$('#timer'),$('#tvdot'),$('#flash')].forEach(e=>e.getAnimations().forEach(a=>{if(!(window.CSSAnimation&&a instanceof CSSAnimation))a.cancel();}));
 G.genieAll.style.opacity=1;G.lamp.style.opacity=1;fxOn=true;
 over.L=over.R=null;R.shake=0;lockReact=performance.now()+800;mood('neutral');look(0,0);
 gpos(1300,170,1,false,true);
 const intro=SCENES[si].id==='intro';
 slides[cur].getAnimations().forEach(a=>a.cancel());slides[cur].style.display=intro?'':'none';
 music('genie',intro?0:MV,intro?8:2);
 $('#gchrome').classList.toggle('on',!intro);
}
function goTo(tg){
 if(paused){paused=false;$('#pausebadge').style.display='none';clkResume();}
 const p=curPlay&&curPlay.ep===EPOCH&&!curPlay.fin?curPlay:null;
 if(NOM[tg.id]==null){T0=null;$('#timer').classList.remove('on','warn');}else{T0=clkNow()-NOM[tg.id]-tg.t;$('#timer').classList.add('on');}
 if(p&&p.id===tg.id&&tg.t>=p.a.currentTime-.01){p.jump(tg.t);return;}
 EPOCH++;
 const si=SCENES.findIndex(s=>s.clips.includes(tg.id));
 resetStage(si);
 runFrom(si,{clip:tg.id,t:tg.t});
}

/* ---------- input ---------- */
function togglePause(){if(!genieMode)return;paused=!paused;$('#pausebadge').style.display=paused?'block':'none';
 if(paused){clkPause();if(curAudio)curAudio.pause();R.lid.t=.05;R.browL.t=R.browR.t=.6;look(0,0);}
 else{clkResume();if(curAudio){if(curLine&&curLine.a===curAudio){const now=curAudio.currentTime;let s=curLine.starts[0];for(const t of curLine.starts)if(t<=now-.05)s=t;curAudio.currentTime=Math.max(curLine.starts[0],s-.08);}
  curAudio.play().catch(()=>{});}mood(curMood);}}
const NEXTK=['ArrowRight','PageDown',' ','Enter','ArrowDown'],PREVK=['ArrowLeft','PageUp','ArrowUp','Backspace'];
addEventListener('keydown',e=>{ac();const k=e.key;
 if(k==='Home'){e.preventDefault();if(genieMode)exitGenie(0);else go(0);return;}
 if(genieMode){
  if(k==='ArrowRight'&&e.shiftKey){e.preventDefault();navClip(1);return;}
  if(k==='ArrowLeft'&&e.shiftKey){e.preventDefault();navClip(-1);return;}
  if(NEXTK.includes(k)){e.preventDefault();navSeek(1);return;}
  if(PREVK.includes(k)){e.preventDefault();navSeek(-1);return;}
 }else{
  if(NEXTK.includes(k)){e.preventDefault();go(cur+1);return;}
  if(PREVK.includes(k)){e.preventDefault();go(cur-1);return;}
 }
 if(k==='p'||k==='P'){togglePause();}
 else if(k==='c'||k==='C'){capsOn=!capsOn;if(!capsOn)caption('');}
 else if(k==='m'||k==='M'){MUS.on=!MUS.on;}
 else if(k==='f'||k==='F'){if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});else document.exitFullscreen();}
 else if(k==='g'||k==='G'){if(!genieMode){slides[cur].classList.remove('on');cur=slides.length-1;slides[cur].classList.add('on');clearTimeout(genieTimer);startGenie();}}
 else if(k==='r'||k==='R'){location.reload();}
 else if(k==='h'||k==='H'||k==='?'){const h=$('#help');h.style.display=h.style.display==='block'?'none':'block';}
});
frame.addEventListener('click',()=>{ac();if(genieMode)togglePause();else go(cur+1);});
frame.addEventListener('contextmenu',e=>{e.preventDefault();if(genieMode)navSeek(-1);else go(cur-1);});
