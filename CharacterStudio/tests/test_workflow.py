import sys
from pathlib import Path
import unittest
import tempfile
import numpy as np
from PIL import Image
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from studio import inputs, extract, validate, apply_edits, corrections, build, measure, local_name, LOCK, support
import register
import studio

class TestSprite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fixture,src,ref,cls.spec,_=inputs("hood-001")
        cls.frame,cls.diag=extract(src,cls.spec)

    def test_frozen(self):
        for job in self.fixture.parent.glob('*/output/proof.json'):
            self.assertTrue(build(job.parents[1].name,verify=True)['results'])

    def test_foot_measurement(self):
        r=validate(self.frame,self.spec)
        self.assertEqual(r['feet_rows'],[123,117])
        self.assertEqual(r['bounds_inclusive'],[18,4,100,123])

    def test_pose_gate(self):
        self.assertFalse(support(self.frame,self.spec)['both_planted'])
        with self.assertRaisesRegex(ValueError, 'grounded_guard'):
            validate(self.frame,self.spec,final=True)
        a=self.frame.copy()
        a[123,95]=[0,0,0,255]
        self.assertFalse(support(a,self.spec)['both_planted'])
        a[123,93:98,3]=255
        self.assertTrue(support(a,self.spec)['both_planted'])

    def test_reject_dirty_exports(self):
        for name in ('opacity','clip','empty','shift','island','palette','tint','size'):
            with self.subTest(name=name):
                a=self.frame.copy()
                if name=='opacity': a[0,0,3]=128
                if name=='clip': a[0,0,3]=255
                if name=='empty': a[:]=0
                if name=='shift': a=np.roll(a,2,axis=0)
                if name=='island': a[2,2]=a[60,64]
                if name=='palette': a[60,64]=[0,255,7,255]
                if name=='tint': a[60,64]=[255,0,255,255]
                if name=='size': a=a[1:]
                with self.assertRaises(ValueError): validate(a,self.spec)

    def test_correction_roundtrip_and_stale_guard(self):
        a=self.frame.copy()
        a[60,64]=[2,3,4,255]
        d=corrections(self.frame,a)
        self.assertTrue(np.array_equal(apply_edits(self.frame,d),a))
        with self.assertRaises(ValueError): apply_edits(a,d)
        d['edits'].append(d['edits'][0])
        with self.assertRaises(ValueError): apply_edits(self.frame,d)

    def test_invalid_master(self):
        with tempfile.TemporaryDirectory(dir=self.fixture/'review') as tmp:
            p=Path(tmp)/'white.png'
            Image.new('RGB',(512,512),'white').save(p)
            with self.assertRaises(ValueError): measure(p)

    def test_runtime_neutral(self):
        self.assertEqual(LOCK['runtime_dependencies'],[])
        self.assertEqual(sum(bool(v['selected']) for v in LOCK['repositories'].values()),4)
        for bad in ['..','bad/folder','bad\\path','x:other','']:
            with self.assertRaises(ValueError): local_name(bad)

    def test_new_run_and_immutable_name(self):
        import shutil
        run,src,ref,s,profile=inputs('hood-001')
        with tempfile.TemporaryDirectory(dir=self.fixture/'review') as td:
            target=Path(td)
            (target/'profiles').mkdir()
            (target/'runs').mkdir()
            shutil.copyfile(profile,target/'profiles'/profile.name)
            args=['test-001',ref,src,run/'input/prompt.txt','hood-v1',None,
                  'https://flow.google.com/project/fixture','2026-12-23']
            with patch.object(register,'ROOT',target),patch.object(studio,'ROOT',target):
                register.register(*args)
                result=studio.inputs('test-001')
                self.assertEqual(result[1].read_bytes(),src.read_bytes())
                with self.assertRaisesRegex(ValueError, 'already exists'):
                    register.register(*args)
                args[0]='test-002'
                args[5]='test-001'
                with self.assertRaisesRegex(ValueError, 'parent'):
                    register.register(*args)
                self.assertFalse((target/'runs/test-002').exists())

if __name__=='__main__': unittest.main()
