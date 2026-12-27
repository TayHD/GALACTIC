// Field equipment shares the mechanical editor, reference drawer and
// export pipeline. Roles identify the props independently of vehicles.
export function fieldEquipment(define,unit,option) {
  const category='Field equipment';
  const prop={faction:'republic',role:'prop'};
  const lid=option('Lid',['closed','Closed'],['open','Open']);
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
