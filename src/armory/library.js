import {references,studies} from './sources.js';
import {compareProportions,extent} from '../references/measure.js';
import {dimensions as scaleSources} from '../references/dimensions.js';
import {handheld,compareHandheld} from '../references/handheld.js';
import {byVariant,equipment} from './catalog.js';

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
  for(const basis of new Set(rows.map(row=>row.unit||unit))) {
    dimensionTable(parent,{unit:basis,rows:rows.filter(row=>(row.unit||unit)===basis)},sourceKeys);
  }
}

function dimensionTable(parent,measurement,sourceKeys) {
  const {unit,rows}=measurement;
  if(!rows.length)return;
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
    // A ratio read from an art-direction view has no page to open.
    if(!ref){source.textContent=target.toFixed(1)+' ± '+spread;source.title='Approved view, read by eye. Not a model study.';continue;}
    const index=sourceKeys.indexOf(study);
    const a=link(source,ref,target.toFixed(1)+' ± '+spread);
    const detail=index===-1?ref.title:'Source '+(index+1)+' · '+ref.title;
    a.title=detail;
    a.setAttribute('aria-label',label+' '+a.textContent+' · '+detail);
  }
  if(rows.some(r=>!r.within))node(section,'p','Highlighted dimensions fall outside the reference range.','attention');
}

export function showReferences(root,id,subject,custom,spec=subject?.config) {
  root.replaceChildren();
  root.scrollTop=0;
  node(root,'h2',byVariant[id].name);
  const key=subject?.config.weapon;
  const prop=subject&&!subject.config.machine&&handheld[key];
  const preset=references(id,spec);
  if(!prop) {
    inspection(root,preset,subject&&compareProportions(subject),custom,spec,subject);
    return;
  }
  const toggle=node(root,'div',null,'study-switch');
  toggle.setAttribute('role','group');
  toggle.setAttribute('aria-label','Inspect model references');
  const parts=['Armor',equipment.weapon.find(row=>row[0]===key)[1]];
  const buttons=parts.map(text=>node(toggle,'button',text));
  const body=node(root,'div');
  function select(i) {
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
    body.replaceChildren();
    if(i) {
      const [keys,note,caveat]=prop;
      inspection(body,{keys:keys.split(' '),note,caveat},compareHandheld(subject));
    } else inspection(body,preset,compareProportions(subject),custom);
    root.scrollTop=0;
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i));
  select(0);
}

function inspection(root,{keys,note,caveat,body=keys,parts=[]},checks,custom=false,spec,subject) {
  if(custom)node(root,'p','Sources describe the base kit. Measurements use your current equipment.','attention');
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
  if(checks)dimensions(root,checks,keys);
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
