// Callers supply current, accepted evidence. Count the same owner once per scope,
// even when several branches or several tiers describe its choices.
'use strict';
const ranks=[1,2,3,4,5];
const count=rows=>new Set(rows.map(w=>w.family)).size;

function compare(works,{area,kind=null,tier=null},distribution){
  if(!area)throw Error('Choose a reference area');
  if(tier!==null&&!ranks.includes(tier))throw Error('Choose a tier from K1 to K5');
  const selected=works.filter(w=>w.area===area&&w.features?.length&&
    (kind===null||w.kind===kind)&&(tier===null||w.tier===tier));
  const common=distribution(area,selected).filter(f=>f.support>=2);
  const changes=new Map();
  function band(rank){
    const rows=selected.filter(w=>(w.tier??null)===rank);
    const findings=distribution(area,rows);
    // No implied subtraction when a source is silent or a tier is empty.
    for(const w of rows)for(const item of w.features){
      if(typeof item==='string'||item[1]==='keep')continue;
      const [title,change,why]=item;
      const entry={id:w.id,family:w.family,kind:w.kind??null,tier:rank,title,change,why};
      changes.set(JSON.stringify(entry),entry);
    }
    return {tier:rank,total:count(rows),findings};
  }
  const tiers=(tier===null?ranks:[tier]).map(band);
  const other=band(null);
  return {area,kind,tier,total:count(selected),unranked:other.total,
    unrankedFindings:other.findings,tiers,common,changes:[...changes.values()]};
}

const kinds={single:'单招',combo:'连招',branch:'分支'};
const actions={add:'新增',reduce:'减弱',omit:'省去'};
const trait=f=>f.title+' '+f.support+'/'+f.total+(f.exceptions?'（'+f.exceptions+' 组有删减记录）':'');
function format(report){
  const {area,kind,tier,total,common,tiers,unranked,unrankedFindings,changes}=report;
  const lines=[[area,kinds[kind]||kind||'全部类型',tier&&'K'+tier,'同源合并后 '+total+' 组'].filter(Boolean).join(' · ')];
  if(report.paused?.length)lines.push(area==='all'?'暂停制作，跨系对照已排除 · '+report.paused.join('、'):'暂停制作 · 仅回看已入库版本，不设视觉标杆。');
  for(const rule of report.directions||[])lines.push(['主创方向',rule.tier&&'K'+rule.tier,
    kinds[rule.kind]||rule.kind,rule.note].filter(Boolean).join(' · '));
  if(common.length)lines.push('多组采用 · '+common.map(trait).join('、'));
  function show(rank,n,findings){
    const label=rank===null?'未标阶位':'K'+rank;
    if(!n){lines.push(label+' · 暂无记录');return}
    const traits=findings.filter(f=>f.support>0).map(trait);
    lines.push([label,n===1?'单一来源':n+' 组',traits.join('、')].filter(Boolean).join(' · '));
    for(const c of changes)if(c.tier===rank){
      const source=[!kind&&(kinds[c.kind]||c.kind),c.id].filter(Boolean).join(' ');
      lines.push('  '+source+' · '+actions[c.change]+c.title+' · '+c.why);
    }
  }
  for(const t of tiers)show(t.tier,t.total,t.findings);
  if(unranked)show(null,unranked,unrankedFindings);
  lines.push('频次仅描述当前样本。增减取自各作品的说明，不能据此推定升阶要求。');
  return lines.join('\n');
}
module.exports={compare,format};
