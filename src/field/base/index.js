import {baseTower} from './tower.js';
import {baseDomes} from './domes.js';
import {baseBarracks} from './barracks.js';
import {baseArch} from './arch.js';
import {baseComms,baseDock,baseGenerator,basePallet} from './works.js';
import {baseBowser,baseHut,basePad} from './yard.js';
import {baseLamp,baseLightFrame,baseWall} from './street.js';

// Each row holds the builder and its scale on the turntable.
export const baseBuildings={
  baseTower:[baseTower,.11],
  baseDomes:[baseDomes,.048],
  baseBarracks:[baseBarracks,.05],
  baseArch:[baseArch,.079],
  baseLamp:[baseLamp,.21],
  baseWall:[baseWall,.3],
  baseLightFrame:[baseLightFrame,.064],
  basePad:[basePad,.088],
  baseHut:[baseHut,.11],
  baseBowser:[baseBowser,.27],
  baseComms:[baseComms,.18],
  baseGenerator:[baseGenerator,.26],
  baseDock:[baseDock,.19],
  basePallet:[basePallet,.55]
};
