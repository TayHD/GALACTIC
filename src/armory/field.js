// Field equipment shares the mechanical editor, reference drawer and
// export pipeline. Roles identify the props independently of vehicles.
export function fieldEquipment(define,unit,option) {
  const category='Field equipment';
  const prop={faction:'republic',role:'prop'};
  const lid=option('Lid',['closed','Closed'],['open','Open']);
  define('wall',category,'Fieldworks',['Portable','cover'],['Overview','Bracing','Faceplate'],{
    feet:option('Rear supports',['down','Deployed'],['up','Stowed'])
  },(s,i)=>[
    [-.564,.259,0,.64,-.077,3.08,1.82,.322],
    [2.652,.369,.04,.572,-.186,2.949,1.792,.313],
    [-.328,.224,0,.81,.194,1.907,1.231,.216]
  ][i],{...prop,keywords:'Republic deployable barricade barrier battlefield fortification cover shield low wall'});
  unit('wall','Portable cover');

  define('cube',category,'Logistics',['Supply','crate'],['Overview','Lid','Hardware'],{
    lid,handles:option('Handles',['out','Carry'],['in','Stowed']),
    inside:option('Packing',['dividers','Dividers'],['empty','Undivided'])
  },(s,i)=>{
    const open=s.lid==='open';
    return [
      [-.616,open?.574:.28,0,open?1.435:.73,open?-.27:0,2.13,open?3.31:1.866,.24],
      [.624,open?.968:.761,0,1.28,0,2.28,open?2.31:1.57,.22],
      [-.38,.176,.125,1.108,.643,1.41,.785,.121]
    ][i];
  },{...prop,keywords:'Republic Clone Wars storage cube cargo crate box resupply cover logistics'});
  unit('cube','Supply crate');
}
