"""Extract joint origins from KayKit's sampled GLB for drawing reference only."""
from pathlib import Path
import hashlib, struct, json
import numpy as np

HERE=Path(__file__).resolve().parent
GLB=HERE/'Rig_Medium_MovementBasic.glb'
SHA='11422afd50abf7e8c92ea107e2e0bc94abd38023d6d15f55ad580347efbfa29e'
raw=GLB.read_bytes()
assert hashlib.sha256(raw).hexdigest()==SHA
magic,v,size,js,tag=struct.unpack_from('<4sIII4s',raw)
assert (magic,v,size,tag)==(b'glTF',2,len(raw),b'JSON')
data=json.loads(raw[20:20+js])
assert raw[24+js:28+js]==b'BIN\x00'
buf=memoryview(raw)[28+js:]
nodes=data['nodes']

def read(k):
    ac=data['accessors'][k]
    view=data['bufferViews'][ac['bufferView']]
    offset=view.get('byteOffset',0)+ac.get('byteOffset',0)
    assert 'byteStride' not in view and ac['componentType']==5126
    w={'SCALAR':1,'VEC3':3,'VEC4':4}[ac['type']]
    return np.frombuffer(buf,'<f4',count=w*ac['count'],offset=offset).astype(float).reshape(-1,w)

def mat(t,q,s):
    x,y,z,w=q/np.linalg.norm(q)
    m=np.eye(4)
    m[:3,:3]=np.array([[1-2*y*y-2*z*z,2*x*y-2*w*z,2*x*z+2*w*y],
                       [2*x*y+2*w*z,1-2*x*x-2*z*z,2*y*z-2*w*x],
                       [2*x*z-2*w*y,2*y*z+2*w*x,1-2*x*x-2*y*y]])*s
    m[:3,3]=t
    return m

def clip(name):
    anim=next(a for a in data['animations'] if a['name']==name)
    times=max((read(s['input'])[:,0] for s in anim['samplers']),key=len)
    assert np.allclose(np.diff(times),1/30,atol=1e-6)
    values={}
    for c in anim['channels']:
        target=c['target']
        sm=anim['samplers'][c['sampler']]
        t=read(sm['input'])[:,0]
        seq=read(sm['output'])
        if len(t)==2:
            assert np.allclose(seq[0],seq[1],atol=1e-5)
            seq=np.repeat(seq[:1],len(times),axis=0)
        else:assert np.allclose(t,times)
        values[target['node'],target['path']]=seq
    track=[]
    for f in range(len(times)):
        joints={}
        def visit(i,parent):
            node=nodes[i]
            assert 'matrix' not in node
            def component(path,default):
                return values[i,path][f] if (i,path) in values else node.get(path,default)
            h=parent@mat(component('translation',[0]*3),component('rotation',[0,0,0,1]),component('scale',[1]*3))
            if i<=22:joints[node['name']]=h[:3,3]
            for child in node.get('children',[]):visit(child,h)
        visit(29,np.eye(4))
        track.append(joints)
    return track

def project(track,angle=52,elev=7):
    # The source faces +Z. A small camera elevation exposes simultaneous contacts.
    a,b=np.radians([angle,elev])
    view=np.array([[np.cos(a),0,np.sin(a)],[-np.sin(a)*np.sin(b),-np.cos(b),np.cos(a)*np.sin(b)]])
    return [{name:(view@p).round(5).tolist() for name,p in pose.items()} for pose in track]

if __name__=='__main__':
    out={'pack':'KayKit Character Animations 1.1','sha256':SHA,'fps':30,'view':[52,7],'clips':{}}
    for anim in data['animations']:
        name=anim['name']
        if name=='T-Pose':continue
        motion=clip(name)
        out['clips'][name]=project(motion)
        print(name,len(motion))
    (HERE/'guides.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
