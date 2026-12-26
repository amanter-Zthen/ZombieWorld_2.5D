/* Flat, read-only project sources. The browser compiler checks the same size limits. */
'use strict';
const fs=require('node:fs'),path=require('node:path');

function readSources(root){
  const files=[],utf8=new TextDecoder('utf-8',{fatal:true});
  let bytes=0;
  function directory(name){
    const dir=path.join(root,name),stat=fs.lstatSync(dir,{throwIfNoEntry:false});
    if(!stat?.isDirectory()||stat.isSymbolicLink())throw Error('需要真实文件夹 '+(name||'项目根目录'));
    return dir;
  }
  directory('');
  directory('Field');
  for(const folder of ['Field/Maps','Field/Enemies','Field/Encounters']){
    const dir=directory(folder);
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
      if(entry.name.startsWith('.'))continue;
      const name=folder+'/'+entry.name;
      if(entry.isSymbolicLink())throw Error('请使用项目内的真实文件 '+name);
      if(!entry.isFile()||!entry.name.toLowerCase().endsWith('.json'))continue;
      if(files.length>=256)throw Error('场地文件超过 256 份');
      const file=path.join(dir,entry.name),stat=fs.lstatSync(file);
      if(!stat.isFile()||stat.size>131072)throw Error('需要不超过 128 KiB 的普通文件 '+name);
      bytes+=stat.size;
      if(bytes>8388608)throw Error('场地文件合计超过 8 MiB');
      try{files.push({path:name,text:utf8.decode(fs.readFileSync(file))})}
      catch{throw Error('无法读取 UTF-8 文件 '+name)}
    }
  }
  return files.sort((a,b)=>a.path.localeCompare(b.path,'en'));
}
function scan(root){
  try{return readSources(root)}
  catch(e){
    // File system errors can include the host's absolute project path.
    if(e.code)throw Error('无法读取 Field 目录，请检查权限或稍后刷新');
    throw e;
  }
}
module.exports={scan};
