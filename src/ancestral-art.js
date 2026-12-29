import { core, coreRatio, facts, meanings, patterns, noteNames, patternNotes, joyNotes, midiHz } from './ancestral-model.js';

const section = document.querySelector('#ancestral-algorithm');
if (section) mount(section);

function mount(root) {
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const select = root.querySelector('#ancestral-pattern');
  const equation = root.querySelector('[data-equation]');
  const notes = root.querySelector('[data-notes]');
  const status = root.querySelector('[data-status]');
  const play = root.querySelector('[data-play-pattern]');
  const joy = root.querySelector('[data-play-joy]');
  const stop = root.querySelector('[data-stop]');
  let selected = core[0];
  let audio;
  let run = 0;
  let animation = 0;
  let voices = [];
  let activeDigit = -1;
  let highlight = -1;

  for (const group of ['Grandfather', 'Marissa', 'Calendar and motifs']) {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group;
    for (const item of patterns.filter(p => p.group === group)) {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.label;
      optgroup.append(option);
    }
    select.append(optgroup);
  }

  const ledger = root.querySelector('[data-ledger]');
  for (const pattern of patterns) {
    const row = document.createElement('tr');
    for (const value of [pattern.group + ' · ' + pattern.label.replace(/^Grandfather · |^Marissa · /, ''), String(pattern.source), pattern.steps.join(' → ')]) {
      const td = document.createElement('td');
      td.textContent = value;
      row.append(td);
    }
    ledger.append(row);
  }
  const legend = root.querySelector('[data-meanings]');
  meanings.forEach((meaning, i) => {
    const li = document.createElement('li');
    li.textContent = `${i+1} — ${meaning}`;
    legend.append(li);
  });
  root.querySelector('[data-lifespan]').textContent = facts.lifespanDays.toLocaleString('en-US') + ' calendar days';
  root.querySelector('[data-ratio]').textContent = coreRatio.join(' : ');
  select.value = selected.id;

  function update() {
    const source = selected.digits.join(' + ');
    equation.textContent = source + ' = ' + selected.steps.join(' → ');
    notes.textContent = patternNotes(selected).map(n => noteNames[n.digit]).join(' · ');
    draw();
  }

  // Each concentric circle has one mark per digit sum and a polygon with
  // one vertex per digital root. The inner ring shows the chosen motif.
  function draw() {
    if (!ctx) return;
    const width = canvas.getBoundingClientRect().width;
    if (!width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.round(width * dpr);
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = canvas.height = size;
    }
    ctx.setTransform(size / 560, 0, 0, size / 560, 0, 0);
    ctx.clearRect(0, 0, 560, 560);
    const backdrop = ctx.createRadialGradient(280, 280, 10, 280, 280, 390);
    backdrop.addColorStop(0, '#55313c');
    backdrop.addColorStop(.65, '#2f1c29');
    backdrop.addColorStop(1, '#21141d');
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, 560, 560);
    ctx.save();
    ctx.translate(280, 280);
    const circle = (r, color, weight=.75) => {
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.lineWidth = weight; ctx.strokeStyle = color; ctx.stroke();
    };
    const coordinates = (r, i, total, offset=0) => {
      const angle = 2 * Math.PI * i / total - Math.PI / 2 + offset;
      return [r * Math.cos(angle), r * Math.sin(angle)];
    };
    circle(249, '#d6b68b', 1);
    circle(242, '#d6b68b55');
    const colors = ['#e9c79d', '#ef9faa', '#c2b4e2'];
    for (let j = 0; j < core.length; j++) {
      const p = core[j];
      const radius = 217 - j * 48;
      const count = p.steps[0];
      const total = p.root;
      const color = colors[j];
      circle(radius, color + '65');
      circle(radius - 12, color + '45');
      for (let i=0; i<count; i++) {
        const [x1, y1] = coordinates(radius - 4, i, count);
        const [x2, y2] = coordinates(radius + 5, i, count);
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
        ctx.strokeStyle = color; ctx.lineWidth = i % total === 0 ? 2.5 : 1.25;
        ctx.stroke();
      }
      ctx.beginPath();
      for (let i=0; i<total; i++) {
        const [x, y] = coordinates(radius - 17, i, total, j * Math.PI / 12);
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.closePath();
      ctx.lineWidth = selected.id === p.id ? 2.2 : .9;
      ctx.strokeStyle = selected.id === p.id ? color : color + 'b0';
      ctx.stroke();
      for (let i=0; i<total; i++) {
        const [x,y] = coordinates(radius - 17, i, total, j * Math.PI / 12);
        ctx.beginPath(); ctx.arc(x,y,3.6,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
      }
    }
    circle(75, '#e9c79d70');
    const sequence = patternNotes(selected);
    for(let i=0; i<sequence.length; i++) {
      const [x,y] = coordinates(86, i, sequence.length);
      ctx.beginPath(); ctx.arc(x,y,i === highlight ? 5 : 2.4,0,Math.PI*2);
      ctx.fillStyle=i===highlight ? '#fff5d8' : '#e6a8b99c'; ctx.fill();
    }
    const value = activeDigit >= 0 ? String(activeDigit) : String(selected.root);
    ctx.fillStyle='#f9e4cb';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.font='normal 76px Georgia, serif';
    ctx.fillText(value, 0, 0);
    ctx.font='11px system-ui, sans-serif';
    ctx.fillStyle='#e6c2c4'; ctx.fillText(activeDigit >= 0 ? 'DIGIT / NOTE' : 'DIGITAL ROOT', 0, 46);
    ctx.restore();
  }

  function stopPlayback(message='Sound stopped.') {
    run++;
    cancelAnimationFrame(animation);
    activeDigit = highlight = -1;
    for (const voice of voices) { try { voice.stop(); } catch {} }
    voices = [];
    play.disabled = joy.disabled = false;
    stop.disabled = true;
    status.textContent = message;
    draw();
  }

  function tone(midi, start, duration, volume, type) {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = midiHz(midi);
    oscillator.connect(envelope); envelope.connect(audio.destination);
    const end = start + duration;
    envelope.gain.setValueAtTime(0.0001,start);
    envelope.gain.exponentialRampToValueAtTime(volume,start+Math.min(.035,duration*.2));
    envelope.gain.exponentialRampToValueAtTime(0.0001,end);
    oscillator.start(start); oscillator.stop(end+.005);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    voices.push(oscillator);
  }

  async function startPlayback(withJoy) {
    stopPlayback('');
    const token = ++run;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { status.textContent='Audio is not supported by this browser.'; return; }
    play.disabled = joy.disabled = true;
    stop.disabled = false;
    status.textContent = 'Preparing sound…';
    try {
      audio ||= new Audio();
      await audio.resume();
      if (token !== run) return;
      const start = audio.currentTime + .08;
      const beat = withJoy ? .6 : .32;
      const motif = patternNotes(selected);
      let duration;
      if (withJoy) {
        let time = start;
        for (const note of joyNotes) {
          tone(note.midi, time, beat*note.beats*.9, .075, 'triangle');
          time += beat*note.beats;
        }
        duration = time-start;
        // The same digits repeat once per beat, one octave below the melody.
        for (let i=0; i<Math.round(duration/beat); i++) {
          tone(motif[i%motif.length].midi-12, start+i*beat, .27, .027, 'sine');
        }
      } else {
        motif.forEach((note,i)=>tone(note.midi,start+i*beat,beat*.88,.09,'triangle'));
        duration = motif.length*beat;
      }
      status.textContent = withJoy ? 'Playing Ode to Joy with your selected number pattern.' : 'Playing the selected number pattern.';
      function frame() {
        if(token !== run) return;
        const elapsed = audio.currentTime-start;
        if(elapsed >= duration) { stopPlayback('Playback complete.'); return; }
        if(elapsed >= 0) {
          highlight=Math.floor(elapsed/beat)%motif.length;
          activeDigit=motif[highlight].digit;
          draw();
        }
        animation=requestAnimationFrame(frame);
      }
      animation=requestAnimationFrame(frame);
    } catch {
      if(token===run) stopPlayback('Sound could not start. Try pressing Play again.');
    }
  }

  select.addEventListener('change',()=>{
    stopPlayback('Pattern selected. Press Play to listen.');
    selected=patterns.find(p=>p.id===select.value) || core[0];
    update();
  });
  play.addEventListener('click',()=>startPlayback(false));
  joy.addEventListener('click',()=>startPlayback(true));
  stop.addEventListener('click',()=>stopPlayback());
  window.addEventListener('pagehide',()=>{ stopPlayback(); if(audio) audio.close().catch(()=>{}); });
  if (typeof ResizeObserver === 'function') new ResizeObserver(draw).observe(canvas);
  else window.addEventListener('resize',draw);
  root.querySelector('[data-controls]').hidden=false;
  root.querySelector('[data-js-ledger]').hidden=false;
  root.querySelector('[data-js-meanings]').hidden=false;
  update();
}
