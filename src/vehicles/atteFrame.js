// Shared stations of the AT-TE in metres. The floor is y=0 and +Z is forward.
// The game drives the walker from the joints that these numbers place.
export const walkerMeters=.0085;
export const u=v=>v/walkerMeters;
export const at=(...p)=>p.map(u);

export const waist=-1.03;                     // center drive
export const axle=[2.62,4.86,waist];
export const corner={
  fore:{sign:1,hip:[1.5,3.95,3.62],knee:[1.93,3.02,2.86],ankle:[2.6,1.52,4.42]},
  aft:{sign:-1,hip:[1.5,3.95,-6.0],knee:[1.93,2.76,-5.32],ankle:[2.6,1.52,-6.86]}
};
export const center={ankle:[4.08,1.9,waist],ram:[1.72,3.12,waist]};
// The driver pivot stays 1.861 m ahead of the origin and the bore 6.384 m
// long from the trunnion. Only the height of the gun changes.
export const cannon={pivot:1.861,trunnion:.663,rise:7.12,bore:6.384};
export const drive=at(...axle);
// Upright outer face of the lifting seat, where a carrier's magnet lands.
export const clampFace=u(axle[0]+.58);
