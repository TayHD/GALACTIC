import {baseTower} from './tower.js';
import {baseDomes} from './domes.js';
import {baseBarracks} from './barracks.js';
import {baseArch} from './arch.js';
import {baseLamp,baseLightFrame,baseWall} from './street.js';

// Each row holds the builder and its scale on the turntable.
export const baseBuildings={
  baseTower:[baseTower,.11],
  baseDomes:[baseDomes,.048],
  baseBarracks:[baseBarracks,.05],
  baseArch:[baseArch,.095],
  baseLamp:[baseLamp,.21],
  baseWall:[baseWall,.3],
  baseLightFrame:[baseLightFrame,.064]
};
