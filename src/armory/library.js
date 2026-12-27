import {references,studies} from './sources.js';
import {compareProportions,extent} from '../references/measure.js';
import {dimensions as scaleSources} from '../references/dimensions.js';
import {byVariant} from './catalog.js';

// Build from text nodes. Artist names and titles may contain punctuation.
function node(parent,tag,text,css) {
  const child=document.createElement(tag);
  if(css)child.className=css;
  if(text)child.textContent=text;
  parent.append(child);
  return child;
}
function link(parent,study,text) {
  const a=node(parent,'a',text);
  a.href=study.url;
  a.target='_blank';
  a.rel='noopener noreferrer';
  return a;
}

function dimensions(parent,{unit,rows},sourceKeys) {
  const tables=new Map();
  for(const row of rows) {
    const key=row.unit||unit;
    if(!tables.has(key))tables.set(key,[]);
    tables.get(key).push(row);
  }
  for(const [units,entries] of tables)ratioTable(parent,units,entries,sourceKeys);
}

function ratioTable(parent,unit,rows,sourceKeys) {
  const section=node(parent,'section',null,'ratios');
  const heading={'% of weapon length':'Weapon proportions','% of objective hood width':'Optic proportions'};
  node(section,'h3',heading[unit]||'Proportions');
  const table=node(section,'table');
  node(table,'caption','Values in '+unit+'. Ranges are approximate.');
  const header=node(node(table,'thead'),'tr');
  for(const label of ['Landmark','Model','Reference'])node(header,'th',label).scope='col';
  const tbody=node(table,'tbody');
  for(const {label,value,target,spread,within,study} of rows) {
    const row=node(tbody,'tr');
    if(!within)row.className='outside';
    node(row,'th',label).scope='row';
    node(row,'td',value.toFixed(1));
    const source=node(row,'td');
    const ref=studies[study];
    const index=sourceKeys.indexOf(study);
    const a=link(source,ref,target.toFixed(1)+' ± '+spread);
    const detail=index===-1?ref.title:'Source '+(index+1)+' · '+ref.title;
    a.title=detail;
    a.setAttribute('aria-label',label+' '+a.textContent+' · '+detail);
  }
  if(rows.some(r=>!r.within))node(section,'p','Highlighted dimensions fall outside the reference range.','attention');
}

export function showReferences(root,id,subject,custom,spec) {
  const {keys,note,caveat,parts,body}=references(id,spec);
  root.replaceChildren();
  root.scrollTop=0;
  node(root,'h2',byVariant[id].name);
  if(custom)node(root,'p','Notes describe the base kit. Measurements use your current equipment.','attention');
  node(root,'p',note||'Gathering the model views for this configuration.');
  if(caveat)node(root,'p',caveat,'limit');
  if(body.length<3)node(root,'p','Open review · Fewer than three 3D studies of the base model.','attention');
  const gaps=parts.filter(part=>part.keys.length<3);
  if(gaps.length)node(root,'p','More 3D studies needed · '+gaps.map(p=>p.label+' '+p.keys.length+'/3').join(' · '),'attention');
  const source=scaleSources[spec?.machine];
  if(source) {
    const section=node(root,'section',null,'ratios');
    node(section,'h3','Export scale');
    const {length,diameter,height}=source;
    if(subject?.exportScale) {
      const bounds=extent(subject.model);
      const size=axis=>((bounds.max[axis]-bounds.min[axis])*subject.exportScale).toFixed(2);
      node(section,'p','Current build · '+size('y')+' m high · '+size('x')+' m wide · '+size('z')+' m deep');
    }
    const published=[[length,'long'],[diameter,'diameter'],[height,'high']]
      .filter(([value])=>value).map(([value,axis])=>value+' m '+axis);
    node(section,'p',(source.working?'Working estimate · ':'Published · ')+published.join(' · '));
    node(section,'p',source.note);
    if(source.url)link(section,source,source.credit);
  }
  if(subject&&keys.length)dimensions(root,compareProportions(subject),keys);
  if(!keys.length)return;
  const section=node(root,'section');
  node(section,'h3','3D references · '+keys.length);
  const list=node(section,'ol');
  for(const [i,key] of keys.entries()) {
    const study=studies[key];
    const item=node(list,'li');
    const a=link(item,study);
    node(a,'span',String(i+1).padStart(2,'0'),'ordinal');
    const content=node(a,'div');
    node(content,'strong',study.title);
    node(content,'small',study.credit);
    node(content,'p',study.focus);
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('aria-hidden','true');
    const use=document.createElementNS(icon.namespaceURI,'use');
    use.setAttribute('href','#source');
    icon.append(use);
    a.append(icon);
  }
}
