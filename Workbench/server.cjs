'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {launch}=require('./engine.cjs'),{randomUUID}=require('node:crypto');
const root=path.dirname(__dirname),dir=path.join(root,'WorkspaceData');
const port=47631,host='127.0.0.1',origin='http://'+host+':'+port,session=path.join(dir,'session.json');
const code=randomUUID();
if(process.argv[2]==='stop'){
  const active=JSON.parse(fs.readFileSync(session,'utf8'));
  const req=http.request(origin+'/api/stop',{method:'POST',headers:{'X-City':active.code,Origin:origin}},res=>res.pipe(process.stdout));
  req.setTimeout(2500,()=>req.destroy());req.end();
}else if(process.argv[2]==='check'){
  const e=launch(root,dir);
  try{const r=e.audit(true);console.log(JSON.stringify(r));if(!r.ok)process.exitCode=1}finally{e.close()}
}else start();
function start(){
  let e,clock,lastRequest=Date.now(),busy=false;
  function shut(){
    clearInterval(clock);server.close(()=>{
      e?.close();
      if(fs.existsSync(session)&&JSON.parse(fs.readFileSync(session)).code===code)fs.unlinkSync(session);
    });
    server.closeIdleConnections();
  }
  function game(id,run){
    const src=e.source(id),config=run?JSON.stringify(e.getRun(run).config):e.config();
    const bridge='<script>const WB='+JSON.stringify({code,build:id,config,historical:!!run}).replace(/</g,'\\u003c')+';\n'+e.read('Workbench/bridge.js')+'\n</script>';
    let text=src['index.html'].replace('<html lang="zh-CN">','<html lang="zh-CN" data-build="'+id+'">')
      .replace('</head>',()=>'<style>.console{padding:0;border-radius:0}header{display:none}body{background:#111923}canvas{border-radius:2px}.tools{padding-bottom:4px}#bar{padding-top:7px}.pages button{font-weight:500}#lab{box-shadow:none}</style></head>')
      .replace('<script src="stage.js">',()=>bridge+'<script src="stage.js">');
    return text.replace(/<script src="([A-Za-z0-9._-]+)"><\/script>/g,(_,k)=>{
      if(!Object.hasOwn(src,k))throw Error('Unregistered code');
      return '<script>(function(localStorage){\n'+src[k]+'\n})(cityStore);</script>';
    });
  }
  const server=http.createServer(async(req,res)=>{
    const send=(val,type='application/json; charset=utf-8',status=200)=>{
      res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
        'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'"});res.end(typeof val==='string'?val:JSON.stringify(val));
    };
    try{
      if(req.headers.host!==host+':'+port)return send({error:'Local access only'},undefined,403);
      const url=new URL(req.url,origin),route=url.pathname,id=url.searchParams.get('id');
      if(req.headers.origin&&req.headers.origin!==origin)return send({error:'Origin mismatch'},undefined,403);
      const page='text/html; charset=utf-8';
      lastRequest=Date.now();
      if(req.method==='GET'){
        if(route==='/')return send(e.read('Workbench/home.html').replace('__SESSION__',code)
          .replace('const skillHost=false;','const skillHost=true;'),page);
        if(route==='/skills'){
          const {html,revision}=require('./skills.cjs').bundle(root);
          const standalone=url.searchParams.get('window')==='1';
          const ready=html.replace('<head>','<head><meta name="skill-local" content="'+code+'">');
          if(standalone)return send(ready,page);
          const embedded=ready.replace('<html lang="zh-CN">','<html lang="zh-CN" data-skills="'+revision+'">')
            .replace('</head>','<style>.console{padding:0;border-radius:0;box-shadow:none}header{display:none}main{max-width:none}body{background:#111923}</style></head>');
          return send(embedded,page);
        }
        if(route==='/play')return send(game(id||e.live(),url.searchParams.get('run')),page);
        if(route==='/api/skill-files'||route==='/api/field-files'){
          if(req.headers['x-city']!==code)return send({error:'需要重新打开技能开发区'},undefined,403);
          if(route==='/api/field-files')return send(require('../Kinetics/field-files.cjs').scan(root));
          return send(require('../tools/skills.cjs').scan(root));
        }
        if(route==='/api/pulse')return send({v:e.version(),live:e.live()});
        if(route==='/api/status')return send(e.stats());
        if(route==='/api/library')return send(e.library());
        if(route==='/api/runs')return send(e.list(url.searchParams.get('before')||undefined,id||undefined));
        if(route==='/api/run')return send(e.getRun(id));
        if(route==='/favicon.ico'){res.writeHead(204);return res.end()}
        return send({error:'No route'},undefined,404);
      }
      if(req.method!=='POST'||req.headers['x-city']!==code||req.headers.origin!==origin)return send({error:'Session expired'},undefined,403);
      if(route==='/api/stop'){send({stopping:true});return shut()}
      let size=0;const data=[];
      for await(const part of req){size+=part.length;if(size>98304)return send({error:'Request too large'},undefined,413);data.push(part)}
      const obj=JSON.parse(Buffer.concat(data).toString()||'{}');
      if(route==='/api/audit')return send(e.audit(true));
      if(route==='/api/capture')return send(e.accept(obj));
      if(route==='/api/config'){e.configure(obj.config,obj.build);return send({saved:true})}
      if(route==='/api/mark'){e.revise(obj);return send({saved:true})}
      if(route==='/api/review')return send(e.verify(obj.id));
      if(route==='/api/correct'){e.correct(obj);return send({saved:true})}
      send({error:'Invalid action'},undefined,404);
    }catch(err){send({error:String(err.message).slice(0,220)},undefined,400)}
  });
  server.headersTimeout=8000;server.requestTimeout=12000;
  server.on('error',err=>{console.error(err.message);process.exitCode=1});
  server.listen({host,port,exclusive:true},()=>{
    e=launch(root,dir);e.audit(true);
    fs.writeFileSync(session,JSON.stringify({pid:process.pid,code,started:new Date().toISOString(),origin}));
    console.log('City 07 '+origin);
    clock=setInterval(()=>{
      if(Date.now()-lastRequest>7200000)return shut();
      try{e.audit()}catch(err){console.error(err.message)}
    },1600);
    process.once('SIGINT',shut);process.once('SIGTERM',shut);
  });
}
