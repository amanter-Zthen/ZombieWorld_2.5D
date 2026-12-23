"""Make a portable review file from approved local inputs. No server or live game hooks."""
from base64 import b64encode
import json,hashlib
from studio import ROOT, digest, build, read

stage = ROOT.parent/'Lab/stage.js'
opening='/*STAGE_START*/'
closing='/*STAGE_END*/'
saved=ROOT/'Studio.html'
if saved.exists() and opening in (prior:=saved.read_text(encoding='utf-8')):
    stage_source=prior.split(opening,1)[1].split(closing,1)[0]
else:
    stage_source=stage.read_text(encoding='utf-8')
if hashlib.sha256(stage_source.encode('utf-8')).hexdigest() != '543d884aa5a34ba8100065aa2a1d98de10ea2db783d5aafd5f43e52189f9d52a':
    raise ValueError('The comparison stage changed. Review the new background first.')
rows = []
for name,title in [('hood-001','原始配色'),('hood-002','冷灰分色'),('hood-003','重绘站姿')]:
    proof=build(name,verify=True)
    run=ROOT/'runs'/name
    for variant,data in proof['results'].items():
        file=run/'output'/(variant+'.png')
        refined=variant=='refined'
        rows.append(dict(name=name,label='Opus 精修' if refined else title,variant=variant,
                         changed=proof['changed_pixels'] if refined else 0,
                         png='data:image/png;base64,'+b64encode(file.read_bytes()).decode('ascii'),
                         file=file.relative_to(ROOT).as_posix(),sha=digest(file),
                         stats=data,checks=len(data['passed'])))
rows.sort(key=lambda r:(r['variant']=='refined',r['name']))
template=(ROOT/'review_template.html').read_text(encoding='utf-8')
doc=template.replace('/*STAGE*/',opening+stage_source+closing).replace('/*ART*/[]',json.dumps(rows,ensure_ascii=False))
(ROOT/'Studio.html').write_text(doc,encoding='utf-8')
print('Studio.html',len(rows),'reviewable sources')
