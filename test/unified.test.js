import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration,variants} from '../src/armory/catalog.js';
import {restoreBuild} from '../src/armory/builds.js';
import {profileFor} from '../src/rig/index.js';

test('the merger retains independent gunship profiles and both sets of store presets',()=>{
  const keys=new Set(variants.map(v=>v.id));
  for(const [a,b] of [['laat','hmp'],['garPallet','pallet'],['garDrum','drum']]){
    assert.ok(keys.has(a)&&keys.has(b));
    const left=configuration(a),right=configuration(b);
    assert.notEqual(profileFor(left).name,profileFor(right).name);
    for(const [id,spec] of [[a,left],[b,right]]) {
      assert.deepEqual(restoreBuild({id,spec}),{id,spec});
    }
  }
});

test('legacy saved configurations resolve to the right set of couplings and tie downs',()=>{
  for(const [id,key,property,value] of [['pallet','garPallet','eyes','up'],['drum','garDrum','ports','free']]) {
    const spec={...configuration(key),[property]:value};
    const loaded=restoreBuild({id,spec:{...spec,machine:id}});
    assert.deepEqual(loaded,{id:key,spec});
  }
});
