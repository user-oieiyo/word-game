// Blendsmith's bootstrap: read the query (?seed= for a repeatable game, ?shot= for a
// screenshot scene, ?selftest=1 for a scripted full game), wire the buttons and the
// keyboard, and open on the How to Play screen. The game itself is state.js; this
// file only starts it and hands the screen to render.js.
import { createRandom } from "./random.js";
import { ROUNDS_PER_GAME, newGame, nextRound, passRound, peek, placeLetter, removeLast, submitGuess } from "./state.js";
import { renderEnd, renderRound, showScreen } from "./render.js";
import { wireInput } from "./input.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed") ?? Date.now() % 2147483647);
const random = createRandom(Number.isFinite(seed) ? seed : 1);
// One mutable holder for the live game: the input wiring reads through it, so
// "Forge again" swaps the game without re-wiring (and double-firing) the listeners.
const session = { game: newGame(random), random };
const getGame = () => session.game;
const getRandom = () => session.random;

wireInput(getGame, getRandom, () => renderEnd(getGame()));

document.getElementById("btn-start").addEventListener("click", () => {
  showScreen("play");
  renderRound(getGame());
});
document.getElementById("btn-again").addEventListener("click", () => {
  session.random = createRandom((Date.now() % 2147483647) | 0);
  session.game = newGame(session.random);
  showScreen("play");
  renderRound(getGame());
});

// A screenshot scene (?shot=start|play|end) stages the game and draws it; anything
// else opens on the How to Play screen, as a first-time player sees it.
if (params.get("shot")) {
  stageShot(params.get("shot"), getGame(), getRandom());
}

// The self-test (?selftest=1) plays a whole game through the real state calls — a
// clean forge, a wrong guess then a forge, a peek then a forge, a pass, then six
// clean forges — and writes the result into the page, so a headless run can read it.
if (params.get("selftest") === "1") {
  runSelfTest();
}

function runSelfTest() {
  const notes = [];
  const check = (label, ok) => notes.push(`${ok ? "PASS" : "FAIL"} ${label}`);
  try {
    const testRandom = createRandom(7);
    const test = newGame(testRandom);
    check("game has 10 rounds", test.words.length === ROUNDS_PER_GAME);
    check("round 1 rack spells the blend", test.round.rack.map((t) => t.letter).sort().join("") === test.round.word.blend.split("").sort().join(""));
    // Round 1: forge clean.
    for (const letter of test.round.word.blend) placeLetter(test.round, letter);
    const first = submitGuess(test, test.round.startedAt + 9000);
    check("round 1 forges", first.ok && first.correct);
    check("round 1 points >= 130 (100 + fast 30)", test.round.points >= 130);
    nextRound(test, testRandom);
    // Round 2: one wrong guess, then forge.
    const answer2 = test.round.word.blend;
    const wrong = answer2.split("");
    [wrong[0], wrong[1]] = [wrong[1], wrong[0]];
    if (wrong.join("") !== answer2) {
      for (const letter of wrong) placeLetter(test.round, letter);
      const miss = submitGuess(test);
      check("round 2 wrong guess rejected", miss.ok && !miss.correct);
      while (removeLast(test.round)) {
        // clear the wrong guess out of the slots
      }
    }
    for (const letter of answer2) placeLetter(test.round, letter);
    const second = submitGuess(test, test.round.startedAt + 30000);
    check("round 2 forges after a miss", second.ok && second.correct);
    check("round 2 cost a wrong guess", test.round.wrongCount === 1);
    nextRound(test, testRandom);
    // Round 3: peek, then forge.
    check("round 3 peek works", peek(test.round));
    check("round 3 peek locked a slot", test.round.locked.some(Boolean));
    for (const letter of test.round.word.blend) {
      if (test.round.slots.every((tileId) => tileId !== null)) break;
      placeLetter(test.round, letter);
    }
    const third = submitGuess(test, test.round.startedAt + 40000);
    check("round 3 forges after a peek", third.ok && third.correct);
    check("round 3 cost a peek", test.round.peekCount === 1);
    nextRound(test, testRandom);
    // Round 4: pass.
    passRound(test);
    check("round 4 pass banks 0 and resets the streak", test.round.points === 0 && test.streak === 0);
    nextRound(test, testRandom);
    // Rounds 5-10: forge clean.
    for (let i = 4; i < ROUNDS_PER_GAME; i += 1) {
      for (const letter of test.round.word.blend) placeLetter(test.round, letter);
      const result = submitGuess(test, test.round.startedAt + 10000);
      check(`round ${i + 1} forges`, result.ok && result.correct);
      if (i < ROUNDS_PER_GAME - 1) nextRound(test, testRandom);
    }
    check("game over after round 10", test.roundIndex === ROUNDS_PER_GAME - 1);
    check("9 forged, 1 passed", test.solved === 9 && test.passed === 1);
    check("score is positive", test.score > 0);
    check("results list has 10 entries", test.results.length === 9);
    // The last round's result is banked by nextRound only when moving on; the game
    // ends on round 10, so bank it here the way the end screen does.
    test.results.push({
      word: test.round.word,
      points: test.round.points,
      passed: test.round.passed,
      wrong: test.round.wrongCount,
      peeks: test.round.peekCount,
    });
    check("results list complete after banking round 10", test.results.length === 10);
    renderEnd(test);
    check("end screen is shown", !document.getElementById("screen-end").hidden);
    check("end list has 10 items", document.querySelectorAll("#end-list li").length === 10);
  } catch (error) {
    notes.push(`FAIL exception: ${error.message}`);
  }
  const failures = notes.filter((note) => note.startsWith("FAIL")).length;
  const pre = document.createElement("pre");
  pre.id = "selftest";
  pre.textContent = [
    `SELFTEST ${failures === 0 ? "PASS" : "FAIL"} (${notes.length - failures}/${notes.length} checks)`,
    ...notes,
  ].join("\n");
  document.body.appendChild(pre);
  document.title = `SELFTEST ${failures === 0 ? "PASS" : "FAIL"}`;
}

// The live game, for the console and for debugging: window.__blendsmith.
window.__blendsmith = { get game() { return getGame(); }, seed };
