// Blendsmith's rules, as pure state: no DOM here, so the same logic drives the game,
// the screenshot scenes and the self-test. A game is 10 rounds; each round shows two
// parent words and a rack holding the blend's own letters, shuffled. The player fills
// the answer slots from the rack and submits. A wrong guess is scored letter by letter,
// Wordle-style, and stays on screen as feedback; a right guess forges the blend.
//
// Scoring, shown on the How to Play screen:
//   solve a round            +100
//   solved in under 20 s     +30, under 45 s +15
//   streak bonus             +10 for each round of the current streak past the first
//   each wrong guess         -10, each peek -15 (a round never pays less than 10)
//   passing a round          0, and the streak resets
import { WORDS, rackLetters } from "./words.js";
import { pickN, shuffle } from "./random.js";

export const ROUNDS_PER_GAME = 10;
export const BASE_POINTS = 100;
export const WRONG_GUESS_COST = 10;
export const PEEK_COST = 15;
export const MIN_ROUND_POINTS = 10;
export const FAST_BONUS_SECONDS = 20;
export const FAST_BONUS_POINTS = 30;
export const QUICK_BONUS_SECONDS = 45;
export const QUICK_BONUS_POINTS = 15;
export const STREAK_BONUS_PER_ROUND = 10;

/** Start a game: 10 distinct blends in a shuffled order, drawn with the given random. */
export function newGame(random) {
  const words = pickN(WORDS, ROUNDS_PER_GAME, random);
  return {
    words,
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    passed: 0,
    wrongGuesses: 0,
    peeks: 0,
    round: startRound(words[0], random),
    over: false,
    results: [],
  };
}

/** A fresh round for one blend: a shuffled rack, empty slots, no guesses yet. */
export function startRound(word, random) {
  const rack = shuffle(rackLetters(word).map((letter, index) => ({ letter, id: index })), random);
  return {
    word,
    rack,
    // slots[i] is the rack tile id placed there, or null; locked[i] marks a peeked letter.
    slots: new Array(word.blend.length).fill(null),
    locked: new Array(word.blend.length).fill(false),
    guesses: [],
    wrongCount: 0,
    peekCount: 0,
    startedAt: Date.now(),
    solvedAt: null,
    passed: false,
    points: 0,
  };
}

/** The word the player has placed so far, "" where a slot is empty. */
export function placedWord(round) {
  return round.slots
    .map((tileId) => {
      if (tileId === null) return "";
      return round.rack.find((tile) => tile.id === tileId).letter;
    })
    .join("");
}

/** True when every slot holds a tile. */
export function isFull(round) {
  return round.slots.every((tileId) => tileId !== null);
}

/** The rack tiles not yet placed. */
export function freeTiles(round) {
  const placed = new Set(round.slots.filter((tileId) => tileId !== null));
  return round.rack.filter((tile) => !placed.has(tile.id));
}

// Place the first free tile carrying `letter` into the first empty, unlocked slot.
// Returns true when a tile was placed.
export function placeLetter(round, letter) {
  const tile = freeTiles(round).find((t) => t.letter === letter);
  if (!tile) return false;
  const slot = round.slots.findIndex((tileId, i) => tileId === null && !round.locked[i]);
  if (slot === -1) return false;
  round.slots[slot] = tile.id;
  return true;
}

// Place a rack tile by id into the first empty, unlocked slot. Returns true on success.
export function placeTile(round, tileId) {
  if (round.slots.includes(tileId)) return false;
  const slot = round.slots.findIndex((tileId, i) => tileId === null && !round.locked[i]);
  if (slot === -1) return false;
  round.slots[slot] = tileId;
  return true;
}

// Take a tile back out of a slot (unless a peek locked it there). Returns true on success.
export function removeTile(round, slotIndex) {
  if (round.locked[slotIndex]) return false;
  if (round.slots[slotIndex] === null) return false;
  round.slots[slotIndex] = null;
  return true;
}

// Take the last placed, unlocked tile back out. Returns true when one was removed.
export function removeLast(round) {
  for (let i = round.slots.length - 1; i >= 0; i -= 1) {
    if (round.slots[i] !== null && !round.locked[i]) {
      round.slots[i] = null;
      return true;
    }
  }
  return false;
}

// Clear every unlocked slot, leaving peeked letters where they are.
export function clearSlots(round) {
  for (let i = 0; i < round.slots.length; i += 1) {
    if (!round.locked[i]) round.slots[i] = null;
  }
}

// Shuffle the rack's order; placed tiles stay placed.
export function reshuffleRack(round, random) {
  round.rack = shuffle(round.rack, random);
}

// Reveal the correct letter for the first empty slot and lock it there. Costs a peek.
export function peek(round) {
  const slot = round.slots.findIndex((tileId) => tileId === null);
  if (slot === -1) return false;
  const wanted = round.word.blend[slot];
  const tile = freeTiles(round).find((t) => t.letter === wanted);
  if (!tile) return false;
  round.slots[slot] = tile.id;
  round.locked[slot] = true;
  round.peekCount += 1;
  return true;
}

/**
 * Score one guess against the answer, Wordle-style, with duplicate letters handled
 * the way Wordle handles them: a letter counts as a hit only where it matches, then
 * as present only up to the times it still occurs in the answer.
 * Returns an array of "hit" | "present" | "miss", one per letter.
 */
export function evaluateGuess(guess, answer) {
  const marks = new Array(guess.length).fill("miss");
  const remaining = {};
  for (let i = 0; i < answer.length; i += 1) {
    if (guess[i] === answer[i]) marks[i] = "hit";
    else remaining[answer[i]] = (remaining[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (marks[i] === "hit") continue;
    const letter = guess[i];
    if ((remaining[letter] ?? 0) > 0) {
      marks[i] = "present";
      remaining[letter] -= 1;
    }
  }
  return marks;
}

/** Points for solving a round: base + speed + streak, minus wrong guesses and peeks. */
export function roundPoints(round, streakBefore, elapsedSeconds) {
  const speed =
    elapsedSeconds <= FAST_BONUS_SECONDS
      ? FAST_BONUS_POINTS
      : elapsedSeconds <= QUICK_BONUS_SECONDS
        ? QUICK_BONUS_POINTS
        : 0;
  const streak = STREAK_BONUS_PER_ROUND * Math.max(0, streakBefore);
  const total =
    BASE_POINTS + speed + streak - WRONG_GUESS_COST * round.wrongCount - PEEK_COST * round.peekCount;
  return Math.max(MIN_ROUND_POINTS, total);
}

// Submit the placed word. Returns { ok, correct, marks } — ok is false when the slots
// are not full. A correct guess closes the round and banks its points on the game.
export function submitGuess(game, now = Date.now()) {
  const round = game.round;
  if (!isFull(round)) return { ok: false, correct: false, marks: [] };
  const guess = placedWord(round);
  const marks = evaluateGuess(guess, round.word.blend);
  const correct = guess === round.word.blend;
  round.guesses.push({ guess, marks });
  if (!correct) {
    round.wrongCount += 1;
    game.wrongGuesses += 1;
    return { ok: true, correct: false, marks };
  }
  const elapsed = (now - round.startedAt) / 1000;
  round.solvedAt = now;
  round.points = roundPoints(round, game.streak, elapsed);
  game.score += round.points;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.solved += 1;
  return { ok: true, correct: true, marks };
}

// Give up on this round: reveal the answer, bank nothing, reset the streak.
export function passRound(game, now = Date.now()) {
  const round = game.round;
  round.passed = true;
  round.solvedAt = now;
  round.points = 0;
  game.passed += 1;
  game.streak = 0;
  return round;
}

// Move on to the next round, or end the game after the last one. Returns false when
// the game is over.
export function nextRound(game, random) {
  game.results.push({
    word: game.round.word,
    points: game.round.points,
    passed: game.round.passed,
    wrong: game.round.wrongCount,
    peeks: game.round.peekCount,
  });
  if (game.roundIndex + 1 >= ROUNDS_PER_GAME) {
    game.over = true;
    return false;
  }
  game.roundIndex += 1;
  game.round = startRound(game.words[game.roundIndex], random);
  return true;
}

// The player's rank title for the finished game, from the score out of 10 rounds.
export function rankTitle(game) {
  const max = ROUNDS_PER_GAME * (BASE_POINTS + FAST_BONUS_POINTS + STREAK_BONUS_PER_ROUND * 4);
  const share = game.score / max;
  if (game.solved === ROUNDS_PER_GAME && share >= 0.85) return "Master Blendsmith";
  if (share >= 0.7) return "Journeyman Blendsmith";
  if (share >= 0.5) return "Apprentice Blendsmith";
  if (game.solved >= 5) return "Word Welder";
  return "Forge Tender";
}
