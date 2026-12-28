import {Vector3} from 'three';

// Pixel spans were read from 480 x 400 captures of each public 3D viewer.
// The cameras have mild perspective, so tolerances cover several pixels.
// Only the intact, open equipment is comparable with the studies.
const intact=c=>c.state==='work';

function rayShield({one,size,parts,scale,rows},c) {
  const unit='% of crown width';
  rows.push({label:'Petals',value:parts('Petal leaf').length,target:5,spread:0,study:'rayCanister',unit:'petals'});
  if(!intact(c)||c.legs!=='deploy')return {unit,rows};
  const crown=one('Crown'),check=scale(crown.max.x-crown.min.x,60,'rayCanister',unit);
  check('Cage height',crown.min.y-one('Base drum').max.y,60,5);
  check('Cage width',size('Core cage').x,48,5);
  check('Petal reach',one('Petal leaf').max.z,107,7);
  check('Petal width',one('Petal leaf').getSize(new Vector3()).x,42,5);
  return {unit,rows};
}

function shieldField({box,size,rows},c) {
  const unit='% of radius';
  if(intact(c)&&c.shape==='dome'){
    const r=size('Ray field').x/2;
    rows.push({label:'Crown of dome',value:100*box('Ray field').max.y/r,target:100,spread:2,study:'fieldSphere',unit});
  }
  return {unit,rows};
}

function spawnBeacon({size,parts,scale,rows},c) {
  const unit='% of base width';
  if(!intact(c))return {unit,rows};
  rows.push({label:'Folding legs',value:parts('Leg').length,target:4,spread:0,study:'beaconWalker',unit:'legs'});
  const check=scale(size('Beacon base').x,67,'beaconCage',unit);
  check('Cage width',size('Column rail').x,50,6);
  check('Screen width',size('Console screen').x,36,5);
  if(c.mast==='raise'&&c.signal==='on'){
    const beam=size('Rally projection');
    scale(beam.y,150,'beaconPost','% of projection height')('Projection width',beam.x,82,8);
  }
  return {unit,rows};
}

function gnkStation({one,box,size,pos,scale,rows},c) {
  const unit='% of droid height';
  if(!intact(c))return {unit,rows};
  const top=one('Droid roof').max.y,floor=box('Droid foot').min.y,h=top-floor;
  const band=box('Droid band'),hull=one('Droid lower hull');
  const front=scale(h,340,'gonkBlue',unit),field=scale(h,320,'gonkField',unit);
  front('Band height',(band.min.y+band.max.y)/2-floor,198,11);
  front('Band width',size('Droid band').x,197,14);
  front('Hull clearance',hull.min.y-floor,65,12);
  field('Band height, second study',(band.min.y+band.max.y)/2-floor,194,11);
  field('Band width, second study',size('Droid band').x,174,12);
  field('Roof width',size('Droid roof').x,133,10);
  field('Hull clearance, second study',hull.min.y-floor,70,10);
  return {unit,rows};
}

function ewebNest({one,box,size,pos,scale,rows,parts},c) {
  const unit='% of gun length';
  if(!intact(c))return {unit,rows};
  const barrel=one('Barrel recoil'),grips=box('Grip socket'),length=barrel.max.z-grips.min.z;
  const check=scale(length,270,'ewebGar',unit);
  check('Bore above ground',pos('Gun elevation').y,133,14);
  check('Muzzle to yoke',barrel.max.z-box('Yoke cheek').max.z,140,12);
  check('Receiver length',one('Receiver casing').getSize(new Vector3()).z,63,9);
  check('Receiver height',one('Receiver casing').getSize(new Vector3()).y,54,6);
  check('Yoke height',one('Yoke cheek').getSize(new Vector3()).y,75,9);
  check('Leg spread',size('Gun foot').x,180,15);
  rows.push({label:'Folding legs',value:parts('Gun leg').length,target:4,spread:0,study:'powerForm',unit:'legs'});
  return {unit,rows};
}

function astromech({one,box,size,parts,scale,rows},c) {
  const unit='% of droid height';
  rows.push({label:'Feet',value:parts('Droid foot shell').length,target:3,spread:0,study:'astroLean',unit:'feet'});
  if(c.stance!=='stand')return {unit,rows};
  const top=one('Dome shell').max.y,check=scale(top,385,'astroClean',unit);
  check('Barrel width',size('Droid barrel').x,150,16);
  check('Shoulder width',size('Shoulder casting').x,232,14);
  check('Dome height',top-box('Droid barrel').max.y,91,8);
  check('Top of shoulders',box('Shoulder casting').max.y,287,10);
  check('Skirt clearance',box('Droid barrel').min.y-box('Droid foot shell').min.y,85,18);
  return {unit,rows};
}

export const fobChecks={astromech,gnkDroid:(parts,c)=>gnkStation(parts,{...c,state:'work'}),rayShield,shieldField,spawnBeacon,gnkStation,ewebNest};
