import {Vector3} from 'three';

export function commandChecks({model,config,find,pos,extent,add,rows}) {
  const sup=config.machine==='superTac';
  const mask=extent(find(sup?'Triocular sensor assembly':'Faceted sensor hood'));
  const shoe=extent(find('Pedal')),floor=shoe.min.y,height=mask.max.y-floor;
  const pin=name=>pos(find(name)).y-floor;
  const width=name=>{
    const [a,b]=model.getObjectsByProperty('name',name);
    return Math.abs(pos(a).x-pos(b).x);
  };
  const chest=extent(find('Command chassis'),o=>['Hinge','Shoulder axle','Abdominal heat sink'].includes(o.name));
  const maskSize=mask.getSize(new Vector3()),shell=chest.getSize(new Vector3());
  const arm=find('Right arm'),elbow=pos(arm.getObjectByName('Forearm'));
  const upper=pos(arm.getObjectByName('Shoulder bearing')).distanceTo(elbow);
  const lower=pos(arm.getObjectByName('Wrist bearing')).distanceTo(elbow);
  const compare=(label,part,target,spread,study=sup?'stPose':'tFront')=>add(label,part,height,target,spread,study);
  if(!sup) {
    // Clarke, sheet 3 at 1600 px, crown y=13 to soles y=886.
    // Sensor x=373–477, shoulder disks x=326–524, hips x=373–477.
    // The profile includes the projecting visor and the two-part sole.
    compare('Hood width',maskSize.x,11.9,.9);
    compare('Hood height',maskSize.y,8.4,.8);
    compare('Hood depth',maskSize.z,14.9,1.2);
    compare('Chest width',shell.x,17.6,1.3);
    compare('Shoulder height',pin('Shoulder bearing'),83.3,1.1);
    compare('Shoulder spacing',width('Shoulder bearing'),22.7,1.2);
    compare('Upper arm',upper,15.4,1.6);
    compare('Forearm',lower,18.6,1.7);
    compare('Hip height',pin('Hip bearing'),57.6,1.3);
    compare('Hip spacing',width('Hip bearing'),11.9,1.3);
    compare('Knee height',pin('Knee bearing'),30.4,1.1);
    compare('Knee spacing',width('Knee bearing'),12.7,1.2);
    compare('Sole length',shoe.max.z-shoe.min.z,16.5,1.6);
  } else {
    // Valim at 1920 px. Crest y=56, soles y=980 and 1004.
    // The raised viewpoint shortens the torso and separates the feet.
    compare('Hood width',maskSize.x,13.1,1.5);
    compare('Hood height',maskSize.y,12.2,1.7);
    compare('Chest width',shell.x,24.4,2);
    compare('Shoulder height',pin('Shoulder bearing'),81.3,2);
    compare('Shoulder spacing',width('Shoulder bearing'),34.7,2.8);
    compare('Upper arm',upper,13.7,1.9);
    compare('Forearm',lower,18.9,2.1);
    compare('Hip height',pin('Hip bearing'),53.7,2.7);
    compare('Hip spacing',width('Hip bearing'),22,2.5);
    // Hasanovic at 1920 px. Crown y=68, soles 953. Knee pins
    // y≈632, ankle pins y≈855. Both pairs are about 170 px apart.
    compare('Knee height',pin('Knee bearing'),36.3,1.8,'stFront');
    compare('Knee spacing',width('Knee bearing'),19.2,1.8,'stFront');
    compare('Ankle height',pin('Pedal'),11.1,1.6,'stFront');
    compare('Ankle spacing',width('Pedal'),19.2,1.7,'stFront');
  }
  if(config.weapon==='pistol') {
    // ForkyForklift at 1000 px. End centers x=88 and 851. Scope x=405
    // to 674, perforated section x=96–255, grip center near 644.
    // Allow for the strong perspective taper toward the muzzle.
    const weapon=find('Command weapon'),basis=weapon.matrixWorld.clone().invert();
    const box=extent(weapon,undefined,basis);
    const length=box.max.x-box.min.x;
    const width=name=>extent(find(name),undefined,basis).getSize(new Vector3()).x;
    const ratio=(label,span,target,spread)=>rows.push({label,value:100*span/length,
      target,spread,unit:'% of weapon length',study:'rgOfficer'});
    ratio('Grip from rear',-box.min.x,27.1,5);
    ratio('Sight tube',width('Sight tube'),35.3,4.3);
    ratio('Vented sleeve',width('Slotted jacket'),20.8,6);
  }
  return {unit:'% of sole-to-crown height',rows};
}
