import {at,u} from './atteFrame.js';

// Stations of the AV-7 in metres. The floor is y=0 and the gun points to +Z.
// The studies fix the ratios. A length of 12 m is a working scale.
export const gun={yaw:[0,3.36,0],pitch:[0,3.86,-.35],bore:4.06,muzzle:7.2,recoil:.7,seat:[.98,3.3,-1.3]};
export const drum={center:1.92,rib:1.42,rim:1.65,inner:1.16,outer:1.7};
// A leg lies in one upright plane. Points are [distance from the center, y].
export const leg={yaw:.745,root:1.5,knee:[4.35,1.5],ankle:[5.62,.72],out:[6.5,0],back:[5.12,0]};
export {at,u};
