'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
const {deflateRawSync,inflateRawSync}=require('node:zlib');
const {DatabaseSync}=require('node:sqlite');
const sha=v=>createHash('sha256').update(v).digest('hex');
const now=()=>new Date().toISOString();
const fixed='C07-baef94ee87ef-baseline';
const pack=(x)=>deflateRawSync(Buffer.from(JSON.stringify(x)));
const unpack=x=>JSON.parse(inflateRawSync(x).toString('utf8'));
function check(ok,why){if(!ok)throw Error(why)}
function launch(root,dir){
  fs.mkdirSync(dir,{recursive:true});
  const db=new DatabaseSync(path.join(dir,'city.sqlite'));
  db.exec("PRAGMA busy_timeout=2000; PRAGMA foreign_keys=ON; PRAGMA synchronous=FULL;");
  db.exec(
    'CREATE TABLE IF NOT EXISTS parts(hash TEXT PRIMARY KEY,rawBytes INTEGER,body BLOB);'+
    'CREATE TABLE IF NOT EXISTS builds(id TEXT PRIMARY KEY,at TEXT,files TEXT);'+
    'CREATE TABLE IF NOT EXISTS audits(id TEXT PRIMARY KEY,at TEXT,build TEXT,ok INTEGER,doc TEXT);'+
    'CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY,at TEXT,build TEXT,kept INTEGER,body BLOB,checked INTEGER);'+
    'CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT);'+
    'CREATE TABLE IF NOT EXISTS refs(id TEXT PRIMARY KEY,at TEXT,note TEXT,link TEXT,hidden INTEGER);'+
    'CREATE TABLE IF NOT EXISTS edits(uid INTEGER PRIMARY KEY,id TEXT,at TEXT,prev TEXT,next TEXT)');
  const rows=(q,...a)=>db.prepare(q).all(...a), one=(q,...a)=>db.prepare(q).get(...a),run=(q,...a)=>db.prepare(q).run(...a);
  function atomic(f){
    db.exec('BEGIN IMMEDIATE');
    try{const a=f();db.exec('COMMIT');return a}
    catch(e){db.exec('ROLLBACK');throw e}
  }
  const read=f=>fs.readFileSync(path.join(root,f),'utf8');
  const get=k=>one('SELECT value FROM settings WHERE key=?',k)?.value;
  const set=(k,v)=>run('INSERT OR REPLACE INTO settings VALUES(?,?)',k,v);
  const json=f=>JSON.parse(read(f));
  const baselineFile='TestRecords/'+fixed+'.json',proof='TestRecords/'+fixed+'.report.json';
  const registry='Workbench/library/catalog.json';
  const lab=['index.html','stage.js','core.js','layout.js','figure.js','records.js','lab.js'];
  const files=lab.map(x=>'Lab/'+x).concat(['Lab/check.js',baselineFile,proof,'Play/临江街区.html',registry]);
  const readLab=()=>Object.fromEntries(lab.map(k=>[k,read('Lab/'+k)]));
  function artifact(src){
    let html=src['index.html'];
    for(const f of lab.slice(1)){
      const tag='<script src="'+f+'"></script>';
      check(html.includes(tag),'Missing entry '+f);
      html=html.replace(tag,()=>'<script>\n'+src[f]+'\n</script>');
    }
    check(!/<script\s+src=/.test(html),'Unregistered script dependency');
    return html.replace(/\r/g,'');
  }
  // A fresh checkout has the retained baseline tape but no local build history.
  // Reverse the single-file packer and verify each source before executing it.
  function originalSources(id){
    const ref=json(proof),file='Play/临江街区.html';
    check(id===ref.build && ref.id===fixed,'Build unavailable');
    const hashOf=name=>ref.artifacts.find(x=>x.path===name)?.sha256;
    const html=read(file),src={};
    check(sha(html)===hashOf(file),'Baseline changed '+file);
    let i=1;
    src['index.html']=html.replace(' data-build="'+id+'"','')
      .replace(/<script>\n([\s\S]*?)\n<\/script>/g,(_,code)=>{
        const name=lab[i++];
        src[name]=code;
        return '<script src="'+name+'"></script>';
      });
    check(i===lab.length,'Incomplete archived build');
    for(const name of lab)check(sha(src[name])===hashOf('Lab/'+name),'Damaged baseline '+name);
    check(sha(artifact(src))===id,'Incorrect baseline build');
    return src;
  }
  function recover(id){
    const row=one('SELECT files FROM builds WHERE id=?',id);
    if(!row)return originalSources(id);
    const src={};
    for(const [name,hash] of Object.entries(JSON.parse(row.files))){
      src[name]=unpack(one('SELECT body FROM parts WHERE hash=?',hash).body);
      check(sha(src[name])===hash,'Damaged module '+name);
    }
    check(sha(artifact(src))===id,'Damaged build');
    return src;
  }
  function runtime(src){
    const logs=[],sandbox=vm.createContext({console:{log:x=>logs.push(String(x))}});
    function execute(code,filename='verify.js'){
      return new vm.Script(code,{filename}).runInContext(sandbox,{timeout:4000});
    }
    for(const k of lab.slice(1)){
      if(k==='lab.js')new vm.Script(src[k],{filename:k});
      else execute(src[k],k);
    }
    return {logs,execute,replay(r){
      sandbox.fixture=JSON.stringify(r);
      return execute('CityRecords.replay(JSON.parse(fixture))');
    },validate(config){sandbox.config=JSON.stringify(config);execute('CityLayout.unpack(config)')}};
  }
  let last=get('last')?JSON.parse(get('last')):null,stamp='',serial=1;
  let live=get('live')||null;
  function fingerprint(){return files.map(f=>{try{const s=fs.statSync(path.join(root,f));return s.mtimeMs+'/'+s.size}catch{return '-'}}).join('|')}
  function audit(force=false){
    const observed=fingerprint();
    if(!force&&observed===stamp)return last;
    const start=Date.now(), prior=live&&JSON.parse(one('SELECT files FROM builds WHERE id=?',live).files);
    const doc={schema:'city-audit/1',at:now(),ok:false,build:null,stages:[],changes:[],modules:{},baseline:fixed};
    let src;
    try{
      const registryData=json(registry);
      check(registryData.modules.map(r=>r[0]).join()===lab.join(),'Check module load order');
      src=readLab();
      for(const k of lab){
        doc.modules[k]=sha(src[k]);
        if(prior?.[k]!==doc.modules[k])doc.changes.push(k);
      }
      const testSource=read('Lab/check.js'), ref=json(proof),r=json(baselineFile);
      doc.testHash=sha(testSource);doc.catalogHash=sha(read(registry));
      doc.build=sha(artifact(src));
      doc.stages.push('输入清单与加载顺序');
      check(ref.build===r.build&&r.id===fixed,'Incorrect fixture');
      for(const file of ['Play/临江街区.html',baselineFile]){
        const data=fs.readFileSync(path.join(root,file));
        check(sha(data)===ref.artifacts.find(x=>x.path===file).sha256,'Baseline changed '+file);
      }
      doc.stages.push('原始交付与记录指纹');
      const rt=runtime(src);
      rt.execute(testSource,'check.js');
      const n=Number(rt.logs.join('\n').match(/(\d+) checks passed/)?.[1]);
      check(n>=32,'Incomplete movement suite');doc.checks=n;
      doc.stages.push('动作、碰撞与配置');
      check(rt.replay(r),'Historical input produced different results');
      doc.stages.push('街区基准复算');
      doc.cases=r.steps;doc.hits=r.end.hits;
      if(observed!==fingerprint())throw Error('Source changed during verification');
      doc.ok=true;
    }catch(e){doc.error=String(e.message).slice(0,350)}
    doc.elapsedMs=Date.now()-start;
    doc.id=sha(JSON.stringify([doc.build,doc.testHash,doc.catalogHash,doc.error,doc.ok]));
    atomic(()=>{
      if(doc.ok){
        for(const k of lab)run('INSERT OR IGNORE INTO parts VALUES(?,?,?)',doc.modules[k],Buffer.byteLength(src[k]),pack(src[k]));
        run('INSERT OR IGNORE INTO builds VALUES(?,?,?)',doc.build,doc.at,JSON.stringify(doc.modules));
        set('live',doc.build);
        const r=json(baselineFile);
        run('INSERT OR IGNORE INTO runs VALUES(?,?,?,?,?,?)',r.id,r.createdUtc,r.build,1,pack(r),1);
      }
      run('INSERT OR REPLACE INTO audits VALUES(?,?,?,?,?)',doc.id,doc.at,doc.build,+doc.ok,JSON.stringify(doc));
      set('last',JSON.stringify(doc));
    });
    if(doc.ok)live=doc.build;
    last=doc;stamp=observed;serial++;
    return doc;
  }
  function getRun(id){
    const row=one('SELECT body FROM runs WHERE id=?',id);
    check(row,'Unknown run');return unpack(row.body);
  }
  function accept(record){
    const r=record;
    check(r&&r.schema==='city-run/1'&&r.scene==='city-07'&&/^C07-\d{17}-[a-z0-9]{1,8}$/.test(r.id)&&r.id!==fixed,'Invalid run');
    check(['keep','review'].includes(r.retention)&&typeof r.note==='string'&&r.note.length<=56&&typeof r.reason==='string'&&r.reason.length<65,'Invalid metadata');
    check(typeof r.createdUtc==='string'&&Number.isFinite(Date.parse(r.createdUtc))&&Array.isArray(r.presses)&&r.presses.length===3&&r.presses.every(Number.isSafeInteger),'Invalid counters');
    const old=one('SELECT * FROM runs WHERE id=?',r.id);
    if(old){
      const prev=unpack(old.body);
      check(JSON.stringify({...prev,note:r.note,retention:r.retention})===JSON.stringify(r),'Existing run has different inputs');
      if(prev.retention==='keep')r.retention='keep';
    }
    const rt=runtime(recover(r.build)),match=rt.replay(r);
    const bytes=pack(r);
    check(bytes.length<=65536,'Run size limit');
    if(!old)check(one('SELECT COALESCE(sum(length(body)),0) AS n FROM runs').n+bytes.length<=16777216,'Archive budget reached');
    run('INSERT OR REPLACE INTO runs VALUES(?,?,?,?,?,?)',r.id,r.createdUtc,r.build,+(r.retention==='keep'||!match),bytes,+match);
    serial++;return {match};
  }
  function stats(){
    const dbSize=fs.statSync(path.join(dir,'city.sqlite')).size;
    return {serial,live,last,size:dbSize,builds:one('SELECT count(*) n FROM builds').n,
      data:one('SELECT count(*) n,coalesce(sum(length(body)),0) bytes,coalesce(sum(kept),0) kept,coalesce(sum(checked),0) verified FROM runs'),
      parts:one('SELECT count(*) n,sum(length(body)) bytes FROM parts'),
      recent:rows('SELECT doc FROM audits ORDER BY at DESC LIMIT 6').map(r=>JSON.parse(r.doc))};
  }
  function list(before='9999',cursor='~'){
    return rows('SELECT * FROM runs WHERE (at,id)<(?,?) ORDER BY at DESC,id DESC LIMIT 40',before,cursor).map(row=>{
      const {body,...head}=row,r=unpack(body);
      return {...head,bytes:body.length,seconds:r.steps/r.hz,hits:r.end.hits,source:r.source,note:r.note,presses:r.presses};
    });
  }
  function revise({id,note,keep}){
    const r=getRun(id);
    check(typeof note==='string'&&note.length<=56&&typeof keep==='boolean','Invalid parameters');
    check(id!==fixed,'Protected baseline');
    const old=one('SELECT checked FROM runs WHERE id=?',id);
    check(keep||old.checked===1,'Keep divergent runs for diagnosis');
    r.note=note;r.retention=keep?'keep':'review';
    run('UPDATE runs SET body=?,kept=? WHERE id=?',pack(r),+keep,id);
    serial++;
  }
  function library(){
    const {modules,references,catalogs}=json(registry);
    // The City 07 module order is frozen. Current workspaces have a separate manifest.
    const tasks=fs.existsSync(path.join(root,'workspaces.json'))?json('workspaces.json').tasks:{};
    const project=Object.entries(tasks).map(([id,item])=>({id,...item}));
    const sources=new Map();
    const warnings=[];
    for(const file of catalogs){
      let body;
      try{body=read(file)}catch{warnings.push(file);continue}
      for(const [,label,url] of body.matchAll(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g)){
        if(!sources.has(url))sources.set(url,{label,url,files:[]});
        if(!sources.get(url).files.includes(file))sources.get(url).files.push(file);
      }
    }
    const edits=new Map(rows('SELECT * FROM refs').map(r=>[r.id,r]));
    const refs=references.map(([id,title,author,doc,part,revision,license,usedBy,role,home])=>{
      const links=[...sources.values()].filter(l=>l.url.includes(part)&&l.files.includes(doc));
      if(!links.length)warnings.push(id);
      return {id,title,author,doc,revision,license,usedBy:usedBy.split(','),role,home,links,edit:edits.get(id)};
    });
    return {project,modules:modules.map(([file,name,role,requires])=>({file,name,role,requires,usedBy:modules.filter(x=>x[3].includes(file)).map(x=>x[0]),hash:last?.modules[file]})),
      refs,links:[...sources.values()],warnings,edits:rows('SELECT id,at FROM edits ORDER BY uid DESC LIMIT 10')};
  }
  function correct({id,note,link,hidden}){
    check(json(registry).references.some(v=>v[0]===id),'Unknown reference');
    check(typeof note==='string'&&note.length<=240&&typeof link==='string'&&link.length<=800&&typeof hidden==='boolean','Invalid annotation');
    if(link){const url=new URL(link);check(url.protocol==='https:'&&!url.username&&!url.password,'Use a public HTTPS URL')}
    const at=now(),prev=one('SELECT * FROM refs WHERE id=?',id)||null;
    atomic(()=>{
      run('INSERT OR REPLACE INTO refs VALUES(?,?,?,?,?)',id,at,note,link,+hidden);
      run('INSERT INTO edits(id,at,prev,next) VALUES(?,?,?,?)',id,at,JSON.stringify(prev),JSON.stringify({note,link,hidden}));
    });
    serial++;
  }
  function configure(snapshot,build){
    runtime(recover(build)).validate(snapshot);set('config',JSON.stringify(snapshot));serial++;
  }
  return {audit,stats,list,library,correct,configure,revise,accept,getRun,read,close:()=>db.close(),
    config:()=>get('config')||null,source:recover,live:()=>live,version:()=>serial,
    verify(id){const r=getRun(id);return {match:runtime(recover(r.build)).replay(r)}}};
}
module.exports={launch};
