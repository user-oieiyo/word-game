// Blendsmith's input: keyboard and mouse both drive the same state calls, so a round
// plays identically either way. input.js never touches the rules — it asks state.js
// what happened and render.js to draw it.
import {
  clearSlots,
  isFull,
  nextRound,
  passRound,
  peek,
  placeLetter,
  placeTile,
  removeLast,
  removeTile,
  reshuffleRack,
  submitGuess,
} from "./state.js";
import {
  hideForged,
  renderForged,
  renderHistory,
  renderRack,
  renderRound,
  renderSlots,
  renderStats,
  setMessage,
  showScreen,
} from "./render.js";

export function wireInput(getGame, getRandom, onGameOver) {
  const $ = (id) => document.getElementById(id);
  const game = () => getGame();
  const random = () => getRandom();
  const round = () => game().round;

  function refreshAfterMove() {
    renderSlots(round());
    renderRack(round());
    $("btn-forge").disabled = !isFull(round());
  }

  function forge() {
    if (!isFull(round())) {
      setMessage("Fill every slot first — the forge needs all the letters.", "bad");
      return;
    }
    const result = submitGuess(game());
    if (!result.correct) {
      renderHistory(round());
      renderSlots(round());
      const slots = document.querySelectorAll("#slots .slot");
      slots.forEach((slot) => slot.classList.add("shake"));
      setTimeout(() => slots.forEach((slot) => slot.classList.remove("shake")), 320);
      setMessage(
        `Not quite — ${result.marks.filter((m) => m === "hit").length} letter(s) in place. ` +
          `Green is right, amber is in the word somewhere else. −10 points.`,
        "bad",
      );
      refreshAfterMove();
      return;
    }
    renderStats(game());
    renderHistory(round());
    renderForged(game());
    setMessage("Forged! See the recipe below, then on to the next word.", "good");
    $("status").textContent = `Forged ${round().word.blend}. ${round().points} points. Score ${game().score}.`;
  }

  function giveUp() {
    passRound(game());
    // Show the answer in the slots so the player can read it.
    const answer = round().word.blend;
    clearSlots(round());
    for (const letter of answer) placeLetter(round(), letter);
    renderSlots(round());
    renderHistory(round());
    renderForged(game());
    setMessage(`The blend was ${answer}. No points this round — the streak resets.`, "bad");
  }

  function next() {
    hideForged();
    if (!nextRound(game(), random())) {
      onGameOver();
      return;
    }
    renderRound(game());
  }

  $("btn-forge").addEventListener("click", forge);
  $("btn-next").addEventListener("click", next);
  $("btn-pass").addEventListener("click", giveUp);
  $("btn-peek").addEventListener("click", () => {
    if (peek(round())) {
      game().peeks += 1;
      renderSlots(round());
      renderRack(round());
      $("btn-forge").disabled = !isFull(round());
      setMessage("One letter revealed and locked in — −15 points when you forge it.", "");
    } else {
      setMessage("Nothing left to peek — every slot is filled.", "bad");
    }
  });
  $("btn-shuffle").addEventListener("click", () => {
    reshuffleRack(round(), random());
    renderRack(round());
  });
  $("btn-help").addEventListener("click", () => showScreen("howto"));

  $("slots").addEventListener("click", (event) => {
    const slot = event.target.closest(".slot");
    if (!slot) return;
    if (removeTile(round(), Number(slot.dataset.slot))) refreshAfterMove();
  });
  $("rack").addEventListener("click", (event) => {
    const tile = event.target.closest(".tile");
    if (!tile || tile.classList.contains("used")) return;
    if (placeTile(round(), Number(tile.dataset.tile))) refreshAfterMove();
  });

  document.addEventListener("keydown", (event) => {
    if ($("screen-play").hidden) return;
    if (!$("forged").hidden) {
      if (event.key === "Enter") next();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      forge();
    } else if (event.key === "Backspace") {
      event.preventDefault();
      if (removeLast(round())) refreshAfterMove();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      if (placeLetter(round(), event.key.toUpperCase())) refreshAfterMove();
    }
  });
}
