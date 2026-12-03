// The screenshot scenes behind ?shot=howto|play|round|over. Each one plays the real rules
// forward from a fresh game, following the round's solution path, so the frame is what a short
// game really looks like and the same seed always gives the same frame.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE } from './game.js';

/** The letter to take out to stay on the round's solution path, or -1 when off the path. */
function solutionIndex(state) {
  const path = state.chain;
  const at = path.indexOf(state.word);
  if (at < 0 || at + 1 >= path.length) return -1;
  const next = path[at + 1];
  for (let index = 0; index < state.word.length; index += 1) {
    if (state.word.slice(0, index) + state.word.slice(index + 1) === next) return index;
  }
  return -1;
}

/** Follow the solution path for up to `count` moves, or until the round ends. */
function playMoves(game, count) {
  for (let made = 0; made < count; made += 1) {
    const state = game.state;
    if (state.screen !== SCREEN_PLAY) break;
    const index = solutionIndex(state);
    if (index < 0) break;
    game.removeLetter(index);
  }
}

/** Play one whole round to its end, then move on to the next screen. */
function playRound(game) {
  playMoves(game, 10);
  if (game.state.screen === SCREEN_ROUND) game.nextRound();
}

/**
 * Set the game to the named scene (howto, play, round or over; any other name is howto) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  if (name === 'howto') return { screen: SCREEN_TITLE, best: 0 };
  game.newGame();
  if (name === 'play') {
    playMoves(game, 2);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'round') {
    playMoves(game, 10);
    return { screen: SCREEN_ROUND, best: game.state.score };
  }
  // 'over': finish all five rounds, then step on to the game-over screen.
  for (let round = 0; round < 5; round += 1) playRound(game);
  return { screen: SCREEN_OVER, best: game.state.score };
}
