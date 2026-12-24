import './study-support.js';

const questions = [
  ['You train a model on ribbons and flowers. What is it doing when it labels a new photo?', ['Training','Inference','Writing a prompt'], 1, 'Inference applies a trained model to a new input.'],
  ['A model misses most blue ribbons. Every ribbon in the training set was pink. What would you try first?', ['Add more pink ribbons','Make the file names shorter','Include more colors and test on unseen photos'], 2, 'A varied dataset helps you check whether the model learned the shape or just the color.'],
  ['Which unit measures the electricity used for one reply?', ['Watt-hours','Seconds','Tokens'], 0, 'Watt-hours measure energy. Seconds measure time, and tokens count pieces of input or output.'],
  ['One company reports water per answer. Another reports water for a year of training. Can you rank them?', ['Yes, pick the smaller number','No, compare the same activity and unit first'], 1, 'A year of training and a single answer cover different work. Check the scope before comparing.']
];
const box = document.querySelector('#drill');
let score = 0;
function show(index) {
  const [question, answers, correct, explanation] = questions[index];
  box.replaceChildren();
  const title = document.createElement('h3');
  title.textContent = (index + 1) + ' / ' + questions.length + '  ·  ' + question;
  title.tabIndex = -1;
  box.append(title);
  const choices = document.createElement('div');
  choices.className = 'choices';
  box.append(choices);
  answers.forEach((answer, i) => {
    const button = document.createElement('button');
    button.textContent = answer;
    choices.append(button);
    button.onclick = () => {
      for (const option of choices.children) option.disabled = true;
      choices.children[correct].classList.add('right');
      if (i === correct) score++;
      else button.classList.add('miss');
      const feedback = document.createElement('p');
      feedback.textContent = (i === correct ? 'You got it! ' : 'Answer: ' + answers[correct] + '. ') + explanation;
      const next = document.createElement('button');
      const last = index + 1 === questions.length;
      next.className = 'pink';
      next.textContent = last ? score + ' / ' + questions.length + ' correct · Try again' : 'Next question →';
      next.onclick = () => {
        if (last) score = 0;
        show(last ? 0 : index + 1);
        box.firstChild.focus({preventScroll:true});
      };
      box.append(feedback, next);
      next.focus({preventScroll:true});
    };
  });
}
show(0);
