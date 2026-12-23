"""Validate the portable package, including a no-inference distance and timing edit."""
import json,io
from pathlib import Path
import sys
import subprocess
import tempfile
import unittest
from zipfile import ZipFile
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
M=ROOT/'motion'
sys.path.insert(0,str(M))
from compose import loadcell,read,array,bounds,sample_action

NAME='hood-002.forward-jump.zip'
PACKAGE=M/'review'/NAME
ACTION=M/'actions/forward-jump.json'
BINDING=M/'characters/hood-002/forward-jump.json'

class PathOnly(unittest.TestCase):
    def test_motion_without_art(self):
        a=read(ACTION)
        path=sample_action(a)
        toe,high,touch=(a['events'][k] for k in ('takeoff','apex','contact'))
        rows=path['samples']
        self.assertEqual(rows[0][:3],[0,0,0])
        self.assertEqual(rows[-1][:3],[1,a['distance'],0])
        self.assertEqual(rows[high][:3],[.5,a['distance']/2,a['peakAboveChord']])
        self.assertFalse(any(r[4] for r in rows[:toe+1]+rows[touch:]))
        self.assertTrue(all(r[4] for r in rows[toe+1:touch]))

class ForwardLeap(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with ZipFile(PACKAGE) as z:
            cls.data=json.loads(z.read('track.json'))
            cls.sheet=array(z.read('cels.png'))
            cls.velocity=array(z.read('velocity.png'))
            assert z.testzip() is None
            assert z.read('action.json')==ACTION.read_bytes()
            assert json.loads(z.read('path.json'))==sample_action(read(ACTION))
            assert z.read('binding.json')==BINDING.read_bytes()
            cls.binding=read(BINDING)
            assert z.read(cls.binding['sheet'])==(BINDING.parent/cls.binding['sheet']).read_bytes()
    def test_anchors_and_layers(self):
        d=self.data;w,h=d['cell'];cols=d['columns']
        master=array((ROOT/'runs/hood-002/output/refined.png').read_bytes())
        guard=loadcell(self.sheet,0,w,h,cols)
        self.assertTrue(np.array_equal(guard[41:169,32:160],master))
        self.assertTrue(np.array_equal(np.unique(self.sheet[:,:,3]),[0,255]))
        self.assertFalse(np.any((self.sheet[:,:,3]>0)&(self.velocity[:,:,3]>0)))
        self.assertGreater(np.count_nonzero(self.velocity[:,:,3]),0)
        original=array((BINDING.parent/self.binding['sheet']).read_bytes())
        self.assertTrue(np.array_equal(self.sheet[:original.shape[0]],original))
        swatches=set(map(tuple,master[master[:,:,3]>0,:3]))
        for j,m in enumerate(d['cels']):
            p=loadcell(self.sheet,j,w,h,cols)
            self.assertEqual(bounds(p),m['bbox'])
            self.assertTrue(set(map(tuple,p[p[:,:,3]>0,:3]))<=swatches)
    def test_support_and_air(self):
        d=self.data;event=d['events'];t0=event['takeoff'];t1=event['contact']
        self.assertEqual({v[0] for v in d['track']},set(range(len(d['cels']))))
        for path in [d['track'],d['sparse']]:
            self.assertEqual(len(path),read(ACTION)['duration'])
            self.assertEqual(path[0][0],path[-1][0])
            self.assertEqual(path[-1][1]-path[0][1],d['distance'])
            for t,(j,x,y,hx,hy,lift,role) in enumerate(path):
                info=d['cels'][j]
                self.assertEqual(lift,-y-info['bbox'][3]-(0 if t0<t<t1 else info.get('contactInset',0)))
                self.assertEqual(lift>0,t0<t<t1)
                if t0<t<t1:
                    self.assertEqual([hx,hy],[x+info['hip'][0],y+info['hip'][1]])
            air=np.asarray([line[3:5] for line in path[t0:t1+1]])
            dx=np.diff(air[:,0])
            self.assertGreaterEqual(int(dx.min()),1)
            self.assertLessEqual(int(np.ptp(dx)),1)
            self.assertLessEqual(abs(int(np.argmin(air[:,1]))+t0-event['apex']),6)
            self.assertLess(path[t1][4],path[event['compress']][4])
        self.assertGreater(len(d['cels']),d['keys'])
        self.assertEqual(len(set(s[0] for s in d['sparse'])),d['keys'])
    def test_motion_reuse(self):
        with tempfile.TemporaryDirectory() as tmp:
            dst=Path(tmp)
            a=read(ACTION)
            a['distance']=1.9
            a['peakAboveChord']=.46
            a['events']={k:v*2 for k,v in a['events'].items()}
            a['keys']=[[k*2,s] for k,s in a['keys']]
            a['duration']*=2
            p=dst/'retime.json'
            p.write_text(json.dumps(a),encoding='utf8')
            subprocess.run([sys.executable,'-B',str(M/'compose.py'),str(p),str(BINDING),
                            '--from-pack',str(PACKAGE),'--out',tmp],capture_output=True,timeout=25,check=True)
            with ZipFile(dst/NAME) as z:
                d=json.loads(z.read('track.json'))
                self.assertEqual(d['distance'],228)
                self.assertEqual(len(d['track']),2*len(self.data['track']))
                self.assertTrue(np.array_equal(self.sheet,array(z.read('cels.png'))))
                self.assertTrue(np.array_equal(self.velocity,array(z.read('velocity.png'))))
                self.assertNotEqual(d['inputs']['action'],d['velocitySource'])
    def test_clear_motion(self):
        with ZipFile(PACKAGE) as z:
            animation=Image.open(io.BytesIO(z.read('motion.apng')))
        elapsed=0
        for ix in range(animation.n_frames):
            animation.seek(ix)
            t=round(elapsed*self.data['hz']/1000)
            j,x,y,*_=self.data['track'][t]
            frame=Image.new('RGBA',(576,272))
            frame.paste(Image.fromarray(loadcell(self.sheet,j,*self.data['cell'],self.data['columns'])),(144+x,244+y))
            self.assertTrue(np.array_equal(np.asarray(animation),np.asarray(frame)),(ix,t,j))
            elapsed+=animation.info['duration']
        self.assertEqual(elapsed,1100)
if __name__=='__main__':unittest.main()
