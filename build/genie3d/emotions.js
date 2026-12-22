/* what Muthusamy feels on every line: [first words of the phrase, feeling, optional acting beat] */
const EMO={
a0:[[0,'tired'],['Ahem','proud'],['Hey Jaya','annoyed'],['stop right','annoyed','shake']],
a1:[[0,'joy','hop'],["I'm Muthusamy",'proud'],['Jaya talks','tired'],["I'm taking over",'sneaky'],['Same slides','happy'],['A hundred','proud','nod'],['And to keep','sneaky'],['let me put','sneaky','wink']],
b0:[[0,'think'],['Nice charts','annoyed'],['Very','annoyed','shake'],['But look','surprised'],['Seventy','proud'],['Forty','joy'],['Next year','surprised'],['One thousand','joy','hop'],['And if','annoyed'],['I will personally','sneaky']],
b1:[[0,'tired','sigh'],['do you know','sad'],['Every single','angry','shake'],['make a poster','annoyed'],['build a portal','worried'],["it's two",'tired'],['one more change','angry'],['Two hundred','angry'],['projects','surprised'],['Birthday','tired'],['Christmas','worried'],['A calendar','sad'],['Truck','surprised'],["I'm a genie",'angry','shake'],['not a printing','angry']],
b2:[[0,'sad','sigh'],['I forgive','soft','nod'],['Because 2027','happy'],['three big','joy'],['Safety','proud'],['And something','sneaky'],['Hold on','joy','hop'],["Let's go",'joy','hop']],
c1:[[0,'proud'],['Safety','warm'],['In June','warm'],['from scratch','surprised'],['HQ','happy'],['And since','think'],['Seven','joy','hop'],['Not one','proud','nod']],
c2:[[0,'happy'],['A signed','proud','nod'],['A Drug','annoyed','shake'],['Daily','warm'],['An Incident','surprised'],['three minutes','happy'],['SpeakUp','whisper'],['Even anonymously','whisper'],['Plus','warm'],['driver medical','happy'],['and a safety','proud']],
c2b:[[0,'soft'],['month after','soft'],['thank you','soft','nod'],['Safety is not','proud','shake'],['Even if','sneaky','wink']],
c3:[[0,'proud'],['HIRARC','warm'],['ERP','worried'],['And iCOP','warm'],['Across','happy'],['seventy','think'],['there','annoyed'],['Seventy!','angry','shake'],['My lamp','sad','sigh']],
c4:[[0,'happy'],['One hundred','joy','hop'],['Digital','proud'],['No more','annoyed','shake'],['Every checklist','happy'],['tracked','proud','nod'],['And when','worried'],['We smile','joy'],['Because','sneaky','wink']],
d1:[[0,'joy','hop'],['Our new','proud'],['after a full','tired'],['Faster','happy'],['A.I. built','surprised'],['Excuse me','annoyed','dbl'],['I am the','angry','shake'],['Fine','sad','sigh'],["we're fifty",'warm']],
d2:[[0,'warm'],['Everyone','happy'],['Jobs','warm'],['all in one','happy'],['Ask every','think'],['Because','proud'],['one hundred','joy'],['No turning','annoyed','shake'],['Not even','sneaky']],
d3:[[0,'warm'],['Finance','happy'],['From February','proud','nod'],['And if','whisper'],['on February','annoyed'],['I will know','sneaky','nod']],
e0:[[0,'whisper'],['The main','surprised'],['Dim','sneaky']],
e1:[[0,'warm'],['So many','worried'],['Room','warm'],['Onboarding','worried'],['SpeakUp','tired'],['Truck','sad'],['And every','plead'],['Who remembers','worried'],['Not you','annoyed','shake'],['Barely','sad']],
e2:[[0,'sneaky'],['and put','happy'],['Introducing','surprised'],['APEX','joy','hop']],
e2b:[[0,'think'],['Look at','happy'],['A triangle','joy'],['And the','sneaky'],['the apex','surprised'],['The very top','proud'],["That's where",'soft'],['Triangle Worldwide','proud','nod']],
e3:[[0,'happy'],['Step one','warm'],['Photo','joy'],['Full name','warm'],['Emergency','worried'],['Why blood','think'],['Because','sad'],['seconds','worried','nod'],['Do it','proud'],['Done','happy','nod']],
e4:[[0,'surprised'],['You walk','happy'],['Attendance','think'],['Recorded','proud','nod'],['Your on','happy'],['And yes','sneaky'],['your HOD','sneaky','wink']],
e5:[[0,'think'],['Create','happy'],['Need the','worried'],['Booked','proud','nod'],['Same app','happy']],
e6:[[0,'think'],['champion','proud'],['Boom','surprised','hop'],['It lands','joy'],['To do','tired'],['In progress','warm'],['Review','happy'],['Done','joy','nod']],
e7:[[0,'think'],["It's on",'happy'],['Need your','warm'],['APEX has','proud'],['No more','annoyed','shake'],['You saw it','sneaky','nod']],
e8:[[0,'surprised'],['Onboarding','warm'],['Strength','proud'],['Medical','worried'],['Staff','happy'],['Even points','surprised'],['to Legend','joy'],['One login','proud','nod'],['One app','happy']],
e9:[[0,'think'],['Android','warm'],['In the first','happy'],['In Q3','proud'],['And the launch','surprised'],['Right here','joy','hop'],['(laughs','laugh'],["I'm already",'sneaky','wink']],
f1:[[0,'proud'],['One thousand','happy'],['One hundred','joy'],['And APEX','joy','hop'],['(sighs','tired','sigh'],["That's four",'think'],['Normally','annoyed'],["You're welcome",'proud','nod']],
f2:[[0,'plead'],['No more','sad','shake'],['A genie needs','tired'],['But honestly','soft'],['This team','soft','nod'],['Now let','joy'],['legendary','joy','hop']],
g1:[[0,'sneaky'],['You want','think']],
g2:[[0,'laugh'],['See you','joy','hop']],
};
const EMOC={};
function emoTrack(id){if(EMOC[id])return EMOC[id];return EMOC[id]=(EMO[id]||[]).map(([w,e,act],i)=>({t:(typeof w==='number'?w:emoTime(id,w)),e,act,key:id+i})).filter(x=>x.t!=null).sort((a,b)=>a.t-b.t);}
function emoTime(id,w){const c=DATA[id].c,strip=s=>s.replace(/^\(/,'');let i=c.indexOf(strip(w));if(i<0)i=c.toLowerCase().indexOf(strip(w).toLowerCase());if(i<0){console.warn('feeling not placed:',id,w);return null;}return Math.max(0,timeAtIdx(id,i)-.12);}
function emoNow(){const a=curAudio,id=a&&a._id;if(!id)return null;const t=a.currentTime;let r=null;for(const x of emoTrack(id))if(x.t<=t)r=x;else break;return r;}
