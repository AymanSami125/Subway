import json,struct,io,base64,numpy as np
from PIL import Image
d=open('../out/Ayham.glb','rb').read()
n=struct.unpack('<I',d[12:16])[0]; g=json.loads(d[20:20+n]); B=d[28+n:]
def acc(i):
    a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]
    k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    return np.frombuffer(B,{5126:'<f4',5125:'<u4',5121:'u1'}[a['componentType']],a['count']*k,v['byteOffset']).reshape(a['count'],k)
b=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
pr=g['meshes'][0]['primitives'][0]; at=pr['attributes']
pos=acc(at['POSITION']); assert len(pos)<65536
joints=g['skins'][0]['joints']; nodes=g['nodes']
par={c:i for i,nd in enumerate(nodes) for c in nd.get('children',[]) if i in joints}
bp=[]
for j in joints:
    t=np.array(nodes[j]['translation']); p=par.get(j)
    while p is not None: t=t+nodes[p]['translation']; p=par.get(p)
    bp.append([round(float(v),5) for v in t])
w=np.round(acc(at['WEIGHTS_0'])*255).astype(int); w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1)
iv=g['bufferViews'][g['images'][0]['bufferView']]
j=io.BytesIO(); Image.open(io.BytesIO(B[iv['byteOffset']:iv['byteOffset']+iv['byteLength']])).convert('RGB').save(j,'JPEG',quality=88)
clips={}
for a in g['animations']:
    q={};p=None
    for c in a['channels']:
        o=acc(a['samplers'][c['sampler']]['output'])
        if c['target']['path']=='rotation': q[c['target']['node']]=o
        else: p=o
    qs=np.stack([q[k] for k in joints],1)
    clips[a['name']]={'n':len(p),'q':b(np.round(qs*32767).astype('<i2')),'p':b(p.astype('<f4'))}
data=dict(bones=bp,parents=[par.get(k,-1) for k in joints],pos=b(pos.astype('<f4')),nor=b(np.round(acc(at['NORMAL'])*127).astype('i1')),
  uv=b(np.round(acc(at['TEXCOORD_0'])*65535).astype('<u2')),jnt=b(acc(at['JOINTS_0']).astype('u1')),wgt=b(w.astype('u1')),
  idx=b(acc(pr['indices']).astype('<u2')),tex='data:image/jpeg;base64,'+base64.b64encode(j.getvalue()).decode(),clips=clips)
h=open('game.html',encoding='utf-8').read().replace('/*DATA*/null',json.dumps(data,separators=(',',':')))
open('index.html','w',encoding='utf-8').write(h)
print(len(h)/1e6,'MB')
