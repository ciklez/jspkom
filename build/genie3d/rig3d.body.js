/* ================= FEELINGS =================
   sm smile(+)/sad mouth(-) | bi bo brow inner/outer | fu furrow | lu ll upper/lower lid | cu smiling-eye curve | ti lid slant (+angry, -sad)
   ear perk/droop | ij resting open mouth | hp hr head pitch/roll | sl slump | en energy | gl wet eyes | pu pupil */
const FE0={sm:0,bi:0,bo:0,fu:0,lu:.22,ll:.12,cu:0,ti:0,ear:0,ij:0,up:0,wd:0,pk:0,qu:0,as:0,sn:0,ch:0,hp:0,hr:0,sl:0,en:.8,gl:0,pu:1,rd:0};
const FE={
 warm:{sm:.42,bi:.15,bo:.15,lu:.22,ll:.18,ear:.05},
 happy:{sm:.80,bi:.42,bo:.42,lu:.16,ll:.38,cu:.14,ear:.16,ch:.3,en:1},
 joy:{sm:1,bi:.78,bo:.78,lu:.08,ll:.46,cu:.20,ear:.28,ij:.42,up:.6,wd:.4,ch:.5,hp:-.06,en:1.35,pu:1.12},
 proud:{sm:.62,bi:.10,bo:.38,lu:.38,ll:.30,cu:.10,hp:-.15,ear:.12,sl:-.7,en:.9},
 soft:{sm:.50,bi:.66,bo:.05,lu:.30,ll:.34,cu:.10,ti:-.16,gl:.8,hr:.10,ear:-.06,en:.5,pu:1.22},
 sad:{sm:-.95,bi:1,bo:-.62,fu:.35,lu:.36,ti:-.42,ear:-.58,qu:.7,gl:1,hp:.17,hr:.09,sl:1,en:.32,pu:1.15},
 plead:{sm:-.30,bi:1.05,bo:-.2,lu:.08,ll:.16,ti:-.32,gl:1,hr:.12,hp:.07,ear:-.35,sl:.4,en:.5,pu:1.34,qu:.4},
 worried:{sm:-.32,bi:.88,bo:.1,fu:.3,lu:.14,ti:-.22,ear:-.25,en:.8},
 tired:{sm:-.36,bi:.36,bo:-.55,lu:.57,ti:-.28,ear:-.42,hp:.12,sl:.85,en:.38,rd:.5},
 annoyed:{sm:-.40,bi:-.45,bo:.28,fu:.6,lu:.44,ll:.22,ti:.22,as:.25,ear:-.12,en:.8},
 angry:{sm:-.75,bi:-.95,bo:.45,fu:1,lu:.32,ll:.34,ti:.50,sn:.8,ear:-.26,hp:.08,en:1.3,pu:.85,rd:.6},
 surprised:{sm:.10,bi:1.15,bo:1.15,lu:-.10,ll:-.08,ear:.42,ij:.34,pk:.35,hp:-.09,en:1.1,pu:.82},
 sneaky:{sm:.72,as:.7,bi:-.25,bo:.55,lu:.42,ll:.42,ti:.12,ear:.06,hr:-.10,hp:.05,en:.7},
 whisper:{sm:.24,as:.3,bi:.32,bo:.5,lu:.30,ll:.25,hp:.10,ear:.10,en:.5},
 think:{sm:.05,as:.6,bi:.1,bo:.5,lu:.30,ll:.2,hr:.11,en:.6},
 laugh:{sm:1,bi:.7,bo:.6,lu:1,ll:1,cu:.35,ij:.62,up:.6,wd:.4,ear:.3,ch:.6,hp:-.17,en:1.5},
};
const FK={};for(const k in FE0)FK[k]=Sp(FE0[k],k[0]==='h'||k==='sl'?52:150,k[0]==='h'||k==='sl'?10:18);FK.ear.k=120;FK.ear.c=9;
let emoName='warm',emoKey='',emoAct=0;
function emotion(){let e=null;if(curAudio&&typeof emoNow==='function'){const q=emoNow();if(q){e=q.e;if(q.key!==emoKey){emoKey=q.key;if(q.act)act(q.act);if(FE[q.e]&&q.e!==emoName&&Math.random()<.6)blinkAt=0;}}}
 if(!e&&!curAudio&&performance.now()-lastTalk<1500&&emoKey)e=emoName;if(!e)e=(MOODS[curMood]||MOODS.neutral).e;return FE[e]?e:'warm';}
/* small acting beats that ride on top of a feeling */
const ABT={shake:0,nod:0,hop:0,sigh:0,wink:0,dbl:0};
function act(a){const n=performance.now()/1000;ABT[a]=n;if(a==='hop'){PH.vy+=5.2;}if(a==='nod')R.nod.vel+=170;if(a==='dbl'){look(-.7,.1);setTimeout(()=>look(0,0),420);}}
const since=a=>performance.now()/1000-(ABT[a]||-99);

/* ================= LIP-SYNC =================
   real phoneme timings from the recording; neighbouring sounds overlap (co-articulation), lips always meet on m/b/p */
const o=(jaw,wide,round,x={})=>Object.assign({jaw,wide,round,close:0,tuck:0,tongue:0,upper:0,w:1},x);
const PV={_:o(0,0,0,{w:.55}),AA:o(.95,.10,0),AE:o(.80,.50,0,{upper:.3}),AH:o(.55,.12,0,{w:.85}),AO:o(.80,0,.50),EH:o(.55,.42,0,{upper:.2}),ER:o(.32,0,.50),IH:o(.32,.50,0,{upper:.2,w:.85}),IY:o(.20,.95,0,{upper:.45}),
 OW:o(.55,0,.78,{w:1.15}),UH:o(.34,0,.60),UW:o(.20,0,1,{w:1.2}),W:o(.12,0,1,{w:1.2}),Y:o(.18,.60,0,{upper:.2,w:.7}),M:o(0,.05,0,{close:1,w:1.5}),B:o(0,.05,.05,{close:1,w:1.5}),P:o(0,.05,.05,{close:1,w:1.5}),
 F:o(.10,.15,0,{tuck:1,upper:.55,w:1.4}),V:o(.12,.12,0,{tuck:1,upper:.5,w:1.4}),TH:o(.22,.15,0,{tongue:1,upper:.2,w:1.1}),DH:o(.22,.12,0,{tongue:1,upper:.2}),L:o(.34,.20,0,{tongue:.95,upper:.15}),
 T:o(.16,.28,0,{tongue:.6,upper:.25,w:.6}),D:o(.18,.25,0,{tongue:.6,upper:.2,w:.6}),N:o(.18,.22,0,{tongue:.65,upper:.15,w:.6}),S:o(.07,.42,0,{upper:.4,w:.95}),Z:o(.08,.40,0,{upper:.4,w:.95}),
 SH:o(.12,0,.62,{upper:.35,w:1.1}),ZH:o(.12,0,.6,{upper:.35}),CH:o(.12,0,.62,{upper:.35,w:1.1}),JH:o(.14,0,.55,{upper:.35,w:1.05}),K:o(.34,.15,0,{w:.5}),G:o(.34,.12,0,{w:.5}),NG:o(.30,.15,0,{w:.6}),HH:o(.40,.10,0,{w:.4}),R:o(.20,0,.58,{w:.9})};
const DIPH={AY:['AA','IY',.60],AW:['AA','UW',.58],OY:['AO','IY',.55],EY:['EH','IY',.45]};
const PHS={};
function phones(id){if(PHS[id])return PHS[id];const p=(DATA[id]||{}).ph;if(!p)return null;const s=[];for(let i=0;i<p.length-1;i++){let a=p[i][0]/1000,b=p[i+1][0]/1000,k=p[i][1];
  if(DIPH[k]){const d=DIPH[k],m=a+(b-a)*d[2];s.push([a,m,d[0]],[m,b,d[1]]);}else if(k==='_'&&b-a<.07&&s.length){s[s.length-1][1]=b;}else s.push([a,b,k]);}return PHS[id]=s;}
const VS={jaw:0,wide:0,round:0,close:0,tuck:0,tongue:0,upper:0},VT={};const GAIN={round:1.25,wide:1.12,jaw:1.08};
function visemes(id,t,env){const s=phones(id);for(const k in VS)VT[k]=0;let W=0,cl=0,sil=1;if(!s){VT.jaw=env/9*.8;return VT;}
 let lo=0,hi=s.length-1;while(lo<hi){const m=(lo+hi)>>1;if(s[m][1]<t-.16)lo=m+1;else hi=m;}
 for(let i=lo;i<s.length&&s[i][0]<t+.16;i++){const[a,b,k]=s[i],v=PV[k]||PV.AH;const d=t<a?a-t:t>b?t-b:0,tau=k==='_'?.038:.040,g=Math.exp(-d*d/(tau*tau))*v.w;W+=g;for(const q in VS)VT[q]+=v[q]*g;
  if(v.close){const mid=(a+b)/2,h=Math.max(.028,(b-a)*.42),x=Math.abs(t-mid);cl=Math.max(cl,1-Math.max(0,Math.min(1,(x-h*.6)/.038)));}if(d===0&&k!=='_')sil=0;}
 if(W>0)for(const q in VS)VT[q]=Math.min(1.05,VT[q]/W*(GAIN[q]||1));
 VT.jaw*=.62+.55*Math.min(1,env/8);VT.jaw*=1-cl;VT.close=cl;VT.wide*=1-cl*.6;VT.upper*=1-cl;
 if(sil&&env>=3){const h=Math.min(1,env/8);VT.jaw=Math.max(VT.jaw,h*.75);VT.upper=Math.max(VT.upper,h*.3);}     // laughs, coughs, gasps follow the loudness
 return VT;}

let curAudio=null,curEnv=null,curVis=null,lastBeat=0,idleLookAt=0,blinkAt=performance.now()+2000,blinkT=-9999,lastTalk=-9999,blinkDbl=false;
/* stressed syllables: nods, brow flashes and small hand beats */
function beatCheck(e,i,now){const v=+e[i]||0;let mn=9;for(let k=Math.max(0,i-7);k<i;k++)mn=Math.min(mn,+e[k]||0);
 if(v-mn>=4&&now-lastBeat>300){lastBeat=now;const en=FK.en.v;R.nod.vel+=(50+v*9)*en;if(Math.random()<.55){FK.bi.vel+=2.6*en;FK.bo.vel+=2.6*en;}
  for(const s of['L','R'])if(!over[s]&&Math.random()<.6){R[s+'e'].vel+=(Math.random()*.9-.25)*190*en;R[s+'h'].vel+=(Math.random()-.5)*230*en;R[s+'s'].vel+=(Math.random()-.35)*60*en;}
  if(Math.random()<.3)R.tilt.vel+=(Math.random()-.5)*46*en;if(Math.random()<.22)R.hx.vel+=(Math.random()-.5)*3;}}

/* ================= BODY PHYSICS ================= */
const {V:v3,P3:mp,D3:md}=GN;
const PH={x:0,y:0,vx:0,vy:0,spin:0,spinT:-9,sq:0,pec:0,pecV:0,breath:0};
const AR={};for(const s of['L','R']){AR[s]={zu:Sp(0,80,11),zf:Sp(.35,80,11),px:Sp(-1,80,13),py:Sp(0,80,13),pz:Sp(.15,80,13),sp:Sp(.2,120,16)};for(let i=0;i<5;i++)AR[s]['c'+i]=Sp(.3,190-i*16,19-i*1.2);}
const DEF=a=>{if(a[4])return a[4];const h=a[3],q=a[0]+a[1];
 if(h==='fist'&&a[1]<-60)return{zu:-.22,zf:.5,palm:[0,-.2,-1]};
 if(h==='point')return{zu:.18,zf:.30,palm:[0,-.5,.85]};
 if(q>104)return{zu:.10,zf:.22,palm:[0,0,1]};
 if(q>44)return{zu:.24,zf:.42,palm:[.1,.85,.55]};
 return{zu:0,zf:.34,palm:[-1,0,.18],curl:CURL.relax};};
const step=(p,dt)=>{const a=p.k*(p.t-p.v)-p.c*p.vel;p.vel+=a*dt;p.v+=p.vel*dt;};
/* the body follows the feeling: big cheers are short, sad arms hang, proud fists go to the hips */
const HIP=[46,-118,0,'fist'],HANG=[13,-14,0,'open'],HEART=[24,-146,4,'open',{zu:.12,zf:.72,palm:[-.3,.1,-1],curl:[.15,.18,.22,.28,.1],spread:.2}],CHIN=[20,-158,0,'thumb',{zu:.25,zf:.62,palm:[-.4,.2,-1],curl:[.5,.8,.9,1,-.1]}],OPEN=[30,94,-6,'open'],REST=[24,-36,-6,'open'];
const FIST=[52,-104,0,'fist',{zu:.05,zf:.75,palm:[0,.1,-1]}],WIDE=[42,94,0,'open'];
const BODY={joy:[WIDE,WIDE],happy:[OPEN,REST],proud:[HIP,HIP],warm:[REST,OPEN],soft:[REST,HEART],sad:[HANG,HANG],plead:[HEART,HEART],tired:[HANG,HEART],worried:[OPEN,OPEN],annoyed:[HIP,HIP],angry:[FIST,FIST],surprised:[WIDE,WIDE],think:[HIP,CHIN],whisper:[REST,CHIN],sneaky:null,laugh:null};
let bodyE='',bodyAt=0;
function restPose(s,e,now){if(e!==bodyE){bodyE=e;bodyAt=now;}const m=curMood,cheer=e==='joy'||e==='surprised'||e==='happy'||e==='laugh';let P=BODY[e];if((e==='joy'||e==='surprised')&&now-bodyAt>2300)P=Math.floor((now-bodyAt)/2300)%2?[OPEN,HIP]:[REST,OPEN];if(!P||!curAudio)return base[s];
 if(m==='excited'&&(!cheer||now-moodAt>1700))return P[s==='L'?0:1];
 if((m==='present'||m==='neutral')&&/sad|plead|tired|soft|angry|think|worried/.test(e)&&now-moodAt>700)return P[s==='L'?0:1];
 if(m==='neutral'&&e!=='warm')return P[s==='L'?0:1];return base[s];}
/* a chain that remembers its shape: hair */
const HAIR=[[0,1.52,-.05,.13],[0,1.72,-.06,.112],[.05,1.90,-.10,.118],[.20,2.04,-.16,.108],[.42,2.06,-.22,.088],[.60,1.92,-.26,.058],[.66,1.72,-.26,.018]],hair=HAIR.map(()=>({p:null,v:[0,0,0]}));
const TAIL3=[[0,.05,0,.56],[-.03,-.42,.02,.50],[-.30,-.95,.10,.42],[-.72,-1.50,.22,.335],[-.95,-2.02,.32,.255],[-.62,-2.42,.36,.19],[0,-2.45,.30,.125],[.50,-2.22,.18,.08],[.86,-2.0,.05,.05]],tail=TAIL3.map(()=>({p:null,v:[0,0,0]}));
const RIB=[-.40,-.57].map((x,k)=>({x,k,n:Array.from({length:7},()=>({p:null,q:null}))}));
const ER={a:0,va:0,b:0,vb:0},ST={l:[0,0],r:[0,0],vl:[0,0],vr:[0,0]};let pHead=null,pHV=[0,0,0];
function chains(dt,t,B,HM,F,en){ // F = felt acceleration (units/s²) from his own movement across the stage
 const sub=2,h=dt/sub;
 for(let q=0;q<sub;q++){
  for(let i=0;i<HAIR.length;i++){const g=mp(HM,HAIR[i]);const n=hair[i];if(!n.p||i<2&&!i){n.p=g;continue;}const k=[0,900,420,230,150,110,90][i],c=[0,34,17,10.5,8,6.6,6][i];
   const wob=Math.sin(t*2.4-i*.7)*.35*i;for(let j=0;j<3;j++){let a=k*(g[j]-n.p[j])-c*n.v[j]+F[j]*(i*.16);if(j===0)a+=wob;if(j===1)a-=i*(.5+Math.max(0,FK.sl.v)*3.2);n.v[j]+=a*h;n.p[j]+=n.v[j]*h;}
   const u=hair[i-1].p,L=v3.len(v3.sub(HAIR[i],HAIR[i-1])),d=v3.sub(n.p,u),l=v3.len(d)||1;n.p=v3.add(u,v3.mul(d,1+(L/l-1)*.8));
   const sk=mp(HM,[0,1.0,-.04]),e=v3.sub(n.p,sk),m=v3.len(e);if(m<.76&&i>2)n.p=v3.add(sk,v3.mul(e,.76/m));}
  for(let i=0;i<TAIL3.length;i++){const T=TAIL3[i],n=tail[i],N=TAIL3.length-1;if(i===0){n.p=mp(B,T);continue;}
   const follow=[1,.92,.62,.34,.15,.05,0,0,0][i],b=mp(B,T),amp=.17*Math.sin(Math.PI*i/N)*(.75+en*.4);
   const g=[T[0]+(b[0]-T[0])*follow+Math.sin(t*1.55-i*.78)*amp,T[1]+(b[1]-T[1])*follow+Math.cos(t*1.2-i*.6)*amp*.35,T[2]+Math.sin(t*1.1-i*.9)*amp*.9];
   if(!n.p||i===N){n.p=i===N?T.slice(0,3):g;continue;}
   const k=[0,240,120,72,60,80,140,240][i],c=[0,20,11,7.6,7,9,14,22][i];for(let j=0;j<3;j++){const nb=(tail[i-1].p[j]+(tail[i+1].p?tail[i+1].p[j]:g[j]))/2-(TAIL3[i-1][j]+TAIL3[i+1][j])/2+T[j];
    const a=k*(g[j]-n.p[j])+34*(nb-n.p[j])-c*n.v[j]+F[j]*[0,.25,.6,.9,.8,.5,.2,0][i];n.v[j]+=a*h;n.p[j]+=n.v[j]*h;}}
  for(const r of RIB){const top=mp(B,[r.x,-.03,.47-(r.k*.07)]);for(let i=0;i<7;i++){const n=r.n[i];if(!n.p){n.p=[top[0]-i*.02,top[1]-i*.13,top[2]+.02*i];n.q=n.p.slice();}if(i===0){n.p=top;continue;}
    const vx=n.p.map((x,j)=>Math.max(-.045,Math.min(.045,(x-n.q[j])*.955)));n.q=n.p.slice();const wind=Math.sin(t*2.1+i*.6+r.k*1.7)*.9+Math.sin(t*.8+r.k)*.5;n.p=[n.p[0]+vx[0]+(wind+F[0]*.8-.4*r.k)*h*h,n.p[1]+vx[1]+(-13+F[1]*.8)*h*h,n.p[2]+vx[2]+(wind*.5+.8)*h*h];}
   const L=.150-r.k*.018;for(let it=0;it<4;it++)for(let i=1;i<7;i++){const a=r.n[i-1].p,b=r.n[i].p,d=v3.sub(b,a),l=v3.len(d)||1,e=(l-L)/l;if(i===1)r.n[i].p=v3.sub(b,v3.mul(d,e));else{r.n[i-1].p=v3.add(a,v3.mul(d,e*.5));r.n[i].p=v3.sub(b,v3.mul(d,e*.5));}}
   for(let i=1;i<7;i++){const n=r.n[i].p;n[1]=Math.min(n[1],top[1]-.05*i);const u=Math.min(1,Math.max(0,-n[1]/1.0)),cx=tail[1].p?tail[0].p[0]+(tail[2].p[0]-tail[0].p[0])*u:0,rad=.58-.12*u,dx=n[0]-cx;if(Math.abs(dx)<rad){const z=Math.sqrt(rad*rad-dx*dx)+.05;if(n[2]<z)n[2]=z;}}}
 }
 // earring: a pendulum. moustache tips: light springs tugged by the head
 const e0=mp(HM,[0,.6,.6]);let hv=pHead?v3.mul(v3.sub(e0,pHead),1/Math.max(dt,.004)):[0,0,0];pHead=e0;const ha=v3.mul(v3.sub(hv,pHV),1/Math.max(dt,.004)).map(x=>Math.max(-60,Math.min(60,x)));pHV=v3.mix(pHV,hv,.5);
 const roll=-Math.atan2(HM[1],HM[0]);ER.va+=(-95*(ER.a-roll)-3.6*ER.va-(ha[0]-F[0])*1.5)*dt;ER.a+=ER.va*dt;ER.a=Math.max(-1.2,Math.min(1.2,ER.a));ER.vb+=(-95*ER.b-3.6*ER.vb+(ha[2])*1.2)*dt;ER.b+=ER.vb*dt;ER.b=Math.max(-.7,Math.min(.7,ER.b));
 for(const[s,p,q]of[[-1,ST.l,ST.vl],[1,ST.r,ST.vr]]){q[0]+=(-420*p[0]-13*q[0]-s*(ha[0]-F[0])*.34)*dt;q[1]+=(-380*p[1]-12*q[1]-(ha[1]-F[1])*.40-FK.sl.v*7)*dt;p[0]=Math.max(-.07,Math.min(.07,p[0]+q[0]*dt));p[1]=Math.max(-.11,Math.min(.11,p[1]+q[1]*dt));}
}

/* ================= MAIN LOOP ================= */
let lastT=performance.now(),talkE=0,tailSamples=[],lampKey='',lampAt=0,qual=1,qAcc=0,qN=0,qUp=0,pSV={L:0,R:0},pEV={L:0,R:0},steam=0;
const spring3=(p,t,v,k,c,dt)=>{const a=k*(t-p)-c*v;v+=a*dt;return[p+v*dt,v];};
const frameScale=()=>parseFloat(frame.style.getPropertyValue('--s'))||1;
function place(){G.wrap.style.transform=`translate(${(LV.x-tgtL()).toFixed(2)}px,${(LV.y-tgtT()).toFixed(2)}px) scale(${(LV.s*G.fl).toFixed(4)},${LV.s.toFixed(4)})`;}
function rig(now){
 requestAnimationFrame(rig);
 const raw=(now-lastT)/1000,dt=Math.max(.001,Math.min(.04,raw));lastT=now;const t=now/1000;
 if(!$('#gstage').classList.contains('on')||frame.classList.contains('tvoff')&&$('#blackout').style.opacity==='1')return;
 if(raw<.2&&(qUp+=raw)>5){qAcc+=raw;if(++qN===90){const ms=qAcc/90*1000;GN.ms=ms;if(ms>27&&qual>.62)qual-=.1;qAcc=qN=0;}}
 /* across the stage: a spring with real momentum */
 {const px=LV.vx,py=LV.vy;[LV.x,LV.vx]=spring3(LV.x,tgtL(),LV.vx,46,10.4,dt);[LV.y,LV.vy]=spring3(LV.y,tgtT(),LV.vy,46,10.4,dt);[LV.s,LV.vs]=spring3(LV.s,G.sc,LV.vs,46,11.5,dt);LV.ax=(LV.vx-px)/dt/116;LV.ay=(LV.vy-py)/dt/116;place();}
 /* feelings */
 const name=emotion();emoName=name;const E=Object.assign({},FE0,FE[name]);for(const k in FE0){FK[k].t=E[k];step(FK[k],dt);}const en=FK.en.v,f=k=>FK[k].v;
 /* speech */
 let speaking=false,env=0,vt=null;const A=curAudio;
 if(A&&!A.paused&&curEnv){const i=Math.floor(A.currentTime*40);env=+curEnv[i]||0;speaking=true;lastTalk=now;beatCheck(curEnv,i,now);const id=A._id;vt=visemes(id,A.currentTime+.035,env);}
 else{for(const k in VS)VT[k]=0;vt=VT;}
 for(const k in VS)VS[k]+=(vt[k]-VS[k])*Math.min(1,dt*(k==='close'||k==='tuck'?46:34));
 talkE+=((speaking?1:0)-talkE)*Math.min(1,dt*3);
 /* eyes: quick darts, natural blinks, the head follows a moment later */
 if(!speaking&&now>idleLookAt){idleLookAt=now+1500+Math.random()*2400;if(now>lockReact&&!over.L&&!over.R)look((Math.random()-.5)*1.1,(Math.random()-.5)*.5);}
 if(speaking&&now>idleLookAt){idleLookAt=now+700+Math.random()*1700;R.lookX.t=R.hx.t+(Math.random()-.5)*.34;R.lookY.t=R.hy.t+(Math.random()-.5)*.20;}
 if(now>blinkAt){blinkT=now;blinkAt=now+(name==='tired'||name==='sad'?1300:1900)+Math.random()*3000;if(!blinkDbl&&Math.random()<.18){blinkAt=now+300;blinkDbl=true;}else blinkDbl=false;}
 const bt=(now-blinkT)/(name==='tired'?260:165),bl=bt<1?(bt<.38?bt/.38:1-(bt-.38)/.62):0;
 /* arms: gesture or mood pose; elbows and wrists are dragged along by the arm above them */
 for(const s of['L','R']){const a=over[s]||restPose(s,name,now),d=DEF(a),r=AR[s],c=d.curl||CURL[a[3]]||CURL.open;R[s+'s'].t=a[0]+(speaking?Math.sin(t*1.7+(s==='L'?0:2))*3*en:0);const gap=Math.abs(a[0]-R[s+'s'].v);R[s+'e'].t=Math.max(-160,a[1]-Math.min(46,gap*.5));R[s+'h'].t=a[2];
  r.zu.t=d.zu+Math.min(.35,gap*.005);r.zf.t=d.zf;[r.px.t,r.py.t,r.pz.t]=d.palm;for(let i=0;i<5;i++)r['c'+i].t=c[i]+(speaking&&a[3]!=='fist'&&a[3]!=='point'?.10*Math.sin(t*2.3+i*.8+(s==='L'?0:1.6)):.04*Math.sin(t*1.3+i));r.sp.t=c[5]||0;for(const k in r)step(r[k],dt);}
 R.nod.t=speaking?-env*.30*en:0;
 for(const k of SPR){const p=R[k];if(p.vel>2600)p.vel=2600;step(p,dt);}
 for(const s of['L','R']){const sv=R[s+'s'].vel,ev=R[s+'e'].vel,da=(sv-pSV[s]),de=(ev-pEV[s]);pSV[s]=sv;pEV[s]=ev;R[s+'e'].vel-=da*.34;R[s+'h'].vel-=(da+de)*.30;const q=(s==='L'?-1:1);R[s+'s'].vel-=q*LV.ax*dt*26-LV.ay*dt*14;R.lean.vel-=q*da*.018;PH.vy-=da*.0016;}
 /* hover: heavy chest, slow breathing, arms push the body around */
 const slump=f('sl'),bobT=Math.sin(t*1.75)*.105*(.6+en*.45)+Math.sin(t*3.1)*.018-slump*.07;PH.vy+=(58*(bobT-PH.y)-7.5*PH.vy)*dt+LV.ay*dt*.25;PH.y+=PH.vy*dt;
 const shk=R.shake?Math.sin(t*46)*R.shake*.012:0;const lxT=Math.sin(t*1.02)*.055+R.bodyX.v*.01;PH.vx+=(50*(lxT-PH.x)-7*PH.vx)*dt-LV.ax*dt*.18;PH.x+=PH.vx*dt;
 const sqT=Math.max(-.05,Math.min(.05,PH.vy*.030+LV.ay*-.0006));PH.sq+=(sqT-PH.sq)*Math.min(1,dt*9);
 const lau=name==='laugh'||(speaking&&env>5&&name==='joy')?Math.max(0,env/9):0,laughB=name==='laugh'?Math.abs(Math.sin(t*13))*.05*(speaking?lau:.5):0;
 PH.breath+=((Math.sin(t*(1.25+en*.4))*.55+(since('sigh')<1.6?Math.sin(since('sigh')*2.6)*1.6:0))-PH.breath)*Math.min(1,dt*6);
 {const a=-PH.vy*9-LV.ay*.5;PH.pecV+=(210*(a*.006-PH.pec)-9*PH.pecV)*dt;PH.pec=Math.max(-.05,Math.min(.05,PH.pec+PH.pecV*dt));}
 const sp=(t-PH.spinT)/.82,spin=sp>0&&sp<1?(q=>q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2)(sp)*2*Math.PI:0,spinV=sp>0&&sp<1?Math.sin(Math.PI*sp):0;
 const D2=Math.PI/180;const lean=(R.lean.v+Math.sin(t*.9)*1.1+Math.sin(t*2.1)*.8*talkE*en)*D2-Math.max(-.22,Math.min(.22,LV.vx*.00016));
 const body={x:PH.x+shk,y:PH.y+laughB,lean:lean*1,yaw:R.turn.v*.42+spin+Math.sin(t*.7)*.03,pitch:slump*.10-(since('sigh')<1.4?Math.sin(since('sigh')*2.2)*.05:0)+Math.max(-.12,Math.min(.12,LV.vy*.0001)),sq:PH.sq,breath:PH.breath,pecY:PH.pec,pecZ:-PH.pec*.4};
 const sc=since('shake'),shake=sc<.95?Math.sin(sc*14)*.26*(1-sc/.95):0;
 const head={x:0,y:-slump*.05+PH.vy*-.012+laughB*.4,z:slump*.07,yaw:R.hx.v*.42+shake+Math.sin(t*1.1)*.025*en,pitch:R.hy.v*.26+R.nod.v*.0105+f('hp')+(speaking?Math.sin(t*2.7)*.018*en:0)+(name==='laugh'?-lau*.10:0),roll:R.tilt.v*D2*.9+f('hr')+Math.sin(t*1.3)*.022+Math.sin(t*2.1)*.026*talkE*en+shk*.6-body.lean*.25};
 FL.x=body.x*80;FL.y=-body.y*80;
 const B=GN.bodyM(body),HM=GN.headM(B,head);
 const acc=[-LV.ax*1.0+spinV*0,LV.ay*1.0,spinV*6];chains(dt,t,B,HM,acc.map(x=>Math.max(-45,Math.min(45,x))),en);
 /* face = feeling + speech */
 const talk=Math.min(1,VS.jaw*2+VS.wide+VS.round+VS.close),tk=talkE,ij=f('ij')*(1-talk)*(1-tk*.8);const jaw=Math.max(0,Math.min(1.1,VS.jaw*(name==='whisper'?.6:.95+.12*en)+ij)),sm=f('sm');
 const face={jaw,smile:sm*(1-.8*VS.round)*(1-tk*(sm<0?.25:.34)*(1-VS.close*.4)),pucker:Math.max(0,VS.round*.95+f('pk')*(1-talk)),wide:VS.wide*.9+f('wd')*(1-VS.round)*(.6-.45*tk),shut:Math.max(VS.close,Math.max(0,1-jaw*8-VS.tuck*.7-f('up')*(1-talk)*(1.4-1.2*tk)-VS.upper*.8)),tuck:VS.tuck,upper:VS.upper*.9+f('up')*(1-VS.close)*(1-VS.round)*(.7-.45*tk),puff:0,
  bi:f('bi'),bo:f('bo'),furrow:f('fu'),cheek:f('ch'),ear:f('ear')+Math.sin(t*1.9)*.02,quiver:f('qu')*(.75+.25*Math.sin(t*21)),asym:f('as'),sneer:f('sn'),
  lidU:Math.max(f('lu')+R.lookY.v*.12-jaw*.04,bl),lidL:Math.max(f('ll'),bl),tilt:f('ti')*(1-bl),curve:f('cu'),arch:.32-.1*bl,tongue:VS.tongue,wink:since('wink')<.45?1:0};
 if(since('wink')<.45){face.lidU=.25;}
 const eyes={x:Math.max(-1,Math.min(1,R.lookX.v-R.hx.v*.42-R.turn.v*.25)),y:-Math.max(-1,Math.min(1,R.lookY.v-R.hy.v*.35-f('hp')*1.6)),pupil:f('pu')*(1+.04*Math.sin(t*2)),gloss:f('gl'),red:f('rd')};
 const mk=(s,q)=>{const r=AR[s];return{s:R[s+'s'].v,e:R[s+'e'].v,h:R[s+'h'].v,zu:r.zu.v,zf:r.zf.v,palm:[r.px.v,r.py.v,r.pz.v],fx:0,curl:[0,1,2,3,4].map(i=>Math.max(i===4?-.4:-.08,Math.min(1.04,r['c'+i].v))),spread:r.sp.v,lift:-slump*.07+Math.max(0,(R[s+'s'].v-90)/90)*.10+(name==='laugh'?laughB*1.2:0)+(name==='think'?.05:0),fwd:slump*.08};};
 const C=W3&&W3.C;GN.res(Math.min(1.35,frameScale()*LV.s*Math.min(devicePixelRatio||1,1.5))*qual);
 if(C&&now>lampAt){const key=C[0].concat(C[1]).map(x=>Math.round(x*9)).join();if(key!==lampKey){lampKey=key;lampAt=now+260;GN.res(1);GN.lamp(G.lampCv);GN.res(Math.min(1.35,frameScale()*LV.s*Math.min(devicePixelRatio||1,1.5))*qual);}}
 if(getComputedStyle(G.genieAll).opacity!=='0')GN.draw({t,body,head,B,HM,face,eyes,armL:mk('L'),armR:mk('R'),tail:tail.map((n,i)=>[...n.p,TAIL3[i][3]*(i<4?1-PH.sq*.6:1)]),hair:hair.map((n,i)=>[...n.p,HAIR[i][3]]),ribbons:RIB.map(r=>r.n.map(n=>n.p)),earring:[ER.a-0,ER.b],stache:ST,C,glow:1+.12*Math.sin(t*7)+.1*Math.sin(t*11.3)});
 const T=GN.tailT;if(T)tailSamples=T.C.map((c,i)=>[300+c[0]*100,520-c[1]*100,T.R[i]*200]);
 // live portrait for the ID card
 const m=document.querySelector('canvas.gnmini');if(m&&GN.last){const g=m.getContext('2d'),k=GN.cv.width/GN.W,h=GN.project(mp(HM,[0,.78,0])),w=236,hh=w*m.height/m.width;g.clearRect(0,0,m.width,m.height);g.drawImage(GN.cv,(h[0]-GN.box.left-w/2)*k,(h[1]-GN.box.top-hh/2)*k,w*k,hh*k,0,0,m.width,m.height);}
 // steam when he is properly angry
 if(name==='angry'&&(steam+=dt)>.09){steam=0;for(const s of[-1,1]){const p=world(mp(HM,[s*.72,1.0,0]));WISP.push({x:p.x,y:p.y,vx:s*(70+Math.random()*50),vy:-30-Math.random()*30,life:0,max:.8,size:9,grow:30,a:.5});}}
 drawGFX(dt,t,talkE);}
function gpos(x,y,s=1,flip=false,instant=false){G.wrap.style.left=x+'px';G.wrap.style.top=y+'px';G.sc=s;G.fl=flip?-1:1;if(instant){LV.x=x;LV.y=y;LV.s=s;LV.vx=LV.vy=LV.vs=0;}place();}
function spinTurn(){PH.spinT=performance.now()/1000;PH.vy+=1.6;for(const s of['L','R'])R[s+'s'].vel+=150;}
async function fly(x,y,s=1){const a=chestXY();smoke(a.x,a.y,8,'#cbbcff');sfx('whoosh');gpos(x,y,s);await wait(500);}
async function turn(){spinTurn();sfx('whoosh');await wait(420);}
