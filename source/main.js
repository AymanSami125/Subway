/* ================= renderer ================= */
const skinP=program(`attribute vec3 pos,nor;attribute vec2 uv;attribute vec4 jnt,wgt;uniform mat4 vp,model;uniform vec4 bone[${NB*3}];varying vec2 t;varying vec3 n;
void main(){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);
for(int i=0;i<4;i++){int j=int(jnt[i])*3;r0+=bone[j]*wgt[i];r1+=bone[j+1]*wgt[i];r2+=bone[j+2]*wgt[i];}
vec4 p=vec4(pos,1.);vec3 q=vec3(dot(r0,p),dot(r1,p),dot(r2,p));
n=mat3(model)*vec3(dot(r0.xyz,nor),dot(r1.xyz,nor),dot(r2.xyz,nor));t=uv;gl_Position=vp*model*vec4(q,1.);}`,
`precision mediump float;varying vec2 t;varying vec3 n;uniform sampler2D tex;uniform float flash,shadow;uniform vec3 sun,amb,rim;
void main(){if(shadow>.5){gl_FragColor=vec4(0.,0.,0.,.38);return;}vec3 N=normalize(n);
vec3 l=amb+sun*max(dot(N,normalize(vec3(.3,.7,.6))),0.);vec3 c=texture2D(tex,t).rgb*l+rim*pow(1.-abs(N.z),3.)*.45;gl_FragColor=vec4(mix(c,vec3(1.,.9,.6),flash),1.);}`);
const worldP=program(`attribute vec3 pos,nor;uniform mat4 vp,model;varying vec3 n,w,o;varying float d;
void main(){vec4 q=model*vec4(pos,1.);w=q.xyz;o=pos;n=nor;gl_Position=vp*q;d=gl_Position.w;}`,
`precision mediump float;varying vec3 n,w,o;varying float d;uniform vec3 color,fog,sun,amb,lit;uniform float mode,alpha,scroll;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*437.5);}
void main(){vec3 N=normalize(n),c=color;float emit=0.;
if(mode>.5&&mode<1.5&&abs(N.y)<.5){vec2 g=vec2(abs(N.x)>.5?w.z-scroll:w.x,w.y)/vec2(.8,1.);vec2 f=fract(g);
 if(f.x>.18&&f.x<.82&&f.y>.22&&f.y<.76&&w.y>.4){float on=step(.55,h(floor(g)));c=mix(color*.35+vec3(.05,.1,.2),lit,on);emit=on*step(.5,lit.r+lit.b-.6);}}
if(mode>1.5&&mode<2.5){c=mix(color,vec3(.95),step(.5,fract((o.x*2.2+o.y*.8)*1.6)));}
if(mode>2.5&&mode<3.5)emit=1.;
if(mode>3.5){c=color*(.82+.3*h(floor(vec2(w.x*9.,(w.z-scroll)*9.))));}
vec3 l=amb+sun*max(dot(N,normalize(vec3(.4,.8,.5))),0.);
l*=mix(.72,1.,clamp(w.y*2.2+abs(N.y),0.,1.));
vec3 col=c*mix(l,vec3(1.),emit);
if(mode>4.5){vec3 V=normalize(vec3(0.,2.2,3.)-w);col+=sun*pow(max(dot(reflect(-normalize(vec3(.4,.8,.5)),N),V),0.),18.)*.7;}
float f=clamp((d-15.)/33.,0.,1.);gl_FragColor=vec4(mix(col,fog,f*(1.-emit*.5)),alpha);}`);
const skyP=program(`attribute vec2 pos;varying vec2 p;void main(){p=pos;gl_Position=vec4(pos,0.,1.);}`,
`precision mediump float;varying vec2 p;uniform vec3 top,fog,orb;uniform float stars,time;
void main(){float y=clamp((p.y-.25)*1.5,0.,1.);vec3 c=mix(fog,top,y);float r=length((p-vec2(.45,.68))*vec2(1.,1.8));c+=orb*(smoothstep(.15,.13,r)+.35*exp(-r*5.));
vec2 g=floor(p*vec2(70.,130.));float s=fract(sin(dot(g,vec2(41.3,289.1)))*4758.5);c+=stars*step(.992,s)*y*(.6+.4*sin(time*3.+s*90.));gl_FragColor=vec4(c,1.);}`);
const ptP=program(`attribute vec3 pos;attribute vec4 col;attribute float size;uniform mat4 vp;uniform float px;varying vec4 c;
void main(){gl_Position=vp*vec4(pos,1.);c=col;gl_PointSize=min(size*px/max(gl_Position.w,.5),512.);}`,
`precision mediump float;varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*pow(max(1.-r,0.),2.));}`);
const skyBuf=buffer(new Float32Array([-1,-1,3,-1,-1,3])),ptBuf=gl.createBuffer();
const attr=(p,name,buf,size,type=gl.FLOAT,norm=false,stride=0,off=0)=>{const a=p.a[name];gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,type,norm,stride,off)};
const use=p=>{for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.useProgram(p.p);cur=null};
let cur=null,glows=[];
function draw(m,color,M,mode=0,alpha=1){if(cur!==m){cur=m;attr(worldP,'pos',m.pos,3);attr(worldP,'nor',m.nor,3)}
  gl.uniformMatrix4fv(worldP.u.model,false,M);gl.uniform3fv(worldP.u.color,color);gl.uniform1f(worldP.u.mode,mode);gl.uniform1f(worldP.u.alpha,alpha);gl.drawArrays(gl.TRIANGLES,0,m.count)}
const box=(c,x,y,z,sx,sy,sz,mode)=>draw(cube,c,TRS(x,y,z,sx,sy,sz),mode);
const glow=(x,y,z,c,size,a=.7)=>glows.push(x,y,z,c[0],c[1],c[2],a,size);
const rampM=mesh([...quad([-.5,0,.5],[.5,0,.5],[.5,1,-.5],[-.5,1,-.5]),[[-.5,0,.5],[-.5,1,-.5],[-.5,0,-.5]],[[.5,0,.5],[.5,0,-.5],[.5,1,-.5]]]);

/* ================= environments ================= */
const ENV=[
 {name:'مترو المدينة',top:[.25,.55,.95],fog:[.75,.87,.98],orb:[1,.95,.7],stars:0,sun:[.42,.4,.36],amb:[.66,.68,.74],lit:[.6,.78,.95],ground:[.42,.4,.43],b:[[.93,.62,.45],[.55,.74,.76],[.9,.86,.74],[.65,.62,.86]]},
 {name:'مدينة النيون',top:[.04,.01,.12],fog:[.22,.05,.34],orb:[.9,.3,.9],stars:1,sun:[.25,.2,.45],amb:[.52,.42,.72],lit:[.2,1,.95],ground:[.13,.1,.2],b:[[.16,.1,.3],[.24,.08,.32],[.08,.14,.3]]},
 {name:'الخط الصناعي',top:[.45,.5,.56],fog:[.66,.62,.58],orb:[.7,.65,.5],stars:0,sun:[.35,.33,.3],amb:[.64,.62,.6],lit:[.95,.75,.35],ground:[.33,.28,.25],b:[[.55,.32,.22],[.42,.44,.46],[.6,.52,.3]]},
 {name:'محطة تحت الأرض',top:[.03,.03,.05],fog:[.07,.06,.1],orb:[0,0,0],stars:0,sun:[.28,.28,.3],amb:[.68,.65,.7],lit:[1,.9,.6],ground:[.2,.19,.22],b:[[.3,.14,.5]]},
 {name:'ليل المدينة',top:[.01,.03,.11],fog:[.07,.11,.24],orb:[.65,.72,.9],stars:1,sun:[.25,.3,.45],amb:[.46,.5,.68],lit:[1,.82,.42],ground:[.14,.15,.22],b:[[.14,.17,.3],[.2,.18,.28],[.1,.2,.28]]},
 {name:'وقت الغروب',top:[.32,.17,.5],fog:[.98,.55,.4],orb:[1,.7,.25],stars:0,sun:[.55,.34,.2],amb:[.66,.52,.62],lit:[1,.85,.5],ground:[.35,.25,.3],b:[[.55,.25,.42],[.78,.38,.34],[.38,.22,.45]]}];
const SEG=220, envAt=d=>((Math.floor(d/SEG)%6)+6)%6;
const GOLD=[1,.76,.2], VIOLET=[.55,.2,.95], DARK=[.16,.15,.2], STEEL=[.62,.65,.72];
function scenery(){
  const E=ENV[envAt(scroll)];
  box(E.ground,0,-.16,-24,9,.2,66,4);
  for(const s of[-1,1]){box([.5,.47,.5],s*1.9,-.07,-24,.5,.12,66,4);box(E.ground,s*7,-.18,-24,6,.2,66,4)}
  for(const l of[-1,0,1])for(const s of[-.32,.32])box(STEEL,l*LANE+s,-.015,-24,.05,.07,66,5);
  for(let i=0;i<58;i++){const z=4-((i*.9-scroll%.9+52)%52);if(z<-36)continue;for(const l of[-1,0,1])box([.3,.2,.14],l*LANE,-.055,z,.86,.04,.22)}
  const STEP=4.4,first=Math.floor(scroll/STEP);
  for(let i=-2;i<12;i++){const id=first+i,d=id*STEP,z=-(d-scroll),k=envAt(d),e=ENV[k],odd=id&1;
    if(Math.floor((d-STEP)/SEG)!==Math.floor(d/SEG)&&d>STEP){for(const s of[-1,1])box(DARK,s*2.15,1.7,z,.4,3.4,.5);box([.2,.08,.35],0,3.55,z,4.7,.6,.4);box(GOLD,0,3.55,z+.22,3,.12,.04,3)}
    if(k===3){ // underground station
      for(const s of[-1,1]){box(e.b[0],s*3.5,1.7,z,.3,3.4,STEP+.05);box([.55,.5,.6],s*2.6,.12,z,1.5,.36,STEP+.05);box(GOLD,s*1.87,.31,z,.07,.03,STEP,3);box([.8,.76,.85],s*2.3,1.6,z,.24,2.6,.24,5);
        box([.2+.7*odd,.15,.6],s*3.32,1.6,z+1.2,.05,.9,1.6,odd?2:0)}
      box([.1,.09,.14],0,3.5,z,7.3,.2,STEP+.05);box([1,.93,.75],0,3.37,z,.5,.05,1.5,3);glow(0,3.3,z,[1,.85,.55],1.6,.4);continue}
    for(const s of[-1,1]){const r=((id*7+(s>0?3:0))%5+5)%5,c=e.b[(((id*3+(s>0?1:0))%e.b.length)+e.b.length)%e.b.length];
      if(k===2){ // industrial
        if(r<2){box(c,s*4.4,.6,z,1.7,1.3,3.6,2*(r===1));box([c[1],c[2],c[0]],s*4.4,1.75,z+.4,1.7,1,2.4)}else{box(c,s*5,1.2,z,2.4,2.5,3.8,1);box(DARK,s*(4.4+r*.3),2.6+r*.3,z-1,.5,2.4,.5)}
        box(STEEL,s*2.8,.55,z,.1,.1,STEP+.05,5);box(DARK,s*2.8,.25,z,.1,.6,.1)}
      else{const h=2.4+r*.85+(k===1||k===4?1.2:0);box(c,s*4.9,h/2,z,2.6,h,3.9,1);box([c[0]*.6,c[1]*.6,c[2]*.6],s*4.9,h+.12,z,2.8,.25,4.1);
        if(k===1){const nc=(id+s)&1?[1,.15,.75]:[.1,.95,1];box(nc,s*3.55,1.6+r*.25,z,.06,.5,1.5,3);glow(s*3.5,1.6+r*.25,z,nc,2.2,.45);box(nc,s*3.58,h-.2,z,.05,.07,3.9,3)}
        if(k!==1&&r===2){box(DARK,s*3.45,1.7,z,.1,1.15,1.9);box(GOLD,s*3.38,1.7,z,.05,.95,1.7,3);box(VIOLET,s*3.34,1.85,z,.04,.35,1.3,3)}}
      if(odd===(s>0?1:0)&&k!==2){if(k===0||k===5){box([.42,.27,.18],s*2.75,.45,z+2,.14,.95,.14);draw(ballM,k===5?[.7,.38,.24]:[.25,.62,.34],TRS(s*2.75,1.25,z+2,.85,1,.85))}
        else{box(DARK,s*2.7,1,z+2,.08,2,.08);box([1,.88,.55],s*2.52,2,z+2,.42,.12,.2,3);glow(s*2.52,1.93,z+2,[1,.8,.45],1.5,.6)}}}
    if(k===5&&id%7===0){for(const s of[-1,1])box([.45,.2,.3],s*2.4,1.6,z,.35,3.4,.8);box([.55,.26,.34],0,3.5,z,5.2,.5,1.2)}
  }
}
function train(o){const x=o.lane*LANE,c=o.color,L=o.len,mid=o.z-L/2;
  box(c,x,.78,mid,.92,.94,L,5);box([c[0]*.55,c[1]*.55,c[2]*.55],x,1.29,mid,.84,.1,L-.15,5);box(DARK,x,.22,mid,.72,.22,L-.3);box(GOLD,x,.55,mid,.94,.07,L+.01,5);
  for(let k=.7;k<L-.4;k+=.95)box([.55,.8,1],x,.94,o.z-k,.945,.34,.55,o.speed?3:5);
  for(const k of[.5,L-.5])for(const s of[-.34,.34])box([.08,.08,.1],x+s,.12,o.z-k,.1,.24,.5);
  if(o.z<2){box([.55,.8,1],x,.98,o.z+.012,.68,.34,.02,5);for(const s of[-.28,.28]){box([1,.95,.7],x+s,.5,o.z+.02,.13,.1,.02,3);if(o.speed)glow(x+s,.5,o.z+.15,[1,.9,.6],.9,.9)}}
  if(o.ramp){draw(rampM,GOLD,TRS(x,0,o.z+RAMP/2,.9,ROOF,RAMP),2)}}
const POW={magnet:{icon:'🧲',name:'مغناطيس',c:[1,.25,.3],base:8},jet:{icon:'🚀',name:'جيت باك',c:[1,.55,.1],base:6},shoes:{icon:'👟',name:'حذاء خارق',c:[.2,1,.5],base:9},
  shield:{icon:'🛡️',name:'درع',c:[.25,.7,1],base:0},double:{icon:'✖️2',name:'نقاط مضاعفة',c:[.75,.35,1],base:10},boost:{icon:'⚡',name:'انطلاقة',c:[1,.9,.2],base:4}};
function pickupModel(o,x){const y=o.y+Math.sin(time*4)*.07,z=o.z,c=POW[o.type].c,b=(dx,dy,w,h,col=c,m=3,d=.14)=>box(col,x+dx,y+dy,z,w,h,d,m);glow(x,y,z,c,1.5,.75);
  if(o.type==='magnet'){b(-.13,.02,.09,.3);b(.13,.02,.09,.3);b(0,-.14,.35,.09);b(-.13,.21,.09,.08,[1,1,1]);b(.13,.21,.09,.08,[1,1,1])}
  else if(o.type==='jet'){for(const s of[-.11,.11]){b(s,0,.16,.34,STEEL,5);b(s,.2,.1,.08);b(s,-.23,.09,.12,GOLD)}b(0,.02,.1,.18,DARK,0)}
  else if(o.type==='shoes'){b(0,-.06,.38,.13);b(-.09,.08,.18,.2);b(0,-.15,.4,.05,[1,1,1]);b(.17,.14,.12,.05,[1,1,1]);b(.2,.06,.14,.05,[1,1,1])}
  else if(o.type==='shield'){b(0,.07,.34,.2);b(0,-.08,.24,.12);b(0,-.18,.12,.1);b(0,.03,.07,.2,[1,1,1],3,.16);b(0,.05,.18,.06,[1,1,1],3,.16)}
  else if(o.type==='double'){draw(coinM,c,TRS(x-.09,y,z,.3,.3,.3,time*3),3);draw(coinM,GOLD,TRS(x+.1,y+.08,z,.3,.3,.3,time*3+1),3)}
  else{b(.05,.13,.16,.16);b(-.01,.01,.26,.09);b(-.05,-.12,.16,.16)}}
function obstacle(o){const x=o.lane*LANE,z=o.z;
  if(o.type==='train')return train(o);
  if(o.type==='barrier'){for(const s of[-.38,.38])box(DARK,x+s,.17,z,.08,.34,.12);box([.92,.16,.2],x,.36,z,.92,.22,.12,2);box([1,.3,.2],x+.34,.52,z,.1,.1,.1,3);glow(x+.34,.52,z,[1,.25,.15],.6)}
  else{for(const s of[-.49,.49])box(DARK,x+s,.72,z,.08,1.44,.12);box([.98,.62,.06],x,1.08,z,1.02,.58,.14,2);box([1,.95,.3],x,1.43,z,.16,.14,.14,3);glow(x,1.43,z,[1,.85,.2],.7)}}

/* ================= save data ================= */
const DEF={wallet:0,best:0,scores:[],lv:{magnet:0,jet:0,shoes:0,double:0},shields:0,heads:0,trail:0,trails:[0],tot:{coins:0,dist:0,jumps:0,slides:0,powers:0,roof:0,runs:0},got:[],mi:[0,1,2],mbase:{},music:true,sfx:true,high:true};
let save=JSON.parse(JSON.stringify(DEF));
try{const s=JSON.parse(localStorage.getItem('subwayAyham'));if(s)save={...save,...s,lv:{...save.lv,...s.lv},tot:{...save.tot,...s.tot}}}catch(e){}
const persist=()=>{try{localStorage.setItem('subwayAyham',JSON.stringify(save))}catch(e){}};
const MISSIONS=[['coins','اجمع عملات',60],['dist','اركض أمتار',600],['jumps','اقفز مرات',15],['slides','تزحلق مرات',10],['powers','خذ قدرات',4],['roof','اركض فوق القطار (متر)',40],['runs','العب جولات',4],['coins','اجمع عملات',150],['dist','اركض أمتار',1500]];
const AWARDS=[['أول ركضة','العب جولة',t=>t.runs>=1],['عدّاء','اقطع 1000 متر بالمجموع',t=>t.dist>=1000],['ماراثون','اقطع 10000 متر',t=>t.dist>=10000],['جامع الذهب','اجمع 500 عملة',t=>t.coins>=500],['ملك السطوح','اركض 100 متر فوق القطارات',t=>t.roof>=100],['قوّة خارقة','خذ 15 قدرة',t=>t.powers>=15],['بطل','سجّل 3000 نقطة بجولة',()=>save.best>=3000],['أسطورة','سجّل 10000 نقطة',()=>save.best>=10000]];
const TRAILS=[['ذهبي',[1,.75,.2],0],['بنفسجي',[.65,.25,1],300],['وردي',[1,.2,.65],300],['ثلجي',[.4,.9,1],500]];
function stat(k,n=1){save.tot[k]+=n}
const progress=i=>Math.min(MISSIONS[i][2],Math.floor(save.tot[MISSIONS[i][0]]-(save.mbase[i]||0)));
function checkGoals(){save.mi.forEach((m,slot)=>{if(progress(m)>=MISSIONS[m][2]){save.wallet+=100;toast('🎯 مهمة مكتملة +100');sfx('win');
    let n=m;do n=(n+1)%MISSIONS.length;while(save.mi.includes(n));save.mi[slot]=n;save.mbase[n]=save.tot[MISSIONS[n][0]]}});
  AWARDS.forEach((a,i)=>{if(!save.got.includes(i)&&a[2](save.tot)){save.got.push(i);save.wallet+=50;toast('🏅 '+a[0]+' +50');sfx('win')}})}

/* ================= audio (all synthesised) ================= */
let ac=null,noiseBuf,rumble,beat=0,nextBeat=0,stepT=0;
function initAudio(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=ac.createBufferSource(),f=ac.createBiquadFilter();rumble=ac.createGain();s.buffer=noiseBuf;s.loop=true;f.type='lowpass';f.frequency.value=160;rumble.gain.value=0;s.connect(f).connect(rumble).connect(ac.destination);s.start()}ac.resume()}catch(e){ac=null}}
function tone(f,d,type='square',v=.07,to=0,when=0){if(!ac)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
function hiss(d,freq,v,when=0){if(!ac)return;const t=ac.currentTime+when,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=freq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(ac.destination);s.start(t);s.stop(t+d)}
const FX={jump:()=>tone(280,.22,'square',.05,720),jump2:()=>{tone(420,.25,'square',.05,1100);hiss(.2,2000,.1)},slide:()=>hiss(.4,700,.25),coin:()=>{tone(988,.07,'square',.04);tone(1319,.14,'square',.04,0,.06)},
  power:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.18,'triangle',.12,0,i*.07)),hit:()=>{tone(180,.5,'sawtooth',.14,40);hiss(.35,300,.5)},land:()=>hiss(.09,250,.25),click:()=>tone(660,.08,'sine',.1,990),
  win:()=>[659,784,988,1319].forEach((f,i)=>tone(f,.2,'triangle',.1,0,i*.09)),horn:()=>{tone(311,.5,'sawtooth',.05);tone(370,.5,'sawtooth',.05)},move:()=>hiss(.1,1400,.12),step:()=>hiss(.04,500,.1)};
const sfx=n=>{if(save.sfx)FX[n]()};
const CHORDS=[[110,440,523,659],[87,349,440,523],[131,523,659,784],[98,392,494,587]];
function audioTick(dt){if(!ac)return;const run=state==='run';
  rumble.gain.value=run&&save.sfx?.05+(items.some(o=>o.speed&&o.z>-14&&o.z-o.len<2)?.3:0):0;
  if(run&&y<=ground+.01&&slideT<=0&&!power.jet){stepT-=dt;if(stepT<=0){sfx('step');stepT=Math.max(.17,.36-speed*.012)}}
  if(!save.music||state==='pause'||ac.currentTime<nextBeat)return;
  const c=CHORDS[(beat>>3)%4],s=beat%8;
  if(run){if(s%4===0)tone(120,.16,'sine',.16,45);if(s%4===2)hiss(.1,1800,.07);if(s%2===1)hiss(.03,7000,.05);if(s%2===0)tone(c[0],.16,'sawtooth',.035);tone(c[[1,2,3,2,1,3,2,3][s]],.1,'triangle',.035)}
  else if(s%2===0)tone(c[1+(s>>1)%3],.5,'sine',.03);
  nextBeat=ac.currentTime+.145;beat++}

/* ================= game ================= */
const LANE=1.12, ROOF=1.34, RAMP=2.6, GRAV=15, ST=.75;
let state='menu',lane=0,prevLane=0,x=0,y=0,vy=0,ground=0,jumps=0,slideT=0,turnT=0,spinT=0,landT=0,speed=0,dist=0,scroll=0,coins=0,score=0,time=0,shake=0,invul=0,overT=0,items=[],parts=[],nextRow=0,safe=0,rows=0,wasSafe=[0,0,0],busy=[0,0,0],power={},newBest=false,envShown=0,roofAcc=0;
const dur=k=>POW[k].base*(1+.25*(save.lv[k]||0));
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
function reset(){lane=prevLane=safe=0;wasSafe=[0,0,0];x=y=vy=ground=0;jumps=0;slideT=turnT=spinT=landT=0;speed=6;dist=scroll=coins=score=invul=shake=rows=roofAcc=0;items=[];parts=[];busy=[0,0,0];power={};nextRow=10;envShown=0}
function burst(px,py,pz,c,n,s=1.5,size=.22){for(let i=0;i<n;i++)parts.push({x:px,y:py,z:pz,vx:(Math.random()-.5)*s,vy:Math.random()*s,vz:(Math.random()-.5)*s,c,life:.35+Math.random()*.4,size:size*(.5+Math.random())})}
const coin=(l,z,yy=.5)=>items.push({type:'coin',lane:l,z,y:yy});
/* One lane (safe) is always passable; it only moves to a neighbour with no train in it. */
function spawnRow(z,d,gap){rows++;
  const prev=safe;const opts=[safe-1,safe+1].filter(l=>Math.abs(l)<=1&&busy[l+1]<d-gap);if(opts.length&&Math.random()<.45)safe=pick(opts);
  wasSafe[safe+1]=d;wasSafe[prev+1]=d;
  if(window.path)window.path.push({d,safe});
  for(const l of[-1,0,1]){if(busy[l+1]>=d-1.5)continue;const r=Math.random();
    if(l===safe){if(rows>2&&r<.5)items.push({type:r<.27?'barrier':'beam',lane:l,z});continue}
    if(rows<2)continue;
    if(r<.42){const len=5+rnd(3)*2.5,moving=dist>150&&d-wasSafe[l+1]>24&&Math.random()<.4,ramp=!moving&&Math.random()<.55;
      items.push({type:'train',lane:l,z,len,ramp,speed:moving?.55:0,color:pick([[.75,.12,.2],[.36,.16,.65],[.1,.45,.6],[.85,.85,.9],[.9,.45,.1]])});
      busy[l+1]=d+len;if(!moving)for(let k=.8;k<len-.3;k+=1.1)if(ramp)coin(l,z-k,ROOF+.45)}
    else if(r<.72)items.push({type:r<.57?'barrier':'beam',lane:l,z})}
  const high=items.some(o=>o.z===z&&o.lane===safe&&o.type==='barrier');
  for(let i=0;i<5;i++)coin(safe,z+2.4-i*1.15,high?.45+Math.sin((i+.5)/5*Math.PI)*.75:.45);
  if(rows>3&&Math.random()<.14)items.push({type:pick(Object.keys(POW)),lane:safe,z:z+4.6,y:.7})}
function begin(){initAudio();reset();state='run';show(null);$('hud').hidden=false;play('Run');sfx('click');toast('يلا أيهم!');
  stat('runs');if(save.shields>0){save.shields--;power.shield=1}if(save.heads>0){save.heads--;power.boost=dur('boost')}persist()}
function jump(){if(state!=='run'||power.jet)return;const k=power.shoes?1.22:1;
  if(jumps===0){vy=5.4*k;jumps=1;slideT=0;play('Jump');sfx('jump');stat('jumps')}
  else if(jumps===1){vy=5*k;jumps=2;spinT=.5;play('Jump');sfx('jump2');stat('jumps');burst(x,y+.2,0,TRAILS[save.trail][1],14)}}
function slide(){if(state!=='run'||power.jet)return;const air=y>ground+.05;if(air){vy=-9;spinT=.45}if(slideT>.2)return;slideT=ST;play(air?'Jump':'Slide');sfx('slide');stat('slides')}
function move(d){if(state!=='run')return;const n=Math.max(-1,Math.min(1,lane+d));if(n===lane)return;prevLane=lane;lane=n;sfx('move');if(!jumps&&slideT<=0&&!power.jet){turnT=.32;play(d<0?'TurnLeft':'TurnRight')}}
function grab(t){stat('powers');sfx('power');burst(x,y+.7,0,POW[t].c,26,3);toast(POW[t].icon+' '+POW[t].name);
  if(t==='shield')power.shield=1;else power[t]=dur(t);
  if(t==='jet'){slideT=spinT=0;for(let i=0;i<40;i++)coin(Math.round(Math.sin(i/7)),-6-i*1.1,2.75)}}
function crash(o){if(invul>0)return;shake=.35;
  if(power.shield){delete power.shield;invul=1.4;items.splice(items.indexOf(o),1);spinT=0;slideT=0;turnT=.9;play('Stumble');sfx('hit');toast('الدرع حماك!');burst(x,y+.6,0,POW.shield.c,30,3);return}
  window.lastHit={type:o.type,lane:o.lane,z:+o.z.toFixed(2),len:o.len,ramp:o.ramp,mv:o.speed,at:lane,x:+x.toFixed(2),y:+y.toFixed(2),safe,speed:+speed.toFixed(1),slideT,jumps};
  state='over';overT=0;slideT=spinT=0;power={};play('Fall');sfx('hit');burst(x,y+.4,-.3,[.8,.75,.7],30,2.5);
  items.forEach(i=>i.z-=1.25);
  const total=Math.floor(score);newBest=total>save.best;if(newBest)save.best=total;save.wallet+=coins;save.scores=[...save.scores,total].sort((a,b)=>b-a).slice(0,5);checkGoals();persist()}
function update(dt){
  if(state==='pause')return;time+=dt;audioTick(dt);shake=Math.max(0,shake-dt);
  for(const p of parts){p.life-=dt;p.vy-=3*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt+(state==='run'?speed*dt*.5:0)}parts=parts.filter(p=>p.life>0);
  if(state==='run'){
    for(const k in power)if(k!=='shield'){power[k]-=dt;if(power[k]<=0){delete power[k];if(k==='jet'||k==='boost')invul=1.6;if(k==='jet'){vy=0;jumps=1;play('Jump')}}}
    speed=Math.min(13,speed+dt*.08);const v=speed*(power.boost?1.9:1),dz=v*dt,mult=power.double?2:1;
    dist+=dz;scroll+=dz;score+=dz*mult;stat('dist',dz);
    nextRow-=dz;const gap=Math.max(9,speed*1.2);if(nextRow<34){spawnRow(-nextRow,dist+nextRow,gap);nextRow+=gap+Math.random()*2.5}
    if(envAt(dist)!==envShown){envShown=envAt(dist);toast('📍 '+ENV[envShown].name)}
    const tx=lane*LANE;x+=Math.sign(tx-x)*Math.min(Math.abs(tx-x),dt*8);
    // floor height under the runner: track, ramp or train roof
    ground=0;
    for(const o of items){o.z+=dz*(1+(o.speed||0));if(o.speed&&!o.horn&&o.z>-18){o.horn=1;sfx('horn')}
      if(o.type!=='train'||Math.abs(o.lane*LANE-x)>.6)continue;
      if(o.ramp&&o.z<0&&o.z>-RAMP){const h=ROOF*(1+o.z/RAMP);if(y>=h-.45)ground=Math.max(ground,h)}
      if(o.z>=0&&o.z-o.len<=.1&&y>=ROOF-.4)ground=ROOF}
    if(power.jet){y+=(2.5-y)*Math.min(1,dt*5);vy=0}
    else{const air=y>ground+.02||vy>0;vy-=GRAV*dt;y+=vy*dt;
      if(y<=ground){if(air&&vy<-3.5){sfx('land');landT=.18;burst(x,ground+.05,0,[.75,.7,.65],10,1.2)}y=ground;vy=0;if(jumps){jumps=0;if(slideT<=0)play('Run')}}
      else if(!jumps&&y>ground+.25){jumps=1;play('Jump')}}
    if(ground>=ROOF-.05&&y<=ground+.01){stat('roof',dz);roofAcc+=dz}
    if(slideT>0){slideT-=dt;if(slideT<=0&&!jumps)play('Run')}
    if(turnT>0){turnT-=dt;if(turnT<=0&&!jumps&&slideT<=0)play('Run')}
    invul=Math.max(0,invul-dt);spinT=Math.max(0,spinT-dt);landT=Math.max(0,landT-dt);
    const safeNow=power.jet||power.boost;
    for(const o of items.slice()){const ox=o.x??o.lane*LANE;
      if(o.type==='coin'||POW[o.type]){
        if(power.magnet&&o.type==='coin'&&o.z>-6){o.x=ox+(x-ox)*Math.min(1,dt*11);o.y+=(y+.5-o.y)*Math.min(1,dt*11);o.z+=(0-o.z)*Math.min(1,dt*6)}
        if(Math.abs(o.z)<.5&&Math.abs((o.x??ox)-x)<.55&&Math.abs(o.y-(y+(slideT>0?.25:.55)))<.75){items.splice(items.indexOf(o),1);
          if(o.type==='coin'){coins++;score+=10*mult;stat('coins');sfx('coin');burst(ox,o.y,0,GOLD,6,1.2,.14)}else grab(o.type)}
      }else if(!safeNow){
        if(o.type==='train'){
          if(o.z>0&&o.z-o.len<0&&Math.abs(ox-x)<.62&&y<ROOF-.4&&!(o.ramp&&o.z<.5)){
            if(o.z>.9&&lane!==prevLane){lane=prevLane;shake=.2;turnT=.5;play('Stumble');sfx('hit')}else crash(o)}
          else if(o.ramp&&o.z<=0&&o.z+RAMP>0&&Math.abs(ox-x)<.5&&y<ROOF*(1+o.z/RAMP)-.5){if(lane!==prevLane&&Math.abs(ox-x)>.2){lane=prevLane;shake=.2;turnT=.5;play('Stumble');sfx('hit')}else crash(o)}
        }else if(Math.abs(o.z)<.28&&Math.abs(ox-x)<.55&&y<1.45){const hit=o.type==='barrier'?y<.34:!(slideT>0);if(hit)crash(o)}
        if(state!=='run')break}}
    items=items.filter(o=>o.z-(o.len||0)<5);
    if(Math.random()<(power.boost||power.jet?1:.45))parts.push({x:x+(Math.random()-.5)*.25,y:y+(power.jet?.35:.08),z:.2,vx:0,vy:power.jet?-1.5:.2,vz:1,c:power.jet?[1,.5,.1]:TRAILS[save.trail][1],life:.3,size:power.jet||power.boost?.38:.13});
    if(Math.random()<dt*4)checkGoals();
    hudTick()}
  else if(state==='over'){overT+=dt;y=Math.max(0,y-dt*6);if(overT>1.5&&$('over').hidden)gameOver()}
  animate(dt,anim==='Run'?Math.min(1.5,.7+speed/13):anim==='Slide'?1/ST:anim==='Jump'?.9:1)}

/* ================= drawing ================= */
let fogC=ENV[0].fog.slice(),topC=ENV[0].top.slice(),sunC=ENV[0].sun.slice(),ambC=ENV[0].amb.slice();
const ease=(a,b)=>a.forEach((v,i)=>a[i]=v+(b[i]-v)*.04);
const chain4=(...m)=>m.reduce((a,b)=>mul(a,b));
const rotX=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])};
function render(){
  const dpr=Math.min(devicePixelRatio||1,save.high?2:1),W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const menu=state==='menu',E=ENV[menu?1:envAt(dist)];ease(fogC,E.fog);ease(topC,E.top);ease(sunC,E.sun);ease(ambC,E.amb);
  gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);use(skyP);attr(skyP,'pos',skyBuf,2);gl.uniform3fv(skyP.u.top,topC);gl.uniform3fv(skyP.u.fog,fogC);gl.uniform3fv(skyP.u.orb,E.orb);gl.uniform1f(skyP.u.stars,E.stars);gl.uniform1f(skyP.u.time,time);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
  const a=W/H,fov=(a<1?1.08:.85)+(menu?-.12:Math.max(0,speed-6)*.012+(power.boost?.16:0));
  const sx=shake*(Math.random()-.5)*.35,sy=shake*(Math.random()-.5)*.35;
  let eye,tgt;
  if(menu){eye=[Math.sin(time*.25)*.5,.95,2.9];tgt=[0,.5,0]}
  else if(state==='over'&&newBest&&overT>1.5){eye=[Math.sin(time*.5)*1.2,1.2,-3];tgt=[x,.05,0]}
  else{eye=[x*.6+sx,2.3+y*.6+sy,3.1];tgt=[x*.45,.7+y*.65,-2.4]}
  const VP=mul(persp(fov,a,.1,90),lookAt(eye,tgt));
  glows=[];
  use(worldP);gl.uniformMatrix4fv(worldP.u.vp,false,VP);gl.uniform3fv(worldP.u.fog,fogC);gl.uniform3fv(worldP.u.sun,sunC);gl.uniform3fv(worldP.u.amb,ambC);gl.uniform3fv(worldP.u.lit,E.lit);gl.uniform1f(worldP.u.scroll,scroll);
  scenery();
  if(!menu)for(const o of items){if(o.z-(o.len||0)>4||o.z<-40)continue;
    if(o.type==='coin'){const cx=o.x??o.lane*LANE;draw(coinM,GOLD,TRS(cx,o.y,o.z,.34,.34,.34,time*4+o.z*.4),5);draw(coinM,[1,.92,.55],TRS(cx,o.y,o.z,.2,.2,.5,time*4+o.z*.4),3);if(o.z>-18)glow(cx,o.y,o.z,GOLD,.65,.35)}
    else if(POW[o.type])pickupModel(o,o.x??o.lane*LANE);else obstacle(o)}
  if(power.jet){for(const s of[-.13,.13]){box(STEEL,x+s*.75,y+.62,.15,.1,.28,.1,5);box(GOLD,x+s*.75,y+.46,.15,.07,.05,.07,3);glow(x+s*.75,y+.38,.16,[1,.55,.1],.8,1)}}
  // hero
  if(ready){
    const pose_=state==='over'&&newBest&&overT>1.5;if(pose_&&anim!=='Victory')play('Victory');
    const yaw=menu?Math.sin(time*.6)*.35:pose_?Math.PI:Math.PI;
    const hy=pose_?0:y,sq=landT>0?1-Math.sin(landT/.18*Math.PI)*.1:1;
    let M=TRS(x,hy,0,2-sq,sq,2-sq,yaw);
    if(spinT>0&&state==='run'){const p=1-spinT/(spinT>.45?.5:.45);M=chain4(TRS(x,hy+.55,0),rotX(-p*Math.PI*2),TRS(0,-.55,0),TRS(0,0,0,1,1,1,yaw))}
    else if(power.boost||power.jet)M=chain4(TRS(x,hy,0),rotX(power.jet?-.5:-.22),TRS(0,0,0,1,1,1,yaw));
    use(skinP);
    attr(skinP,'pos',hero.pos,3);attr(skinP,'nor',hero.nor,3,gl.BYTE,true);attr(skinP,'uv',hero.uv,2,gl.UNSIGNED_SHORT,true);attr(skinP,'jnt',hero.jnt,4,gl.UNSIGNED_BYTE);attr(skinP,'wgt',hero.wgt,4,gl.UNSIGNED_BYTE,true);
    gl.uniform4fv(skinP.u.bone,bones);gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,hero.idx);
    gl.uniform3fv(skinP.u.sun,sunC.map(v=>v*.7));gl.uniform3fv(skinP.u.amb,ambC.map(v=>.4+v*.55));gl.uniform3fv(skinP.u.rim,menu?[.6,.3,1]:E.orb);
    gl.uniformMatrix4fv(skinP.u.vp,false,VP);gl.uniformMatrix4fv(skinP.u.model,false,M);gl.uniform1f(skinP.u.shadow,0);gl.uniform1f(skinP.u.flash,invul>0&&Math.sin(time*30)>0?.5:0);
    const n=heroIdx.length;gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);
    if(save.high){ // flat projected shadow of the posed character
      const floor=menu?0:ground,flat=new Float32Array([1,0,0,0, -.35,0,-.35,0, 0,0,1,0, floor*.35,floor+.012,floor*.35,1]);
      gl.uniformMatrix4fv(skinP.u.model,false,mul(flat,M));gl.uniform1f(skinP.u.shadow,1);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
      gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND)}}
  // glows, particles and speed streaks (additive)
  if(power.shield)glow(x,y+.6,0,POW.shield.c,2.4,.32);
  for(const p of parts)glow(p.x,p.y,p.z,p.c,p.size,Math.min(1,p.life*3));
  if(state==='run'&&(power.boost||speed>10.5))for(let i=0;i<(power.boost?26:9);i++){const s=Math.random()<.5?-1:1;glow(x+s*(1+Math.random()*1.6),Math.random()*2.6,-Math.random()*9,[.8,.85,1],.09,.8)}
  if(!save.high&&glows.length>2400)glows.length=2400;
  use(ptP);gl.bindBuffer(gl.ARRAY_BUFFER,ptBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(glows),gl.DYNAMIC_DRAW);
  attr(ptP,'pos',ptBuf,3,gl.FLOAT,false,32,0);attr(ptP,'col',ptBuf,4,gl.FLOAT,false,32,12);attr(ptP,'size',ptBuf,1,gl.FLOAT,false,32,28);
  gl.uniformMatrix4fv(ptP.u.vp,false,VP);gl.uniform1f(ptP.u.px,H/(2*Math.tan(fov/2)));
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,glows.length/8);gl.depthMask(true);gl.disable(gl.BLEND)}

/* ================= interface ================= */
const $id=$;let toastH,hudKey='';
function toast(s){const e=$('toast');e.textContent=s;e.classList.add('on');clearTimeout(toastH);toastH=setTimeout(()=>e.classList.remove('on'),1200)}
function hudTick(){$('score').textContent=Math.floor(score);$('coins').textContent=coins;$('dist').textContent=Math.floor(dist)+' م';
  $('powers').innerHTML=Object.keys(power).map(k=>`<div class="pill pw">${POW[k].icon}${k==='shield'?' جاهز':`<i style="width:${Math.max(0,power[k]/dur(k)*100)}%"></i>`}</div>`).join('')}
function show(id){for(const s of['menu','panel','paused','over'])$(s).hidden=s!==id}
function home(){state='menu';reset();speed=0;$('hud').hidden=true;$('powers').innerHTML='';show('menu');play('Idle');$('wallet').textContent=save.wallet;$('record').textContent=save.best}
function gameOver(){show('over');$('hud').hidden=true;$('powers').innerHTML='';$('otitle').textContent=newBest?'🎉 رقم قياسي جديد!':'وكعت!';$('final').textContent=Math.floor(score);
  $('detail').innerHTML=`المسافة ${Math.floor(dist)} م &nbsp;•&nbsp; العملات ${coins}<br>أعلى نتيجة ${save.best}`;if(newBest)sfx('win')}
const row=(title,sub,right='',bar)=>`<div class="row"><div><b>${title}</b><small>${sub}</small>${bar===undefined?'':`<div class="bar"><i style="width:${bar*100}%"></i></div>`}</div>${right}</div>`;
const buyBtn=(id,label)=>`<button class="btn" data-buy="${id}">${label}</button>`;
const PANELS={
 shop:['المتجر',()=>`<div class="row"><b>رصيدك</b><b class="gold">🪙 ${save.wallet}</b></div>`+
   Object.keys(save.lv).map(k=>row(POW[k].icon+' '+POW[k].name,`المدة ${dur(k).toFixed(1)} ثانية • مستوى ${save.lv[k]}/4`,save.lv[k]<4?buyBtn('lv:'+k,'🪙 '+150*(save.lv[k]+1)):'✔️')).join('')+
   row('🛡️ درع للبداية','عندك '+save.shields,buyBtn('shields','🪙 80'))+row('⚡ انطلاقة بالبداية','عندك '+save.heads,buyBtn('heads','🪙 100'))+
   TRAILS.map((t,i)=>row('✨ أثر '+t[0],'لون الأثر خلف أيهم',save.trail===i?'✔️':buyBtn('trail:'+i,save.trails.includes(i)?'استخدم':'🪙 '+t[2]))).join('')],
 missions:['المهام',()=>save.mi.map(m=>row(MISSIONS[m][1],`${progress(m)} / ${MISSIONS[m][2]}`,'🪙100',progress(m)/MISSIONS[m][2])).join('')],
 awards:['الإنجازات',()=>AWARDS.map((a,i)=>row((save.got.includes(i)?'🏅 ':'🔒 ')+a[0],a[1],'🪙50')).join('')],
 scores:['أعلى النتائج',()=>save.scores.length?save.scores.map((s,i)=>row(['🥇','🥈','🥉','4','5'][i],'أيهم',`<b class="gold">${s}</b>`)).join(''):row('لا توجد نتائج بعد','العب أول جولة')],
 help:['التعليمات',()=>[['👈👉 اسحب يمين ويسار','تغيير المسار'],['👆 اسحب فوق','قفز، ومرة ثانية بالهواء قفزة مزدوجة'],['👇 اسحب جوّه','تزحلق، وبالهواء دحرجة'],['🚆 القطارات','اصعد من المنحدر الذهبي واركض فوقها'],...Object.values(POW).map(p=>[p.icon+' '+p.name,'قدرة تلقاها بالطريق'])].map(r=>row(...r)).join('')],
 settings:['الإعدادات',()=>[['music','🎵 الموسيقى'],['sfx','🔊 المؤثرات'],['high','✨ جودة عالية (ظلال ودقة)']].map(([k,n])=>row(n,'',buyBtn('set:'+k,save[k]?'شغّال':'طافي'))).join('')+row('🗑️ مسح التقدم','يحذف العملات والنتائج',buyBtn('wipe','امسح'))]};
let panel='';
function openPanel(p){panel=p;show('panel');$('ptitle').textContent=PANELS[p][0];$('list').innerHTML=PANELS[p][1]()}
$('list').onclick=e=>{const id=e.target.dataset?.buy;if(!id)return;initAudio();sfx('click');const[k,v]=id.split(':');
  const pay=c=>{if(save.wallet<c){toast('العملات ما تكفي');return false}save.wallet-=c;return true};
  if(k==='set')save[v]=!save[v];
  else if(k==='lv'){if(pay(150*(save.lv[v]+1)))save.lv[v]++}
  else if(k==='shields'){if(pay(80))save.shields++}
  else if(k==='heads'){if(pay(100))save.heads++}
  else if(k==='trail'){if(save.trails.includes(+v))save.trail=+v;else if(pay(TRAILS[v][2])){save.trails.push(+v);save.trail=+v}}
  else if(k==='wipe'&&confirm('متأكد؟'))save=JSON.parse(JSON.stringify(DEF));
  persist();openPanel(panel)};
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{initAudio();sfx('click');openPanel(b.dataset.p)});
$('back').onclick=()=>{sfx('click');home()};
$('start').onclick=$('again').onclick=begin;$('home').onclick=$('quit').onclick=()=>{persist();home()};
$('pause').onclick=()=>{if(state==='run'){state='pause';show('paused');if(rumble)rumble.gain.value=0}};
$('resume').onclick=()=>{state='run';show(null)};
let touch=null;
canvas.addEventListener('pointerdown',e=>{touch={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!touch)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;if(Math.max(Math.abs(dx),Math.abs(dy))<26)return;if(Math.abs(dx)>Math.abs(dy))move(Math.sign(dx));else dy<0?jump():slide();touch=null});
canvas.addEventListener('pointerup',()=>touch=null);
addEventListener('keydown',e=>{const k={ArrowLeft:()=>move(-1),ArrowRight:()=>move(1),ArrowUp:jump,ArrowDown:slide,' ':jump}[e.key];if(k){e.preventDefault();k()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){$('pause').onclick();persist()}});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
animate(0,1);from.set(pose);fromP.splice(0,3,...rootP);home();
let last=performance.now();
(function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;update(dt);render();requestAnimationFrame(frame)})(last);
</script>
</body>
</html>
