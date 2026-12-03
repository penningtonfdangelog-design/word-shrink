// Boot and the one loop: input is drained every frame, the clock advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between five screens: title,
// play, paused, round end and game over.
//
// ?seed=N fixes the rounds. ?shot=howto|play|round|over (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE } from './game.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
// A read-only handle for automated checks: the state and the screens, nothing that plays.
window.__wordShrink = game;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    const state = game.state;
    renderer.draw(state, scene.screen, scene.best, game.moves(), 1.0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let regions = { tiles: [], buttons: [] };

  // Screen readers (and anyone watching the page's text) hear the screen changes and each move.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game.newGame();
    announce(`Round 1. ${game.state.word}. Take one letter out.`);
  }

  function endGame() {
    if (game.state.score > best) {
      best = game.state.score;
      saveBest(best);
    }
    announce(`Game over. Score ${game.state.score}. Best ${best}.`);
  }

  function handleEvent(event) {
    const state = game.state;
    const screen = state.screen;
    if (event.type === 'click') {
      const at = renderer.toField(event.x, event.y);
      if (screen === SCREEN_PLAY) {
        for (const tile of regions.tiles) {
          if (at.x >= tile.x && at.x <= tile.x + tile.width && at.y >= tile.y && at.y <= tile.y + tile.height) {
            game.removeLetter(tile.index);
            return;
          }
        }
        for (const button of regions.buttons) {
          if (at.x >= button.x && at.x <= button.x + button.width && at.y >= button.y && at.y <= button.y + button.height) {
            if (button.id === 'hint') game.hint();
            else if (button.id === 'pause') game.pause();
            else if (button.id === 'restart') game.restartRound();
            return;
          }
        }
      }
      if (event.type === 'click' && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
      else if (event.type === 'click' && screen === SCREEN_ROUND) {
        game.nextRound();
        if (game.state.screen === SCREEN_OVER) endGame();
      }
      return;
    }
    if (event.type === 'confirm') {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_ROUND) {
        game.nextRound();
        if (game.state.screen === SCREEN_OVER) endGame();
      } else if (screen === SCREEN_PAUSED) game.pause();
      else if (screen === SCREEN_PLAY) game.removeLetter(state.selected);
      return;
    }
    if (screen !== SCREEN_PLAY) {
      if (event.type === 'pause' && screen === SCREEN_PAUSED) game.pause();
      return;
    }
    if (event.type === 'select') {
      const length = state.word.length;
      state.selected = (state.selected + event.delta + length) % length;
    } else if (event.type === 'remove') {
      game.removeLetter(state.selected);
    } else if (event.type === 'digit') {
      game.removeLetter(event.index);
    } else if (event.type === 'hint') {
      game.hint();
    } else if (event.type === 'pause') {
      game.pause();
      announce('Paused.');
    } else if (event.type === 'restart') {
      game.restartRound();
      announce(`Round ${state.roundIndex + 1} restarted. ${state.word}.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    for (const event of input.takeEvents()) handleEvent(event);
    const state = game.state;
    if (state.screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        game.tick(STEP);
        accumulator -= STEP;
        if (state.screen !== SCREEN_PLAY) break;
      }
    } else {
      accumulator = 0;
    }
    regions = renderer.draw(state, state.screen, best, game.moves(), now / 1000);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state.screen === SCREEN_PLAY) {
      game.pause();
      announce('Paused.');
    }
  });

  announce('Word Shrink. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
