import guessList from "./data/guesses.txt?raw";
import wordData from "./data/words.json";

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

export type Mark = "correct" | "present" | "absent";

export type Entry = {
  ipa: string;
  partOfSpeech: string;
  definition: string;
  tier: "common" | "rare";
};

export type Save = {
  secret: string;
  guesses: string[];
  /** Words already finished, so none repeats until the whole list has been played. */
  seen: string[];
  played: number;
  won: number;
  streak: number;
  bestStreak: number;
};

export const WORDS = wordData as Record<string, Entry>;
export const WORD_COUNT = Object.keys(WORDS).length;

const ACCEPTED = new Set([...(guessList.match(/[a-z]{5}/g) ?? []), ...Object.keys(WORDS)]);
const SAVE_KEY = "react-wordle:save";

/** Each secret letter is used up once, so a repeated guess letter is never over-reported. */
export function score(guess: string, secret: string): Mark[] {
  const marks: Mark[] = Array(WORD_LENGTH).fill("absent");
  const unmatched = [...secret];

  for (const [i, letter] of [...guess].entries()) {
    if (letter === secret[i]) {
      marks[i] = "correct";
      unmatched[i] = "";
    }
  }
  for (const [i, letter] of [...guess].entries()) {
    const at = unmatched.indexOf(letter);
    if (marks[i] === "absent" && at !== -1) {
      marks[i] = "present";
      unmatched[at] = "";
    }
  }
  return marks;
}

export function keyMarks(guesses: string[], secret: string): Record<string, Mark> {
  const strength: Mark[] = ["absent", "present", "correct"];
  const keys: Record<string, Mark> = {};
  for (const guess of guesses) {
    for (const [i, mark] of score(guess, secret).entries()) {
      const letter = guess[i] as string;
      const current = keys[letter];
      if (!current || strength.indexOf(mark) > strength.indexOf(current)) keys[letter] = mark;
    }
  }
  return keys;
}

export const isWon = ({ guesses, secret }: Save) => guesses.at(-1) === secret;
export const isFinished = (save: Save) => isWon(save) || save.guesses.length >= MAX_GUESSES;

export function rejectionFor(guess: string, guesses: string[]): string | null {
  if (guess.length < WORD_LENGTH) return "Needs five letters";
  if (guesses.includes(guess)) return "Already tried";
  if (!ACCEPTED.has(guess)) return "Not in word list";
  return null;
}

export function submitGuess(save: Save, guess: string): Save {
  const next = { ...save, guesses: [...save.guesses, guess] };
  if (!isFinished(next)) return next;

  const streak = isWon(next) ? save.streak + 1 : 0;
  return {
    ...next,
    seen: [...save.seen, save.secret],
    played: save.played + 1,
    won: save.won + (isWon(next) ? 1 : 0),
    streak,
    bestStreak: Math.max(save.bestStreak, streak),
  };
}

export function nextRound(save: Save): Save {
  const seen = save.seen.length >= WORD_COUNT ? [] : save.seen;
  const pool = Object.keys(WORDS).filter((word) => word !== save.secret && !seen.includes(word));
  const secret = pool[Math.floor(Math.random() * pool.length)] as string;
  return { ...save, seen, secret, guesses: [] };
}

const isWordArray = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.every((word) => typeof word === "string" && /^[a-z]{5}$/.test(word));

const toCount = (value: unknown) => (Number.isSafeInteger(value) ? Math.max(0, Number(value)) : 0);

/** Browser storage is editable and can outlive a word list update, so nothing in it is trusted. */
export function loadSave(): Save {
  let stored: Partial<Record<keyof Save, unknown>> = {};
  try {
    stored = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "{}") ?? {};
  } catch {
    // Storage is blocked or corrupt: start fresh.
  }

  const seen = isWordArray(stored.seen) ? stored.seen.filter((word) => word in WORDS) : [];
  const save: Save = {
    secret: "",
    guesses: [],
    seen: [...new Set(seen)],
    played: toCount(stored.played),
    won: toCount(stored.won),
    streak: toCount(stored.streak),
    bestStreak: toCount(stored.bestStreak),
  };

  const { secret, guesses } = stored;
  const canResume =
    typeof secret === "string" &&
    Object.hasOwn(WORDS, secret) &&
    isWordArray(guesses) &&
    guesses.length <= MAX_GUESSES;
  return canResume ? { ...save, secret, guesses } : nextRound(save);
}

export function storeSave(save: Save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Storage is blocked or full: the round still works, it just won't survive a reload.
  }
}
