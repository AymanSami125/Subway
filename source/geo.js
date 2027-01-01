const buffer=(data,target=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b};
const decode=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const hero={pos:buffer(decode(DATA.pos,Float32Array)),nor:buffer(decode(DATA.nor,Int8Array)),uv:buffer(decode(DATA.uv,Uint16Array)),jnt:buffer(decode(DATA.jnt,Uint8Array)),wgt:buffer(decode(DATA.wgt,Uint8Array))};
const heroIdx=decode(DATA.idx,Uint16Array);hero.idx=buffer(heroIdx,gl.ELEMENT_ARRAY_BUFFER);
function mesh(tris){const p=[],n=[];for(const[a,b,c]of tris){const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]);let m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...m)||1;m=m.map(x=>x/l);for(const q of[a,b,c]){p.push(...q);n.push(...m)}}
  return{pos:buffer(new Float32Array(p)),nor:buffer(new Float32Array(n)),count:p.length/3}}
const quad=(a,b,c,d)=>[[a,b,c],[a,c,d]];
const V=(x,y,z)=>[x/2,y/2,z/2];
const cube=mesh([...quad(V(-1,-1,1),V(1,-1,1),V(1,1,1),V(-1,1,1)),...quad(V(1,-1,-1),V(-1,-1,-1),V(-1,1,-1),V(1,1,-1)),...quad(V(1,-1,1),V(1,-1,-1),V(1,1,-1),V(1,1,1)),
  ...quad(V(-1,-1,-1),V(-1,-1,1),V(-1,1,1),V(-1,1,-1)),...quad(V(-1,1,1),V(1,1,1),V(1,1,-1),V(-1,1,-1)),...quad(V(-1,-1,-1),V(1,-1,-1),V(1,-1,1),V(-1,-1,1))]);
const ring=(k,r,z)=>[Math.cos(k/16*2*Math.PI)*r,Math.sin(k/16*2*Math.PI)*r,z];
const disc=[],ball=[];
for(let k=0;k<16;k++){const f=ring(k,.5,.08),g=ring(k+1,.5,.08),h=ring(k,.5,-.08),i=ring(k+1,.5,-.08);disc.push([[0,0,.08],f,g],[[0,0,-.08],i,h],...quad(f,h,i,g))}
for(let j=0;j<8;j++)for(let k=0;k<12;k++){const s=(a,b)=>{const t=a/8*Math.PI,p=b/12*2*Math.PI;return[Math.sin(t)*Math.cos(p)/2,Math.cos(t)/2,Math.sin(t)*Math.sin(p)/2]};ball.push(...quad(s(j,k),s(j,k+1),s(j+1,k+1),s(j+1,k)))}
const coinM=mesh(disc),ballM=mesh(ball);
const tex=gl.createTexture(),img=new Image();let ready=false;
img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);ready=true};
img.src=DATA.tex;
