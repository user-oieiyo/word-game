// Blendsmith's rendering: every screen is plain DOM, so the words stay big and readable
// in a screenshot. render.js never owns game logic — it draws what state.js decides.
import {
  ROUNDS_PER_GAME,
  freeTiles,
  isFull,
  placedWord,
  rankTitle,
} from "./state.js";
import { blendSegments, parentSurvivors } from "./words.js";

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const id of ["screen-howto", "screen-play", "screen-end"]) {
    $(id).hidden = id !== `screen-${name}`;
  }
}

/** The top bar: score, round and streak. */
export function renderStats(game) {
  $("stat-score").textContent = String(game.score);
  $("stat-round").textContent = `${Math.min(game.roundIndex + 1, ROUNDS_PER_GAME)} / ${ROUNDS_PER_GAME}`;
  $("stat-streak").textContent = game.streak > 0 ? `×${game.streak}` : "0";
}

/** The two parent words, the category and the blend's length. */
export function renderIngredients(round) {
  $("parent-a").textContent = round.word.a;
  $("parent-b").textContent = round.word.b;
  $("blend-cat").textContent = round.word.cat;
  $("blend-length").textContent = `${round.word.blend.length} letters`;
}

/** The answer slots: filled tiles, locked (peeked) tiles, empty slots. */
export function renderSlots(round) {
  const slots = $("slots");
  slots.replaceChildren();
  round.slots.forEach((tileId, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "slot" + (tileId !== null ? " filled" : "") + (round.locked[i] ? " locked" : "");
    button.dataset.slot = String(i);
    if (tileId !== null) {
      button.textContent = round.rack.find((tile) => tile.id === tileId).letter;
      button.title = round.locked[i] ? "Peeked letter — locked in place" : "Click to take this letter back";
    } else {
      button.textContent = "";
      button.title = "Empty slot";
    }
    slots.appendChild(button);
  });
}

/** The rack: every tile not yet placed, in rack order. */
export function renderRack(round) {
  const rack = $("rack");
  rack.replaceChildren();
  const placed = new Set(round.slots.filter((tileId) => tileId !== null));
  for (const tile of round.rack) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tile" + (placed.has(tile.id) ? " used" : "");
    button.dataset.tile = String(tile.id);
    button.textContent = tile.letter;
    button.title = "Click to place this letter";
    rack.appendChild(button);
  }
}

/** Past guesses for this round, each letter coloured hit / present / miss. */
export function renderHistory(round) {
  const history = $("history");
  history.replaceChildren();
  for (const { guess, marks } of round.guesses) {
    const row = document.createElement("div");
    row.className = "guess-row";
    guess.split("").forEach((letter, i) => {
      const mini = document.createElement("span");
      mini.className = `mini ${marks[i]}`;
      mini.textContent = letter;
      row.appendChild(mini);
    });
    const note = document.createElement("span");
    note.className = "guess-note";
    const hits = marks.filter((m) => m === "hit").length;
    const presents = marks.filter((m) => m === "present").length;
    note.textContent =
      hits === guess.length
        ? "forged!"
        : `${hits} in place · ${presents} in the word, wrong place`;
    row.appendChild(note);
    history.appendChild(row);
  }
}

/** The message line under the slots. */
export function setMessage(text, kind = "") {
  const el = $("message");
  el.textContent = text;
  el.className = `message ${kind}`.trim();
}

/** One parent word with the letters that survive into the blend kept bright and the
    letters the blend drops dimmed and struck through. */
function parentRecipe(word, parent, survivors) {
  const span = document.createElement("span");
  span.className = "recipe";
  parent.split("").forEach((letter, i) => {
    const piece = document.createElement("span");
    piece.textContent = letter;
    piece.className = survivors[i] ? "keep-" + (parent === word.a ? "a" : "b") : "dim";
    span.appendChild(piece);
  });
  return span;
}

/** The "Forged!" panel: the recipe, the blend in its parent colours, the definition
    and the points this round paid. */
export function renderForged(game) {
  const round = game.round;
  const word = round.word;
  const panel = $("forged");
  $("forged-title").textContent = round.passed ? "The answer was…" : "Forged!";
  const anatomy = $("forged-anatomy");
  anatomy.replaceChildren();
  const { a, b } = parentSurvivors(word);
  const recipe = document.createElement("div");
  recipe.className = "recipe";
  recipe.appendChild(parentRecipe(word, word.a, a));
  const plus = document.createElement("span");
  plus.textContent = " + ";
  recipe.appendChild(plus);
  recipe.appendChild(parentRecipe(word, word.b, b));
  const equals = document.createElement("span");
  equals.textContent = " = ";
  recipe.appendChild(equals);
  const blend = document.createElement("span");
  blend.className = "blend-line";
  for (const seg of blendSegments(word)) {
    const piece = document.createElement("span");
    piece.className = seg.source === 0 ? "seg-a" : seg.source === 1 ? "seg-b" : "seg-link";
    piece.textContent = seg.text;
    blend.appendChild(piece);
  }
  recipe.appendChild(blend);
  anatomy.appendChild(recipe);
  $("forged-def").textContent = `“${word.blend}” — ${word.def}`;
  $("forged-points").textContent = round.passed
    ? "Passed — no points, and the streak resets."
    : `+${round.points} points this round · ${game.score} total`;
  panel.hidden = false;
  $("btn-forge").disabled = true;
  $("btn-peek").disabled = true;
  $("btn-shuffle").disabled = true;
  $("btn-pass").disabled = true;
}

export function hideForged() {
  $("forged").hidden = true;
  $("btn-forge").disabled = false;
  $("btn-peek").disabled = false;
  $("btn-shuffle").disabled = false;
  $("btn-pass").disabled = false;
}

/** A whole round, drawn fresh: ingredients, slots, rack, history, stats. */
export function renderRound(game) {
  renderStats(game);
  renderIngredients(game.round);
  renderSlots(game.round);
  renderRack(game.round);
  renderHistory(game.round);
  $("btn-forge").disabled = !isFull(game.round);
  setMessage("Melt the two words together — forge their blend.");
  $("status").textContent =
    `Round ${game.roundIndex + 1} of ${ROUNDS_PER_GAME}. ` +
    `${game.round.word.a} plus ${game.round.word.b}. ` +
    `${game.round.word.blend.length} letters. Score ${game.score}.`;
}

/** The end screen: rank, totals and the blend book of all ten rounds. */
export function renderEnd(game) {
  renderStats(game);
  $("end-rank").textContent = rankTitle(game);
  $("end-score").textContent = String(game.score);
  $("end-solved").textContent = `${game.solved} / ${ROUNDS_PER_GAME}`;
  $("end-streak").textContent = String(game.bestStreak);
  // Totals come from the banked results, so staged games and real games agree.
  $("end-wrong").textContent = String(game.results.reduce((sum, r) => sum + r.wrong, 0));
  $("end-peeks").textContent = String(game.results.reduce((sum, r) => sum + r.peeks, 0));
  const list = $("end-list");
  list.replaceChildren();
  for (const result of game.results) {
    const item = document.createElement("li");
    const text = document.createElement("span");
    text.className = "end-item-text";
    const name = document.createElement("strong");
    name.textContent = result.word.blend;
    text.appendChild(name);
    text.appendChild(document.createTextNode(` — ${result.word.a} + ${result.word.b}: ${result.word.def}`));
    item.appendChild(text);
    const pts = document.createElement("span");
    pts.className = "pts";
    pts.textContent = result.passed ? "passed" : `+${result.points}`;
    if (result.passed) pts.classList.add("passed");
    item.appendChild(pts);
    list.appendChild(item);
  }
  showScreen("end");
}

// Re-exported for main.js and the self-test: what the player has placed so far.
export { freeTiles, placedWord };
