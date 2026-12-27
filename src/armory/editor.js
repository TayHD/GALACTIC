import {chassis,byArmy,machineLabel,machineDescription,cleanMachine} from './machines.js';
import {savedBuilds,storageKey,resolveKit} from './builds.js';
import {variants,byVariant,configuration,equipment,categories} from './catalog.js';
import {references,partStudy} from './sources.js';
import {handheld} from '../references/handheld.js';
import {showReferences} from './library.js';
import {badge} from './insignia.js';

const el=id=>document.getElementById(id);
const svg=name=>'<svg><use href="#'+name+'"/></svg>';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const slotNames={backplate:'Backplate',helmet:'Helmet',body:'Armor',weapon:'Weapon',optic:'Headgear',shoulder:'Shoulders',waist:'Waist',pack:'Backpack'};
const label=(slot,key)=>equipment[slot].find(entry=>entry[0]===key)?.[1];
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const shortWeapon={rifle:'DC-15A',carbine:'DC-15S',rotary:'Z-6',pistols:'Dual DC-17',dc17m:'DC-17m',dc17mSniper:'DC-17m marksman',westar:'WESTAR-M5',rps6:'RPS-6',unarmed:'Unarmed'};

function identity(variant,spec,custom) {
  const type=chassis[spec.machine];
  const views=type?.views||['Full body','Helmet','Blaster'];
  const icons=type?['cube','sensor','blaster']:['person','helm','blaster'];
  document.querySelectorAll('button[data-view]').forEach((node,i)=>{
    node.innerHTML=svg(icons[i])+esc(views[i]);
  });
  if(type) {
    const heading=typeof type.heading==='function'?type.heading(spec):type.heading;
    const scale=Math.min(1,7.77/Math.max(...heading.map(word=>word.length)));
    document.querySelector('h1').innerHTML=heading.map(esc).join('<br>');
    document.querySelector('h1').style.setProperty('--type-scale',scale);
    const detail=variant.name.split(' · ')[1];
    el('series').textContent=custom?'Custom · '+type.series:detail?type.series+' · '+detail:type.series;
    return;
  }
  let prefix=label('helmet',spec.helmet);
  let lines=variant.name.split(' · ')[0].split(' ');
  if(variant.id==='p1'||variant.id==='p2') lines=['Clone','trooper'];
  if(variant.category==='Commandos') {
    lines=['Republic','commando'];
    prefix=variant.name.split(' · ')[1]||'Katarn armor';
  }
  if(variant.category==='ARC'&&variant.name.startsWith('ARC trooper')) {
    lines=['ARC','trooper'];
    prefix=spec.helmet==='hybrid'?'Transitional':prefix;
  }
  if(variant.name.includes(' · ')&&variant.category!=='Commandos') prefix=variant.name.split(' · ')[1];
  if(lines.length===1) lines.push('trooper');
  const words=[lines[0],lines.slice(1).join(' ')];
  const widest=Math.max(...words.map(k=>k.length));
  const h1=document.querySelector('h1');
  h1.innerHTML=words.map(esc).join('<br>');
  h1.style.setProperty('--type-scale',Math.min(1,7.45/widest));
  el('series').textContent=custom?'Custom build':prefix;
}

export function armory({change,wear,drawerChanged,toast,getModel}) {
  const drawer=el('drawer'),viewer=el('viewer');
  const category=el('category'), search=el('search-input'), list=el('list');
  let id='p1',spec=configuration(id),tab='browse',saved=[],army='republic',launcher='browse';
  const historyByArmy={republic:{id:'p1',spec:configuration('p1')},cis:{id:'b1',spec:configuration('b1')}};
  const armyButtons=[...document.querySelectorAll('[data-army]')];
  const keyOf=()=>JSON.stringify({id,spec});
  try {
    saved=savedBuilds(localStorage);
  } catch {saved=[];}
  const isSaved=()=>saved.some(s=>JSON.stringify(s)===keyOf());
  function inspect() {
    if(drawer.hidden||tab!=='refs')return;
    const models=variants.filter(v=>byArmy(v)===army);
    const index=models.findIndex(v=>v.id===id);
    el('kit-position').textContent=(army==='cis'?'Separatists':'Republic')+' · '+(index+1)+' / '+models.length;
    for(const [button,delta] of [['previous-kit',-1],['next-kit',1]]) {
      el(button).onclick=()=>{
        const next=models[(index+delta+models.length)%models.length].id;
        set(next,configuration(next),true);
      };
    }
    const loaded=getModel();
    const custom=JSON.stringify(spec)!==JSON.stringify(byVariant[id].spec);
    showReferences(el('studies'),id,loaded.id===id?loaded.trooper:null,custom,spec);
  }
  function partLink(anchor,key,code) {
    const study=partStudy(key,code);
    anchor.hidden=!study;
    if(!study) {
      anchor.removeAttribute('href');
      return;
    }
    anchor.href=study.url;
    anchor.title=study.title+' · '+study.credit;
  }
  function selectArmy(next) {
    army=next;
    const models=variants.filter(v=>byArmy(v)===army);
    el('count').textContent=models.length;
    const groups=new Set(models.map(v=>v.category));
    category.replaceChildren();
    for(const key of ['All',...categories.filter(c=>groups.has(c)),'Saved']) category.add(new Option(key,key));
    search.value='';
    search.placeholder=army==='cis'?'Find a droid or vehicle…':'Find a unit or prop…';
    armyButtons.forEach(node=>node.setAttribute('aria-pressed',node.dataset.army===army));
  }
  selectArmy(army);
  function showList() {
    const categoryKey=category.value;
    const items=categoryKey==='Saved'?saved.map((item,idx)=>({...byVariant[item.id],spec:item.spec,idx})):variants;
    list.replaceChildren();
    for(const v of items) {
      const {name,category:group,spec:s}=v;
      if(byArmy(v)!==army||!['Saved','All',group].includes(categoryKey)) continue;
      const summary=s.machine?machineDescription(s):label('helmet',s.helmet)+' · '+shortWeapon[s.weapon];
      const type=chassis[s.machine];
      const keywords=[name,group,summary,v.id,type?.series,type?.keywords,s.weapon,
        ...(type?Object.keys(type.slots).map(k=>machineLabel(s,k)):[]),label('body',s.body),...s.extras,s.pack,
        s.helmet==='p1'?'phase 1':'',s.helmet==='p2'?'phase 2':'',s.helmet==='arf'?'advanced recon force':'',
        group==='ARC'?'advanced recon commando':'',group==='Commandos'?'clone commando RC':'',
        s.helmet==='scout'?'scout biker':''];
      if(!fold(keywords.join(' ')).includes(fold(search.value))) continue;
      const button=document.createElement('button');
      button.className='variant';
      const savedIndex=v.idx!==undefined;
      button.dataset.variant=v.id;
      button.setAttribute('aria-pressed',v.id===id&&(!savedIndex||JSON.stringify(s)===JSON.stringify(spec)));
      button.innerHTML=badge(s)+'<span><strong>'+esc(name)+'</strong><small>'+esc(summary)+
        (savedIndex?' · '+Math.round(s.wear*100)+'% wear':'')+'</small></span>'+svg('tick');
      button.onclick=()=>set(v.id,structuredClone(s),true);
      list.append(button);
    }
    if(!list.children.length) {
      const p=document.createElement('p');p.className='empty';
      p.textContent=categoryKey==='Saved'&&!items.some(v=>byArmy(v)===army)?'Use Save to keep a build here.':'No matches. Try another unit, weapon, or helmet.';
      list.append(p);
    }
  }
  function setWearUI() {
    const amount=Math.round(spec.wear*100);
    el('wear-value').value=amount+'%';
    el('wear').value=amount;
    el('wear').style.setProperty('--amount',amount+'%');
  }
  function cycle(key,title,rows,description) {
    el('cycler').hidden=false;
    el('cycle-label').textContent=title;
    el('cycle-value').textContent=description;
    for(const [direction,delta] of [['prev',-1],['next',1]]) {
      el(direction+'-slot').onclick=()=>{
        const index=rows.findIndex(row=>row[0]===spec[key]);
        patch({[key]:rows[(index+rows.length+delta)%rows.length][0]});
      };
    }
  }
  function mountSlots() {
    const type=chassis[spec.machine];
    const target=el('machine-gear');
    el('clone-gear').hidden=!!type;
    target.hidden=!type;
    if(!type) {
      const blocked=['katarn','scout','flight','cold','marine','scuba','desert'].includes(spec.body);
      el('choose-backplate').closest('.select-row').hidden=blocked;
      cycle('weapon','Weapon',equipment.weapon,shortWeapon[spec.weapon]);
      return;
    }
    if(target.dataset.type!==spec.machine) {
      target.dataset.type=spec.machine;
      target.innerHTML='<h2>Equipment</h2>';
      for(const [key,{label:title,rows}] of Object.entries(type.slots)) {
        const row=document.createElement('div');
        row.className='select-row';
        row.innerHTML='<label for="gear-'+key+'">'+esc(title)+'</label><select id="gear-'+key+'"></select>';
        target.append(row);
        const select=el('gear-'+key);
        for(const [value,name] of rows) select.add(new Option(name,value));
        select.onchange=()=>patch({[key]:select.value});
      }
    }
    for(const [key,{rows}] of Object.entries(type.slots)) {
      const select=el('gear-'+key);
      select.value=spec[key];
      select.disabled=rows.length===1;
    }
    const quick=type.quick||Object.keys(type.slots).find(k=>type.slots[k].rows.length>1);
    el('cycler').hidden=!quick;
    if(quick) {
      const {label,rows}=type.slots[quick];
      cycle(quick,label,rows,machineLabel(spec,quick));
    }
  }
  function refresh(updateResults=false) {
    const current=byVariant[id];
    const changed=JSON.stringify(spec)!==JSON.stringify(current.spec);
    identity(current,spec,changed);
    el('selected').textContent=(changed?'Custom · ':'')+current.name;
    el('undo').disabled=!changed;
    el('save').setAttribute('aria-pressed',isSaved());
    el('save').querySelector('span').textContent=isSaved()?'Saved':'Save';
    mountSlots();
    if(!spec.machine) for(const key of Object.keys(slotNames)) {
      const select=el('choose-'+key);
      select.value=spec[key];
      partLink(el('ref-'+key),key,spec[key]);
    }
    for(const [code] of equipment.extras) el('add-'+code).checked=spec.extras.includes(code);
    const extra=spec.machine?[]:handheld[spec.weapon]?.[0].split(' ')||[];
    const count=new Set([...references(id,spec).keys,...extra]).size;
    el('reference').textContent=count?count+' total 3D studies':'Reference review';
    setWearUI();
    if(updateResults)showList();
    else for(const b of list.querySelectorAll('button')) b.setAttribute('aria-pressed',b.dataset.variant===id);
  }
  function set(nextID,nextSpec,fromList=false) {
    if(id===nextID&&JSON.stringify(nextSpec)===JSON.stringify(spec))return;
    const previous=spec.machine;
    const swap=byArmy(byVariant[nextID])!==army;
    if(swap) {
      historyByArmy[army]={id,spec:structuredClone(spec)};
      selectArmy(byArmy(byVariant[nextID]));
    }
    id=nextID;
    spec=nextSpec;
    if(previous!==spec.machine) el('custom').scrollTop=0;
    if(fromList||swap) {
      try {window.history.replaceState(null,'','#'+id);} catch {}
    }
    refresh(swap||fromList&&category.value==='Saved');
    if(swap) list.scrollTop=0;
    change(spec,id);
  }
  function patch(updates) {set(id,spec.machine?cleanMachine(spec,updates):{...spec,...updates});}
  for(const btn of armyButtons) btn.onclick=()=>{
    const next=historyByArmy[btn.dataset.army];
    if(btn.dataset.army!==army) set(next.id,structuredClone(next.spec));
    else open('browse');
  };
  const loadHash=()=>{
    const target=resolveKit(location.hash.slice(1));
    if(target) set(target,configuration(target));
  };
  window.addEventListener('hashchange',loadHash);
  function open(key) {
    tab=key;
    if(key!=='refs')launcher=key;
    const wasClosed=drawer.hidden;
    drawer.hidden=false;
    viewer.classList.add('editing');
    for(const k of ['browse','edit','refs']) el('tab-'+k).setAttribute('aria-pressed',key===k);
    el('library').hidden=key!=='browse';
    el('custom').hidden=key!=='edit';
    el('study-panel').hidden=key!=='refs';
    if(key==='refs')inspect();
    if(key==='browse') {
      showList();
      const active=list.querySelector('[aria-pressed=true]');
      if(active) list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight*.32);
    }
    if(wasClosed) drawerChanged(true);
    el('tab-'+key).focus({preventScroll:true});
  }
  function close() {
    if(drawer.hidden)return;
    drawerChanged(false);
    drawer.hidden=true;
    viewer.classList.remove('editing');
    el(launcher).focus({preventScroll:true});
  }
  for(const key of ['browse','edit']) {
    el(key).onclick=()=>open(key);
    el('tab-'+key).onclick=()=>open(key);
  }
  el('close').onclick=close;
  el('reference').onclick=el('tab-refs').onclick=()=>open('refs');
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&el('formats').hidden&&document.activeElement!==search) close();
  });
  category.onchange=search.oninput=()=>{showList();list.scrollTop=0;};
  el('undo').onclick=()=>set(id,configuration(id));
  el('save').onclick=()=>{
    if(isSaved()) saved=saved.filter(s=>JSON.stringify(s)!==keyOf());
    else saved.unshift({id,spec:structuredClone(spec)});
    try {
      localStorage.setItem(storageKey,JSON.stringify(saved));
      toast(isSaved()?'Added to saved builds':'Removed from saved builds');
    } catch {toast('Saved builds are available for this session');}
    refresh(true);
  };
  for(const [key,name] of Object.entries(slotNames)) {
    const row=document.createElement('div');
    row.className='select-row';
    row.innerHTML='<label for="choose-'+key+'">'+name+'</label><select id="choose-'+key+'"></select>'+
      '<a id="ref-'+key+'" aria-label="'+name+' reference" title="'+name+' reference" rel="noopener noreferrer" target="_blank">'+svg('source')+'</a>';
    el('build').append(row);
    const select=el('choose-'+key);
    for(const [id,title] of equipment[key]) select.add(new Option(title,id));
    select.onchange=()=>patch({[key]:select.value});
  }
  for(const [key,title] of equipment.extras) {
    const row=document.createElement('div');row.className='extra';
    row.innerHTML='<label><input type="checkbox" id="add-'+key+'">'+title+'</label>'+
      '<a aria-label="'+title+' reference" rel="noopener noreferrer" target="_blank">'+svg('source')+'</a>';
    partLink(row.querySelector('a'),'extras',key);
    el('extras').append(row);
    el('add-'+key).onchange=e=>patch({extras:e.target.checked?[...spec.extras,key]:spec.extras.filter(v=>v!==key)});
  }
  el('wear').oninput=e=>{
    spec.wear=Number(e.target.value)/100;
    setWearUI();
    wear(spec.wear);
  };
  el('wear').onchange=()=>refresh();
  refresh();
  loadHash();
  return {state:()=>({id,spec}),close,inspect};
}
