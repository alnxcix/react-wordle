import senses from "./data/senses.json";
import wordList from "./data/word-list.json";
import { keyMarks, loadSave, nextRound, rejectionFor, score, submitGuess, WORDS } from "./game";

const fresh = {
  secret: "crane",
  guesses: [],
  seen: [],
  played: 0,
  won: 0,
  streak: 0,
  bestStreak: 0,
};
const short = (guess: string, secret: string) =>
  score(guess, secret)
    .map((mark) => mark[0])
    .join("");

beforeEach(() => localStorage.clear());

test("marks repeated letters only as often as the secret has them", () => {
  expect(short("crane", "crane")).toBe("ccccc");
  expect(short("sleep", "apple")).toBe("appap"); // one E in the secret, so the second E is absent
  expect(short("happy", "apple")).toBe("apcpa"); // two Ps in the secret, so both count
  expect(short("geese", "crane")).toBe("aaaac"); // the exact match wins over earlier copies
});

test("a key keeps its best mark", () => {
  expect(keyMarks(["eagle", "crane"], "crane")).toMatchObject({ e: "correct", g: "absent" });
  expect(keyMarks(["crane", "eagle"], "crane").a).toBe("correct");
});

test("refuses short, unknown and repeated guesses", () => {
  expect(rejectionFor("cat", [])).toBe("Needs five letters");
  expect(rejectionFor("zzzzz", [])).toBe("Not in word list");
  expect(rejectionFor("crane", ["crane"])).toBe("Already tried");
  expect(rejectionFor("crane", [])).toBeNull();
});

test("counts a round once it is won or lost", () => {
  const won = submitGuess(fresh, "crane");
  expect(won).toMatchObject({ played: 1, won: 1, streak: 1, bestStreak: 1, seen: ["crane"] });

  let lost = { ...won, secret: "fjord", guesses: [] as string[] };
  for (const guess of ["apple", "bread", "chief", "corny", "happy"])
    lost = submitGuess(lost, guess);
  expect(lost.played).toBe(1);
  expect(submitGuess(lost, "ideal")).toMatchObject({ played: 2, won: 1, streak: 0, bestStreak: 1 });
});

test("no word repeats until all have been seen", () => {
  const words = Object.keys(WORDS);
  const [last, ...seen] = words;
  expect(nextRound({ ...fresh, seen, secret: seen[0] as string }).secret).toBe(last);

  const restarted = nextRound({ ...fresh, seen: words, secret: "crane" });
  expect(restarted.seen).toEqual([]);
  expect(restarted.secret).not.toBe("crane");
});

test("resumes a stored round and survives a broken one", () => {
  const stored = { ...fresh, guesses: ["apple"], played: 3 };
  localStorage.setItem("react-wordle:save", JSON.stringify(stored));
  expect(loadSave()).toEqual(stored);

  for (const broken of [
    "{",
    "null",
    "[]",
    '{"secret":"gone!","guesses":["x"],"seen":5,"won":-1}',
  ]) {
    localStorage.setItem("react-wordle:save", broken);
    expect(loadSave()).toMatchObject({ guesses: [], seen: [], won: 0 });
    expect(WORDS).toHaveProperty(loadSave().secret);
  }
});

test("words.json matches word-list.json (if this fails, run `npm run words`)", () => {
  expect(Object.keys(WORDS)).toEqual([...wordList.common, ...wordList.rare]);
  expect(Object.keys(senses)).toEqual(Object.keys(WORDS));
  for (const [word, { ipa, definition }] of Object.entries(WORDS)) {
    expect(word).toMatch(/^[a-z]{5}$/);
    expect(ipa).toMatch(/^\/.+\/$/);
    expect(definition.length).toBeGreaterThan(3);
  }
});
