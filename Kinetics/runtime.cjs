/* Composition root for the engine and the City 07 adapter. No browser,
   workbench, disk archive, launcher or story state is needed to run a skill. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const files=['../Lab/stage.js','../Lab/core.js','../Lab/layout.js','../Lab/figure.js',
  'registry.js','catalog.js','assembly.js','field.js','city-port.js','engine.js','tape.js','poses.js','view.js','street.js',
  'library.js','rack.js','studio.js','field-sync.js','field-panel.js','arena.js'];
function bundle(root){
  const read=name=>fs.readFileSync(path.join(root,'Kinetics',name),'utf8');
  let next=0;
  const html=read('index.html').replace('<link rel="stylesheet" href="arena.css">',()=>'<style>'+read('arena.css')+'</style>')
    .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
      if(name!==files[next++])throw Error('Unexpected skill module: '+name);
      return '<script>\n'+read(name)+'\n</script>';
    });
  if(next!==files.length||/<script\s+src=|<link\s+rel="stylesheet"/.test(html))throw Error('Incomplete skill page');
  const revision=createHash('sha256').update(html).digest('hex').slice(0,12);
  return {html,revision};
}
function engine(){
  for(const file of files){
    if(file==='poses.js')break;
    if(file!=='../Lab/figure.js')require(path.join(__dirname,file));
  }
  require('./library.js');
  return {catalog:BodyKit,simulation:BodySim,assembly:BodyAssembly,tapes:BodyTape,library:SkillLibrary,field:CityField};
}
module.exports={bundle,engine};
