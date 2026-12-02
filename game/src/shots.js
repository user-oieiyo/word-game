// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh game for a fixed script, so the frame is what a short game
// really looks like and the same seed always gives the same frame. No scene cheats:
// every letter placed goes through the same state calls a player's click would.
import {
  ROUNDS_PER_GAME,
  nextRound,
  passRound,
  peek,
  placeLetter,
  removeLast,
  submitGuess,
} from "./state.js";
import { renderEnd, renderRound, setMessage, showScreen } from "./render.js";

/** Type the whole answer into the slots, one letter at a time. */
function typeAnswer(game) {
  for (const letter of game.round.word.blend) placeLetter(game.round, letter);
}

/** Submit a wrong guess that is one swap away from the answer, so the feedback row
    shows a mix of green, amber and grey — the way a real near-miss looks. */
function nearMissGuess(game) {
  const answer = game.round.word.blend;
  if (answer.length < 4) return false;
  const wrong = answer.split("");
  const tmp = wrong[1];
  wrong[1] = wrong[wrong.length - 1];
  wrong[wrong.length - 1] = tmp;
  if (wrong.join("") === answer) return false;
  for (const letter of wrong) placeLetter(game.round, letter);
  submitGuess(game);
  return true;
}

function clearPlaced(game) {
  while (removeLast(game.round)) {
    // keep taking letters back until the slots are empty
  }
}

/**
 * Set the game to the named scene (start, play or end; any other name is start) and
 * draw it. Returns the screen name drawn.
 */
export function stageShot(name, game, random) {
  if (name !== "play" && name !== "end") {
    showScreen("howto");
    return "howto";
  }
  showScreen("play");
  if (name === "play") {
    // Play two rounds properly first, so the scoreboard is alive: round 1 forged
    // clean, round 2 forged after one near miss. Then open round 3 mid-guess, with
    // a near miss already on the board and two letters placed.
    typeAnswer(game);
    submitGuess(game, game.round.startedAt + 12000);
    nextRound(game, random);
    nearMissGuess(game);
    clearPlaced(game);
    typeAnswer(game);
    submitGuess(game, game.round.startedAt + 30000);
    nextRound(game, random);
    renderRound(game);
    nearMissGuess(game);
    clearPlaced(game);
    placeLetter(game.round, game.round.word.blend[0]);
    placeLetter(game.round, game.round.word.blend[1]);
    // Draw everything again: the rack lost two tiles and the history gained a row.
    renderRound(game);
    setMessage("Two letters in — and one guess already taught you something.", "");
    return "play";
  }
  // End: play the whole game out. Most rounds forged clean, one with a near miss,
  // one with a peek, one passed — a believable 8-forged game, not a perfect one.
  const plan = ["clean", "miss", "clean", "peek", "clean", "miss", "clean", "clean", "pass", "clean"];
  for (let i = 0; i < ROUNDS_PER_GAME; i += 1) {
    const step = plan[i];
    if (step === "pass") {
      passRound(game);
    } else {
      if (step === "miss") nearMissGuess(game);
      if (step === "peek") peek(game.round);
      clearPlaced(game);
      typeAnswer(game);
      submitGuess(game, game.round.startedAt + 8000 + i * 1500);
    }
    if (i < ROUNDS_PER_GAME - 1) nextRound(game, random);
  }
  // nextRound on the last round marks the game over; the results list is complete.
  game.results.push({
    word: game.round.word,
    points: game.round.points,
    passed: game.round.passed,
    wrong: game.round.wrongCount,
    peeks: game.round.peekCount,
  });
  game.over = true;
  renderEnd(game);
  return "end";
}
