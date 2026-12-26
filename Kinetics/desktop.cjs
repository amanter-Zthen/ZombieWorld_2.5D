/* The desktop shortcut starts this read-only host on demand. It shares no
   database, archive or service lifecycle with the legacy City workbench. */
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {randomUUID,createHash}=require('node:crypto'),{spawn}=require('node:child_process');
const {bundle}=require('./runtime.cjs'),{scan}=require('../tools/skills.cjs');
const root=path.dirname(__dirname),host='127.0.0.1',port=47632,origin='http://'+host+':'+port;
const instance=createHash('sha256').update(root).digest('hex').slice(0,18);
function handler(onIdle,base=root){
  const clients=new Map();
  const touch=()=>onIdle?.(clients.size?150000:2500);
  return function(req,res){
    const send=(data,status=200,type='application/json; charset=utf-8',extra={})=>{
      res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
        'Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",...extra});
      res.end(typeof data==='string'?data:JSON.stringify(data));
    };
    try{
      if(req.headers.host!==host+':'+port||req.headers.origin&&req.headers.origin!==origin)return send({},403);
      if(req.method!=='GET')return send({},405);
      if(req.url==='/identity')return send({instance});
      if(req.url==='/'){
        const {html}=bundle(base),id=randomUUID();
        clients.set(id,Date.now());touch();
        return send(html.replace('<head>','<head><meta name="skill-local" content="'+id+'"><meta name="skill-desktop" content="1">')
          .replace('</head>','<style>body{background:#0c121b}main{padding:6px}@media(min-width:706px){#rack{max-height:max(455px,calc(100dvh - 159px))}}main:has(#workarea.folded){max-width:min(1540px,max(1010px,calc((100dvh - 306px)*1.7778 + 355px)))}</style></head>'),
          200,'text/html; charset=utf-8');
      }
      if(req.url==='/favicon.ico')return send('',204);
      const id=req.headers['x-city'];
      if(!clients.has(id))return send({error:'窗口已过期，请重新打开技能开发区'},403);
      if(req.url==='/api/detach'){clients.delete(id);touch();return send({closed:true})}
      if(req.url!=='/api/skill-files'&&req.url!=='/api/field-files')return send({},404);
      clients.set(id,Date.now());
      for(const [key,t] of clients)if(Date.now()-t>150000)clients.delete(key);
      touch();
      const body=JSON.stringify(req.url==='/api/field-files'?require('./field-files.cjs').scan(base):scan(base));
      const tag='"'+createHash('sha256').update(body).digest('hex')+'"';
      if(req.headers['if-none-match']===tag)return send('',304);
      return send(body,200,undefined,{ETag:tag});
    }catch(e){return send({error:e.message.slice(0,180)},400)}
  };
}
function openWindow(){
  const paths=[['ProgramFiles(x86)','Microsoft/Edge/Application/msedge.exe'],['ProgramFiles','Microsoft/Edge/Application/msedge.exe'],
    ['ProgramFiles','Google/Chrome/Application/chrome.exe'],['LOCALAPPDATA','Google/Chrome/Application/chrome.exe']];
  const app=paths.map(([key,tail])=>process.env[key]&&path.join(process.env[key],tail)).find(f=>f&&fs.existsSync(f));
  if(!app){console.log(origin+'/');return}
  const child=spawn(app,['--app='+origin+'/','--window-size=1420,950'],{stdio:'ignore',detached:true});
  child.unref();
}
function start(){
  let timer;
  const stop=()=>{server.close();server.closeIdleConnections()};
  const schedule=ms=>{clearTimeout(timer);timer=setTimeout(stop,ms)};
  const server=http.createServer(handler(schedule));
  server.headersTimeout=8000;server.requestTimeout=10000;
  server.on('error',e=>{
    if(e.code!=='EADDRINUSE')throw e;
    const req=http.get(origin+'/identity',res=>{
      let raw='';
      res.setEncoding('utf8').on('data',s=>{if(raw.length<256)raw+=s});
      res.on('end',()=>{
        if(res.statusCode===200&&raw===JSON.stringify({instance}))openWindow();
        else{console.error('The local port belongs to a different application.');process.exitCode=1}
      });
    });
    req.setTimeout(1600,()=>req.destroy());req.on('error',()=>{process.exitCode=1});
  });
  server.listen({host,port,exclusive:true},()=>{schedule(60000);openWindow()});
}
if(require.main===module)start();
module.exports={handler};
