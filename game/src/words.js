// Blendsmith's word list: real English portmanteau words — new words forged from two
// older ones. Each entry names the blend, its two parent words, the blend's anatomy as
// segments, a one-line definition and a category. A segment is [source, start, end] where
// source 0 = parent A, 1 = parent B, and 2 = a linking letter the blend adds that neither
// parent holds (a literal letter, given as the second element instead of indices). The
// segments, read in order, spell the blend exactly; tools/validate-words.mjs checks that.
export const WORDS = [
  { blend: "SMOG", a: "SMOKE", b: "FOG", parts: [[0, 0, 2], [1, 1, 3]], def: "Hazy, dirty air hanging over a city", cat: "Weather" },
  { blend: "BRUNCH", a: "BREAKFAST", b: "LUNCH", parts: [[0, 0, 2], [1, 1, 5]], def: "A late-morning meal, breakfast meets lunch", cat: "Food" },
  { blend: "MOTEL", a: "MOTOR", b: "HOTEL", parts: [[0, 0, 3], [1, 3, 5]], def: "A roadside hotel for motorists", cat: "Travel" },
  { blend: "SPORK", a: "SPOON", b: "FORK", parts: [[0, 0, 2], [1, 1, 4]], def: "A spoon with fork tines", cat: "Food" },
  { blend: "CHILLAX", a: "CHILL", b: "RELAX", parts: [[0, 0, 5], [1, 3, 5]], def: "To relax completely", cat: "Slang" },
  { blend: "FRENEMY", a: "FRIEND", b: "ENEMY", parts: [[0, 0, 2], [1, 0, 5]], def: "A friend who secretly competes with you", cat: "People" },
  { blend: "BROMANCE", a: "BRO", b: "ROMANCE", parts: [[0, 0, 3], [1, 2, 7]], def: "A close, non-romantic friendship between men", cat: "People" },
  { blend: "GLAMPING", a: "GLAMOUR", b: "CAMPING", parts: [[0, 0, 4], [1, 3, 7]], def: "Camping with glamour: beds, lights, comfort", cat: "Travel" },
  { blend: "PODCAST", a: "POD", b: "BROADCAST", parts: [[0, 0, 3], [1, 5, 9]], def: "An audio show you download and play anywhere", cat: "Tech" },
  { blend: "WEBINAR", a: "WEB", b: "SEMINAR", parts: [[0, 0, 3], [1, 3, 7]], def: "A seminar held on the web", cat: "Tech" },
  { blend: "EDUTAINMENT", a: "EDUCATION", b: "ENTERTAINMENT", parts: [[0, 0, 3], [1, 5, 13]], def: "Learning disguised as entertainment", cat: "Ideas" },
  { blend: "INFOMERCIAL", a: "INFORMATION", b: "COMMERCIAL", parts: [[0, 0, 4], [1, 3, 10]], def: "A long advert that teaches you something", cat: "TV" },
  { blend: "WORKAHOLIC", a: "WORK", b: "ALCOHOLIC", parts: [[0, 0, 4], [1, 0, 1], [1, 4, 9]], def: "Someone addicted to their work", cat: "People" },
  { blend: "CHOCOHOLIC", a: "CHOCOLATE", b: "ALCOHOLIC", parts: [[0, 0, 5], [1, 4, 9]], def: "Someone addicted to chocolate", cat: "Food" },
  { blend: "TELETHON", a: "TELEVISION", b: "MARATHON", parts: [[0, 0, 4], [1, 4, 8]], def: "A marathon TV fundraiser", cat: "TV" },
  { blend: "ROMCOM", a: "ROMANCE", b: "COMEDY", parts: [[0, 0, 3], [1, 0, 3]], def: "A romantic comedy film", cat: "Film" },
  { blend: "BIOPIC", a: "BIOGRAPHY", b: "PICTURE", parts: [[0, 0, 3], [1, 0, 3]], def: "A film about a real person's life", cat: "Film" },
  { blend: "BREXIT", a: "BRITAIN", b: "EXIT", parts: [[0, 0, 2], [1, 0, 4]], def: "Britain's exit from the EU", cat: "News" },
  { blend: "BIT", a: "BINARY", b: "DIGIT", parts: [[0, 0, 1], [1, 3, 5]], def: "The smallest unit of computer data", cat: "Tech" },
  { blend: "MODEM", a: "MODULATOR", b: "DEMODULATOR", parts: [[0, 0, 3], [1, 1, 3]], def: "The box that links your home to the internet", cat: "Tech" },
  { blend: "PIXEL", a: "PICTURE", b: "ELEMENT", parts: [[0, 0, 2], [2, "X"], [1, 0, 2]], def: "One tiny dot of a picture on screen", cat: "Tech" },
  { blend: "CYBORG", a: "CYBERNETIC", b: "ORGANISM", parts: [[0, 0, 3], [1, 0, 3]], def: "A person with machine parts", cat: "Sci-fi" },
  { blend: "EMAIL", a: "ELECTRONIC", b: "MAIL", parts: [[0, 0, 1], [1, 0, 4]], def: "Mail that travels by wire, not by post", cat: "Tech" },
  { blend: "EMOTICON", a: "EMOTION", b: "ICON", parts: [[0, 0, 5], [1, 1, 4]], def: "A typed face, like :-)", cat: "Tech" },
  { blend: "NETIQUETTE", a: "NETWORK", b: "ETIQUETTE", parts: [[0, 0, 3], [1, 2, 9]], def: "Good manners on the internet", cat: "Tech" },
  { blend: "MALWARE", a: "MALICIOUS", b: "SOFTWARE", parts: [[0, 0, 3], [1, 4, 8]], def: "Software built to harm your computer", cat: "Tech" },
  { blend: "BLOG", a: "WEB", b: "LOG", parts: [[0, 2, 3], [1, 0, 3]], def: "An online diary on the web", cat: "Tech" },
  { blend: "VLOG", a: "VIDEO", b: "LOG", parts: [[0, 0, 1], [1, 0, 3]], def: "A video diary", cat: "Tech" },
  { blend: "CHORTLE", a: "CHUCKLE", b: "SNORT", parts: [[0, 0, 2], [1, 2, 5], [0, 5, 7]], def: "A joyful, snorting laugh", cat: "Language" },
  { blend: "GALUMPH", a: "GALLOP", b: "TRIUMPH", parts: [[0, 0, 3], [1, 3, 7]], def: "To move clumsily, but triumphantly", cat: "Language" },
  { blend: "SLITHY", a: "SLIMY", b: "LITHE", parts: [[0, 0, 3], [1, 2, 4], [0, 4, 5]], def: "Slimy and lithe, like the Jabberwock's prey", cat: "Language" },
  { blend: "TANGELO", a: "TANGERINE", b: "POMELO", parts: [[0, 0, 4], [1, 3, 6]], def: "A citrus fruit, part tangerine", cat: "Food" },
  { blend: "PLUMCOT", a: "PLUM", b: "APRICOT", parts: [[0, 0, 4], [1, 4, 7]], def: "A plum crossed with an apricot", cat: "Food" },
  { blend: "LIGER", a: "LION", b: "TIGER", parts: [[0, 0, 2], [1, 2, 5]], def: "A lion crossed with a tiger", cat: "Animals" },
  { blend: "TIGON", a: "TIGER", b: "LION", parts: [[0, 0, 2], [0, 2, 3], [1, 2, 4]], def: "A tiger crossed with a lion", cat: "Animals" },
  { blend: "ZORSE", a: "ZEBRA", b: "HORSE", parts: [[0, 0, 1], [1, 1, 5]], def: "A zebra crossed with a horse", cat: "Animals" },
  { blend: "ZONKEY", a: "ZEBRA", b: "DONKEY", parts: [[0, 0, 1], [1, 1, 6]], def: "A zebra crossed with a donkey", cat: "Animals" },
  { blend: "BEEFALO", a: "BEEF", b: "BUFFALO", parts: [[0, 0, 4], [1, 4, 7]], def: "A cow crossed with a buffalo", cat: "Animals" },
  { blend: "CRONUT", a: "CROISSANT", b: "DONUT", parts: [[0, 0, 3], [1, 2, 5]], def: "A croissant fried like a donut", cat: "Food" },
  { blend: "CRUFFIN", a: "CROISSANT", b: "MUFFIN", parts: [[0, 0, 2], [1, 1, 6]], def: "A croissant baked like a muffin", cat: "Food" },
  { blend: "BROOKIE", a: "BROWNIE", b: "COOKIE", parts: [[0, 0, 3], [1, 2, 6]], def: "A brownie baked with a cookie", cat: "Food" },
  { blend: "FROYO", a: "FROZEN", b: "YOGURT", parts: [[0, 0, 2], [0, 2, 3], [1, 0, 2]], def: "Frozen yogurt, the lighter ice cream", cat: "Food" },
  { blend: "JEGGINGS", a: "JEANS", b: "LEGGINGS", parts: [[0, 0, 2], [1, 2, 8]], def: "Jeans with the stretch of leggings", cat: "Fashion" },
  { blend: "SKORT", a: "SKIRT", b: "SHORTS", parts: [[0, 0, 2], [1, 2, 5]], def: "Shorts that look like a skirt", cat: "Fashion" },
  { blend: "TANKINI", a: "TANK", b: "BIKINI", parts: [[0, 0, 4], [1, 3, 6]], def: "A swimsuit: tank top plus bikini bottom", cat: "Fashion" },
  { blend: "PHABLET", a: "PHONE", b: "TABLET", parts: [[0, 0, 2], [1, 1, 6]], def: "A phone nearly as big as a tablet", cat: "Tech" },
  { blend: "NETBOOK", a: "INTERNET", b: "NOTEBOOK", parts: [[0, 5, 8], [1, 4, 8]], def: "A tiny laptop made for the web", cat: "Tech" },
  { blend: "BREATHALYZER", a: "BREATH", b: "ANALYZER", parts: [[0, 0, 6], [1, 2, 8]], def: "A device that tests your breath for alcohol", cat: "Tech" },
  { blend: "ELECTROCUTE", a: "ELECTRIC", b: "EXECUTE", parts: [[0, 0, 6], [2, "O"], [1, 3, 7]], def: "To shock with electricity", cat: "Science" },
  { blend: "HAZMAT", a: "HAZARDOUS", b: "MATERIALS", parts: [[0, 0, 3], [1, 0, 3]], def: "Hazardous materials, handled with care", cat: "Science" },
  { blend: "INTERPOL", a: "INTERNATIONAL", b: "POLICE", parts: [[0, 0, 5], [1, 0, 3]], def: "The international police organisation", cat: "News" },
  { blend: "SIMULCAST", a: "SIMULTANEOUS", b: "BROADCAST", parts: [[0, 0, 5], [1, 5, 9]], def: "Broadcast at the same moment everywhere", cat: "TV" },
  { blend: "TELECAST", a: "TELEVISION", b: "BROADCAST", parts: [[0, 0, 4], [1, 5, 9]], def: "A programme broadcast on television", cat: "TV" },
  { blend: "NEWSCAST", a: "NEWS", b: "BROADCAST", parts: [[0, 0, 4], [1, 5, 9]], def: "A broadcast of the news", cat: "TV" },
  { blend: "HANGRY", a: "HUNGRY", b: "ANGRY", parts: [[0, 0, 1], [1, 0, 5]], def: "Angry because you are hungry", cat: "Slang" },
  { blend: "MANSPLAIN", a: "MAN", b: "EXPLAIN", parts: [[0, 0, 3], [2, "S"], [1, 2, 7]], def: "To explain in a condescending way", cat: "Slang" },
  { blend: "STAYCATION", a: "STAY", b: "VACATION", parts: [[0, 0, 4], [1, 2, 8]], def: "A holiday spent at home", cat: "Travel" },
  { blend: "COSPLAY", a: "COSTUME", b: "PLAY", parts: [[0, 0, 3], [1, 0, 4]], def: "Dressing up as a character you love", cat: "Fun" },
  { blend: "FANFIC", a: "FAN", b: "FICTION", parts: [[0, 0, 3], [1, 0, 3]], def: "Stories fans write about their favourites", cat: "Fun" },
  { blend: "GINORMOUS", a: "GIANT", b: "ENORMOUS", parts: [[0, 0, 2], [1, 1, 8]], def: "Enormously, giganticly huge", cat: "Language" },
  { blend: "HUMONGOUS", a: "HUGE", b: "MONSTROUS", parts: [[0, 0, 2], [1, 0, 3], [2, "G"], [1, 6, 9]], def: "Huge beyond huge", cat: "Language" },
  { blend: "MOCKUMENTARY", a: "MOCK", b: "DOCUMENTARY", parts: [[0, 0, 4], [1, 3, 11]], def: "A fake documentary, played for laughs", cat: "Film" },
  { blend: "DOCUDRAMA", a: "DOCUMENTARY", b: "DRAMA", parts: [[0, 0, 4], [1, 0, 5]], def: "A drama based on real events", cat: "Film" },
];

// Every blend's letters, shuffled, are the tile rack the player forges from: the rack is
// exactly the blend's own letters, so every round is always solvable.
export function rackLetters(word) {
  return word.blend.split("");
}

// The blend's anatomy as coloured segments for the "Forged!" reveal: each segment names
// which parent it came from (0 = A, 1 = B, 2 = a linking letter) and its text.
export function blendSegments(word) {
  return word.parts.map(([source, start, end]) => {
    if (source === 2) return { source, text: start };
    const parent = source === 0 ? word.a : word.b;
    return { source, text: parent.slice(start, end) };
  });
}

// Each parent word with a flag per letter: true where the letter survives into the blend.
export function parentSurvivors(word) {
  const usedA = new Array(word.a.length).fill(false);
  const usedB = new Array(word.b.length).fill(false);
  for (const [source, start, end] of word.parts) {
    if (source === 2) continue;
    const used = source === 0 ? usedA : usedB;
    for (let i = start; i < end; i += 1) used[i] = true;
  }
  return { a: usedA, b: usedB };
}
