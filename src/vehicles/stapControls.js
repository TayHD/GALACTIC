import {Quaternion} from 'three';
import {V} from '../model/geometry.js';

// Shared contact frames. Removing the rider leaves all controls in place.
export const pedalPitch=-.738;
export const pedalCenter=s=>[149*s,498,-193];
export const gripCenter=s=>[177*s,1014,-347];
export const gripAxis=s=>new Quaternion().setFromUnitVectors(V(1,0,0),V(1,-s*.611,-s*.627).normalize());
export const cowlPitch=bearing=>bearing==='up'?-.144:0;
