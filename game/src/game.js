// The game itself, with no drawing and no input: a state machine a round at a time.
// A game is ROUNDS_PER_GAME rounds. Each round starts on a seven-letter word; every move
// takes exactly one letter out, and what is left must be a real word. Shrink it to three
// letters to finish the round. One letter in each word is golden: taking it out pays double.
// The clock runs through the round: a right move adds seconds, a wrong one takes them away,
// and three wrong moves end the round early.

import {
  BONUS_PER_SECOND,
  HINT_COST,
  MAX_MISSES,
  ROUND_BONUS,
  ROUND_SECONDS,
  ROUNDS_PER_GAME,
  STREAK_BONUS,
  STREAK_EVERY,
  TIME_PER_HIT,
  TIME_PER_MISS,
} from './config.js';
import { CHAINS, LETTER_VALUES, validMoves, WORDS } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_ROUND = 'round';
export const SCREEN_OVER = 'over';

/** Shuffle a copy of `items` with the game's own random source. */
function shuffled(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

/**
 * The golden letter of `word`: the move the solution path takes, most of the time, so the
 * gold usually points the way down — and sometimes another real move, so chasing it is a
 * gamble, not a free answer.
 */
function pickGolden(word, solutionNext, random) {
  const moves = validMoves(word);
  if (moves.length === 0) return 0;
  const solution = moves.find((move) => solutionNext !== null && move.word === solutionNext);
  if (solution !== undefined && random() < 0.6) return solution.index;
  return moves[Math.floor(random() * moves.length)].index;
}

/** The next word on the solution path after `word`, or null when the player left the path. */
function solutionNext(word, path) {
  const at = path.indexOf(word);
  return at >= 0 && at + 1 < path.length ? path[at + 1] : null;
}

export function createGame(random) {
  const game = {
    screen: SCREEN_TITLE,
    roundIndex: 0,
    rounds: [],
    chain: null,
    word: '',
    history: [],
    goldenIndex: 0,
    selected: 0,
    score: 0,
    roundScore: 0,
    scoreAtRoundStart: 0,
    timeLeft: ROUND_SECONDS,
    misses: 0,
    streak: 0,
    bestStreak: 0,
    hintsUsed: 0,
    hintIndex: -1,
    wordsMade: 0,
    roundsFinished: 0,
    message: '',
    messageKind: '',
    messageAge: 0,
    roundResult: null,
    best: 0,
  };

  function say(text, kind) {
    game.message = text;
    game.messageKind = kind;
    game.messageAge = 0;
  }

  function startRound() {
    game.chain = game.rounds[game.roundIndex];
    game.word = game.chain[0];
    game.history = [{ word: game.word, removed: '', points: 0, golden: false }];
    game.timeLeft = ROUND_SECONDS;
    game.misses = 0;
    game.streak = 0;
    game.hintIndex = -1;
    game.selected = 0;
    game.scoreAtRoundStart = game.score;
    game.roundScore = 0;
    game.goldenIndex = pickGolden(game.word, solutionNext(game.word, game.chain), random);
    game.screen = SCREEN_PLAY;
    say(`${game.word} — take one letter out.`, 'info');
  }

  function endRound(finished, reason) {
    const movesScore = game.roundScore;
    let bonus = 0;
    if (finished) {
      bonus = ROUND_BONUS + Math.ceil(game.timeLeft) * BONUS_PER_SECOND;
      game.score += bonus;
      game.roundScore += bonus;
      game.roundsFinished += 1;
    }
    game.roundResult = { finished, reason, bonus, movesScore, chain: game.history.map((step) => step.word) };
    game.screen = SCREEN_ROUND;
  }

  function newGame() {
    game.rounds = shuffled(CHAINS, random).slice(0, ROUNDS_PER_GAME);
    game.roundIndex = 0;
    game.score = 0;
    game.roundsFinished = 0;
    game.wordsMade = 0;
    game.bestStreak = 0;
    game.hintsUsed = 0;
    game.roundResult = null;
    startRound();
  }

  /** Take the letter at `index` out of the current word. */
  function removeLetter(index) {
    if (game.screen !== SCREEN_PLAY || index < 0 || index >= game.word.length) return;
    const letter = game.word[index];
    const next = game.word.slice(0, index) + game.word.slice(index + 1);
    if (!WORDS.has(next.toLowerCase())) {
      game.misses += 1;
      game.streak = 0;
      game.timeLeft = Math.max(0, game.timeLeft - TIME_PER_MISS);
      say(`"${next}" is not a word. −${TIME_PER_MISS}s`, 'bad');
      if (game.misses >= MAX_MISSES) endRound(false, 'misses');
      else if (game.timeLeft <= 0) endRound(false, 'time');
      return;
    }
    const golden = index === game.goldenIndex;
    let points = next.length * 10 + (LETTER_VALUES[letter] ?? 1);
    if (golden) points *= 2;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    if (game.streak % STREAK_EVERY === 0) points += STREAK_BONUS;
    game.score += points;
    game.roundScore += points;
    game.wordsMade += 1;
    game.timeLeft += TIME_PER_HIT;
    game.history.push({ word: next, removed: letter, points, golden });
    game.hintIndex = -1;
    game.word = next;
    game.selected = 0;
    if (next.length <= 3) {
      say(golden ? `Golden! +${points}` : `+${points}`, 'good');
      endRound(true, 'done');
      return;
    }
    say(
      golden
        ? `Golden letter! +${points}`
        : game.streak % STREAK_EVERY === 0
          ? `+${points} — ${game.streak} in a row!`
          : `+${points}`,
      'good',
    );
    game.goldenIndex = pickGolden(game.word, solutionNext(game.word, game.chain), random);
  }

  /** Light one real way down, for the price of HINT_COST points. */
  function hint() {
    if (game.screen !== SCREEN_PLAY) return;
    const next = solutionNext(game.word, game.chain);
    const moves = validMoves(game.word);
    const move = moves.find((candidate) => candidate.word === next) ?? moves[0];
    if (move === undefined) return;
    game.hintIndex = move.index;
    game.hintsUsed += 1;
    game.score = Math.max(0, game.score - HINT_COST);
    say(`Hint: the glowing letter comes out (−${HINT_COST})`, 'info');
  }

  /** Advance the clock; called with seconds since the last frame. */
  function tick(seconds) {
    if (game.screen !== SCREEN_PLAY) return;
    game.timeLeft -= seconds;
    game.messageAge += seconds;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      endRound(false, 'time');
    }
  }

  /** Move on from a finished round: next round, or the game-over screen. */
  function nextRound() {
    game.roundIndex += 1;
    if (game.roundIndex >= ROUNDS_PER_GAME) {
      game.screen = SCREEN_OVER;
      return;
    }
    startRound();
  }

  function pause() {
    if (game.screen === SCREEN_PLAY) game.screen = SCREEN_PAUSED;
    else if (game.screen === SCREEN_PAUSED) game.screen = SCREEN_PLAY;
  }

  /** Start the current round over, giving back the points it has paid so far. */
  function restartRound() {
    if (game.screen !== SCREEN_PLAY && game.screen !== SCREEN_PAUSED) return;
    game.score = game.scoreAtRoundStart;
    startRound();
  }

  return {
    state: game,
    newGame,
    startRound,
    restartRound,
    removeLetter,
    hint,
    tick,
    nextRound,
    pause,
    /** The ways down from the current word, for the "N ways down" line. */
    moves() {
      return validMoves(game.word);
    },
  };
}
