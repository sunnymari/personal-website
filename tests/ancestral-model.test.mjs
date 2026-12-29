import test from 'node:test';
import assert from 'node:assert/strict';
import { dates, facts, core, patterns, reduction, daysBetween, calendarAge, ratio, coreRatio, patternNotes, joyNotes, midiHz } from '../src/ancestral-model.js';

const get = id => patterns.find(p => p.id === id);
test('both birth dates reduce to 6 and death date to 9', () => {
  assert.deepEqual(core.map(p => p.steps), [[24,6],[15,6],[18,9]]);
  assert.deepEqual(core.map(p => p.root), [6,6,9]);
});
test('master-number intermediate values remain visible', () => {
  assert.deepEqual(reduction(92).steps, [11,2]);
  assert.deepEqual(reduction(29).steps, [11,2]);
  assert.deepEqual(reduction(11).steps, [2]);
  assert.deepEqual(reduction(33).steps, [6]);
});
test('calendar chronology and age are reproducible', () => {
  assert.deepEqual(facts.grandfatherAge, { years:92,days:19 });
  assert.deepEqual(facts.artistAge, { years:26,days:24 });
  assert.equal(facts.weekday, 'Wednesday');
  assert.equal(facts.birthdayGap, 24);
  assert.equal(facts.arrivalGap, 1);
  assert.equal(facts.solsticeGap, 2);
  assert.equal(facts.ageHorizon, 7);
  assert.equal(daysBetween('2024-02-28','2024-03-01'),2);
  assert.deepEqual(calendarAge('2000-11-29','2026-11-28'),{years:25,days:364});
});
test('personal years, clock motif, and ratio', () => {
  assert.deepEqual(get('year-2026').steps,[23,5]);
  assert.deepEqual(get('year-2027').steps,[24,6]);
  assert.deepEqual(get('clock').steps,[17,8]);
  assert.deepEqual(coreRatio,[2,3]);
  assert.deepEqual(ratio(7,9),[7,9]);
});
test('sonification encodes all digits and reduction steps on D major', () => {
  const notes = patternNotes(get('grand-birth'));
  assert.equal(notes.length,11);
  assert.equal(notes.at(-1).digit,6);
  assert.equal(midiHz(69),440);
  assert.equal(joyNotes.reduce((s,n)=>s+n.beats,0),32);
  assert.equal(joyNotes[0].midi,66);
  assert.equal(joyNotes.at(-1).midi,62);
});
