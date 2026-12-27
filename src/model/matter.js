// What a part is made of. Every material resolves to one of these types,
// in the viewer, in the atlas bake and in a game that reads the ids.
// Tag a material with `userData.matter='rubber'` to choose one. Without a
// tag the type follows from the flags, the name and the metallic value.
//
// The ids are stored in shipped vertex data. Add to the end, never reorder.
export const MATTER=['auto','armor','paint','alloy','steel','cast','rubber','cloth','leather','glass','lamp','recess','bronze'];
export const matterId=Object.fromEntries(MATTER.map((name,i)=>[name,i]));

// rough: the range the authored roughness is moved into. metal: the metallic
// response, which is 0 or 1 for a clean surface. floor: the darkest linear
// reflectance a bare metal may have, so a black bearing still mirrors.
// lift: how far the colour moves to that of clean stock.
const RESPONSE={
  armor:  {rough:[.30,.44],metal:0},
  paint:  {rough:[.40,.60],metal:0},
  alloy:  {rough:[.24,.40],metal:1,floor:.30,lift:.22},
  steel:  {rough:[.30,.46],metal:1,floor:.105,lift:.05},
  cast:   {rough:[.56,.72],metal:.55,floor:.05},
  rubber: {rough:[.80,.92],metal:0},
  cloth:  {rough:[.88,1],metal:0},
  leather:{rough:[.58,.72],metal:0},
  glass:  {metal:0},
  lamp:   {},
  recess: {rough:[.80,.92],metal:0},
  bronze: {rough:[.28,.42],metal:1,floor:.12},
};

const names=[
  [/visor|optics|glass|lens|sensor|transparen|quartz/i,'glass'],
  [/recesses|grooves/i,'recess'],
  [/ceramic$|inlay|accessory shell/i,'armor'],
  [/rubber|seals|tread|tire|gasket|stock$/i,'rubber'],
  [/leather|glove|boot welt|padded|strap/i,'leather'],
  [/fabric|canvas|webbing|cloth|twill|linen|suit|edging$|braid|thread/i,'cloth'],
  [/bronz|brass|copper|oxidized fitting|sleeve ribs|exchanger/i,'bronze'],
  [/rod|brushed|nickel|silver/i,'alloy'],
  [/bearing|carbon|gunmetal|blaster steel|graphite$/i,'steel'],
  [/underlayer|anti-slip|non-slip|liner|backing/i,'cast'],
];

export function matterOf(mat) {
  const {matter,armor,enamel,cloth,film,projector,chitin}=mat.userData;
  if(matter) {
    if(!(matter in RESPONSE))throw new Error('Unknown material type '+matter);
    return matter;
  }
  if(mat.emissiveIntensity>0&&mat.emissive&&Math.max(mat.emissive.r,mat.emissive.g,mat.emissive.b)>.02)return 'lamp';
  if(film||projector||chitin)return 'auto';
  for(const [pattern,type] of names)if(pattern.test(mat.name))return type;
  if(armor)return 'armor';
  if(enamel)return 'paint';
  if(cloth)return 'cloth';
  // Droid shells share names. The authored metallic value separates the
  // bare casting of a B2 from the painted hull of a tank.
  return mat.metalness>=.6?'alloy':'paint';
}

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

/** The clean response of a material: linear colour, roughness, metallic. */
export function response(mat) {
  const type=matterOf(mat),r=RESPONSE[type];
  const color=mat.color.clone();
  if(!r)return {type,id:0,color,roughness:mat.roughness,metalness:mat.metalness};
  if(r.floor) {
    const light=color.r*.3+color.g*.6+color.b*.1;
    if(light<r.floor) {
      // Raise toward neutral stock. Scaling alone would tint black steel.
      const need=(r.floor-light)/(.56-light);
      color.r+=(.57-color.r)*need; color.g+=(.56-color.g)*need; color.b+=(.55-color.b)*need;
    }
    if(r.lift) {
      color.r+=(.60-color.r)*r.lift; color.g+=(.595-color.g)*r.lift; color.b+=(.58-color.b)*r.lift;
    }
  }
  // Keep the order of the authored values inside the range of the type.
  const roughness=r.rough?r.rough[0]+(r.rough[1]-r.rough[0])*clamp((mat.roughness-.2)/.6,0,1):mat.roughness;
  return {type,id:matterId[type],color,roughness,metalness:r.metal??mat.metalness};
}

// Shallow joints and fasteners are modelled as thin dark tubes and buttons.
// They belong to the plate below them. A game can shade them as relief in
// that plate, and leave them out where they are smaller than a pixel.
const dark=/underlayer|recesses|carbon|bearing|seals|graphite|grooves/i;
export function reliefOf(o) {
  if(o.userData.relief!==undefined)return o.userData.relief;
  if(!dark.test(o.material.name))return null;
  const {type,parameters:p}=o.geometry;
  if(type==='TubeGeometry')return p.radius<=2.7?'seam':null;
  if(type==='CylinderGeometry')return Math.max(p.radiusTop,p.radiusBottom)<=6&&p.height<=9?'stud':null;
  return null;
}

// Where wear comes from, read from the names of a part and its assemblies.
// soot: hot gas and carbon. scuff: boots, hands, hinges and ground contact.
// The nearest name that says something decides. `userData.cause` overrides.
const causes=[
  [/muzzle|\bbarrel|laser barrel|slotted jacket|long cannon|heavy laser$|light blaster|cheek blaster|chin cannon|tail cannon|wing gun|rear gun|twin blaster|paired wrist|weapon spar/i,{soot:1,tip:true}],
  // A Vulture walks on the ends of its wing blades.
  [/blade shell/i,{scuff:1,tip:true}],
  [/exhaust|heat exchanger|heat sink|radiator bank|bay radiator|launch chamber/i,{soot:.75}],
  [/cooling vane|cooling block|louver|louvre|\bvent|distributor/i,{soot:.34}],
  [/boot|foot|pedal|toe cap|wedge toe|and toe|sole|cleat|\bpad\b|center pad|front pad|hind pad|talon|skid|digit|instep/i,{scuff:1}],
  [/hatch|latch|door pull|hand grip|holdfast|tie-down|ramp|threshold|door stop|hinge|\blid\b|catch|recovery eye|crown rail|access p|\btrigger|drum shoe/i,{scuff:.8}],
  [/deck tread|forward leaf|aft leaf|door guide|runner$|pilot cover/i,{scuff:.5}],
  [/knee|elbow|greave|shin|lower leg|forearm|dorsal glove|finger/i,{scuff:.62}],
  [/pauldron|shoulder bell|shoulder shield|shoulder cap|utility case|belt/i,{scuff:.4}],
];
export function causeOf(o,root=null) {
  for(let a=o;a&&a!==root;a=a.parent) {
    if(a.userData.cause!==undefined)return a.userData.cause;
    // A mesh carries the name of its material, which says nothing here.
    if(!a.name||a.isMesh)continue;
    for(const [pattern,cause] of causes)if(pattern.test(a.name))return {...cause,group:a.id};
  }
  return null;
}
