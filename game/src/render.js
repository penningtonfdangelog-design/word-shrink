// Drawing only: the game's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Every
// frame returns the clickable regions it drew (the letter tiles and the buttons), so the input
// layer can hit-test a pointer without knowing the layout.

import { FIELD, FONT, MAX_MISSES, PALETTE, PERFECT_BONUS, ROUND_BONUS, ROUND_SECONDS, TARGET_BONUS, TILE } from './config.js';
import { LETTER_VALUES } from './words.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE } from './game.js';

const DRIFT_LETTERS = 'SHRINKWORDPLAYGOLD';
const DRIFT_COUNT = 26;

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function formatTime(seconds) {
  const left = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  // The drifting letters behind the title screen: fixed places, so the screen is stable.
  const drift = Array.from({ length: DRIFT_COUNT }, (_, index) => ({
    letter: DRIFT_LETTERS[index % DRIFT_LETTERS.length],
    x: (index * 197) % FIELD.width,
    y: (index * 131) % FIELD.height,
    size: 28 + ((index * 37) % 40),
    speed: 6 + ((index * 11) % 14),
  }));

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  /** Every text call names its own baseline, so no caller's setting leaks into the next. */
  function text(value, x, y, size, color, align, weight, baseline) {
    const key = `${size}:${weight ?? ''}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ?? 400} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align ?? 'left';
    context.textBaseline = baseline ?? 'alphabetic';
    context.fillText(value, x, y);
  }

  /** Pointer position in CSS pixels to playfield coordinates. */
  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    return {
      x: ((clientX - rect.left) * ratio - view.x) / view.scale,
      y: ((clientY - rect.top) * ratio - view.y) / view.scale,
    };
  }

  function drawBackdrop(now) {
    context.fillStyle = PALETTE.sky;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.faint;
    context.globalAlpha = 0.1;
    for (const item of drift) {
      const y = (item.y + now * item.speed) % (FIELD.height + 60) - 30;
      text(item.letter, item.x, y, item.size, PALETTE.faint, 'left', 700);
    }
    context.globalAlpha = 1;
  }

  function drawTile(letter, x, y, size, state) {
    const golden = state === 'gold';
    const hinted = state === 'hint';
    const selected = state === 'selected';
    context.fillStyle = golden ? PALETTE.gold : PALETTE.tile;
    roundRect(context, x, y, size, size, 12);
    context.fill();
    context.lineWidth = selected || hinted ? 4 : 2;
    context.strokeStyle = hinted ? PALETTE.good : selected ? PALETTE.accent : PALETTE.tileEdge;
    context.stroke();
    const colour = golden ? '#241d05' : PALETTE.text;
    text(letter, x + size / 2, y + size / 2 + 16, 46, colour, 'center', 700);
    text(String(LETTER_VALUES[letter] ?? 1), x + size - 10, y + size - 8, 15, golden ? '#5c4a10' : PALETTE.muted, 'right');
    if (golden) text('×2', x + 10, y + 22, 15, '#5c4a10', 'left', 700);
  }

  function drawWordTiles(state, now) {
    const word = state.word;
    const width = word.length * TILE.size + (word.length - 1) * TILE.gap;
    const startX = (FIELD.width - width) / 2;
    const tiles = [];
    for (let index = 0; index < word.length; index += 1) {
      const x = startX + index * (TILE.size + TILE.gap);
      let kind = 'plain';
      if (index === state.goldenIndex) kind = 'gold';
      if (index === state.hintIndex) kind = 'hint';
      else if (index === state.selected) kind = 'selected';
      // The hinted tile pulses so the hint is impossible to miss.
      if (kind === 'hint' && Math.floor(now * 2) % 2 === 0) kind = 'gold';
      drawTile(word[index], x, TILE.top, TILE.size, kind);
      tiles.push({ index, x, y: TILE.top, width: TILE.size, height: TILE.size });
    }
    return tiles;
  }

  function drawHud(state) {
    text(`Round ${state.roundIndex + 1} / 5`, 24, 18, 26, PALETTE.text, 'left', 700, 'top');
    text(`Score ${state.score}`, 250, 18, 26, PALETTE.text, 'left', undefined, 'top');
    const timeText = formatTime(state.timeLeft);
    text(`Time ${timeText}`, FIELD.width - 380, 18, 26, state.timeLeft <= 10 ? PALETTE.bad : PALETTE.text, 'left', 700, 'top');
    // The clock as a bar: it shrinks with the round, so the pressure is visible at a glance.
    // It never runs past its track: right moves can push the clock over the round's start.
    context.fillStyle = PALETTE.panel;
    context.fillRect(FIELD.width - 220, 22, 196, 18);
    context.fillStyle = state.timeLeft <= 10 ? PALETTE.bad : PALETTE.gold;
    context.fillRect(FIELD.width - 220, 22, Math.max(0, 196 * Math.min(1, state.timeLeft / ROUND_SECONDS)), 18);
    text(`Streak ${state.streak}`, 560, 18, 26, state.streak >= 3 ? PALETTE.gold : PALETTE.muted, 'left', 700, 'top');
  }

  function drawHistory(state) {
    const x = 24;
    const y = 110;
    text('THE SHRINK SO FAR', x, y, 20, PALETTE.muted, 'left', 700, 'top');
    const steps = state.history;
    const shown = steps.slice(-9);
    for (let index = 0; index < shown.length; index += 1) {
      const step = shown[index];
      const lineY = y + 34 + index * 30;
      const label = step.removed === '' ? step.word : `${step.word}  −${step.removed}`;
      text(label, x, lineY, 22, index === shown.length - 1 ? PALETTE.text : PALETTE.muted, 'left', index === shown.length - 1 ? 700 : 400, 'top');
      if (step.points > 0) text(`+${step.points}`, x + 235, lineY, 22, step.golden ? PALETTE.gold : PALETTE.muted, 'right', undefined, 'top');
    }
  }

  function drawSide(state, moves) {
    const x = FIELD.width - 264;
    const y = 110;
    text('THIS ROUND', x, y, 20, PALETTE.muted, 'left', 700, 'top');
    const lines = [
      `Round score  +${state.roundScore}`,
      `Ways down  ${moves.length}`,
      `Wrong moves  ${state.misses} / ${MAX_MISSES}`,
      `Hints used  ${state.hintsUsed}`,
      `Target bonus  +${TARGET_BONUS}`,
    ];
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], x, y + 34 + index * 30, 22, PALETTE.text, 'left', undefined, 'top');
    }
    const goldY = y + 34 + lines.length * 30 + 12;
    text('GOLD = DOUBLE', x, goldY, 20, PALETTE.gold, 'left', 700, 'top');
    text('Take the gold letter out', x, goldY + 28, 20, PALETTE.muted, 'left', undefined, 'top');
    text('to double that move —', x, goldY + 54, 20, PALETTE.muted, 'left', undefined, 'top');
    text('but it may lead away', x, goldY + 80, 20, PALETTE.muted, 'left', undefined, 'top');
    text('from the target.', x, goldY + 106, 20, PALETTE.muted, 'left', undefined, 'top');
    text(`Perfect round  +${PERFECT_BONUS}`, x, goldY + 140, 20, PALETTE.gold, 'left', 700, 'top');
    text('No miss, no hint,', x, goldY + 168, 20, PALETTE.muted, 'left', undefined, 'top');
    text('target hit.', x, goldY + 194, 20, PALETTE.muted, 'left', undefined, 'top');
  }

  function drawButtons(now) {
    const labels = [
      { id: 'hint', label: 'Hint  (H)  −15' },
      { id: 'pause', label: 'Pause  (P)' },
      { id: 'restart', label: 'Restart round  (R)' },
    ];
    const width = 210;
    const height = 46;
    const gap = 18;
    const total = labels.length * width + (labels.length - 1) * gap;
    let x = (FIELD.width - total) / 2;
    const y = FIELD.height - 74;
    const buttons = [];
    for (const item of labels) {
      context.fillStyle = PALETTE.panel;
      roundRect(context, x, y, width, height, 10);
      context.fill();
      context.lineWidth = 2;
      context.strokeStyle = PALETTE.panelEdge;
      context.stroke();
      text(item.label, x + width / 2, y + height / 2 + 7, 20, PALETTE.text, 'center');
      buttons.push({ id: item.id, x, y, width, height });
      x += width + gap;
    }
    return buttons;
  }

  /** The points that float up from the word after each good move, then fade. */
  function drawPopups(state) {
    for (let index = 0; index < state.popups.length; index += 1) {
      const popup = state.popups[index];
      const rise = popup.age * 44;
      const alpha = Math.max(0, 1 - popup.age / 1.2);
      context.globalAlpha = alpha;
      const colour = popup.kind === 'gold' ? PALETTE.gold : PALETTE.good;
      text(popup.text, FIELD.width / 2, TILE.top - 84 - rise - index * 34, 30, colour, 'center', 800);
      context.globalAlpha = 1;
    }
  }

  function drawMessage(state) {
    if (state.message === '' || state.messageAge > 1.6) return;
    const colour = state.messageKind === 'bad' ? PALETTE.bad : state.messageKind === 'good' ? PALETTE.good : PALETTE.muted;
    text(state.message, FIELD.width / 2, TILE.top + TILE.size + 46, 26, colour, 'center', 700);
  }

  function drawPanel(title, lines, prompt, accent, top) {
    const width = 780;
    const lineHeight = 34;
    const height = 150 + lines.length * lineHeight + 66;
    const x = (FIELD.width - width) / 2;
    const y = top ?? (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    roundRect(context, x, y, width, height, 16);
    context.fill();
    context.lineWidth = 2;
    context.strokeStyle = PALETTE.panelEdge;
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 74, 46, accent ?? PALETTE.text, 'center', 700);
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + 128 + index * lineHeight, 23, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 34, 24, PALETTE.gold, 'center');
  }

  const HOW_TO = [
    'Each round starts on a 7-letter word — and a riddle.',
    'Click a letter (or ← → + Enter) to take it out. What is left',
    'must be a real word. Shrink it to the riddle’s 3-letter word.',
    '',
    'THE TWIST: reach the target for +50 round bonus — miss it and',
    'you score only the moves. A perfect round pays +100.',
    'THE GAMBLE: the gold letter pays DOUBLE, but it may lead away',
    'from the target. 75s a round · right +3s · wrong −5s · 3 wrong',
    'moves end the round · H hints at the way down (−15)',
  ];

  /** Paint one frame and return the regions a pointer can use this frame. */
  function draw(state, screen, best, moves, now) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.textBaseline = 'alphabetic';
    drawBackdrop(now);

    if (screen === SCREEN_TITLE) {
      text('WORD SHRINK', FIELD.width / 2, 96, 84, PALETTE.text, 'center', 800);
      text('Shrink the word to the one the riddle means.', FIELD.width / 2, 142, 26, PALETTE.gold, 'center');
      drawPanel('HOW TO PLAY', HOW_TO, 'Press Space or click to start', PALETTE.text, 168);
      text(`Best ${best}`, FIELD.width / 2, FIELD.height - 36, 22, PALETTE.muted, 'center');
      return { tiles: [], buttons: [] };
    }

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawHud(state);
      drawHistory(state);
      drawSide(state, moves);
      const tiles = drawWordTiles(state, now);
      // The round's goal, in gold where the eye lands first: the riddle, not the word.
      text(`SHRINK TO: ${state.clue}`, FIELD.width / 2, TILE.top - 40, 30, PALETTE.gold, 'center', 800);
      drawPopups(state);
      drawMessage(state);
      text('Click a letter to take it out · ← → to pick · Enter to drop it', FIELD.width / 2, TILE.top + TILE.size + 84, 20, PALETTE.muted, 'center');
      const buttons = drawButtons(now);
      if (screen === SCREEN_PAUSED) {
        context.fillStyle = 'rgba(16, 22, 31, 0.72)';
        context.fillRect(0, 0, FIELD.width, FIELD.height);
        drawPanel('Paused', ['The clock is waiting for you.'], 'Press P to keep playing', PALETTE.text);
      }
      return { tiles, buttons };
    }

    if (screen === SCREEN_ROUND) {
      const result = state.roundResult;
      const chain = result.chain.join('  →  ');
      const targetLine = `Target: ${result.target} — ${result.clue}`;
      const lines = result.finished
        ? result.targetHit
          ? [
              `${chain}`,
              `${targetLine}`,
              `TARGET HIT!  +${TARGET_BONUS}`,
              `Word points  +${result.movesScore}`,
              `Round bonus  +${ROUND_BONUS}`,
              `Time bonus  +${result.bonus - ROUND_BONUS - TARGET_BONUS - (result.perfect ? PERFECT_BONUS : 0)}`,
              ...(result.perfect ? [`PERFECT ROUND!  +${PERFECT_BONUS}`] : []),
            ]
          : [
              `${chain}`,
              `${targetLine}`,
              `Target missed — you ended on ${state.word}, not ${result.target}`,
              `Word points  +${result.movesScore}`,
              'No round bonus: aim for the target next time.',
            ]
        : [
            `${chain}`,
            `${targetLine}`,
            `The round ended: ${result.reason === 'time' ? 'out of time' : '3 wrong moves'}`,
            `Round score  +${state.roundScore}`,
          ];
      drawPanel(
        result.finished ? (result.targetHit ? 'Target hit!' : 'Round complete') : 'Round over',
        lines,
        state.roundIndex + 1 >= 5 ? 'Press Space to see your score' : 'Press Space for the next round',
        result.finished ? (result.targetHit ? PALETTE.gold : PALETTE.good) : PALETTE.bad,
      );
      text(`Total score ${state.score}`, FIELD.width / 2, FIELD.height - 36, 22, PALETTE.muted, 'center');
      return { tiles: [], buttons: [] };
    }

    // SCREEN_OVER
    drawPanel(
      'Game over',
      [
        `Score  ${state.score}`,
        `Best  ${best}`,
        `Rounds finished  ${state.roundsFinished} / 5`,
        `Targets hit  ${state.targetsHit} / 5`,
        `Words made  ${state.wordsMade}   ·   Best streak  ${state.bestStreak}`,
        '',
      ],
      'Press Space or click to play again',
      PALETTE.gold,
    );
    return { tiles: [], buttons: [] };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}
