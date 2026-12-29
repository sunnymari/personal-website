import test from 'node:test';
import assert from 'node:assert/strict';

class Node {
  constructor() { this.children=[]; this.attrs={}; this.listeners={}; this.value=''; this.hidden=true; this.disabled=false; this.textContent=''; }
  append(child) { this.children.push(child); }
  addEventListener(name, fn) { this.listeners[name]=fn; }
  fire(name) { return this.listeners[name]?.(); }
}
const makeCtx=()=>new Proxy({}, { get(target,key) {
  if(key==='createRadialGradient') return ()=>({addColorStop(){}});
  return target[key] || (()=>{});
}});
const root=new Node();
const nodes=new Map();
root.querySelector=key=> {
  if (!nodes.has(key)) nodes.set(key,new Node());
  return nodes.get(key);
};
const canvas=root.querySelector('canvas');
canvas.getContext=makeCtx;
canvas.getBoundingClientRect=()=>({width:400});
globalThis.document={querySelector:()=>root,createElement:()=>new Node()};
const scheduled=[];
class Audio {
  currentTime=10;
  destination={};
  resume(){return Promise.resolve();}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}
  createOscillator(){const osc={frequency:{value:0},connect(){},disconnect(){},start(t){scheduled.push({frequency:this.frequency.value,t})},stop(){}};return osc;}
  close(){return Promise.resolve();}
}
globalThis.window={devicePixelRatio:1,AudioContext:Audio,addEventListener(){}};
globalThis.ResizeObserver=class {observe(){}};
globalThis.requestAnimationFrame=()=>1;
globalThis.cancelAnimationFrame=()=>{};
await import('../src/ancestral-art.js');

test('mount exposes calculated patterns and a rendered stage',()=>{
 const select=root.querySelector('#ancestral-pattern');
 assert.equal(select.children.reduce((n,g)=>n+g.children.length,0),23);
 assert.equal(root.querySelector('[data-ledger]').children.length,23);
 assert.match(root.querySelector('[data-equation]').textContent,/24 → 6$/);
 assert.equal(canvas.width,400);
});
test('selecting another input recalculates equation; controls schedule both audio modes',async()=>{
 const select=root.querySelector('#ancestral-pattern');
 select.value='death'; select.fire('change');
 assert.match(root.querySelector('[data-equation]').textContent,/18 → 9$/);
 await root.querySelector('[data-play-pattern]').fire('click');
 assert.equal(scheduled.length,11);
 assert.match(root.querySelector('[data-status]').textContent,/Playing the selected/);
 root.querySelector('[data-stop]').fire('click');
 assert.equal(root.querySelector('[data-stop]').disabled,true);
 scheduled.length=0;
 await root.querySelector('[data-play-joy]').fire('click');
 assert.equal(scheduled.length,62);
 assert.match(root.querySelector('[data-status]').textContent,/Playing Ode to Joy/);
 root.querySelector('[data-stop]').fire('click');
 assert.equal(root.querySelector('[data-status]').textContent,'Sound stopped.');
});
