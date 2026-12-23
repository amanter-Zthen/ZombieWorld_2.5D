/* Storage adapter for the existing Lab host. No global storage API is replaced. */
const cityStore=(()=>{
  const settings='zw.city-lab.block-07',history=settings+'.history.1',mem=new Map();
  let disk=!WB.historical;
  try{localStorage.getItem(settings)}catch{disk=false}
  const key=k=>'city-workbench:'+k;
  const notify=(kind,text)=>parent.postMessage({kind,text},location.origin);
  function getItem(k){
    return disk?localStorage.getItem(key(k)):mem.get(k)??null;
  }
  function save(k,v){
    if(disk)try{localStorage.setItem(key(k),v);return}catch{disk=false}
    mem.set(k,v);
  }
  if(WB.config)save(settings,WB.config);
  const post=(route,body)=>{
    notify('write','正在保存');
    fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-City':WB.code},body:JSON.stringify(body),keepalive:true})
    .then(async r=>{const data=await r.json();if(!r.ok)throw Error(data.error);
      notify('stored',data.match===false?'复算差异已保留':route==='config'?'参数已存盘':'记录已存盘')})
    .catch(()=>notify('failure','存盘失败，请导出本轮记录'));
  };
  function setItem(k,v){
    const prev=getItem(k);
    save(k,v);
    if(k===settings&&!WB.historical)post('config',{build:WB.build,config:JSON.parse(v)});
    if(k===history){
      const before=new Map(JSON.parse(prev||'[]').map(r=>[r.id,JSON.stringify(r)]));
      for(const r of JSON.parse(v)){
        if(before.get(r.id)!==JSON.stringify(r))post('capture',r);
      }
    }
  }
  window.addEventListener('load',()=>{
    const $=id=>document.getElementById(id);
    const rec=$('records').querySelector('.note');
    rec.textContent='F8 开始或结束。最近 24 条在本机缓存，完整归档见工作台「记录」。清理缓存不会删除归档。';
    new ResizeObserver(()=>notify('height',Math.ceil(document.querySelector('main').getBoundingClientRect().height)+2)).observe(document.querySelector('main'));
    new MutationObserver(()=>notify('recording',$('logBtn').classList.contains('recording'))).observe($('logBtn'),{attributes:true,attributeFilter:['class']});
    $('board').focus({preventScroll:true});
  });
  return {getItem,setItem};
})();
