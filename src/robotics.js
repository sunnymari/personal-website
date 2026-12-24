const quests = [
  ['A distance sensor reads 30 cm. Starbot moves 8 cm straight toward a fixed wall. What should the sensor read?', ['38 cm','22 cm','30 cm'], 1, 'Moving toward the wall shortens the gap. Subtract the distance traveled.', 'Range finder'],
  ['Starbot stores three readings in a C++ array. Which index gives you the last one?', ['2','3','1'], 0, 'Array indices start at zero, so the three positions are 0, 1 and 2.', 'Code explorer'],
  ['The beacon logs one pulse every 100 milliseconds. How many pulses should arrive in one second?', ['100','1,000','10'], 2, 'There are 1,000 milliseconds in one second. Divide by 100 to get the number of pulses.', 'Signal keeper']
];
const islands = [...document.querySelectorAll('.atlas span')];
const total = document.querySelector('#total');
const place = document.querySelector('#place');
const task = document.querySelector('#task');
const hint = document.querySelector('#hint');
const key = 'starbot-warmup-v1';
let progress = 0;
let saved = true;
try {
  const value = Number(localStorage.getItem(key));
  if (Number.isInteger(value) && value >= 0 && value <= quests.length) progress = value;
} catch { saved = false; }
let step = progress;

function updateMap() {
  islands.forEach((island,i) => {
    island.className = i < progress ? 'earned' : i === progress ? 'current' : 'fog';
    island.textContent = (i < progress ? '★ ' : '') + island.dataset.name;
  });
  total.textContent = progress + ' / 3 badges · ' + (saved && progress ? 'Saved on this device' : 'Warm-up');
}
function action(text, fn) {
  const button = document.createElement('button');
  button.textContent = text;
  button.onclick = fn;
  task.append(button);
  return button;
}
function draw() {
  updateMap();
  hint.textContent = '';
  task.replaceChildren();
  if (step === quests.length) {
    place.textContent = 'Starbot made it!';
    task.innerHTML = '<p>★ Range finder · ★ Code explorer · ★ Signal keeper</p><p><a href="/actuator-diagnostics">Try the diagnostics simulator →</a></p>';
    action('Practice again', () => {step = 0; draw();});
    return;
  }
  place.textContent = islands[step].dataset.name;
  const [question,answers,correct,why,badge] = quests[step];
  const prompt = document.createElement('p');
  prompt.textContent = question;
  task.append(prompt);
  answers.forEach((answer,i) => {
    const button = action(answer, () => {
      if (i !== correct) {
        button.disabled = true;
        button.className = 'miss';
        hint.textContent = 'Try again. ' + why;
        return;
      }
      task.querySelectorAll('button').forEach(b => b.disabled = true);
      button.className = 'right';
      const unlocked = step >= progress;
      if (unlocked) {
        progress = step+1;
        try { localStorage.setItem(key, String(progress)); } catch { saved = false; }
      }
      updateMap();
      hint.textContent = '★ ' + badge + (unlocked ? ' unlocked! ' : ' · Correct! ') + why;
      const next = action(step === quests.length-1 ? 'See badges →' : 'Next island →', () => {
        step++;
        draw();
        place.focus({preventScroll:true});
      });
      next.className = 'pink';
      next.focus({preventScroll:true});
    });
  });
}
islands.forEach(i => i.dataset.name = i.textContent);
place.tabIndex = -1;
draw();
