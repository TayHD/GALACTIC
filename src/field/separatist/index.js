import {sepHall} from './hall.js';
import {sepPerch} from './perch.js';
import {sepShield} from './shield.js';
import {sepTower} from './tower.js';

// Each row holds the builder and its scale on the turntable.
export const droidBuildings={
  sepTower:[sepTower,.099],
  sepHall:[sepHall,.083],
  sepPerch:[sepPerch,.099],
  sepShield:[sepShield,.11]
};
