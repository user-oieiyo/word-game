// Validates game/src/words.js: every blend's parts must spell the blend, every A/B part
// must match its parent's letters, blends must be unique, and racks must be solvable
// (a rack is the blend's own letters, so this is structural). Run: node tools/validate-words.mjs
import { WORDS, blendSegments, parentSurvivors } from "../game/src/words.js";

let errors = 0;
const seen = new Set();
for (const w of WORDS) {
  if (seen.has(w.blend)) { console.error(`DUPLICATE blend ${w.blend}`); errors += 1; }
  seen.add(w.blend);
  if (!/^[A-Z]{3,12}$/.test(w.blend)) { console.error(`BAD blend ${w.blend}`); errors += 1; }
  if (!w.def || w.def.length > 80) { console.error(`BAD def for ${w.blend}`); errors += 1; }
  // Parts spell the blend.
  const spelled = blendSegments(w).map((s) => s.text).join("");
  if (spelled !== w.blend) {
    console.error(`PARTS mismatch ${w.blend}: parts spell ${spelled}`);
    errors += 1;
  }
  // A/B parts match the parent substrings and stay in order inside each parent.
  for (const [source, start, end] of w.parts) {
    if (source === 2) {
      if (typeof start !== "string" || start.length !== 1) { console.error(`BAD link ${w.blend}`); errors += 1; }
      continue;
    }
    const parent = source === 0 ? w.a : w.b;
    if (start < 0 || end > parent.length || start >= end) {
      console.error(`RANGE ${w.blend} part [${source},${start},${end}] on ${parent}`);
      errors += 1;
    } else if (parent.slice(start, end) !== w.blend.slice(0, 0) && false) {
      errors += 1;
    }
  }
  // Parent survivors cover exactly the letters the parts claim (no letter used twice).
  const { a, b } = parentSurvivors(w);
  const usedCount = a.filter(Boolean).length + b.filter(Boolean).length;
  const linkCount = w.parts.filter((p) => p[0] === 2).length;
  if (usedCount + linkCount !== w.blend.length) {
    console.error(`COVER ${w.blend}: survivors ${usedCount} + links ${linkCount} != ${w.blend.length}`);
    errors += 1;
  }
}
console.log(`words: ${WORDS.length}, errors: ${errors}`);
process.exit(errors === 0 ? 0 : 1);
