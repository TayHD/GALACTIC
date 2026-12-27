// Coordinates are local to each parent and in millimetres, before the
// studio scale is applied. A payload instance keeps its own rigid and
// flexible joints. A local pose map limits which controls reach it.
export const deckHeight=202;
function store(name,kind,x,y,z,yaw,options,poses={}) {
  return {name,kind,p:[x,y,z],yaw,options,poses};
}

export function placements(c) {
  if(c.machine==='garPallet'){
    const y=deckHeight;
    const pack=(kind,x,z,angle,options,i)=>store('load_'+(kind==='garDrum'?'drum':kind)+'_'+(i+1),kind,x,y,z,angle,options);
    if(c.load==='crates'){
      return [-1,1].flatMap((z,j)=>[-1,1].map((x,i)=>
        pack('cube',x*410,z*410,z>0?0:Math.PI,
          {lid:'closed',handles:'in',inside:'dividers'},2*j+i)));
    }
    if(c.load==='cases'){
      return [-1,1].map((z,i)=>pack('cargo',0,z*388,z>0?0:Math.PI,
        {lid:'closed',bins:'divided'},i));
    }
    if(c.load==='fluids'){
      return [
        ...[-1,0,1].flatMap((x,i)=>[-1,1].map((j,k)=>
          pack('garDrum',x*538,j*281-224,j<0?Math.PI:0,{cap:'seat',ports:'lock'},2*i+k))),
        ...[-1,0,1].map((x,i)=>pack('water',x*513,563,0,{plug:'seat',rings:'down'},i))
      ];
    }
  }
  return [];
}
