import {sepHall} from './hall.js';
import {sepLander} from './lander.js';
import {sepPerch} from './perch.js';
import {sepShield} from './shield.js';
import {sepShuttle} from './shuttle.js';
import {sepCrate,sepHologram} from './stores.js';
import {sepStaps} from './staps.js';
import {sepTower} from './tower.js';

// Each row holds the builder and its scale on the turntable.
export const droidBuildings={
  sepTower:[sepTower,.099],
  sepHall:[sepHall,.062],
  sepPerch:[sepPerch,.099],
  sepShield:[sepShield,.11],
  sepCrate:[sepCrate,.32],
  sepHologram:[sepHologram,.95],
  sepLander:[sepLander,.0055],
  sepShuttle:[sepShuttle,.082],
  sepStaps:[sepStaps,.36]
};
