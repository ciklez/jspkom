/* ===================== THE WORLD =====================
   One continuous 3D place behind the genie, skinned with the TWW emblem tessellation.
   The camera flies between districts when the topic changes and takes a new angle on every sentence.
   Plain WebGL2, no libraries. Units are metres, y is up. */
const W3=(()=>{
 const cv=$('#world'),stub={ok:false,go(){},shot(){},pulse(){},warp(){},frame(){},loc:''};
 let gl=null;try{gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){}
 if(!gl){cv.style.display='none';return stub;}

 /* ---------- small vector kit ---------- */
 const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),mix:(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
 V.norm=a=>{const l=V.len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
 const mmul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;};
 let seed=7;const rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};

 /* ---------- geometry: every vertex carries pattern uv and its distance to the face edges (for the glowing rims) ---------- */
 const PW=1.4,PH=PW*222/162;            // size of one emblem-pattern repeat
 const solid=[],glow=[];
 function poly(vs,o={}){const out=o.glow?glow:solid,n=V.norm(V.cross(V.sub(vs[1],vs[0]),V.sub(vs[2],vs[0])));
  const u=Math.abs(n[1])>.98?[1,0,0]:V.norm(V.cross([0,1,0],n)),v=Math.abs(n[1])>.98?[0,0,-1]:V.cross(n,u),N=vs.length,s=o.s||1;
  const ed=p=>{const d=[99,99,99,99];for(let i=0;i<N;i++){const a=vs[i],b=vs[(i+1)%N],e=V.norm(V.sub(b,a)),q=V.sub(p,a);d[i]=V.len(V.sub(q,V.mul(e,V.dot(q,e))));}return d;};
  const put=p=>out.push(...p,V.dot(p,u)/PW/s,V.dot(p,v)/PH/s,...(o.noEdge?[99,99,99,99]:ed(p)),...n,o.k||0,o.b==null?1:o.b);
  for(let i=1;i<N-1;i++){put(vs[0]);put(vs[i]);put(vs[i+1]);}}
 const tri=(x,y,z,r,rot=0)=>[0,1,2].map(i=>{const a=rot+i*2*Math.PI/3;return[x+Math.cos(a)*r,y,z+Math.sin(a)*r];});
 function prism(x,y,z,h,r,rot=0,r2=r,o={}){const a=tri(x,y,z,r,rot),b=tri(x,y+h,z,r2,rot);for(let i=0;i<3;i++){const j=(i+1)%3;poly([a[i],a[j],b[j],b[i]],o);}poly([b[0],b[1],b[2]],o);}
 /* upright triangular gate, facing z after a yaw */
 function gate(x,y,z,R,th,dep,yaw=0,o={}){const c=Math.cos(yaw),s=Math.sin(yaw),P=(r,i,d)=>{const a=Math.PI/2+i*2*Math.PI/3,px=Math.cos(a)*r,py=Math.sin(a)*r;return[x+px*c+d*s,y+py,z-px*s+d*c];};
  for(let i=0;i<3;i++){const j=(i+1)%3;for(const d of[dep/2,-dep/2])poly([P(R,i,d),P(R,j,d),P(R-th*2,j,d),P(R-th*2,i,d)],o);
   poly([P(R,i,dep/2),P(R,j,dep/2),P(R,j,-dep/2),P(R,i,-dep/2)],o);poly([P(R-th*2,i,dep/2),P(R-th*2,j,dep/2),P(R-th*2,j,-dep/2),P(R-th*2,i,-dep/2)],o);}
  if(o.film)poly([P(R-th*2,0,0),P(R-th*2,1,0),P(R-th*2,2,0)],{glow:1,k:2,b:o.film});}
 const strip=(x0,z0,x1,z1,y,w,b=1)=>{const d=V.norm([x1-x0,0,z1-z0]),p=[-d[2]*w/2,0,d[0]*w/2];const L=Math.hypot(x1-x0,z1-z0);
  const a=[x0+p[0],y,z0+p[2]],q=[x1+p[0],y,z1+p[2]],r=[x1-p[0],y,z1-p[2]],t=[x0-p[0],y,z0-p[2]],put=(P,u,v)=>glow.push(...P,u,v,99,99,99,99,0,1,0,1,b);
  put(a,0,0);put(q,0,L);put(r,1,L);put(a,0,0);put(r,1,L);put(t,1,0);};

 // the ground everything stands on
 for(let i=-4;i<4;i++)for(let j=-5;j<3;j++)poly([[i*400,0,j*400+400],[i*400+400,0,j*400+400],[i*400+400,0,j*400],[i*400,0,j*400]],{noEdge:1,b:.8});
 // SIGNAL CITY: triangular towers either side of an avenue
 for(let i=0;i<330;i++){const x=(rn()-.5)*300,z=80-rn()*330,ax=Math.abs(x);if(ax<13||(z<-190&&ax<70))continue;const h=(4+Math.pow(rn(),2.2)*46)*(ax<24?.6:1);prism(x,0,z,h,3+rn()*5.5,rn()*6.28,undefined,{b:.7+rn()*.6});}
 for(const x of[-9,-3,3,9])strip(x,90,x,-215,.06,.22,.8);
 // THE THREE GATES
 gate(0,30,-300,34,2.6,5,0,{film:.7});gate(-62,26,-285,24,2,4,.42,{film:.5});gate(62,26,-285,24,2,4,-.42,{film:.5});
 for(let i=0;i<26;i++){const a=i/26*6.28;prism(Math.cos(a)*150,0,-300+Math.sin(a)*120,10+rn()*26,4+rn()*4,rn()*6);}
 // SAFETY HALL: a long colonnade with a patterned ceiling and walls
 {const X=-260;for(let k=0;k<20;k++){const z=-360-k*17;for(const s of[-1,1]){prism(X+s*17,0,z,30,2.2,s>0?Math.PI:0);poly(s<0?[[X-34,0,z],[X-34,0,z-17],[X-34,30,z-17],[X-34,30,z]]:[[X+34,0,z-17],[X+34,0,z],[X+34,30,z],[X+34,30,z-17]],{b:.75});}
   poly([[X-34,30,z],[X+34,30,z],[X+34,30,z-17],[X-34,30,z-17]],{b:.7});if(k%4==2)gate(X,13,z-8,24,1,1.4);}
  for(const x of[-7,7])strip(X+x,-350,X+x,-705,.06,.35);strip(X-33.8,-350,X-33.8,-705,12,.0,1);}
 // FREIGHT HIGHWAY: gantries, containers and light trails
 {const X=420;for(let k=0;k<44;k++){const z=-160-k*26;gate(X,13,z,27,1.1,1.6);}
  for(let k=0;k<150;k++){const s=rn()<.5?-1:1,z=-150-rn()*1130,x=X+s*(30+rn()*70),h=3*(1+Math.floor(rn()*4)),w=7;poly([[x-w,h,z+3],[x+w,h,z+3],[x+w,h,z-3],[x-w,h,z-3]]);poly([[x-w,0,z+3],[x+w,0,z+3],[x+w,h,z+3],[x-w,h,z+3]]);const q=x-s*w;poly([[q,0,z-3],[q,0,z+3],[q,h,z+3],[q,h,z-3]]);}
  for(const x of[-10,-6,-2,2,6,10])strip(X+x,-120,X+x,-1300,.08,Math.abs(x)==2?.5:.3,Math.abs(x)==2?1.6:1);}
 // PORTAL FIELD: small gates hanging in the dark
 for(let i=0;i<70;i++){const a=rn()*6.28,r=26+rn()*95,z=-700+(rn()-.5)*170;gate(Math.cos(a)*r,330+Math.sin(a)*r*.62,z,3+rn()*7,.4,.7,rn()*3,{film:.5+rn()*.6});}
 // APEX SUMMIT: a stepped triangular mountain
 {const n=15,rot=Math.PI/2;for(let i=0;i<n;i++)prism(0,i*19,-1300,19,238-i*15,rot,232-i*15);prism(0,n*19,-1300,26,15,rot,.05);
  for(let i=0;i<60;i++){const a=rn()*6.28,r=290+rn()*260;prism(Math.cos(a)*r,0,-1300+Math.sin(a)*r,20+rn()*90,8+rn()*14,rn()*6);}
  for(let i=0;i<34;i++){const a=i/34*6.28+rn()*.1,r=60+rn()*110,y=190+rn()*190;gate(Math.cos(a)*r,y,-1300+Math.sin(a)*r,3+rn()*5,.5,.8,-a+1.57,{film:.6});}
  for(const a of[0,1.05,2.1]){const c=Math.cos(a)*5,s=Math.sin(a)*5;poly([[-c,300,-1300-s],[c,300,-1300+s],[c,760,-1300+s],[-c,760,-1300-s]],{glow:1,k:3,b:1,noEdge:1});}}

 /* ---------- programs ---------- */
 const SKY=`vec3 sky(vec3 d){float h=abs(d.y);return uBg*(1.15-.35*h)+uC1*exp(-h*5.)*.17+uC2*exp(-h*2.2)*max(0.,.5+.5*d.x)*.075+uC3*exp(-h*2.6)*max(0.,.5-.5*d.x)*.05;}`;
 const HEAD=`#version 300 es
precision highp float;uniform vec3 uCam,uBg,uC1,uC2,uC3;uniform float uT;`;
 function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error('world shader',gl.getShaderInfoLog(o));gl.attachShader(p,o);}
  ['aP','aU','aE','aN','aK'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};const c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<c;i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n);}return{p,u};}
 const MESHV=HEAD+`uniform mat4 uVP;in vec3 aP;in vec2 aU;in vec4 aE;in vec3 aN;in vec2 aK;out vec3 vP;out vec2 vU;out vec4 vE;out vec3 vN;flat out vec2 vK;
void main(){vP=aP;vU=aU;vE=aE;vN=aN;vK=aK;gl_Position=uVP*vec4(aP,1.);}`;
 const P1=prog(MESHV,HEAD+`uniform sampler2D uPat;uniform float uFog,uPatA,uVoice,uPR,uPA;uniform vec3 uPO;in vec3 vP;in vec2 vU;in vec4 vE;in vec3 vN;flat in vec2 vK;out vec4 o;
${SKY}
void main(){vec3 rd=vP-uCam;float d=length(rd);rd/=d;float fog=1.-exp(-pow(d*uFog,1.35));
 float pat=texture(uPat,vU).r;
 float f=.55+.45*abs(dot(vN,normalize(vec3(.35,.8,.45))));
 vec3 c=uBg*(1.35*f)+uC1*.045*f*vK.y;
 float near=smoothstep(1.5,9.,d);
 c+=pat*mix(uC1,vec3(1.),.18)*uPatA*vK.y*near;                                   // the emblem pattern, kept faint
 float r=length(vP-uPO),ring=exp(-abs(r-uPR)*.16)*uPA;                             // a pulse of light rolling outward
 float sw=pow(.5+.5*sin(vP.x*.021+vP.z*.034+vP.y*.05-uT*.55),14.);                 // slow light sweeps
 c+=pat*(uC1*.55+uC2*.35+.12)*(ring*.55+sw*.13);
 float e=min(min(vE.x,vE.y),min(vE.z,vE.w)),fw=fwidth(e),ln=1.-smoothstep(.05,.05+fw*1.5,e);
 ln*=min(1.,.09/max(fw,.0001)*1.1+.25);
 c+=uC1*(ln*.5+exp(-e*2.2)*.10)*(1.+uVoice*.9+ring*2.)*vK.y;
 o=vec4(mix(c,sky(rd),fog),1.);}`);
 const P2=prog(MESHV,HEAD+`uniform sampler2D uPat;uniform float uFog,uVoice;in vec3 vP;in vec2 vU;in vec4 vE;in vec3 vN;flat in vec2 vK;out vec4 o;
void main(){float d=length(vP-uCam),a=0.;vec3 c=uC1;float fog=exp(-pow(d*uFog,1.35));
 if(vK.x<1.5){float side=abs(vU.x-.5)*2.;float s=fract(vU.y/64.+uT*.42+floor(vP.x)*.37);a=(pow(s,5.)*1.5+.14)*(1.-side*side);c=mix(uC1,vec3(1.),pow(s,18.)*.8);}
 else if(vK.x<2.5){float e=min(min(vE.x,vE.y),vE.z);a=.05+texture(uPat,vU).r*.10+exp(-e*.8)*.22+uVoice*.05;c=mix(uC1,uC2,.5+.5*sin(vP.x*.2+uT*.7));a*=smoothstep(3.,14.,d);}
 else{a=.3*exp(-max(0.,vP.y-300.)*.008);c=mix(uC2,vec3(1.),.5);fog=max(fog,.35);}
 o=vec4(c*a*fog*vK.y,1.);}`);
 const PS=prog(HEAD+`out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(q,.9999,1.);}`,HEAD+`uniform vec3 uF,uR,uU;uniform vec2 uTan;uniform float uStar;in vec2 q;out vec4 o;
${SKY}
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 d=normalize(uF+q.x*uTan.x*uR+q.y*uTan.y*uU);vec3 c=sky(d);
 float n=ns(d*2.6+uT*.02)*.6+ns(d*6.1-uT*.03)*.4;c+=(uC2*.5+uC1*.5)*smoothstep(.45,.95,n)*.16*uStar;
 vec3 g=d*150.;vec3 id=floor(g);float s=hs(id);float tw=.6+.4*sin(uT*2.+s*90.);c+=step(.9965,s)*smoothstep(.5,.0,length(fract(g)-.5))*tw*uStar*.9;
 o=vec4(c,1.);}`);
 // dust that turns into speed lines when the camera moves
 const PD=prog(HEAD+`uniform mat4 uVP,uPV;uniform vec3 uVel;in vec3 aP;in vec2 aU;out float vA;
void main(){vec3 b=vec3(90.),p=mod(aP*b-uCam,b)-b*.5;vec3 w=p+uCam;float far=1.-smoothstep(25.,45.,length(p));vec3 e=w-uVel*aU.x;gl_Position=uVP*vec4(e,1.);
 gl_PointSize=clamp(46./max(1.,length(p))*(.5+aU.y),1.,5.);vA=far*smoothstep(1.,6.,length(p))*(1.-aU.x)*(.35+.65*aU.y);}`,HEAD+`uniform float uA;in float vA;out vec4 o;void main(){o=vec4(mix(uC1,vec3(1.),.55)*vA*uA,1.);}`);

 /* ---------- buffers ---------- */
 const ST=13*4;function mesh(arr){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);
  [[0,3,0],[1,2,3],[2,4,5],[3,3,9]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,14*4,o*4);});gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.FLOAT,false,14*4,12*4);return{vao,n:arr.length/14};}
 const mS=mesh(solid),mG=mesh(glow);const nV=mS.n+mG.n;solid.length=glow.length=0;
 const ND=1100,dust=[];for(let i=0;i<ND;i++){const p=[rn(),rn(),rn()],k=rn();dust.push(...p,0,k,...p,1,k);}
 const vD=gl.createVertexArray();gl.bindVertexArray(vD);{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dust),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);}
 const vE=gl.createVertexArray();gl.bindVertexArray(null);

 /* ---------- the emblem tessellation, exactly like the brand pattern: alternating up/down, rows offset by half ---------- */
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([0]));
 const im=new Image();im.onload=()=>{const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.scale(S/162,S/222);
  const up=(X,Y)=>x.drawImage(im,X,Y,116,96.5),dn=(X,Y)=>{x.save();x.translate(X+116,Y+96.5);x.rotate(Math.PI);x.drawImage(im,0,0,116,96.5);x.restore();};
  for(const o of[-162,0,162]){up(1+o,7);dn(82+o,7);up(82+o,118);dn(1+o,118);}
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,S,S);x.globalCompositeOperation='destination-over';x.fillStyle='#000';x.fillRect(0,0,S,S);
  gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));};
 im.src=$('#s1 .emb').src;

 /* ---------- where the camera stands: one list of angles per line, one angle per sentence ----------
    [position, look-at, roll in degrees, field of view] */
 const X1=-260,X2=420,SZ=-1300;
 const orb=(a,r,y,ly=y-10,roll=0,f=58)=>{const t=a*Math.PI/180;return[[Math.sin(t)*r,y,SZ+Math.cos(t)*r],[Math.sin(t+.5)*30,ly,SZ+Math.cos(t+.5)*30],roll,f];};
 const VIEW={
  a0:['ARRIVAL DECK',.0055,.4,[[[0,95,190],[0,20,-60],0,55]]],
  a1:['ARRIVAL DECK',.0055,.5,[[[0,74,150],[0,16,-60],0,56],[[-40,58,125],[10,14,-50],-4,58],[[34,46,112],[-14,12,-50],4,58],[[0,30,96],[0,12,-60],0,60]]],
  b0:['SIGNAL CITY',.0085,.3,[[[0,11,66],[0,10,-20],0,60],[[-7,4,44],[12,13,-20],3,64],[[8,24,26],[-12,5,-40],-5,60],[[0,7,0],[0,11,-90],0,60],[[-8,15,-16],[14,7,-80],4,62],[[6,3,-36],[-9,16,-90],-4,66]]],
  b1:['SIGNAL CITY · DOWNTOWN',.0095,.35,[[[0,6,-50],[-14,17,-100],-3,62],[[7,20,-58],[-12,5,-105],4,60],[[-8,3,-72],[14,18,-120],3,66],[[0,34,-84],[0,2,-130],0,60],[[8,9,-100],[-16,13,-150],-5,62],[[-7,5,-116],[12,20,-165],4,64]]],
  b2:['THE THREE GATES',.0062,.5,[[[0,14,-176],[0,24,-300],0,58],[[-26,22,-196],[8,26,-300],3,58],[[24,10,-212],[-6,28,-300],-3,60],[[0,22,-232],[0,28,-300],0,60]]],
  c1:['SAFETY HALL',.0098,.35,[[[X1,9,-352],[X1,11,-430],0,62],[[X1-9,3,-368],[X1+8,14,-430],3,64],[[X1+9,22,-384],[X1-8,5,-440],-4,60],[[X1-4,12,-402],[X1+3,11,-470],2,60],[[X1+8,5,-416],[X1-7,15,-470],-3,64]]],
  c2:['SAFETY HALL · THE GALLERY',.0098,.35,[[[X1,11,-430],[X1,11,-500],0,60],[[X1-10,7,-440],[X1+9,13,-490],3,62],[[X1+10,17,-450],[X1-9,8,-500],-3,60],[[X1-8,24,-462],[X1+7,6,-510],4,60],[[X1+7,4,-474],[X1-8,16,-520],-3,64],[[X1,13,-486],[X1,12,-560],0,60]]],
  c2b:['SAFETY HALL · THE GALLERY',.0085,.25,[[[X1,8,-505],[X1,14,-560],0,58],[[X1-7,14,-512],[X1+6,12,-570],2,58]]],
  c3:['SAFETY HALL · CONTROL ROOM',.0095,.3,[[[X1+6,18,-540],[X1-6,9,-600],-3,60],[[X1-9,7,-552],[X1+8,13,-610],3,62],[[X1+9,10,-562],[X1-9,12,-620],-2,60],[[X1,24,-572],[X1,6,-625],0,60],[[X1-8,5,-582],[X1+7,16,-640],4,64]]],
  c4:['SAFETY HALL · CONTROL ROOM',.0095,.35,[[[X1,10,-596],[X1,12,-660],0,62],[[X1+9,4,-608],[X1-8,14,-660],-3,64],[[X1-9,20,-620],[X1+8,8,-680],3,60],[[X1,13,-634],[X1,12,-700],0,60]]],
  d1:['FREIGHT HIGHWAY',.0066,1.6,[[[X2,9,-150],[X2,9,-240],0,64],[[X2-9,4,-175],[X2+6,10,-260],-3,68],[[X2+9,20,-200],[X2-5,5,-290],3,62],[[X2,6,-225],[X2,10,-320],0,66]]],
  d2:['FREIGHT HIGHWAY · JANUARY',.0066,1.6,[[[X2-8,14,-330],[X2+6,8,-420],3,62],[[X2+8,4,-355],[X2-7,11,-440],-3,68],[[X2,24,-380],[X2,4,-460],0,60],[[X2-6,5,-405],[X2+5,12,-500],3,66]]],
  d3:['FREIGHT HIGHWAY · FEBRUARY',.0066,2.2,[[[X2,10,-560],[X2,9,-650],0,64],[[X2+9,5,-590],[X2-6,12,-680],-3,68],[[X2-8,19,-620],[X2+6,6,-710],3,62]]],
  e0:['THE VOID',.0045,.25,[[[0,330,-520],[0,330,-700],0,52],[[0,334,-545],[0,330,-700],3,50]]],
  e1:['PORTAL FIELD',.0052,.4,[[[0,330,-575],[0,330,-700],0,60],[[-30,345,-590],[14,326,-700],-6,62],[[32,316,-600],[-12,338,-700],6,62],[[0,352,-615],[0,322,-700],0,66],[[-26,322,-625],[16,338,-720],-7,64]]],
  e2:['APPROACHING THE SUMMIT',.0021,.6,[[[0,300,-800],[0,300,-1300],0,58],[[0,350,-990],[0,318,-1300],0,56]]],
  e2b:['APEX SUMMIT',.0024,.4,[[[0,70,-900],[0,190,-1300],0,56],[[-190,150,-1000],[0,230,-1300],-4,56],[[150,270,-1080],[0,300,-1300],4,54],[[0,352,-1180],[0,312,-1300],0,56]]],
  e3:['APEX SUMMIT · EAST FACE',.0036,.35,[orb(20,170,300,285,-3),orb(34,150,322,292,3),orb(48,165,286,300,-2),orb(60,140,336,300,4)]],
  e4:['APEX SUMMIT · EAST FACE',.0036,.35,[orb(82,160,304,290,-3),orb(98,140,326,300,3),orb(112,155,290,300,-2)]],
  e5:['APEX SUMMIT · NORTH FACE',.0036,.35,[orb(136,150,330,296,4),orb(152,165,296,300,-3)]],
  e6:['APEX SUMMIT · NORTH FACE',.0036,.35,[orb(176,140,310,296,-4),orb(192,155,338,300,3),orb(206,150,292,302,-2)]],
  e7:['APEX SUMMIT · WEST FACE',.0036,.35,[orb(230,160,318,296,3),orb(246,140,298,302,-3),orb(258,150,334,298,2)]],
  e8:['APEX SUMMIT · WEST FACE',.0036,.35,[orb(282,155,306,298,-3),orb(298,140,336,300,3),orb(314,165,320,306,0)]],
  e9:['APEX SUMMIT · THE STAIRS',.0028,.4,[[[150,60,-950],[0,170,-1290],-4,58],[[110,120,-990],[0,220,-1290],3,58],[[50,190,-1030],[0,270,-1290],-2,58],[[0,300,-1090],[0,316,-1300],0,58]]],
  f1:['ABOVE IT ALL',.0014,.5,[[[0,470,-1560],[0,250,-1000],0,58],[[-120,500,-1540],[60,220,-1000],-5,58],[[130,455,-1520],[-50,240,-1000],5,58],[[0,540,-1580],[0,240,-1000],0,58]]],
  f2:['ABOVE IT ALL',.0014,.4,[[[0,420,-1500],[0,300,-1100],0,54],[[60,440,-1490],[-20,300,-1100],-3,56],[[0,560,-1620],[0,260,-1000],0,64]]],
  g1:['LIGHTS LOW',.0045,.2,[[[0,330,-520],[0,330,-700],0,52]]],
  g2:['LIGHTS LOW',.0045,.2,[[[0,330,-540],[0,330,-700],-3,50]]]};

 /* ---------- camera ---------- */
 const cam={p:[0,95,190],d:V.norm([0,-75,-250]),roll:0,fov:55,fog:.0055,pat:1};const sm={p:cam.p.slice(),d:cam.d.slice(),roll:0,fov:55};
 let from=null,to=null,t0=0,dur=1,bend=[0,0,0],clip=null,idx=-1,arrive=0,speed=0,drift=.4,fogT=.0055,fogV=.0055,fogF=.0055,flying=false;
 const now=()=>performance.now()/1000;
 function aimAt(v,d,bnd){from={p:sm.p.slice(),d:sm.d.slice(),roll:sm.roll,fov:sm.fov};to={p:v[0],l:v[1],roll:(v[2]||0)*Math.PI/180,fov:v[3]||58};t0=now();dur=d;bend=bnd;}
 const api={ok:true,loc:'',cam,
  /* fly to a new place (or, inside the same scene, to the next face of it) */
  go(id,fast){const v=VIEW[id];if(!v||clip===id)return;const L=V.len(V.sub(v[3][0][0],sm.p));clip=id;idx=0;drift=v[2];fogF=fogV;fogT=v[1];
   const far=L>90;flying=far;const side=(rn()-.5)*Math.min(120,L*.3);aimAt(v[3][0],far?(fast?1.5:2.5):(fast?1.2:2.2),far?[side,Math.min(70,L*.12),0]:[side*.4,L*.08,0]);
   if(v[0]!==api.loc){api.loc=v[0];if(api.onloc)api.onloc(v[0]);}},
  /* next sentence: same place, new angle */
  shot(id,k){const v=VIEW[id];if(!v)return;if(id!==clip){api.go(id);return;}const n=v[3],i=k%n.length;if(i===idx||(flying&&now()-t0<dur*.8))return;idx=i;flying=false;aimAt(n[i],3.4,[0,0,0]);},
  pulse(a=1){pA=Math.max(pA,a);pR=0;pO=V.add(sm.p,V.mul(sm.d,10));},
  warp(){warpT=now();}};
 let pA=0,pR=0,pO=[0,0,0],warpT=-9,voice=0;
 const C1=[.6,.48,1],C2=[1,.37,.64],C3=[.18,.9,.84],BG=[.026,.022,.085];let tgt=['#9b7bff','#ff5fa2','#2ee6d6'],bgT=[.026,.022,.085];
 const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
 api.colors=(a,dark)=>{tgt=a;const m=hex(a[0]);bgT=dark?[.008,.006,.03]:[.020+m[0]*.022,.017+m[1]*.018,.070+m[2]*.028];};

 /* ---------- frame ---------- */
 api.C=[C1,C2,C3];
 let last=now(),q=1,acc=0,nf=0,sizeKey='',prevP=cam.p.slice(),yaw=0,pit=0;
 function size(){const s=parseFloat(frame.style.getPropertyValue('--s'))||1,w=Math.round(frame.offsetWidth*s*Math.min(devicePixelRatio||1,1.5)*q),h=Math.round(frame.offsetHeight*s*Math.min(devicePixelRatio||1,1.5)*q),k=w+'x'+h;if(k!==sizeKey){sizeKey=k;cv.width=Math.max(2,w);cv.height=Math.max(2,h);}}
 api.stats=()=>({q,size:sizeKey,verts:nV,ms:api.ms});
 api.frame=()=>{const n=now(),raw=n-last,dt=Math.min(.05,raw);last=n;if(!$('#gstage').classList.contains('on')||frame.classList.contains('tvoff')&&$('#blackout').style.opacity==='1')return;
  // keep it smooth on slower laptops: drop the backdrop's resolution, never the show
  if(raw<.2&&(api.up=(api.up||0)+raw)>4){acc+=raw;if(++nf===90){const ms=acc/90*1000;api.ms=ms;if(ms>24&&q>.5)q=Math.max(.5,q-.17);acc=nf=0;}}
  size();
  if(to){const k=Math.min(1,(n-t0)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,l=Math.max(0,n-t0);
   // drift: the camera never quite stands still
   const fw=V.norm(V.sub(to.l,to.p)),rt=V.norm(V.cross(fw,[0,1,0])),dr=V.add(V.add(V.mul(fw,Math.min(l,16)*drift),V.mul(rt,Math.sin(l*.33)*1.7*Math.min(1,drift*2))),[0,Math.sin(l*.41+1)*.8,0]);
   const T=V.add(to.p,dr),h=Math.sin(Math.PI*e);const p=V.add(V.mix(from.p,T,e),V.mul(bend,h));
   let d=V.norm(V.sub(to.l,to.p));const trav=V.norm(V.sub(to.p,from.p)),w=flying?h*.75:0;d=V.norm(V.mix(V.mix(from.d,d,e),trav,w*Math.max(0,.35+.65*V.dot(trav,from.d))));
   cam.p=p;cam.d=d;cam.roll=from.roll+(to.roll-from.roll)*e+(flying?Math.sin(2*Math.PI*e)*.16*Math.sign(bend[0]||1):0);cam.fov=from.fov+(to.fov-from.fov)*e+(flying?h*26:0);
   fogV=fogF+(fogT-fogF)*e;if(k>=1)flying=false;}
  const wv=Math.max(0,1-(n-warpT)/1.6);const s=Math.min(1,dt*7);
  const old=sm.d;sm.p=V.mix(sm.p,cam.p,s);sm.d=V.norm(V.mix(sm.d,cam.d,s));sm.roll+=(cam.roll-sm.roll)*s;sm.fov+=(cam.fov+Math.sin(wv*Math.PI)*34-sm.fov)*s;
  const vel=V.mul(V.sub(sm.p,prevP),1/Math.max(dt,.001));prevP=sm.p.slice();speed+=(V.len(vel)+wv*60-speed)*s;api.speed=speed;
  // content leans with the turn, so the cards feel like they are inside the space
  const Y=(Math.atan2(sm.d[0],-sm.d[2])-Math.atan2(old[0],-old[2])),yv=(Math.abs(Y)>1?0:Y)/Math.max(dt,.001),pv=(sm.d[1]-old[1])/Math.max(dt,.001);yaw+=(Math.max(-1,Math.min(1,yv))*5-yaw)*Math.min(1,dt*4);pit+=(Math.max(-1,Math.min(1,pv))*5-pit)*Math.min(1,dt*4);
  C.style.transform=Math.abs(yaw)+Math.abs(pit)>.05?`perspective(1700px) rotateY(${(-yaw).toFixed(3)}deg) rotateX(${(-pit).toFixed(3)}deg)`:'none';
  const ck=Math.min(1,dt*1.6),a=hex(tgt[0]),b=hex(tgt[1]),c=hex(tgt[2]);for(let i=0;i<3;i++){C1[i]+=(a[i]-C1[i])*ck;C2[i]+=(b[i]-C2[i])*ck;C3[i]+=(c[i]-C3[i])*ck;BG[i]+=(bgT[i]-BG[i])*ck;}
  let ev=0;if(curAudio&&!curAudio.paused&&curEnv)ev=(+curEnv[Math.floor(curAudio.currentTime*40)]||0)/9;voice+=(ev-voice)*Math.min(1,dt*12);api.voice=voice;
  pR+=dt*62;pA*=Math.exp(-dt*1.1);
  // matrices
  const F=sm.d;let Rr=V.norm(V.cross(F,[0,1,0])),U=V.cross(Rr,F);const cr=Math.cos(sm.roll),sr=Math.sin(sm.roll);[Rr,U]=[V.add(V.mul(Rr,cr),V.mul(U,sr)),V.sub(V.mul(U,cr),V.mul(Rr,sr))];
  const asp=cv.width/cv.height,ty=Math.tan(Math.min(120,sm.fov)*Math.PI/360),tx=ty*asp,N=.3,Fz=2600;
  const Pm=new Float32Array([1/tx,0,0,0,0,1/ty,0,0,0,0,-(Fz+N)/(Fz-N),-1,0,0,-2*Fz*N/(Fz-N),0]),e=sm.p;
  const Vm=new Float32Array([Rr[0],U[0],-F[0],0,Rr[1],U[1],-F[1],0,Rr[2],U[2],-F[2],0,-V.dot(Rr,e),-V.dot(U,e),V.dot(F,e),1]),VP=mmul(Pm,Vm);
  gl.viewport(0,0,cv.width,cv.height);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
  const use=P=>{gl.useProgram(P.p);const u=P.u;u.uCam&&gl.uniform3fv(u.uCam,e);u.uBg&&gl.uniform3fv(u.uBg,BG);u.uC1&&gl.uniform3fv(u.uC1,C1);u.uC2&&gl.uniform3fv(u.uC2,C2);u.uC3&&gl.uniform3fv(u.uC3,C3);u.uT&&gl.uniform1f(u.uT,n%5000);u.uVP&&gl.uniformMatrix4fv(u.uVP,false,VP);u.uFog&&gl.uniform1f(u.uFog,fogV);u.uVoice&&gl.uniform1f(u.uVoice,voice);return u;};
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  let u=use(P1);gl.uniform1f(u.uPatA,.105);gl.uniform1f(u.uPR,pR);gl.uniform1f(u.uPA,pA);gl.uniform3fv(u.uPO,pO);gl.bindVertexArray(mS.vao);gl.drawArrays(gl.TRIANGLES,0,mS.n);
  u=use(PS);gl.uniform3fv(u.uF,F);gl.uniform3fv(u.uR,Rr);gl.uniform3fv(u.uU,U);gl.uniform2f(u.uTan,tx,ty);gl.uniform1f(u.uStar,Math.max(0,Math.min(1,(e[1]-30)/160)));gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(vE);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
  use(P2);gl.bindVertexArray(mG.vao);gl.drawArrays(gl.TRIANGLES,0,mG.n);
  u=use(PD);const vv=V.add(V.mul(vel,.045),V.mul(F,wv*14));const vl=V.len(vv),vc=vl>22?V.mul(vv,22/vl):vv;gl.uniform3fv(u.uVel,vc);gl.bindVertexArray(vD);
  gl.uniform1f(u.uA,.55);gl.drawArrays(gl.POINTS,0,ND*2);if(vl>.25){gl.uniform1f(u.uA,Math.min(.8,vl*.1));gl.drawArrays(gl.LINES,0,ND*2);}
  gl.bindVertexArray(null);gl.depthMask(true);};
 return api;})();
