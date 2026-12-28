// Plain shapes for pieces that are planned but not built, in metres.
// A shape goes out of this file once the piece stands in src.
import * as T from 'three'
import {baseFinish,parts} from '../../src/field/base/kit.js'
const start=()=>{const g=new T.Group(),m={};baseFinish(m);return [g,m,parts(m,{detail:'near'})]}
export const shapes={
 // A ball for scale: {shape:'ball',r:200,y:0}.
 ball({r=1,y=0}) {
  const [g,m]=start(),b=new T.Mesh(new T.SphereGeometry(r*1000,64,40),m.shell);
  b.position.y=y*1000;g.add(b);return g;
 },
};
