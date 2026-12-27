/* Archived skill sources. For current Arena skills run node tools/guide.cjs moves. */
'use strict';
const path=require('node:path'),fs=require('node:fs');
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
function directory(root,part){
  const dir=path.join(root,part);
  if(!fs.existsSync(dir))return null;
  const st=fs.lstatSync(dir);
  check(!st.isSymbolicLink()&&st.isDirectory(),'需要真实文件夹 '+part);
  return dir;
}
function scan(root,local=true){
  const folder=directory(root,'Skills'),out=[];
  let bytes=0;
  function walk(dir,prefix,depth){
    if(!dir)return;
    check(depth<=6,'目录超过六层 '+prefix);
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
      if(entry.name.startsWith('.'))continue;
      const name=prefix+'/'+entry.name,file=path.join(dir,entry.name);
      if(entry.isSymbolicLink()){out.push({path:name,error:'请使用项目内的真实文件'});continue}
      if(entry.isDirectory()){walk(file,name,depth+1);continue}
      if(!entry.isFile()||!entry.name.toLowerCase().endsWith('.json'))continue;
      check(out.length<256,'技能文件超过 256 份');
      const size=fs.statSync(file).size;
      if(size>131072){out.push({path:name,error:'单文件超过 128 KiB'});continue}
      bytes+=size;check(bytes<=8388608,'本次读取超过 8 MiB');
      out.push({path:name,text:fs.readFileSync(file,'utf8')});
    }
  }
  if(folder)for(const name of local?['Packs','Local']:['Packs'])walk(directory(folder,name),name,0);
  return out;
}
function verify(files,local=false){
  const {library:SkillLibrary}=require('../Kinetics/runtime.cjs').engine();
  const checked=rows=>{
    for(const r of rows)check(!r.error,r.path+' · '+r.error);
    return rows.filter(r=>!r.asset);
  };
  const shared=checked(SkillLibrary.parse(files.filter(f=>f.path.startsWith('Packs/'))));
  const baseline=SkillLibrary.prepare(shared);
  if(!local)return baseline;
  const trial=new Map(shared.map(r=>[r.data.id,r]));
  const previews=checked(SkillLibrary.parse(files,true));
  for(const row of previews.filter(r=>!r.draft))trial.set(row.data.id,row);
  for(const row of previews.filter(r=>r.draft))trial.set(row.data.id,row);
  return SkillLibrary.prepare([...trial.values()]);
}
function report(root,local=false){
  const graph=verify(scan(root,local),local),lines=['## Archived Kinetics packs','',
    'For current Arena skills and trials, run `node tools/guide.cjs moves`.',''];
  if(!graph.rows.length)return lines.concat('Kinetics uses its built-in catalog. No archived extension packs found.').join('\n');
  for(const r of graph.rows){
    const p=r.data;
    lines.push('- `'+r.path+'` · '+p.version+' · '+p.actions.length+' actions · '+p.effects.length+' effects');
    for(const link of r.links)lines.push('  - '+link.type+' / '+link.id+' ← `'+link.source.path+'`');
    for(const route of p.routes){
      const t=graph.results.find(t=>t.route===route.id);
      lines.push('  - '+route.path.join(' → ')+' → '+route.move+' · '+t.hits+' targets');
    }
  }
  lines.push('','Verified '+graph.results.length+' trials with locomotion, jump and replay checks.');
  return lines.join('\n');
}
module.exports={scan,verify,report};
if(require.main===module){
  const text=report(path.dirname(__dirname),process.argv.includes('--local'));
  console.log(text);
  if(process.env.GITHUB_STEP_SUMMARY&&process.argv.includes('--summary'))fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,text+'\n');
}
