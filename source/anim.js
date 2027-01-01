/* ---------- animation ---------- */
const clips={};for(const[n,c]of Object.entries(DATA.clips))clips[n]={n:c.n,q:decode(c.q,Int16Array),p:decode(c.p,Float32Array),dur:(c.n-1)/30};
const pose=new Float32Array(NB*4),from=new Float32Array(NB*4),rootP=[0,0,0],fromP=[0,0,0],bones=new Float32Array(NB*12);
let anim='Idle',animT=0,blend=1;
function play(n){from.set(pose);fromP.splice(0,3,...rootP);anim=n;animT=0;blend=0}
function animate(dt,rate){const c=clips[anim],loop=anim==='Idle'||anim==='Run'||anim==='Victory';animT+=dt*rate;
  let t=loop?animT%c.dur:Math.min(animT,c.dur);const f=t*30,i=Math.min(Math.floor(f),c.n-2),k=f-i;blend=Math.min(1,blend+dt/.1);
  for(let b=0;b<NB;b++){const o=(i*NB+b)*4,p=o+NB*4;let q=[0,1,2,3].map(j=>(c.q[o+j]+(c.q[p+j]-c.q[o+j])*k)/32767);
    if(blend<1){const s=q.reduce((a,v,j)=>a+v*from[b*4+j],0)<0?-1:1;q=q.map((v,j)=>from[b*4+j]*(1-blend)+v*s*blend)}
    const l=Math.hypot(...q);for(let j=0;j<4;j++)pose[b*4+j]=q[j]/l}
  for(let j=0;j<3;j++){const v=c.p[i*3+j]+(c.p[i*3+3+j]-c.p[i*3+j])*k;rootP[j]=fromP[j]*(1-blend)+v*blend}
  const G=[];
  for(let b=0;b<NB;b++){const[x,y,z,w]=pose.subarray(b*4,b*4+4),pa=DATA.parents[b],h=DATA.bones[b];
    const L=[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)];
    let R=L,T=rootP.slice();
    if(pa>=0){const P=G[pa],Q=DATA.bones[pa],d=[h[0]-Q[0],h[1]-Q[1],h[2]-Q[2]];R=[];
      for(let r=0;r<3;r++){for(let s=0;s<3;s++)R[r*3+s]=P.R[r*3]*L[s]+P.R[r*3+1]*L[3+s]+P.R[r*3+2]*L[6+s];T[r]=P.T[r]+P.R[r*3]*d[0]+P.R[r*3+1]*d[1]+P.R[r*3+2]*d[2]}}
    G[b]={R,T};
    for(let r=0;r<3;r++)bones.set([R[r*3],R[r*3+1],R[r*3+2],T[r]-R[r*3]*h[0]-R[r*3+1]*h[1]-R[r*3+2]*h[2]],b*12+r*4)}}

