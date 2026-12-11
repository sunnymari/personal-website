import { mountPiece, PIECES } from './art-pieces.js';
import { mountLamb } from './lamb-motion.js';

mountLamb(document.querySelector('#lamb'));

for (const [id, piece] of Object.entries(PIECES)) {
  const frame = document.querySelector(`#art-${id}`);
  mountPiece(frame, piece, frame.querySelector('img').getAttribute('src'));
}
