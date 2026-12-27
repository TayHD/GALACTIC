// One entry per piece of equipment. Open and closed builds share an ID.
export function registerProps(define,unit,option) {
  const group='Battlefield props';
  const studio={vehicle:true,orbitFit:true,reserveControls:true};
  const lid=option('Lid',['closed','Sealed'],['open','Set behind'],['off','Removed']);
  for(const wide of [false,true]) {
    const id=wide?'cargoBox':'supplyCrate';
    const heading=wide?['Cargo','box']:['Supply','crate'];
    define(id,group,wide?'Freight':'Stores',heading,['Overview','Coupling','Top'],{lid},(s,i)=>[
      [wide?-.49:-.66,s.lid==='closed'?.345:.585,0,.74,0,wide?3.4:2.18,2.12,.2],
      [-.246,.15,wide?-.74:0,.74,.726,.967,.806,.124],
      [wide?-.21:-.37,1.238,0,s.lid==='closed'?1.435:1.19,0,wide?3.345:2.017,wide?2.28:1.947,.196]
    ][i],{...studio,keywords:'CIS Separatist supply crate storage cargo box container logistics cover depot'});
    unit(id,wide?'CIS cargo box':'CIS supply crate');
  }
  define('barricade',group,'Field defense',['Blast','barrier'],['Overview','Joint','Braces'],{
    layout:option('Layout',['single','Single panel'],['line','Straight pair'],['corner','Corner']),
    feet:option('Braces',['down','Deployed'],['up','Folded'])
  },(s,i)=>{
    const pair=s.layout!=='single',bend=s.layout==='corner';
    const x=pair?-.74:0,z=pair?.068:0;
    return [
      [bend?.781:-.488,bend?.51:.312,bend?x:0,.222,bend?x:0,pair?3.25:1.84,1.08,.12],
      [.94,.34,x+.697,.217,z-.061,.584,.619,.071],
      [-2.644,.328,x-.294,.141,z-.189,.895,.527,.116]
    ][i];
  },{...studio,keywords:'CIS barricade cover shield wall blast defense defence barrier fortification folding modular'});
  unit('barricade','CIS blast barrier');

  define('ammoBox',group,'Ordnance',['Ammo','box'],['Overview','Tray','Latch'],{
    lid:option('Lid',['open','Open'],['closed','Secured']),
    load:option('Supply',['full','Eight cells'],['half','Four cells'],['empty','Empty tray'])
  },(s,i)=>[
    [-.498,s.lid==='open'?.598:.387,0,s.lid==='open'?.785:.594,-.14,2.43,2.07,.194],
    [-.11,1.19,0,s.lid==='open'?.867:1.1,0,2.038,1.45,.2],
    [.19,.138,.551,.75,.506,.66,.667,.129]
  ][i],{...studio,keywords:'CIS ammunition case supply cell energy cartridge reload ammo box field chest'});
  unit('ammoBox','CIS ammo box');
  define('powerCell',group,'Field supply',['Power','cell'],['Overview','Contacts','Gauge'],{
    cap:option('Insulator',['on','Fitted'],['off','Set beside'])
  },(s,i)=>[
    [-.44,.34,s.cap==='off'?.39:0,.87,0,1.22,2.18,.21],
    [.693,.82,0,1.641,0,1.04,.93,.155],
    [-.214,.161,0,.72,.28,.757,.888,.124]
  ][i],{...studio,keywords:'CIS stores power cell supply energy cartridge ammunition reload battery storage'});
  unit('powerCell','CIS power cell');
  define('drum',group,'Bulk supply',['Supply','drum'],['Overview','Filler','Clamp'],{
    access:option('Access',['closed','Sealed'],['port','Service port'],['open','Cover off'])
  },(s,i)=>[
    [-.533,.398,s.access==='open'?.47:0,.582,0,2.08,1.52,.18],
    [-.467,1.102,s.access==='open'?1.233:0,s.access==='open'?.084:1.196,0,1.205,.785,.13],
    [.156,.214,.044,.77,.6,1.025,.839,.12]
  ][i],{...studio,keywords:'CIS field drum barrel fuel stores canister coolant storage liquid resupply service'});
  unit('drum','CIS supply drum');
  define('pallet',group,'Handling',['Freight','pallet'],['Overview','Tie-down','Forks'],{
    cargo:option('Cargo',['mixed','Crate and drum'],['long','Cargo box'],['drums','Two drums'],
      ['supply','Ammo and drum'],['empty','Bare deck'])
  },(s,i)=>[
    [-.555,s.cargo==='empty'?.738:.391,0,s.cargo==='empty'?.177:.778,0,3.96,1.82,.18],
    [-1.012,.76,-1.451,.194,.498,.755,.556,.071],
    [-1.843,.046,-1.25,.125,0,1.932,.927,.143]
  ][i],{...studio,keywords:'CIS pallet crate supply cargo freight stores ammo drum logistics fork deck stack depot'});
  unit('pallet','CIS freight pallet');
  define('fluidTank',group,'Bulk supply',['Transfer','tank'],['Overview','Outlet','Gauge'],{
    line:option('Service',['sealed','Capped'],['open','Outlet open'],['hose','Drum and hose'])
  },(s,i)=>[
    [s.line==='hose'?-.36:-.769,s.line==='hose'?.445:.34,s.line==='hose'?-.325:0,.54,.02,3.099,1.89,.156],
    s.line==='hose'?[-.321,.425,-1.136,.565,.384,1.31,.892,.126]:
      [-1.321,.252,-.88,.499,.08,1.31,1.02,.154],
    [-.27,.148,0,.578,.437,1.041,.782,.114]
  ][i],{...studio,keywords:'CIS supply field liquid transfer tank cylinder fuel reservoir coolant valve vessel storage hose drum service bulk'});
  unit('fluidTank','CIS transfer tank');
  define('charger',group,'Field power',['Field','charger'],['Overview','Contacts','Rear'],{
    load:option('Bays',['full','Two cells'],['service','Cell tipped'],['one','One cell'],['empty','Empty'])
  },(s,i)=>[
    [-.565,.292,0,.93,0,2.19,2.28,.187],
    [-.325,-.122,-.383,1.144,.274,.975,.68,.122],
    [-2.654,.278,0,.93,-.16,1.907,2.28,.187]
  ][i],{...studio,keywords:'CIS charge station field supply power battery charger cell ammunition stores'});
  unit('charger','CIS field charger');
}
