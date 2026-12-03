// Keyboard and pointer input, as a queue of events the loop drains once a frame, so a press
// between two frames is never lost and never counted twice. Keys: ← → move the picked letter,
// Enter drops it, digits 1–9 drop that letter at once, H hints, P pauses, R restarts the round,
// Space starts the game or moves on. A pointer click drops the letter it lands on.

const DIGITS = new Set(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9']);

export function createInput(target) {
  const queue = [];

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      queue.push({ type: 'select', delta: -1 });
      event.preventDefault();
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      queue.push({ type: 'select', delta: 1 });
      event.preventDefault();
    } else if (event.code === 'Enter') {
      queue.push({ type: 'remove' });
      event.preventDefault();
    } else if (event.code === 'Space') {
      queue.push({ type: 'confirm' });
      event.preventDefault();
    } else if (event.code === 'KeyH') {
      queue.push({ type: 'hint' });
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      queue.push({ type: 'pause' });
    } else if (event.code === 'KeyR') {
      queue.push({ type: 'restart' });
    } else if (DIGITS.has(event.code)) {
      queue.push({ type: 'digit', index: Number(event.code.slice(5)) - 1 });
    }
  });

  target.addEventListener('pointerdown', (event) => {
    queue.push({ type: 'click', x: event.clientX, y: event.clientY });
  });

  return {
    /** The events queued since the last call, oldest first. */
    takeEvents() {
      return queue.splice(0, queue.length);
    },
  };
}
