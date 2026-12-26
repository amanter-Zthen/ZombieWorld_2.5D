/* Only the list of available sources follows the project. Applying a scene is
   a separate user action, even when a file changes during a recording. */
(() => {
'use strict';
const token=document.querySelector('meta[name="skill-local"]')?.content;
function attach(panel){
  let etag='',previous='',pending=null,serial=0,failed=false;
  function error(e){
    failed=true;etag='';
    panel.error(e.message||'街区目录暂不可读');
  }
  async function refresh(passive=false){
    if(!token||passive&&pending)return;
    const next=++serial;
    pending?.abort();
    const req=pending=new AbortController(),timer=setTimeout(()=>req.abort(),8000);
    try{
      const headers={'X-City':token};
      if(passive&&etag)headers['If-None-Match']=etag;
      const response=await fetch('/api/field-files',{headers,cache:'no-store',signal:req.signal});
      if(response.status===304)return;
      const raw=await response.text();
      if(next!==serial)return;
      if(!response.ok)throw Error(JSON.parse(raw).error||'请重新打开技能开发区');
      // The workbench does not supply an ETag.
      if(passive&&!failed&&previous===raw)return;
      const catalog=CityField.compile(JSON.parse(raw));
      panel.catalog(catalog,'项目 Field');
      etag=response.headers.get('ETag')||'';previous=etag?'':raw;failed=false;
    }catch(e){
      if(next===serial)error(req.signal.aborted?Error('读取街区目录超时'):e);
    }finally{
      clearTimeout(timer);if(next===serial)pending=null;
    }
  }
  async function importFolder(files){
    if(token||!files.length)return;
    const next=++serial;
    try{
      const rows=[],utf8=new TextDecoder('utf-8',{fatal:true});
      let bytes=0;
      for(const file of files){
        const path=file.webkitRelativePath.replace(/^[^/]+\//,'Field/');
        if(!/^Field\/(Maps|Enemies|Encounters)\/[^./][^/]*\.json$/i.test(path))continue;
        if(rows.length>=256||file.size>131072||(bytes+=file.size)>8388608)throw Error('目录过大 · 限 256 份，单文件 128 KiB，合计 8 MiB');
        try{rows.push({path,text:utf8.decode(await file.arrayBuffer())})}
        catch{throw Error('无法读取 UTF-8 文件 '+path)}
      }
      if(next!==serial)return;
      if(!rows.length)throw Error('请选择项目下的 Field 文件夹');
      rows.sort((a,b)=>a.path.localeCompare(b.path,'en'));
      panel.catalog(CityField.compile(rows),'本机 Field');
    }catch(e){if(next===serial)error(e)}
  }
  if(token){
    refresh();
    const timer=setInterval(()=>refresh(true),3000);
    window.addEventListener('pagehide',()=>{
      clearInterval(timer);serial++;pending?.abort();
    },{once:true});
  }
  return {refresh,importFolder};
}
globalThis.FieldSync=Object.freeze({attach});
})();
