import base64,io
from PIL import Image
def load(f): return open(f,encoding='utf-8').read()
def sub(s,a,b,n=1):
    assert s.count(a)>=1,a[:70]; return s.replace(a,b,n)
m=load('main.js'); u=load('ui.html')

# ---------- sky with city skyline ----------
a=m.index('const skyP=program('); b=m.index('const ptP=program(')
m=m[:a]+'''const skyP=program(`attribute vec2 pos;varying vec2 p;void main(){p=pos;gl_Position=vec4(pos,0.,1.);}`,
`precision mediump float;varying vec2 p;uniform vec3 top,fog,orb,lit;uniform float stars,time,hz,city,asp;
float h(float n){return fract(sin(n*91.345)*47453.25);}
void main(){float y=clamp((p.y-hz+.08)*1.5,0.,1.);vec3 c=mix(fog,top,y);float r=length((p-vec2(.45,.8))*vec2(1.,1.8));c+=orb*(smoothstep(.13,.11,r)+.35*exp(-r*5.));
vec2 g=floor(p*vec2(70.,130.));float s=fract(sin(dot(g,vec2(41.3,289.1)))*4758.5);c+=stars*step(.992,s)*y*(.6+.4*sin(time*3.+s*90.));
float cl=sin(p.x*3.1+time*.05)*sin(p.x*7.3-time*.03+p.y*9.)*.5+.5;c+=(orb*.5+lit*.15)*.16*pow(cl,3.)*smoothstep(0.,.25,y)*(1.-smoothstep(.5,.9,y));
for(int i=0;i<2;i++){float k=float(i);float x=p.x*asp*(15.-k*5.)+k*3.7;float id=floor(x);float top_=hz+(.04+.2*h(id+k*31.)*h(id*1.7))*(1.+k*.35)*city;
 if(city>.5&&p.y<top_&&fract(x)>.07){vec3 b=mix(fog,top*.45,.38+k*.25);vec2 w=vec2(fract(x)*4.,(p.y-hz)*75.);if(h(dot(floor(w),vec2(7.,13.))+id)>.76&&fract(w.x)>.35&&fract(w.y)>.45)b=mix(b,lit,.75-k*.2);c=b;}}
gl_FragColor=vec4(c,1.);}`);
'''+m[b:]
m=sub(m,"gl.uniform1f(skyP.u.time,time);",'''gl.uniform1f(skyP.u.time,time);gl.uniform3fv(skyP.u.lit,E.lit);gl.uniform1f(skyP.u.city,!menu&&envAt(dist)===3?0:1);gl.uniform1f(skyP.u.asp,W/H);
  gl.uniform1f(skyP.u.hz,menu?.3:.47);''')

# ---------- star coins, menu stage, helicopter, ambience ----------
a=m.index("if(o.type==='coin'){const cx"); b=m.index('else if(POW[o.type])pickupModel',a)
m=m[:a]+"if(o.type==='coin'){const cx=o.x??o.lane*LANE;coinModel(cx,o.y,o.z,.36,time*3.5+o.z*.4);if(o.z>-18)glow(cx,o.y,o.z,GOLD,.75,.3+.15*Math.sin(time*6+o.z))}\n    "+m[b:]
m=sub(m,"  if(power.jet){for",'''  if(menu)stage();else{heli();motes()}
  if(power.jet){for''')
m=sub(m,"/* ================= interface ================= */",'''/* ================= scenery extras ================= */
const starM=(()=>{const t=[],p=k=>{const a=Math.PI/2+k*Math.PI/5,r=k%2?.2:.46;return[Math.cos(a)*r,Math.sin(a)*r]};
  for(let k=0;k<10;k++){const A=p(k),B=p(k+1),z=.12;t.push([[0,0,z],[...A,z],[...B,z]],[[0,0,-z],[...B,-z],[...A,-z]],...quad([...A,z],[...A,-z],[...B,-z],[...B,z]))}return mesh(t)})();
function coinModel(x,y,z,s,a){draw(coinM,[1,.72,.12],TRS(x,y,z,s,s,s,a),5);draw(coinM,[.82,.5,.05],TRS(x,y,z,s*.76,s*.76,s*1.15,a),5);draw(starM,[1,.93,.5],TRS(x,y,z,s*.82,s*.82,s*.95,a),3)}
function stage(){const flat=(r,y,c,mode)=>draw(coinM,c,chain4(TRS(0,y,0),rotX(Math.PI/2),TRS(0,0,0,r,r,.12)),mode);
  flat(1.25,-.012,[.35,.12,.62],5);flat(1.08,-.008,[.96,.72,.25],5);flat(.98,-.004,[.09,.04,.17],5);
  for(let i=0;i<40;i++){const a=i/40*Math.PI*2+time*.5,c=i%2?[.62,.25,1]:[1,.75,.25];glow(Math.cos(a)*.6,.02,Math.sin(a)*.6,c,.14,.8)}
  for(let i=0;i<70;i++){const t=(time*.16+i/70)%1,a=i*2.4+time*(i%2?.7:-.5),r=.46+.18*Math.sin(i*5.1);glow(Math.cos(a)*r,t*1.55,Math.sin(a)*r-.05,i%3?[.6,.2,1]:[1,.72,.2],.05+.07*(i%4===0),Math.sin(t*Math.PI))}
  for(let i=0;i<4;i++){const a=time*.65+i*Math.PI/2,cx=Math.cos(a)*.78,cz=Math.sin(a)*.5-.15,cy=.55+i%2*.35+Math.sin(time*2+i)*.06;if(cz<.25){coinModel(cx,cy,cz,.17,time*3+i);glow(cx,cy,cz,GOLD,.38,.3)}}}
function heli(){const t=(time*.035)%1,x=8-t*16,y=6.2+Math.sin(time)*.15,z=-27,c=[.14,.1,.22];box(c,x,y,z,1,.42,.5,5);box(c,x+.8,y+.08,z,.8,.12,.12);box([.55,.8,1],x-.42,y+.03,z+.02,.26,.24,.5,3);
  box([.7,.7,.75],x,y+.34,z,2.2*Math.abs(Math.cos(time*19))+.3,.04,.12);box(c,x+1.2,y+.2,z,.08,.34,.08);if(Math.sin(time*6)>0)glow(x+1.2,y+.4,z,[1,.2,.2],.9)}
function motes(){const E=envAt(dist),c=[[1,1,.85],[.8,.3,1],[.75,.6,.45],[1,.85,.5],[.5,.65,1],[1,.6,.25]][E];
  for(let i=0;i<34;i++){const z=-((i*1.7-scroll*.8-time*.3)%22+22)%22,x=Math.sin(i*12.7)*3,y=.25+(Math.sin(i*7.3)*.5+.5)*2.4+Math.sin(time+i)*.12;glow(x,y,z,c,.06,.65)}}

/* ================= post effects: bloom, speed blur ================= */
const VS=`attribute vec2 pos;varying vec2 t;void main(){t=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}`;
const brightP=program(VS,`precision mediump float;varying vec2 t;uniform sampler2D a;uniform vec2 d;void main(){vec3 s=vec3(0.);for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)s+=max(texture2D(a,t+d*vec2(float(i),float(j))).rgb-.76,0.);gl_FragColor=vec4(s*.75,1.);}`);
const blurP=program(VS,`precision mediump float;varying vec2 t;uniform sampler2D a;uniform vec2 d;uniform float k;void main(){vec3 s=texture2D(a,t).rgb*.2;
for(int i=1;i<=4;i++){float f=float(i);float w=.2-f*.033;s+=(texture2D(a,t+d*f).rgb+texture2D(a,t-d*f).rgb)*w;}gl_FragColor=vec4(s*k,1.);}`);
const speedP=program(VS,`precision mediump float;varying vec2 t;uniform sampler2D a;uniform float k;void main(){vec2 v=t-vec2(.5,.55);vec3 s=vec3(0.);
for(int i=0;i<7;i++)s+=texture2D(a,t-v*float(i)*.012*k).rgb;gl_FragColor=vec4(s/7.,smoothstep(.22,.6,length(v)));}`);
function texture(){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);return t}
const screenTex=texture(),small=[0,1].map(()=>{const t=texture(),f=gl.createFramebuffer();return{t,f}});let sw=0,sh=0;
function pass(p,src,target,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,w,h);use(p);attr(p,'pos',skyBuf,2);gl.bindTexture(gl.TEXTURE_2D,src);gl.drawArrays(gl.TRIANGLES,0,3)}
function post(W,H){
  const w=Math.max(64,W>>2),h=Math.max(64,H>>2);
  if(w!==sw||h!==sh){sw=w;sh=h;for(const s of small){gl.bindTexture(gl.TEXTURE_2D,s.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,s.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,s.t,0)}gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  gl.disable(gl.DEPTH_TEST);gl.bindTexture(gl.TEXTURE_2D,screenTex);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,W,H,0);
  const fast=state==='run'?(power.boost?1:power.jet?.7:Math.max(0,speed-9)/9):0;
  if(fast>0){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);use(speedP);gl.uniform1f(speedP.u.k,fast);pass(speedP,screenTex,null,W,H);gl.disable(gl.BLEND)}
  use(brightP);gl.uniform2f(brightP.u.d,1/W,1/H);pass(brightP,screenTex,small[0].f,w,h);
  use(blurP);gl.uniform2f(blurP.u.d,1.6/w,0);gl.uniform1f(blurP.u.k,1);pass(blurP,small[0].t,small[1].f,w,h);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);use(blurP);gl.uniform2f(blurP.u.d,0,1.6/h);gl.uniform1f(blurP.u.k,.85);pass(blurP,small[1].t,null,W,H);
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}

/* ================= interface ================= */''')
m=sub(m,"gl.drawArrays(gl.POINTS,0,glows.length/8);gl.depthMask(true);gl.disable(gl.BLEND)}",
 "gl.drawArrays(gl.POINTS,0,glows.length/8);gl.depthMask(true);gl.disable(gl.BLEND);lastVP=VP;\n  if(save.high)post(W,H)}")

# wet reflective floor highlights + premium trains
m=sub(m,"col+=sun*pow(max(dot(reflect(-normalize(vec3(.4,.8,.5)),N),V),0.),18.)*.7;","col+=sun*pow(max(dot(reflect(-normalize(vec3(.4,.8,.5)),N),V),0.),18.)*.9;col+=lit*pow(1.-max(dot(N,V),0.),3.)*.22;")
m=sub(m,"color:pick([[.75,.12,.2],[.36,.16,.65],[.1,.45,.6],[.85,.85,.9],[.9,.45,.1]])","color:pick([[.42,.14,.78],[.3,.08,.55],[.13,.1,.22],[.55,.25,.85],[.75,.12,.35]])")

# landing camera dip
m=sub(m,"eye=[x*.6+sx,2.3+y*.6+sy,3.1];","eye=[x*.6+sx,2.3+y*.6+sy-(landT>0?Math.sin(landT/.18*Math.PI)*.07:0),3.1];")

# ---------- icons + interface behaviour ----------
m=sub(m,"const $id=$;let toastH,hudKey='';",'''let toastH,lastVP=null,flyN=0,countH=0;
const P={play:'M8 5l12 7-12 7z',shop:'M4 8h16l-1.5 12h-13zM8 8V6a4 4 0 018 0v2h-2V6a2 2 0 00-4 0v2z',target:'M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 110 14 7 7 0 010-14zm0 3a4 4 0 100 8 4 4 0 000-8z',
 medal:'M7 2h4l1 4 1-4h4l-3 7a7 7 0 11-4 0zm5 10l-1.2 2.5-2.6.3 2 1.8-.6 2.6 2.4-1.4 2.4 1.4-.6-2.6 2-1.8-2.6-.3z',cup:'M7 3h10v2h4v3a5 5 0 01-4.5 5 5 5 0 01-3.5 3v3h4v2H7v-2h4v-3a5 5 0 01-3.5-3A5 5 0 013 8V5h4zm-2 4v1a3 3 0 002 2.8V7zm14 0h-2v3.8A3 3 0 0019 8z',
 help:'M12 2a10 10 0 100 20 10 10 0 000-20zm0 16.5a1.4 1.4 0 110-2.8 1.4 1.4 0 010 2.8zm1.2-5v1h-2.4v-2.8h1.2a1.6 1.6 0 10-1.6-1.6H8a4 4 0 115.200 3.400z',
 gear:'M10 2h4l.5 3 2 1 2.800-1.500 2 3.500-2.300 2v4l2.300 2-2 3.500-2.800-1.500-2 1-.5 3h-4l-.5-3-2-1-2.800 1.500-2-3.500 2.300-2v-4l-2.300-2 2-3.500 2.800 1.500 2-1zm2 6.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z',
 pause:'M7 5h4v14H7zm6 0h4v14h-4z',magnet:'M4 3h5v9a3 3 0 006 0V3h5v9a8 8 0 01-16 0zm1 1v3h3V4zm11 0v3h3V4z',jet:'M7 3a3 3 0 013 3v9H4V6a3 3 0 013-3zm10 0a3 3 0 013 3v9h-6V6a3 3 0 013-3zM5 17h4l-2 5zm10 0h4l-2 5z',
 shoes:'M3 9l5-1 4 5 7 2a3 3 0 012 3v1H3z',shield:'M12 2l9 3v6c0 6-4 9-9 11-5-2-9-5-9-11V5z',double:'M3 7l2-2 3 3 3-3 2 2-3 3 3 3-2 2-3-3-3 3-2-2 3-3zm12 0c1-3 7-3 7 1 0 2-2 3.500-3.500 5H22v3h-8v-2c3-3 5-4 5-5.500 0-1-1.500-1-1.800.2z',boost:'M13 2L4 14h6l-1 8 10-13h-6z'};
const ico=n=>`<svg class="ic" viewBox="0 0 24 24"><path fill="url(#au)" fill-rule="evenodd" d="${P[n]}"/></svg>`;
const coinIco='<i class="cn">★</i>';
function toScreen(x,y,z){const m=lastVP;if(!m)return null;const w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=0)return null;return[((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*innerWidth,(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*innerHeight]}
function flyCoin(x,y,z){const p=toScreen(x,y,z);if(!p||flyN>8)return;flyN++;const e=document.createElement('i');e.className='cn fly';e.textContent='★';e.style.left=p[0]+'px';e.style.top=p[1]+'px';document.body.appendChild(e);
  const r=$('coins').getBoundingClientRect();e.getBoundingClientRect();e.style.transform=`translate(${r.left-p[0]}px,${r.top-p[1]}px) scale(.8)`;setTimeout(()=>{e.remove();flyN--;const c=$('coins').parentNode;c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')},460)}
function flash(c){const e=$('flash');e.className='';void e.offsetWidth;e.className=c}
function wipe(){const e=$('wipe');e.classList.remove('on');void e.offsetWidth;e.classList.add('on');sfx('whoosh')}
function confetti(n){for(let i=0;i<n;i++){const e=document.createElement('i');e.className='conf';e.style.cssText=`left:${Math.random()*100}%;background:${['#f6cf6a','#9b4dff','#fff3c4','#ee2696'][i%4]};animation-delay:${Math.random()*1.2}s;animation-duration:${1.8+Math.random()*1.6}s`;document.body.appendChild(e);setTimeout(()=>e.remove(),4800)}}
function countUp(items){clearInterval(countH);const t0=Date.now();let n=0;countH=setInterval(()=>{const k=Math.min(1,(Date.now()-t0)/1400),q=1-Math.pow(1-k,3);for(const[id,v]of items)$(id).textContent=Math.floor(v*q);if(++n%5===0&&k<1)sfx('tick');if(k>=1)clearInterval(countH)},30)}''')
m=sub(m,"$('powers').innerHTML=Object.keys(power).map(k=>`<div class=\"pill pw\">${POW[k].icon}${k==='shield'?' جاهز':`<i style=\"width:${Math.max(0,power[k]/dur(k)*100)}%\"></i>`}</div>`).join('')}",
 "const html=Object.keys(power).map(k=>`<div class=\"pw\" style=\"--p:${k==='shield'?100:Math.ceil(Math.max(0,power[k]/dur(k)*100)/2)*2}\"><span>${ico(k)}</span></div>`).join('');if(html!==hudKey){hudKey=html;$('powers').innerHTML=html}\n  $('mult').textContent=power.double?'×2':'×1';$('prog').style.width=(dist%SEG)/SEG*100+'%';$('next').textContent='التالي: '+ENV[envAt(dist+SEG)].name}\nlet hudKey=''")
# game over
a=m.index('function gameOver()'); b=m.index('const row=(title,sub')
m=m[:a]+'''function gameOver(){show('over');$('hud').hidden=true;$('powers').innerHTML=hudKey='';$('otitle').textContent=newBest?'رقم قياسي جديد!':'انتهت الركضة';$('over').classList.toggle('record',newBest);
  countUp([['final',Math.floor(score)],['odist',Math.floor(dist)],['ocoins',coins],['obest',save.best]]);sfx(newBest?'win':'over');if(newBest)confetti(60)}
'''+m[b:]
m=sub(m,"stat('coins');sfx('coin');","stat('coins');sfx('coin');flyCoin(ox,o.y,0);")
m=sub(m,"function grab(t){","function grab(t){flash('gold');")
m=sub(m,"function crash(o){if(invul>0)return;shake=.35;","function crash(o){if(invul>0)return;shake=.35;flash('hit');")
m=sub(m,"show(null);$('hud').hidden=false;play('Run');","wipe();show(null);$('hud').hidden=false;hudKey='';play('Run');")
m=sub(m,"function home(){state='menu';","function home(){if(state!=='menu')wipe();state='menu';clearInterval(countH);")
# shop / rows use the icon set and coin
m=m.replace("🪙 ${save.wallet}","${coinIco} ${save.wallet}").replace("'🪙 '+150","coinIco+' '+150").replace("'🪙 80'","coinIco+' 80'").replace("'🪙 100'","coinIco+' 100'").replace("'🪙 '+t[2]","coinIco+' '+t[2]").replace("'🪙100'","coinIco+' 100'").replace("'🪙50'","coinIco+' 50'")
m=sub(m,"row(POW[k].icon+' '+POW[k].name","row(ico(k)+' '+POW[k].name")
m=sub(m,"row('🛡️ درع للبداية'","row(ico('shield')+' درع للبداية'"); m=sub(m,"row('⚡ انطلاقة بالبداية'","row(ico('boost')+' انطلاقة بالبداية'")
m=sub(m,"...Object.values(POW).map(p=>[p.icon+' '+p.name,'قدرة تلقاها بالطريق'])","...Object.entries(POW).map(([k,p])=>[ico(k)+' '+p.name,'قدرة تلقاها بالطريق'])")
# rows enter one after another
m=sub(m,"$('list').innerHTML=PANELS[p][1]()}","$('list').innerHTML=PANELS[p][1]();[...$('list').children].forEach((e,i)=>e.style.animationDelay=i*45+'ms')}")
m=sub(m,"const id=e.target.dataset?.buy;","const id=e.target.closest('[data-buy]')?.dataset.buy;")
# sounds
m=sub(m,"const FX={","const FX={whoosh:()=>{hiss(.35,900,.22);tone(200,.3,'sine',.05,800)},tick:()=>tone(1400,.03,'square',.025),over:()=>[392,330,262,196].forEach((f,i)=>tone(f,.4,'triangle',.11,0,i*.18)),")
m=sub(m,"else if(s%2===0)tone(c[1+(s>>1)%3],.5,'sine',.03);","else{if(s===0){tone(c[0],1.3,'sine',.07);for(const f of c.slice(1))tone(f/2,1.2,'triangle',.018)}if(s%2===0)tone(c[1+(s>>1)%3],.5,'sine',.03);if(s===6)tone(c[3]*2,.35,'sine',.012)}")
# loading, ripple, Android hooks
m=sub(m,"animate(0,1);from.set(pose);fromP.splice(0,3,...rootP);home();",'''document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=ico(e.dataset.i));
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;const r=b.getBoundingClientRect(),i=document.createElement('i');i.className='rip';i.style.left=e.clientX-r.left+'px';i.style.top=e.clientY-r.top+'px';b.appendChild(i);setTimeout(()=>i.remove(),600)});
const loadStart=Date.now();let loadP=0;const loadH=setInterval(()=>{const goal=ready?Math.min(100,(Date.now()-loadStart)/24):35;loadP=Math.min(goal,loadP+4);$('bar').style.width=loadP+'%';$('pct').textContent=Math.floor(loadP)+'%';
  if(loadP>=100){clearInterval(loadH);$('loading').classList.add('done');setTimeout(()=>$('loading').remove(),700)}},40);
window.appBack=()=>{if($('loading'))return true;if(state==='run'){$('pause').onclick();return true}if(state==='pause'||state==='over'||!$('panel').hidden){home();return true}return false};
window.appPause=()=>{$('pause').onclick();if(ac)ac.suspend();persist()};window.appResume=()=>{if(ac)ac.resume()};
addEventListener('pointerdown',()=>{if(!ac)initAudio()},{once:true});
animate(0,1);from.set(pose);fromP.splice(0,3,...rootP);home();''')

# ---------- markup + style ----------
art=Image.open('/mnt/user-data/attachments/d4127f85-00fc-5822-a4b0-b16da6f19b7c/bc1dd616-image.png').convert('RGB')
b=io.BytesIO(); art.resize((840,840),Image.LANCZOS).save(b,'JPEG',quality=84)
artURL='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
crown='<svg class="crown" viewBox="0 0 64 44"><path d="M4 12l14 12L32 3l14 21 14-12-6 28H10z" fill="url(#au)" stroke="#5a2a00" stroke-width="2.500"/><circle cx="4" cy="11" r="4" fill="url(#au)"/><circle cx="32" cy="4" r="4" fill="url(#au)"/><circle cx="60" cy="11" r="4" fill="url(#au)"/></svg>'
logo=f'<div class="logo">{crown}<b class="w1" data-t="SUBWAY"><i>SUBWAY</i></b><b class="w2" data-t="AYHAM"><i>AYHAM</i></b></div>'
a=u.index('<div id="hud" hidden>'); z=u.index('<script>')
body=f'''<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6cc"/><stop offset=".5" stop-color="#f6c955"/><stop offset="1" stop-color="#b47a16"/></linearGradient></defs></svg>
<div id="grade"></div>
<div id="hud" hidden>
  <div class="card"><small>النقاط <em id="mult">×1</em></small><span id="score">0</span></div>
  <div class="card"><small><i class="cn">★</i></small><span id="coins">0</span></div>
  <div class="card"><small>المسافة م</small><span id="dist">0</span></div>
  <button class="card" id="pause" aria-label="إيقاف" data-i="pause"></button>
  <div id="track"><i id="prog"></i><span id="next"></span></div>
</div>
<div id="powers"></div><div id="toast"></div>
<div class="screen" id="menu">
  <div id="logo">{logo}<span>RUN WITH AYHAM</span></div>
  <div class="bank"><span><i class="cn">★</i> <b id="wallet">0</b></span><span data-i="cup"></span><b id="record">0</b></div>
  <button class="play" id="start"><span data-i="play"></span> العب</button>
  <div class="grid">
''' + ''.join(f'    <button class="btn" data-p="{p}"><span data-i="{i}"></span>{t}</button>\n' for p,i,t in [('shop','shop','المتجر'),('missions','target','المهام'),('awards','medal','الإنجازات'),('scores','cup','النتائج'),('help','help','التعليمات'),('settings','gear','الإعدادات')])+f'''  </div>
</div>
<div class="screen" id="panel" hidden><h2 class="gold" id="ptitle"></h2><div id="list"></div><button class="btn wide" id="back">رجوع</button></div>
<div class="screen" id="paused" hidden><h2 class="gold">استراحة</h2><button class="play" id="resume">كمّل</button><button class="btn wide" id="quit">القائمة</button></div>
<div class="screen" id="over" hidden><i class="rays"></i><h2 class="gold" id="otitle"></h2><div id="final" class="gold">0</div>
  <div class="stats"><div><small>المسافة</small><b id="odist">0</b></div><div><small>العملات</small><b id="ocoins">0</b></div><div><small>الأفضل</small><b id="obest">0</b></div></div>
  <button class="play" id="again">العب مرة ثانية</button><button class="btn wide" id="home">القائمة</button></div>
<div id="flash"></div><div id="wipe"></div>
<div id="loading"><div class="art"><img src="{artURL}" alt="SUBWAY AYHAM"></div><div class="lbar"><i id="bar"></i></div><div class="gold" id="pct">0%</div></div>
'''
css='''
/* ===== premium layer ===== */
button{position:relative;overflow:hidden;transition:transform .12s cubic-bezier(.3,1.6,.5,1),filter .2s}
button:active{transform:scale(.94)}button:hover{filter:brightness(1.15)}
.rip{position:absolute;width:20px;height:20px;margin:-10px;border-radius:50%;background:rgba(255,255,255,.55);animation:rip .6s ease-out forwards;pointer-events:none}
@keyframes rip{to{transform:scale(14);opacity:0}}
.ic{width:1.35em;height:1.35em;vertical-align:-.3em;filter:drop-shadow(0 1px 1px #000)}
.cn{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;font-style:normal;font-size:11px;color:#8a5200;background:radial-gradient(circle at 35% 30%,#fff7c9,#ffcc3d 55%,#c98309);box-shadow:0 0 0 1.5px #ffe58a inset,0 0 8px rgba(255,196,40,.8);vertical-align:-3px}
.fly{position:fixed;z-index:6;width:24px;height:24px;margin:-12px;transition:transform .45s cubic-bezier(.5,-.3,.6,1);pointer-events:none}
.card,.btn,.row,.bank,.stats>div{border:1.5px solid transparent;background:linear-gradient(165deg,rgba(70,27,124,.93),rgba(15,6,28,.95)) padding-box,linear-gradient(160deg,#fff0b0,#a8741c 38%,#5b21a8 62%,#f6cf6a) border-box;box-shadow:0 4px 14px rgba(0,0,0,.45),0 0 12px rgba(138,60,255,.38),inset 0 1px 0 rgba(255,255,255,.18)}
#hud{display:grid;grid-template-columns:auto auto auto 1fr;gap:7px;justify-items:start}
.card{border-radius:13px;padding:3px 13px 5px;font-weight:900;font-size:18px;text-align:center;min-width:64px;font-variant-numeric:tabular-nums}
.card small{display:block;font-size:10px;line-height:18px;color:var(--gold);font-weight:700}.card em{font-style:normal;color:#d7b4ff}
#pause{justify-self:end;min-width:46px;width:46px;height:46px;padding:0;margin:0}
.bump{animation:bump .3s}@keyframes bump{40%{transform:scale(1.18)}}
#track{grid-column:1/-1;justify-self:stretch;height:5px;border-radius:5px;background:rgba(0,0,0,.45);position:relative}
#track i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#7b2ff7,#f6cf6a);box-shadow:0 0 8px #a56bff}
#track span{position:absolute;inset-inline-end:0;top:8px;font-size:10px;color:#e9dcff;text-shadow:0 1px 3px #000}
#powers{top:calc(92px + env(safe-area-inset-top))}
.pw{width:46px;height:46px;border-radius:50%;padding:3px;background:conic-gradient(#f6cf6a calc(var(--p)*1%),#2b1549 0);box-shadow:0 0 14px #8a3cff;animation:in .3s}
.pw span{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;background:#170a29;font-size:18px}
#grade{position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(20,4,40,.55)),linear-gradient(rgba(120,50,220,.10),transparent 35%,transparent 75%,rgba(255,170,40,.07))}
#menu{background:linear-gradient(rgba(14,7,24,.68),transparent 25%,transparent 60%,rgba(14,7,24,.96) 82%)}
#menu>*{animation:rise .6s cubic-bezier(.2,.9,.2,1.2) backwards}#menu>:nth-child(2){animation-delay:.1s}#menu>:nth-child(3){animation-delay:.18s}#menu>:nth-child(4){animation-delay:.26s}
@keyframes rise{from{opacity:0;transform:translateY(30px)}}
#logo{top:calc(6px + env(safe-area-inset-top));left:0}
#logo>span{display:block;margin-top:4px;color:#e2d1ff;text-shadow:0 0 10px #8a3cff}
.logo{position:relative;display:inline-block;direction:ltr;font-style:italic;font-family:"Arial Black",system-ui,sans-serif;transform:rotate(-4deg);padding-top:24px;animation:float 3.5s ease-in-out infinite}
@keyframes float{50%{transform:rotate(-4deg) translateY(-6px)}}
.logo b{position:relative;display:block;line-height:.95;font-weight:900;isolation:isolate}
.logo i{position:relative;display:block;-webkit-background-clip:text;background-clip:text;color:transparent}
.logo b::before{content:attr(data-t);position:absolute;inset:0;z-index:-1;color:#2a0b52;-webkit-text-stroke:9px #2a0b52;text-shadow:0 5px 0 #14042c,0 0 24px #9b4dff}
.logo .w1{font-size:min(10.5vw,46px)}.w1 i{background-image:linear-gradient(#fff 35%,#b9b5cc 70%,#fff)}
.logo .w2{font-size:min(14.5vw,64px)}.w2 i{background-image:linear-gradient(#fff3ae 20%,#ffc72c 55%,#e07b00)}
.crown{position:absolute;width:50px;top:0;left:-4px;transform:rotate(-18deg);filter:drop-shadow(0 0 10px #ffb92b)}
.bank{display:flex;align-items:center;gap:12px;border-radius:99px;padding:6px 20px;font-size:17px;direction:rtl}
.bank span{display:flex;align-items:center;gap:6px}
.play{position:relative;border:2px solid #fff3c0;border-radius:99px;min-height:60px;text-shadow:0 1px 0 #fff6}
.play::after{content:"";position:absolute;top:0;bottom:0;width:60px;left:-90px;transform:skewX(-22deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);animation:shine 2.6s infinite}
@keyframes shine{55%,100%{left:120%}}
.play .ic path{fill:#2a0b52}
.btn{border-radius:15px;padding:8px 6px}
.grid .btn{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12px}.grid .ic{width:24px;height:24px}
.btn.wide{width:min(100%,220px);padding:11px}
h2{filter:drop-shadow(0 0 10px #8a3cff)}
#list{padding:3px}.row{border-radius:15px;animation:rise .4s cubic-bezier(.2,.9,.3,1.1) backwards}
.bar i{background:linear-gradient(90deg,#7b2ff7,#f6cf6a)}
#panel,#paused{background:radial-gradient(circle at 50% 12%,rgba(111,40,210,.55),rgba(8,3,16,.93) 62%)}
#over{isolation:isolate;overflow:hidden}
.rays{position:absolute;z-index:-1;left:50%;top:34%;width:180vmax;height:180vmax;margin:-90vmax;opacity:0;background:repeating-conic-gradient(rgba(255,205,80,.17) 0 7deg,transparent 7deg 20deg);-webkit-mask:radial-gradient(#000,transparent 45%);mask:radial-gradient(#000,transparent 45%);animation:spin 22s linear infinite}
.record .rays{opacity:1}@keyframes spin{to{transform:rotate(360deg)}}
#final{font-size:58px;line-height:1.1;font-variant-numeric:tabular-nums;filter:drop-shadow(0 0 16px rgba(246,207,106,.6))}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(100%,320px)}.stats>div{border-radius:14px;padding:6px}.stats small{display:block;color:var(--gold);font-size:11px}.stats b{font-size:20px}
.conf{position:fixed;z-index:7;top:-14px;width:8px;height:13px;pointer-events:none;animation:fall linear forwards}@keyframes fall{to{transform:translateY(108vh) rotate(720deg)}}
#toast{direction:rtl}
#flash{position:fixed;inset:0;pointer-events:none;opacity:0}
#flash.hit{background:radial-gradient(transparent 35%,rgba(255,30,80,.75));animation:fl .5s}
#flash.gold{background:radial-gradient(transparent 45%,rgba(255,200,60,.6));animation:fl .55s}@keyframes fl{15%{opacity:1}}
#wipe{position:fixed;inset:-20%;pointer-events:none;z-index:8;transform:translateX(-130%);background:linear-gradient(105deg,transparent 18%,#6a1fd0 34%,#140626 50%,#f6cf6a 66%,transparent 82%)}
#wipe.on{animation:wp .55s ease-in-out}@keyframes wp{from{transform:translateX(-110%)}to{transform:translateX(110%)}}
#loading{position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:radial-gradient(circle at 50% 42%,#46177f,#12051f 58%,#050208);transition:opacity .6s,transform .6s}
#loading.done{opacity:0;transform:scale(1.08);pointer-events:none}
#loading .art{width:min(86vw,58vh,460px);animation:breathe 3s ease-in-out infinite;filter:drop-shadow(0 0 34px rgba(155,77,255,.85))}
#loading img{display:block;width:100%;border-radius:18%}
@keyframes breathe{50%{transform:scale(1.025)}}
.lbar{width:min(74vw,340px);height:13px;border-radius:9px;border:1.5px solid #f6cf6a;background:#16072b;padding:2px;box-shadow:0 0 16px #8a3cff}
.lbar i{display:block;width:0;height:100%;border-radius:6px;background:linear-gradient(90deg,#7b2ff7,#c77dff,#f6cf6a)}
#pct{font-weight:900;font-size:18px}
@media(max-height:640px){.logo .w1{font-size:32px}.logo .w2{font-size:44px}.crown{width:36px}.grid .btn{flex-direction:row;justify-content:center}.grid .ic{width:18px;height:18px}.play{min-height:48px;padding:9px}#final{font-size:42px}}
@media(min-width:700px){.grid,.stats{width:440px}.play{width:360px}.card{font-size:22px}}
'''
u=u[:a]+body+u[z:]
u=sub(u,'</style>',css+'</style>')
open('ui.html','w',encoding='utf-8').write(u)
open('main.js','w',encoding='utf-8').write(m)
g=load('core.js')

# icons from the supplied artwork
for n in (192,512): art.resize((n,n),Image.LANCZOS).save(f'icon-{n}.png')
