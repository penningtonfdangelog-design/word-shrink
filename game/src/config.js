// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds on the clock when a round starts. */
export const ROUND_SECONDS = 75;
/** Seconds added for a correct move, lost for a wrong one. */
export const TIME_PER_HIT = 3;
export const TIME_PER_MISS = 5;
/** Wrong moves in one round before the round ends early. */
export const MAX_MISSES = 3;
/** How many rounds make one game. */
export const ROUNDS_PER_GAME = 5;
/** Points for finishing a round, plus this per second left on the clock. */
export const ROUND_BONUS = 100;
export const BONUS_PER_SECOND = 5;
/** Points for reaching the round's target word, and for a perfect round. */
export const TARGET_BONUS = 50;
export const PERFECT_BONUS = 100;
/** Points a hint costs, and the bonus every third straight correct move pays. */
export const HINT_COST = 15;
export const STREAK_BONUS = 50;
export const STREAK_EVERY = 3;

/** The letter tiles' size and spacing, and where the word sits. */
export const TILE = { size: 84, gap: 12, top: 300 };
export const MESSAGE_FADE = 1.6;

export const PALETTE = {
  backdrop: '#10161f',
  sky: '#16202e',
  panel: '#1c2634',
  panelEdge: '#2e3d52',
  tile: '#2a3648',
  tileEdge: '#42546e',
  gold: '#f2c94c',
  goldDark: '#8a6d1a',
  accent: '#4fc3f7',
  good: '#58c98a',
  bad: '#e5534b',
  text: '#eef1f5',
  muted: '#93a0b4',
  faint: '#5c6b80',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-shrink.best';
