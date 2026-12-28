import {rayShield} from './rayShield.js';
import {shieldField} from './shieldField.js';
import {spawnBeacon} from './spawnBeacon.js';
import {gnkStation} from './gnkStation.js';
import {astromech} from './astromech.js';
import {gnkDroid} from './gnkDroid.js';
import {ewebNest} from './ewebNest.js';

// Each row holds the builder and its scale on the turntable.
export const fobProps={
  rayShield:[rayShield,.75],
  shieldField:[shieldField,.2],
  spawnBeacon:[spawnBeacon,.33],
  gnkStation:[gnkStation,.85],
  ewebNest:[ewebNest,.58],
  gnkDroid:[gnkDroid,1.02],
  astromech:[astromech,1.02]
};
