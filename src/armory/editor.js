import {chassis,byArmy,settings,machineLabel,machineDescription,validMachine,cleanMachine} from './machines.js';
import {variants,byVariant,configuration,equipment,categories,finishOptions,colors,ranks,officerColors} from './catalog.js';
import {referenceURL} from './sources.js';
import {badge} from './insignia.js';

const el=id=>document.getElementById(id);
const svg=name=>'<svg><use href="#'+name+'"/></svg>';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const slotNames={base:'Armor finish',pattern:'Markings',helmet:'Helmet',body:'Armor',weapon:'Weapon',optic:'Headgear',shoulder:'Shoulders',waist:'Waist',pack:'Backpack'};
const label=(slot,key)=>equipment[slot].find(entry=>entry[0]===key)?.[1];
const STORAGE='republic-armory-v1';
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const shortWeapon={rifle:'DC-15A',carbine:'DC-15S',rotary:'Z-6',pistols:'Dual DC-17',dc17m:'DC-17m',westar:'WESTAR-M5',rps6:'RPS-6',unarmed:'Unarmed'};

function identity(variant,spec,custom) {
  const type=chassis[spec.machine];
  el('ranks').hidden=!!type;
  el('cycler').hidden=!type;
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
  if(variant.category==='Units'&&variant.name.includes(' · ')) lines=variant.name.split(' · ');
  if(lines.length===1) lines.push('trooper');
  const words=[lines[0],lines.slice(1).join(' ')];
  const widest=Math.max(...words.map(k=>k.length));
  const h1=document.querySelector('h1');
  h1.innerHTML=words.map(esc).join('<br>');
  h1.style.setProperty('--type-scale',Math.min(1,7.45/widest));
  el('series').textContent=custom?'Custom build':prefix;
  const rank=officerColors.map(s=>colors[s]).indexOf(spec.color);
  const classic=['plain','rank'].includes(spec.pattern);
  el('swatch-label').textContent=classic?'Rank':'Markings';
  el('rank-name').textContent=classic&&rank!==-1?ranks[rank]:label('pattern',spec.pattern);
  el('swatches').querySelectorAll('button').forEach((button,i)=>{
    button.setAttribute('aria-pressed',spec.color===colors[officerColors[i]]);
    const title=classic?ranks[i]:officerColors[i][0].toUpperCase()+officerColors[i].slice(1);
    button.setAttribute('aria-label',title);
    button.dataset.tip=title;
  });
}

export function armory({change,wear,drawerChanged,toast}) {
  const drawer=el('drawer'),viewer=el('viewer');
  const category=el('category'), search=el('search-input'), list=el('list');
  let id='p1',spec=configuration(id),tab='browse',saved=[],army='republic',lastList;
  const historyByArmy={republic:{id:'p1',spec:configuration('p1')},cis:{id:'b1',spec:configuration('b1')}};
  const armyButtons=[...document.querySelectorAll('[data-army]')];
  const keyOf=()=>JSON.stringify({id,spec});
  try {
    saved=JSON.parse(localStorage.getItem(STORAGE)||'[]').filter(record=>{
      if(!byVariant[record.id] || !record.spec || !Array.isArray(record.spec.extras)) return false;
      if(!/^#[a-f0-9]{6}$/i.test(record.spec.color)) return false;
      if(record.spec.machine!==byVariant[record.id].spec.machine) return false;
      if(record.spec.machine) return validMachine(record.spec);
      return Object.entries(equipment).every(([key,choices])=>
        key==='extras'||choices.some(([v])=>v===record.spec[key]));
    });
  } catch {saved=[];}
  const isSaved=()=>saved.some(s=>JSON.stringify(s)===keyOf());
  function selectArmy(next) {
    army=next;
    const models=variants.filter(v=>byArmy(v)===army);
    el('count').textContent=models.length;
    const groups=new Set(models.map(v=>v.category));
    category.replaceChildren();
    for(const key of ['All',...categories.filter(c=>groups.has(c)),'Saved']) category.add(new Option(key,key));
    search.value='';
    search.placeholder=army==='cis'?'Find a droid or vehicle…':'Find a unit…';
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
        ...(type?Object.keys(type.slots).map(k=>machineLabel(s,k)):[]),label('pattern',s.pattern),label('body',s.body),...s.extras,s.pack,
        s.helmet==='p1'?'phase 1':'',s.helmet==='p2'?'phase 2':'',s.helmet==='arf'?'advanced recon force':'',
        group==='ARC'?'advanced recon commando':'',group==='Commandos'?'clone commando RC':'',
        s.pattern==='shock'?'shock trooper':'',s.helmet==='scout'?'scout biker':''];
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
  function mountSlots() {
    const type=chassis[spec.machine];
    const target=el('machine-gear');
    el('clone-gear').hidden=!!type;
    target.hidden=!type;
    if(!type) return;
    if(target.dataset.type!==spec.machine) {
      target.dataset.type=spec.machine;
      target.innerHTML='<h2>Equipment</h2>';
      for(const [key,{label:title,rows}] of Object.entries(type.slots)) {
        const row=document.createElement('div');
        row.className='select-row';
        row.innerHTML='<label for="gear-'+key+'">'+esc(title)+'</label><select id="gear-'+key+'"></select>'+
          '<a id="gear-ref-'+key+'" aria-label="'+title+' reference" title="'+title+' reference" rel="noopener noreferrer" target="_blank">'+svg('source')+'</a>';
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
      el('gear-ref-'+key).href=referenceURL(rows.find(([v])=>v===spec[key])[2]);
    }
    const quick=type.quick||Object.keys(type.slots).find(k=>type.slots[k].rows.length>1);
    el('cycler').hidden=!quick;
    if(quick) {
      const {label,rows}=type.slots[quick];
      el('cycle-label').textContent=label;
      el('cycle-value').textContent=machineLabel(spec,quick);
      for(const [direction,delta] of [['prev',-1],['next',1]]) {
        el(direction+'-slot').onclick=()=>{
          const index=rows.findIndex(row=>row[0]===spec[quick]);
          patch({[quick]:rows[(index+rows.length+delta)%rows.length][0]});
        };
      }
    }
  }
  function refresh(updateResults=false) {
    const current=byVariant[id];
    const changed=JSON.stringify(spec)!==JSON.stringify(current.spec);
    identity(current,spec,changed);
    el('selected').textContent=(changed?'Custom · ':'')+current.name;
    el('reference').href=referenceURL(current.source);
    el('undo').disabled=!changed;
    el('save').setAttribute('aria-pressed',isSaved());
    el('save').querySelector('span').textContent=isSaved()?'Saved':'Save';
    mountSlots();
    if(!spec.machine) for(const key of Object.keys(slotNames)) {
      const select=el('choose-'+key);
      select.value=spec[key];
      const source=(key==='base'?finishOptions:equipment[key]).find(([v])=>spec[key]===v)?.at(-1);
      el('ref-'+key).href=referenceURL(source);
    }
    for(const [code] of equipment.extras) el('add-'+code).checked=spec.extras.includes(code);
    for(const sample of el('samples').querySelectorAll('button'))
      sample.setAttribute('aria-pressed',sample.dataset.color===spec.color);
    el('tint').value=spec.color;
    el('reference').textContent=changed?'Base reference ':'View reference ';
    el('reference').insertAdjacentHTML('beforeend',svg('source'));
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
    const target=location.hash.slice(1);
    if(Object.hasOwn(byVariant,target)) set(target,configuration(target));
  };
  window.addEventListener('hashchange',loadHash);
  function tint(color) {
    if(['plain','rank'].includes(spec.pattern))
      patch({color,pattern:color===colors.white?'plain':'rank'});
    else patch({color});
  }
  function open(key) {
    tab=key;
    const wasClosed=drawer.hidden;
    drawer.hidden=false;
    viewer.classList.add('editing');
    for(const k of ['browse','edit']) el('tab-'+k).setAttribute('aria-pressed',key===k);
    el('library').hidden=key!=='browse';
    el('custom').hidden=key!=='edit';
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
    el(tab).focus({preventScroll:true});
  }
  for(const key of ['browse','edit']) {
    el(key).onclick=()=>open(key);
    el('tab-'+key).onclick=()=>open(key);
  }
  el('close').onclick=close;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&el('formats').hidden&&document.activeElement!==search) close();
  });
  category.onchange=search.oninput=()=>{showList();list.scrollTop=0;};
  el('undo').onclick=()=>set(id,configuration(id));
  el('save').onclick=()=>{
    if(isSaved()) saved=saved.filter(s=>JSON.stringify(s)!==keyOf());
    else saved.unshift({id,spec:structuredClone(spec)});
    try {
      localStorage.setItem(STORAGE,JSON.stringify(saved));
      toast(isSaved()?'Added to saved builds':'Removed from saved builds');
    } catch {toast('Saved builds are available for this session');}
    refresh(true);
  };
  for(const [key,name] of Object.entries(slotNames)) {
    const row=document.createElement('div');
    row.className='select-row';
    row.innerHTML='<label for="choose-'+key+'">'+name+'</label><select id="choose-'+key+'"></select>'+
      '<a id="ref-'+key+'" aria-label="'+name+' reference" title="'+name+' reference" rel="noopener noreferrer" target="_blank">'+svg('source')+'</a>';
    el(['pattern','base'].includes(key)?'paint':'build').append(row);
    const select=el('choose-'+key);
    for(const [id,title] of (key==='base'?finishOptions:equipment[key])) select.add(new Option(title,id));
    select.onchange=()=>{
      const value=select.value;
      let color=spec.color;
      if(key==='pattern'&&value!=='plain') color=variants.find(v=>v.spec.pattern===value)?.spec.color||color;
      if(key==='pattern'&&value==='plain') color=colors.white;
      patch({[key]:value,color});
    };
  }
  for(const [key,title,ref] of equipment.extras) {
    const row=document.createElement('div');row.className='extra';
    row.innerHTML='<label><input type="checkbox" id="add-'+key+'">'+title+'</label>'+
      '<a href="'+referenceURL(ref)+'" aria-label="'+title+' reference" title="'+title+' reference" rel="noopener noreferrer" target="_blank">'+svg('source')+'</a>';
    el('extras').append(row);
    el('add-'+key).onchange=e=>patch({extras:e.target.checked?[...spec.extras,key]:spec.extras.filter(v=>v!==key)});
  }
  for(const name of officerColors) {
    const b=document.createElement('button');
    b.style.setProperty('--swatch',colors[name]);
    b.onclick=()=>tint(colors[name]);
    el('swatches').append(b);
  }
  for(const name of ['white','blue','red','gold','green','orange','purple','charcoal']) {
    const button=document.createElement('button');
    button.style.setProperty('--swatch',colors[name]);
    button.dataset.color=colors[name];
    button.setAttribute('aria-label',name+' markings');
    button.onclick=()=>tint(colors[name]);
    el('samples').append(button);
  }
  el('tint').onchange=e=>tint(e.target.value);
  el('wear').oninput=e=>{
    spec.wear=Number(e.target.value)/100;
    setWearUI();
    wear(spec.wear);
  };
  el('wear').onchange=()=>refresh();
  refresh();
  loadHash();
  return {state:()=>({id,spec}),close};
}
