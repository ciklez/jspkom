/* ================= MUTHUSAMY 3D: renderer (raw WebGL2, no libraries) =================
   Draws the sculpted genie from a plain state object. rig3d.js decides how he moves; this file decides how he looks. */
const GN=(()=>{
 const MD=window.DECK_GENIE;const api={ok:false};if(!MD)return api;
 const W=1080,H=1040,PX=116,CX=540,CY=520,YC=1.24,D=11;      // canvas in stage px; 116px = 1 unit; the figure's waist sits at y=0
 api.box={W,H,left:290-CX,top:571.8-(CY+YC*PX)};
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 let gl=null;try{gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});}catch(e){}
 if(!gl)return api;
 /* ---------- maths ---------- */
 const {sin,cos,sqrt,abs,min,max,hypot,PI}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
 const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>hypot(a[0],a[1],a[2]),norm:a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},mix:(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]};
 const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 const mm=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;};
 const mul=(...m)=>m.reduce(mm);
 const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S=(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
 const RX=a=>{const c=cos(a),s=sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];},RY=a=>{const c=cos(a),s=sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];},RZ=a=>{const c=cos(a),s=sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];};
 const AX=(u,a)=>{const[x,y,z]=u,c=cos(a),s=sin(a),t=1-c;return[t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,0,0,0,1];};
 const P3=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],D3=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]];
 const basis=(y,z,o)=>{y=V.norm(y);z=V.norm(V.sub(z,V.mul(y,V.dot(y,z))));const x=V.cross(y,z);return[...x,0,...y,0,...z,0,...o,1];};
 Object.assign(api,{V,mul,T,S,RX,RY,RZ,P3,D3,mix,cl,W,H,PX});
 /* world point -> stage px relative to the genie wrapper (unscaled) */
 api.project=p=>{const k=D/(D-p[2]);return[290+p[0]*PX*k,571.8-(YC+(p[1]-YC)*k)*PX];};

 /* ---------- shaders ---------- */
 const VS=`#version 300 es
precision highp float;layout(location=0)in vec4 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in uvec4 aJ;layout(location=4)in vec4 aW;
uniform mat4 uM;uniform mat4 uB[15];uniform float uS;uniform int uMode;uniform vec4 uF[6];uniform vec3 uBr;
out vec3 vW,vN,vO;out vec4 vC;
float g(float d,float r){return exp(-d*d/(r*r));}
const float ML=.265;
/* face muscles. uF0: jaw, smile, pucker, wide | uF1: lips shut, lip tuck, upper-lip lift, puff | uF2: brow in, brow out, furrow, cheek | uF3: ear, quiver, asym, sneer */
vec3 face(vec3 p,vec4 w){vec3 q=p;float s=sign(p.x),X=abs(p.x);float fr=smoothstep(.0,.35,p.z);
 float jaw=uF[0].x,sm=uF[0].y*(1.+clamp(p.x/.22,-1.,1.)*uF[3].z*.55),pk=uF[0].z,wd=uF[0].w;
 // lips meet when closed
 float shut=uF[1].x;q.y-=w.y*shut*.030;q.y+=w.z*shut*.034;
 float lips=max(w.y,w.z);float lipZone=exp(-pow((p.y-ML)/.20,2.))*fr*(1.-smoothstep(.38,.62,X));
 // corners: smile lifts and widens, sadness drops them
 float cx=X/.30;float corner=g(length(vec2(X-.315,(p.y-ML)*.9)),.20)*fr;
 float up=max(sm,0.),dn=max(-sm,0.);
 q.y+=lipZone*(up*.105*(cx*cx-.42)-dn*.085*(cx*cx-.62));q.x+=s*corner*(up*.075-dn*.028);q.z-=corner*(up*.055);
 q.y-=corner*dn*.055;
 q.x+=s*lipZone*wd*.055*cx;q.x-=s*lipZone*pk*min(X,.36)*.46;q.z+=lipZone*pk*.115*(1.-min(1.,cx*.55));q.y+=(ML-p.y)*lipZone*pk*-.25;
 q.y+=w.y*uF[1].z*.055;                                        // upper lip lifts to show teeth
 q.y+=w.z*uF[1].y*.060;q.z-=w.z*uF[1].y*.085;                  // lower lip tucks under the teeth (f, v)
 q.y+=w.z*uF[3].y*.030;                                        // quiver / pout
 q.z+=w.z*max(0.,uF[3].y)*.03;
 // cheeks
 float ch=g(length(vec3(X-.41,p.y-.58,(p.z-.45)*.7)),.21);q+=ch*vec3(s*.03,.075,.060)*(up+uF[2].w*.6);
 q+=ch*vec3(s*.055,-.02,.03)*uF[1].w;
 float nl=g(length(vec2(X-.30,p.y-.47)),.055)*fr;q.z-=nl*up*.030;    // smile crease
 // forehead follows the brows
 float bi=g(length(vec2(X-.13,p.y-1.24)),.15)*fr,bo=g(length(vec2(X-.42,p.y-1.22)),.16)*fr;
 q.y+=bi*uF[2].x*.055+bo*uF[2].y*.055;q.x-=s*bi*uF[2].z*.035;q.z+=g(X-.045,.05)*g(p.y-1.22,.10)*fr*uF[2].z*.030;
 q.y+=g(length(vec3(X-.13,p.y-.67,p.z-.72)),.10)*uF[3].w*.03;q.x+=s*g(length(vec3(X-.135,p.y-.665,p.z-.70)),.07)*uF[3].w*.02;
 // jaw hinge
 float a=(jaw*.40-shut*.012)*w.x;vec2 r=q.yz-vec2(.52,-.06);float c=cos(a),n=sin(a);q.yz=vec2(.52,-.06)+vec2(r.x*c-r.y*n,r.y*c+r.x*n);q.y-=jaw*.035*w.x;q.x*=1.-.05*jaw*w.x;
 // ears swivel up and down
 float ea=uF[3].x*w.w;vec2 e=vec2(abs(q.x)-.60,q.y-.92);float ec=cos(ea),es=sin(ea);e=vec2(e.x*ec-e.y*es,e.y*ec+e.x*es);if(w.w>0.)q.xy=vec2(s*(e.x+.60),e.y+.92);
 return q;}
vec3 breathe(vec3 p){float k=g(p.y-1.75,.85);p.xz*=1.+uBr.x*.030*k;p.y+=uBr.x*.018*k;float pc=g(length(vec2(abs(p.x)-.5,p.y-1.66)),.42)*smoothstep(.1,.5,p.z);p.y+=pc*uBr.y;p.z+=pc*uBr.z;float be=g(p.y-.75,.45)*smoothstep(0.,.4,p.z);p.z+=be*uBr.x*.02;return p;}
void main(){vec3 p=aP.xyz*uS,n=aN;vO=p;vC=aC;mat4 M=uM;
 if(uMode==1){mat4 B=uB[aJ.x]*aW.x+uB[aJ.y]*aW.y+uB[aJ.z]*aW.z+uB[aJ.w]*aW.w;M=uM*B;}
 else if(uMode==2){vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t);const float E=.012;vec3 q=face(p,aW);n=normalize(cross(face(p+t*E,aW)-q,face(p+b*E,aW)-q));if(dot(n,aN)<0.)n=-n;p=q;}
 else if(uMode==3){p=breathe(p);}
 vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;
 float d=${D.toFixed(1)}-w.z;const float N=5.,F=17.;gl_Position=vec4(w.x*${(PX/CX*D).toFixed(6)},(w.y-${YC.toFixed(3)})*${(PX/CY*D).toFixed(6)},((F+N)*d-2.*F*N)/(F-N),d);}`;
 const FS=`#version 300 es
precision highp float;in vec3 vW,vN,vO;in vec4 vC;out vec4 o;
uniform int uMat;uniform vec3 uC1,uC2,uC3;uniform vec4 uOc[8];uniform float uOn[8];uniform float uT,uGlow,uDim;uniform vec4 uE[3];uniform sampler2D uTex;
const vec3 L=vec3(-.424,.600,.679);
vec3 L3(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float shadow(vec3 p,vec3 n){float s=1.;p+=n*.03;for(int i=0;i<8;i++){if(uOn[i]<.01)continue;vec3 c=uOc[i].xyz-p;float t=dot(c,L);if(t<0.)continue;float d=length(c-L*t),r=uOc[i].w;s*=1.-uOn[i]*.80*(1.-smoothstep(r*.55-.02*t,r*1.18+.16*t,d))*smoothstep(0.,r*.5,t);}return s;}
float contact(vec3 p,vec3 n){float s=1.;for(int i=0;i<8;i++){if(uOn[i]<.01)continue;vec3 c=uOc[i].xyz-p;float l=length(c),r=uOc[i].w;s*=1.-uOn[i]*.5*max(0.,dot(n,c/l))*clamp(r*r/(l*l),0.,1.);}return s;}
float ggx(vec3 n,vec3 h,float r){float a=r*r,d=max(dot(n,h),0.);d=d*d*(a*a-1.)+1.;return a*a/(3.1416*d*d);}
vec3 env(vec3 r){float u=r.y*.5+.5;vec3 c=mix(vec3(.035,.02,.09),vec3(.30,.27,.52),smoothstep(.25,1.,u));
 c+=vec3(1.7,1.6,1.5)*smoothstep(.90,.965,dot(r,normalize(vec3(-.55,.62,.62))));c+=vec3(.75)*smoothstep(.80,.93,dot(r,normalize(vec3(-.35,.25,.9))))*.35;
 c+=L3(uC1)*1.5*smoothstep(.45,1.,-r.x)*(1.-abs(r.y)*.6);c+=L3(uC2)*1.3*smoothstep(.45,1.,r.x)*(1.-abs(r.y)*.6);c+=vec3(1.,.55,.18)*.5*smoothstep(.3,1.,-r.y);return c;}
void main(){float cv=0.;vec3 N=normalize(vN),E=vec3(0.,1.24,${D.toFixed(1)}),Vw=normalize(E-vW);float ao=vC.a,al=1.;int m=uMat;if(m==5||m==9||m==4||m==2)ao=1.;if(dot(N,Vw)<0.&&(m==4||m==9||m==2))N=-N;
 if(m==2)ao=vC.a;
 vec3 alb=vec3(.5),emi=vec3(0.);float rough=.5,spec=.04,metal=0.,sss=0.,wrap=.25;
 if(m<2&&uE[0].w>0.&&distance(vW,uE[0].xyz)<uE[0].w)discard;
 if(m==0){ // skin
  float mot=ns(vO*7.)*.6+ns(vO*17.)*.4;alb=mix(L3(vec3(.500,.370,.930)),L3(vec3(.590,.470,.970)),mot*.7);
  alb=mix(alb,L3(vec3(.86,.45,.83)),vC.r*.42);alb=mix(alb,L3(vec3(.62,.30,.70)),vC.g*.62);rough=mix(.50,.36,vC.g);spec=.030;sss=1.;wrap=.42;
  if(vC.b>.02){float dp=smoothstep(.50,.16,vO.z);alb=mix(alb,mix(L3(vec3(.60,.20,.36)),L3(vec3(.13,.02,.07)),dp),vC.b);ao*=mix(1.,mix(.75,.22,dp),vC.b);sss*=1.-vC.b;spec*=1.-vC.b;cv=vC.b;}
  // fine skin grain
  float gr=ns(vO*62.);N=normalize(N+(gr-.5)*.05);
 }else if(m==1){ // hi-vis waistcoat
  alb=L3(vec3(.80,.965,.13));emi=alb*.10;rough=.72;spec=.03;wrap=.30;
  float wv=sin(vO.x*330.)*sin(vO.y*330.);alb*=1.+wv*.05;N=normalize(N+vec3(ns(vO*vec3(5.,2.4,5.))-.5,ns(vO*vec3(4.,3.,4.)+9.)-.5,0.)*.26);
  float X=abs(vO.x);float st=0.;for(int i=0;i<2;i++){float c=i==0?.60:1.06;st=max(st,1.-smoothstep(.088,.094,abs(vO.y-c)));}
  st=max(st,(1.-smoothstep(.060,.066,abs(X-.80)))*smoothstep(1.78,1.80,vO.y));
  float bd=0.;for(int i=0;i<2;i++){float c=i==0?.60:1.06;bd=max(bd,1.-smoothstep(.128,.134,abs(vO.y-c)));}bd=max(bd,(1.-smoothstep(.090,.096,abs(X-.80)))*smoothstep(1.74,1.76,vO.y));
  alb=mix(alb,L3(vec3(1.,.47,.08)),bd*(1.-st));emi=mix(emi,alb*.08,bd);
  if(st>0.){float dia=abs(fract((vO.x+vO.y)*16.)-.5)+abs(fract((vO.x-vO.y)*16.)-.5);float retro=pow(max(dot(N,Vw),0.),3.);alb=mix(alb,vec3(.62,.65,.70)*(.88+.14*dia),st);rough=mix(rough,.33,st);metal=.35*st;emi=mix(emi,vec3(.30,.33,.38)*retro*(.8+.3*dia),st);}
  alb=mix(alb,L3(vec3(.30,.37,.07)),vC.r*.75);
  vec2 uv=(vO.xy-vec2(.775,1.455))/.40+.5;if(vO.z>0.&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec4 b=texture(uTex,vec2(uv.x,1.-uv.y));alb=mix(alb,L3(b.rgb/max(b.a,.001)),b.a);emi*=1.-b.a;emi+=L3(b.rgb/max(b.a,.001))*b.a*.12;}
 }else if(m==2){ // silk sash
  alb=L3(vec3(.80,.10,.20));rough=.50;spec=.018;wrap=.3;float f=ns(vec3(vO.x*3.,vO.y*22.,vO.z*3.));N=normalize(N+vec3(0.,(f-.5)*.35,0.));sss=.25;
 }else if(m==3){ // gold
  alb=L3(vec3(1.,.76,.28));rough=.24;metal=1.;
 }else if(m==4){ // hair: strands
  float sd=sin(vC.y*6.2832*17.+ns(vec3(vC.x*5.,vC.y*30.,1.))*5.);alb=mix(L3(vec3(.085,.060,.20)),L3(vec3(.21,.155,.42)),.35+.28*sd);N=normalize(N+cross(N,vec3(0,0,1))*sd*.16);rough=.44;spec=.022;wrap=.2;
 }else if(m==5){ // eyeball with lids. uE0: gaze x,y, pupil, gloss | uE1: upper lid, lower lid, tilt, lower curve | uE2: side, lid arch, red, -
  vec3 q=normalize(vO);float an=atan(q.y,max(q.z,.02));float xs=q.x*uE[2].x;                   // xs>0 = outer corner
  float up=mix(1.30,-.30,uE[1].x)+uE[1].z*xs*.75-q.x*q.x*uE[2].y,lo=mix(-1.25,-.30,uE[1].y)+uE[1].w*(1.-q.x*q.x*1.3)-uE[1].z*xs*.12;
  if(up<lo){float mid=(up+lo)*.5;up=lo=mid;}
  float aa=fwidth(an)*1.2+.004;float lidU=smoothstep(up-aa,up+aa,an),lidD=1.-smoothstep(lo-aa,lo+aa,an),lid=max(lidU,lidD);if(q.z<.02)lid=1.;
  vec3 gz=normalize(vec3(uE[0].x*.52,uE[0].y*.40,1.));vec3 ap=vec3(q.x*.86,q.y,q.z);float r=length(cross(normalize(ap),gz)),fr=dot(q,gz);if(fr<0.)r=1.;
  float px=fwidth(r)*1.2+.002;float IR=.47;vec3 tn=ap-gz;float th=atan(tn.y,tn.x);
  float fib=ns(vec3(cos(th)*9.,sin(th)*9.,r*7.));vec3 iris=mix(L3(vec3(.98,.70,.18)),L3(vec3(.70,.27,.06)),smoothstep(.12,IR,r));iris=mix(iris,L3(vec3(1.,.88,.42)),smoothstep(.45,.85,fib)*(1.-r/IR)*1.2);
  iris*=mix(1.,.28,smoothstep(IR*.74,IR,r));iris*=1.+.75*max(0.,dot(normalize(tn+1e-4),normalize(vec3(.45,-.85,0.))))*smoothstep(.12,.36,r);
  float pr=IR*.56*uE[0].z;iris=mix(vec3(.006,.003,.012),iris,smoothstep(pr-px,pr+px,r));
  vec3 scl=mix(vec3(.90,.88,.93),vec3(.60,.42,.62),smoothstep(.55,1.02,length(q.xy)));scl=mix(scl,vec3(.86,.55,.60),uE[2].z*.5*smoothstep(.4,.95,abs(q.x)));
  alb=mix(iris,scl,smoothstep(IR-px,IR+px,r));
  float occ=1.-.62*exp(-max(0.,up-an)*5.5)-.30*exp(-max(0.,an-lo)*8.);rough=.5;spec=.0;wrap=.55;
  alb*=occ;
  vec3 h=normalize(L+Vw);float hs=smoothstep(.985,.992,dot(N,normalize(vec3(-.30,.42,.86))))+.55*smoothstep(.9945,.997,dot(N,normalize(vec3(.26,-.20,.94))));emi+=vec3(1.)*hs*.95*(1.-lid)*step(an,up-.02);
  emi+=vec3(.55,.6,.8)*uE[0].w*smoothstep(.16,.03,an-lo)*(1.-lid)*.55;                             // tear line
  emi+=env(reflect(-Vw,N))*.030*(1.-lid);
  if(lid>0.){vec3 sk=L3(vec3(.52,.40,.93))*mix(1.,.80,lidU);sk=mix(sk,L3(vec3(.55,.33,.80)),.35);float edge=min(abs(an-up)+(1.-lidU)*9.,abs(an-lo)+(1.-lidD)*9.);float lash=1.-smoothstep(.055,.085,abs(an-up)+(1.-lidU)*9.);float crease=exp(-pow((an-up-.42)/.09,2.));
   sk*=1.-.35*crease;sk=mix(sk,vec3(.012,.006,.04),lash*step(.02,q.z));sk*=1.-.25*exp(-(1.-lidU)*9.-abs(an-lo)*14.);alb=mix(alb,sk,lid);emi*=1.-lid;rough=mix(rough,.45,lid);spec=.045*lid;sss=lid;wrap=.42;}
 }else if(m==7){alb=vec3(.86,.83,.80);rough=.22;spec=.05;wrap=.45;ao*=.35+.65*smoothstep(.02,.30,vO.z);
 }else if(m==8){alb=L3(vec3(.86,.34,.45));rough=.35;spec=.05;wrap=.4;ao*=.45+.55*smoothstep(-.1,.25,vO.z);sss=.4;
 }
 float nv=max(dot(N,Vw),0.);
 if(m==9){ // smoke tail
  float u=vC.x;vec3 q=vec3(vO.x*1.7,vO.y*1.7+uT*.75,vO.z*1.7-uT*.1);float n=ns(q*1.5)*.55+ns(q*3.4+3.)*.3+ns(q*7.5)*.15;
  vec3 a=mix(L3(vec3(.50,.40,.90)),L3(vec3(.80,.72,1.)),smoothstep(.1,1.,u));a=mix(a,L3(uC1),.18*u);a=mix(a,L3(vec3(1.,.80,.46)),smoothstep(.80,1.,u)*.75);
  float df=clamp((dot(N,L)+.45)/1.45,0.,1.);float sh=mix(shadow(vW,N),1.,.4+.6*u);
  vec3 c=a*(vec3(.20,.17,.42)+df*sh*vec3(1.05,1.,1.02));c+=a*n*n*.9*(.35+u);float f=pow(1.-nv,2.2);c+=mix(L3(uC1),L3(uC2),smoothstep(-.4,.4,N.x))*f*1.05;c+=vec3(1.)*pow(max(dot(N,normalize(L+Vw)),0.),46.)*.25*(1.-u);
  float ed=smoothstep(0.,mix(.06,.75,smoothstep(.02,.7,u)),nv+(n-.5)*.55*smoothstep(.05,.6,u));al=mix(1.,ed*(.66+.45*n),smoothstep(.02,.45,u));al=clamp(al,0.,1.);
  c=c/(1.+c*.22);o=vec4(pow(max(c,0.),vec3(1./2.2))*al*uDim,al);return;}
 float sh=shadow(vW,N)*mix(.55,1.,ao),ct=contact(vW,N);ao*=ct;
 float nl=dot(N,L),df=clamp((nl+wrap)/(1.+wrap),0.,1.);df=df*df*(3.-2.*df)*.45+df*.55;
 vec3 key=vec3(1.12,1.06,1.00)*df*sh;
 vec3 amb=mix(vec3(.07,.035,.18),vec3(.19,.17,.38),N.y*.5+.5)*mix(vec3(.30,.18,.42),vec3(1.),ao);
 float side=N.x;vec3 r1=L3(uC1),r2=L3(uC2);
 vec3 fill=(r1*max(0.,-side)*.22+r2*max(0.,side)*.26)*ao;
 vec3 lp=vec3(.95,-1.9,.5)-vW;float ld=length(lp);vec3 lamp=vec3(1.,.60,.22)*1.5*max(0.,dot(N,lp/ld)*.7+.3)/(1.+ld*ld*.55)*ao*uGlow;
 vec3 dif=key+amb+fill+lamp;
 if(sss>0.){float t=smoothstep(-.35,.10,nl)*(1.-smoothstep(.10,.62,nl));dif+=vec3(.34,.05,.16)*t*sss*sh*.8;}
 vec3 c;vec3 hv=normalize(L+Vw);float f=pow(1.-nv,5.);
 if(metal>.9){vec3 R=reflect(-Vw,N);c=alb*env(R)*1.35*mix(.35,1.,ao)+alb*ggx(N,hv,rough)*.55*sh+alb*dif*.22+env(R)*f*.6;}
 else{c=alb*dif;float s1=ggx(N,hv,rough)*spec*1.5+ggx(N,hv,rough*1.8)*spec*1.2;c+=vec3(1.,.97,1.)*s1*max(nl,0.)*3.1*sh*1.2;
  vec3 R=reflect(-Vw,N);c+=env(R)*(spec*.55+f*.35*(1.-cv))*ao*(m==5?0.4:1.)+env(R)*metal*alb*.6;
  float rim=pow(1.-nv,m==1?3.4:2.6);vec3 rc=mix(r1,r2,smoothstep(-.35,.35,side));float back=smoothstep(-.55,.35,-dot(N,L)*.4+abs(side)*.9);c+=rc*rim*back*(m==0?1.05:m==5?.15:m==4?.45:.7)*mix(.4,1.,ao)*(1.-cv);}
 c+=emi;c*=1.03;c=c*(1.+c*.10)/(1.+c*.34);
 o=vec4(pow(max(c,0.),vec3(1./2.2))*uDim,1.);}`;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error('genie shader: '+gl.getShaderInfoLog(x));return x;};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error('genie link: '+gl.getProgramInfoLog(pr));return api;}
 gl.useProgram(pr);const U={};for(let i=0,n=gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(pr,i),k=a.name.replace('[0]','');U[k]=gl.getUniformLocation(pr,a.name);}
 /* ---------- meshes ---------- */
 gl.vertexAttribI4ui(3,0,0,0,0);gl.vertexAttrib4f(4,0,0,0,0);     // defaults for the meshes that have no bones
 const bin=Uint8Array.from(atob(MD.b),c=>c.charCodeAt(0)),MS={};
 for(const m of MD.j.m){const va=gl.createVertexArray();gl.bindVertexArray(va);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(m.v,m.v+m.n*24),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.SHORT,true,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,24,8);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,24,12);
  gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,24,16);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,24,20);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,bin.subarray(m.i,m.i+m.ni*(m.big?4:2)),gl.STATIC_DRAW);MS[m.name]={va,n:m.ni,t:m.big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,s:m.s};}
 const dynVAO=(nv,idx)=>{const va=gl.createVertexArray();gl.bindVertexArray(va);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,nv*40,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);return{va,vb,n:idx.length,t:gl.UNSIGNED_SHORT,s:1,a:new Float32Array(nv*10)};};
 // unit sphere for the eyes, pole towards the viewer
 {const A=40,B=26,idx=[],d=[];for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const t=j/B*PI,p=i/A*2*PI,x=sin(t)*cos(p),y=sin(t)*sin(p),z=cos(t);d.push(x,y,z,x,y,z,0,0,0,1);}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;idx.push(a,b,b+1,a,b+1,a+1);}const m=dynVAO(d.length/10,idx);gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(d));MS.eye=m;}
 const TB={};
 /* tubes along a smooth curve. pts: [x,y,z,radius] ; flat = squash across the view axis */
 function tube(name,pts,o={}){const seg=o.seg||6,ar=o.ar||14,rings=(pts.length-1)*seg+1;let m=TB[name];
  if(!m){const idx=[];for(let r=0;r<rings-1;r++)for(let k=0;k<ar;k++){const a=r*(ar+1)+k,b=a+ar+1;idx.push(a,a+1,b+1,a,b+1,b);}m=TB[name]=dynVAO(rings*(ar+1),idx);}
  const C=[],R=[];for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;for(let k=0;k<seg+(i===pts.length-2?1:0);k++){const t=k/seg,t2=t*t,t3=t2*t;const f=j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3);C.push([f(0),f(1),f(2)]);R.push(max(.002,mix(p1[3],p2[3],t*t*(3-2*t))));}}
  const a=m.a;let q=0,nr=o.up||[0,0,1];const fl=o.flat||1;
  for(let r=0;r<rings;r++){const t=V.norm(V.sub(C[min(rings-1,r+1)],C[max(0,r-1)]));let n=V.sub(nr,V.mul(t,V.dot(nr,t)));if(V.len(n)<.05)n=V.cross(t,[1,0,0]);n=V.norm(n);nr=n;const b=V.cross(t,n);const dr=(R[min(rings-1,r+1)]-R[max(0,r-1)])/max(.01,V.len(V.sub(C[min(rings-1,r+1)],C[max(0,r-1)])));let rr=R[r];
   if(r===0&&!o.open)rr=.002;if(r===rings-1)rr=.002;
   for(let k=0;k<=ar;k++){const th=k/ar*2*PI,cs=cos(th),sn=sin(th),d=V.add(V.mul(n,cs*fl),V.mul(b,sn));let nn=V.norm(V.sub(V.add(V.mul(n,cs/fl),V.mul(b,sn)),V.mul(t,cl(dr,-1.5,1.5))));if(r===0&&!o.open)nn=V.mul(t,-1);if(r===rings-1)nn=t;
    a[q++]=C[r][0]+d[0]*rr;a[q++]=C[r][1]+d[1]*rr;a[q++]=C[r][2]+d[2]*rr;a[q++]=nn[0];a[q++]=nn[1];a[q++]=nn[2];a[q++]=r/(rings-1);a[q++]=k/ar;a[q++]=0;a[q++]=1;}}
  gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,a);m.C=C;m.R=R;return m;}
 /* cloth ribbon: a flat strip through points, width along `wv` */
 function ribbon(name,pts,w,wv){const n=pts.length;let m=TB[name];if(!m){const idx=[];for(let i=0;i<n-1;i++)for(let k=0;k<4;k++){const a=i*5+k,b=a+5;idx.push(a,b,b+1,a,b+1,a+1);}m=TB[name]=dynVAO(n*5,idx);}
  const a=m.a;let q=0;for(let i=0;i<n;i++){const t=V.norm(V.sub(pts[min(n-1,i+1)],pts[max(0,i-1)]));let s=V.norm(V.sub(wv,V.mul(t,V.dot(wv,t))));const nn=V.norm(V.cross(s,t)),W2=w*(1+.35*i/(n-1))*(i===n-1?.9:1);
   for(let k=0;k<5;k++){const u=k/4-.5,fold=sin(u*9+i*.8)*.016;const p=V.add(V.add(pts[i],V.mul(s,u*2*W2)),V.mul(nn,fold));const g=V.norm(V.add(nn,V.mul(s,-cos(u*9+i*.8)*.45)));a[q++]=p[0];a[q++]=p[1];a[q++]=p[2];a[q++]=g[0];a[q++]=g[1];a[q++]=g[2];a[q++]=0;a[q++]=0;a[q++]=0;a[q++]=.92;}}
  gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,a);return m;}
 /* chest badge: the TWW emblem over SSHE */
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const k=150/Math.max(im.width||150,im.height||150),w=(im.width||150)*k,h=(im.height||150)*k;x.drawImage(im,128-w/2,20+(150-h)/2,w,h);x.font='800 58px Poppins,Arial';x.textAlign='center';x.fillStyle='#141030';x.fillText('SSHE',128,226);
  gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);};
 const es=document.querySelector('#s1 .emb');im.src=es?es.src:(window.EMB_SRC||'');

 /* ---------- skeleton ---------- */
 const UP=1.06,FO=.93,HS=1.16;api.UP=UP;api.FO=FO;
 api.bodyM=b=>mul(T(b.x,b.y,0),RZ(-b.lean),RY(b.yaw),RX(b.pitch||0),S(1-b.sq*.5,1+b.sq,1-b.sq*.5));
 api.headM=(B,h)=>mul(B,T(h.x||0,2.30+(h.y||0),.10+(h.z||0)),RY(h.yaw),RX(h.pitch),RZ(-h.roll));
 /* arm in its own space: +x away from the body. a: s,e in degrees, zu/zf forward reach, palm direction, h/fx wrist */
 api.arm=(B,side,a)=>{const sh=[1.17,2.03+(a.lift||0),-.03+(a.fwd||0)],sr=a.s*PI/180,ar=(a.s+a.e)*PI/180;
  const M=mul(B,T(side*sh[0],sh[1],sh[2]),S(side,1,1));
  const Ud=V.norm([sin(sr),-cos(sr),a.zu]);let zf=a.zf,Fd,El=V.mul(Ud,UP),Wr;
  for(let i=0;i<14;i++){Fd=V.norm([sin(ar),-cos(ar),zf]);Wr=V.add(El,V.mul(Fd,FO+.22));const x=(Wr[0]+sh[0])/1.40,y=(Wr[1]+sh[1]-1.35)/1.65,z=(Wr[2]+sh[2])/1.06;const v=x*x+y*y+z*z;if(v>1.0||y<-1)break;zf+=(1.03-v)*.45;}
  Wr=V.add(El,V.mul(Fd,FO));
  const pole=V.norm(V.add(V.sub(Fd,V.mul(Ud,V.dot(Fd,Ud))),V.mul([0,0,1],.30)));
  const palm=V.norm(V.sub(a.palm,V.mul(Fd,V.dot(a.palm,Fd)*.999)));
  const Ru=basis(V.mul(Ud,-1),pole,[0,0,0]),fz=V.norm(V.add(V.mul(pole,.45),palm)),Rf=basis(V.mul(Fd,-1),V.len(V.add(V.mul(pole,.45),palm))<.1?pole:fz,El);
  const Rm=basis(V.mul(V.norm(V.add(Ud,Fd)),-1),V.add(V.mul(pole,.7),fz),El);
  const Hd=basis(V.mul(Fd,-1),palm,Wr);const HM=mul(M,Hd,RZ(-a.h*PI/180),RX(-(a.fx||0)*PI/180),S(HS));
  const back=T(0,UP,0);return{M,bones:[Ru,mul(Rm,back),mul(Rf,back)],cuff:mul(M,Rf,T(0,-FO+.10,0)),hand:HM,El:P3(M,El),Wr:P3(M,Wr),Mid:P3(M,V.add(El,V.mul(Fd,FO*.5))),Sh:P3(M,[0,-.1,0]),UpM:P3(M,V.mul(Ud,UP*.6))};};
 const FI=MD.j.fing,TH=MD.j.thumb;
 api.fingers=(c,sp)=>{const B=[I()];FI.forEach((f,i)=>{const d=[sin(f[2]),-cos(f[2]),0],ax=V.norm(V.cross(d,[0,0,1]));let k=c[i];const sa=(sp-.0)*(i-1.5)*-.16;let M=mul(T(f[0],f[1],0),RZ(sa*(1-k)),AX(ax,k*1.50+.10),T(-f[0],-f[1],0));B.push(M);const j1=[f[0]+d[0]*f[3],f[1]+d[1]*f[3],0];M=mul(M,T(...j1),AX(ax,k*1.70+.12),T(-j1[0],-j1[1],0));B.push(M);const j2=[f[0]+d[0]*(f[3]+f[4]),f[1]+d[1]*(f[3]+f[4]),0];M=mul(M,T(...j2),AX(ax,k*1.15+.08),T(-j2[0],-j2[1],0));B.push(M);});
  const k=c[4],b=TH.b,d=TH.d,tg=V.norm([-.75,-.25,.62]),ax=V.norm(V.cross(d,tg));let M=mul(T(...b),AX(ax,k*.95-.12*(1-k)),T(-b[0],-b[1],-b[2]));B.push(M);const j=[b[0]+d[0]*TH.l[0],b[1]+d[1]*TH.l[0],b[2]+d[2]*TH.l[0]];M=mul(M,T(...j),AX(ax,k*.95),T(-j[0],-j[1],-j[2]));B.push(M);return B;};
 api.tip=(A,F)=>{const f=FI[0],d=[sin(f[2]),-cos(f[2]),0],L=f[3]+f[4]+f[5];return P3(mul(A.hand,F[3]),[f[0]+d[0]*L,f[1]+d[1]*L,0]);};
 const jawAt=(p,jaw)=>{const a=jaw*.40,y=p[1]-.52,z=p[2]+.06;return[p[0],.52+y*cos(a)-z*sin(a)-jaw*.035,-.06+z*cos(a)+y*sin(a)];};
 api.jawM=j=>mul(T(0,.52-j*.035,-.06),RX(j*.40),T(0,-.52,.06));

 /* ---------- draw ---------- */
 let C1=[.6,.48,1],C2=[1,.37,.64],C3=[.18,.9,.84];
 const f32=new Float32Array(15*16);
 const setB=B=>{for(let i=0;i<B.length;i++)f32.set(B[i],i*16);gl.uniformMatrix4fv(U.uB,false,f32.subarray(0,B.length*16));};
 function mesh(m,M,mat,mode,flip){gl.frontFace(flip?gl.CW:gl.CCW);gl.uniformMatrix4fv(U.uM,false,M);gl.uniform1i(U.uMat,mat);gl.uniform1i(U.uMode,mode||0);gl.uniform1f(U.uS,m.s);gl.bindVertexArray(m.va);gl.drawElements(gl.TRIANGLES,m.n,m.t,0);}
 const ON=new Float32Array(8);const occ=(...on)=>{ON.fill(0);on.forEach((v,i)=>ON[i]=v);gl.uniform1fv(U.uOn,ON);};
 let res=1;api.res=r=>{r=Math.round(cl(r,.5,2)*50)/50;if(r!==res){res=r;}const w=Math.round(W*res),h=Math.round(H*res);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}};
 function begin(){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);gl.useProgram(pr);
  gl.uniform3fv(U.uC1,C1);gl.uniform3fv(U.uC2,C2);gl.uniform3fv(U.uC3,C3);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(U.uTex,0);}
 api.draw=s=>{if(gl.isContextLost())return;if(s.C){C1=s.C[0];C2=s.C[1];C3=s.C[2];}begin();
  gl.uniform1f(U.uT,s.t%1000);gl.uniform1f(U.uGlow,s.glow==null?1:s.glow);gl.uniform1f(U.uDim,s.dim==null?1:s.dim);
  const B=s.B||api.bodyM(s.body),HM=s.HM||api.headM(B,s.head),f=s.face,aL=api.arm(B,-1,s.armL),aR=api.arm(B,1,s.armR);
  const fL=api.fingers(s.armL.curl,s.armL.spread||0),fR=api.fingers(s.armR.curl,s.armR.spread||0);
  // soft-shadow casters: skull, jaw, both hands, both forearms, both upper arms
  const hc=P3(HM,[0,.95,.0]),jc=P3(HM,[0,.25,.12]),hL=P3(aL.hand,[0,-.35,0]),hR=P3(aR.hand,[0,-.35,0]);
  gl.uniform4fv(U.uOc,new Float32Array([...hc,.64,...jc,.50,...hL,.32,...hR,.32,...aL.Mid,.30,...aR.Mid,.30,...aL.UpM,.36,...aR.UpM,.36]));
  gl.uniform3f(U.uBr,s.body.breath||0,s.body.pecY||0,s.body.pecZ||0);
  gl.uniform4fv(U.uF,new Float32Array([f.jaw,f.smile,f.pucker,f.wide,f.shut,f.tuck,f.upper,f.puff||0,f.bi,f.bo,f.furrow,f.cheek||0,f.ear||0,f.quiver||0,f.asym||0,f.sneer||0,0,0,0,0,0,0,0,0]));
  // body (the mouth is kept clear of the chest behind it)
  const mc=P3(HM,[0,.26,.17]);gl.uniform4fv(U.uE,new Float32Array([...mc,.40,0,0,0,0,0,0,0,0]));
  occ(1,1,1,1,1,1,0,0);mesh(MS.torso,B,0,3);mesh(MS.vest,B,1,3);gl.uniform4fv(U.uE,new Float32Array(12));occ(.6,.4,1,1,1,1);mesh(MS.sash,B,2);mesh(MS.buckle,B,3);
  if(s.ribbons){gl.disable(gl.CULL_FACE);s.ribbons.forEach((r,i)=>mesh(ribbon('rib'+i,r,.085,D3(B,[1,0,.15])),I(),2));gl.enable(gl.CULL_FACE);}
  // arms
  for(const[a,F,sd]of[[aL,fL,-1],[aR,fR,1]]){const fl=sd<0;fl?occ(1,1,.0,1,0,1,0,.0):occ(1,1,1,.0,1,0,0,0);setB(a.bones);mesh(MS.arm,a.M,0,1,fl);mesh(MS.cuff,a.cuff,3,0,fl);setB(F);mesh(MS.hand,a.hand,0,1,fl);}
  // head
  occ(0,0,1,1,1,1,.5,.5);mesh(MS.head,HM,0,2);mesh(MS.hairring,HM,3);
  const er=s.earring||[0,0];mesh(MS.earring,mul(HM,T(-.675,.735,.02),RZ(er[0]),RX(er[1]),S(1.25)),3);
  // mouth
  const J=api.jawM(f.jaw);const mw=1+f.wide*.05-f.pucker*.12;
  occ(0,0,0,0);mesh(MS.teeth,mul(HM,T(0,.265+.052+f.upper*.012,.225-f.pucker*.02),S(mw,1,1.02)),7);
  mesh(MS.teeth,mul(HM,J,T(0,.265-.078,.205),S(.92*mw,-.92,-1),S(1,1,-1)),7,0,true);
  mesh(MS.tongue,mul(HM,J,T(0,.265-.135+(f.tongue||0)*.085,.20+(f.tongue||0)*.05),RX(-(f.tongue||0)*.55+f.jaw*.12),S(1,1.05,.98)),8);
  // eyes
  const e=s.eyes;for(const sd of[-1,1]){const as=(f.asym||0)*sd*.10;gl.uniform4fv(U.uE,new Float32Array([e.x,e.y,e.pupil||1,e.gloss||0,cl(f.lidU+as+(sd<0?f.wink||0:0)),cl(f.lidL+as*.5),f.tilt,f.curve||0,sd,f.arch==null?.32:f.arch,e.red||0,0]));
   mesh(MS.eye,mul(HM,T(sd*MD.j.EX,MD.j.EY,.445),RY(sd*.10),S(.215,.262,.215)),5);}
  // brows
  for(const sd of[-1,1]){const as=(f.asym||0)*sd,bi=f.bi+as*.35,bo=f.bo+as*.65,q=f.furrow,P=[[.085-q*.03,1.215+bi*.095-q*.035,.640,.042],[.19,1.285+mix(bi,bo,.35)*.095-q*.01,.625,.070],[.31,1.305+mix(bi,bo,.7)*.095,.560,.066],[.43,1.262+bo*.090,.470,.046],[.52,1.185+bo*.075,.360,.012]].map(p=>[p[0]*sd,p[1],p[2],p[3]]);
   mesh(tube('brow'+sd,sd>0?P:P.slice().reverse(),{ar:10,seg:5,flat:.62}),HM,4);}
  // moustache
  const mu=s.stache||{},st=[];for(const sd of[-1,1]){const w=sd<0?mu.l||[0,0]:mu.r||[0,0],up=f.smile*.045+f.upper*.02,out=f.wide*.03+max(0,f.smile)*.035-f.pucker*.05,dr=-f.jaw*.02;
   st.push([[0,.560+dr,.800,.050],[.13,.560+dr+up*.2,.835,.096],[.27+out*.4,.505+dr+up*.6,.800,.112],[.43+out*.7,.440+dr+up,.690,.092],[.58+out+w[0]*.4,.430+up*1.4+w[1]*.4,.560,.060],[.70+out+w[0]*.8,.500+up*1.8+w[1]*.8,.470,.038],[.72+out+w[0],.610+up*2+w[1],.440,.025],[.645+out+w[0],.665+up*2+w[1],.450,.015],[.600+out+w[0],.615+up*2+w[1],.470,.006]].map(p=>[p[0]*sd,...p.slice(1)]));}
  mesh(tube('stL',st[0],{ar:14,seg:6,flat:.86}),HM,4);mesh(tube('stR',st[1],{ar:14,seg:6,flat:.86}),HM,4);
  // topknot
  if(s.hair)mesh(tube('hair',s.hair,{ar:16,seg:6}),I(),4);
  // smoke tail
  if(s.tail){occ(0,0,.6,.6,.6,.6);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);api.tailT=tube('tail',s.tail,{ar:26,seg:7,open:true});mesh(api.tailT,I(),9);gl.disable(gl.BLEND);}
  api.last={B,HM,aL,aR,fL,fR};};
 /* the lamp is painted once per colour change into its own little canvas */
 api.lamp=c2=>{begin();gl.uniform1f(U.uT,0);gl.uniform1f(U.uGlow,0);gl.uniform1f(U.uDim,1);gl.uniform4fv(U.uOc,new Float32Array(32));occ();
  mesh(MS.lamp,mul(T(0,YC,0),RX(.16),RY(-.10),S(2.6)),3);const k=cv.width/W,w=c2.width,h=c2.height,g=c2.getContext('2d');g.clearRect(0,0,w,h);const sw=1.9*PX*2.6*k,shh=sw*h/w;g.imageSmoothingQuality='high';g.drawImage(cv,cv.width/2-sw/2,cv.height/2-shh/2,sw,shh,0,0,w,h);};
 api.cv=cv;api.gl=gl;api.ok=true;return api;
})();
