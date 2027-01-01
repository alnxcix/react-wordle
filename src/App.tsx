import { useEffect, useEffectEvent, useRef, useState } from "react";
import Banner from "./components/Banner";
import Board from "./components/Board";
import HowToPlay from "./components/HowToPlay";
import Keyboard from "./components/Keyboard";
import Status from "./components/Status";
import ThemeToggle from "./components/ThemeToggle";
import WordFile from "./components/WordFile";
import {
  isFinished,
  isWon,
  keyMarks,
  loadSave,
  MAX_GUESSES,
  nextRound,
  rejectionFor,
  type Save,
  storeSave,
  submitGuess,
  WORD_LENGTH,
} from "./game";

/** Matches the tile reveal animation in styles.css. */
const REVEAL_MS = 1100;

const App = () => {
  const [save, setSave] = useState(loadSave);
  const [draft, setDraft] = useState("");
  const [rejection, setRejection] = useState({ text: "", count: 0 });
  /** The state before the latest guess, held while its tiles are still turning. */
  const [beforeReveal, setBeforeReveal] = useState<Save | null>(null);
  const wordFile = useRef<HTMLElement>(null);

  // Everything outside the board reads `settled`, so nothing gives the result away early.
  const revealing = beforeReveal !== null;
  const settled = beforeReveal ?? save;
  const finished = isFinished(settled);
  const won = isWon(settled);

  const playAgain = () => {
    setSave(nextRound(save));
    setDraft("");
    window.scrollTo(0, 0); // On phones the word file sits below the board.
  };

  const submit = () => {
    const text = rejectionFor(draft, save.guesses);
    if (text) {
      setRejection({ text, count: rejection.count + 1 });
      return;
    }
    setSave(submitGuess(save, draft));
    setDraft("");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setBeforeReveal(save);
  };

  const press = (key: string) => {
    if (key === "enter") {
      if (revealing) return;
      if (finished) playAgain();
      else submit();
      return;
    }
    if (isFinished(save)) return;
    setRejection({ ...rejection, text: "" });
    if (key === "backspace") setDraft(draft.slice(0, -1));
    else if (draft.length < WORD_LENGTH) setDraft(draft + key);
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector("dialog[open]")) return;

    const key = event.key.toLowerCase();
    if (key === "enter") {
      // A focused button or link handles Enter itself.
      if (event.repeat || (event.target as Element).closest?.("button, a, summary")) return;
    } else if (key !== "backspace" && !/^[a-z]$/.test(key)) return;
    press(key);
  });

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => storeSave(save), [save]);

  useEffect(() => {
    if (!beforeReveal) return;
    const timer = setTimeout(() => setBeforeReveal(null), REVEAL_MS);
    return () => clearTimeout(timer);
  }, [beforeReveal]);

  useEffect(() => {
    if (finished) wordFile.current?.scrollIntoView({ block: "nearest" });
  }, [finished]);

  const tries = `${save.guesses.length} ${save.guesses.length === 1 ? "try" : "tries"}`;
  let message = rejection.text || `Guess ${settled.guesses.length + 1} of ${MAX_GUESSES}`;
  if (finished) message = won ? `Solved in ${tries}!` : `It was ${save.secret}`;

  return (
    // Keeps mouse clicks from focusing buttons, so a later Enter submits the guess instead.
    // biome-ignore lint/a11y/noStaticElementInteractions: not a control, only guards focus
    <div
      className="frame"
      onMouseDown={(event) => {
        if ((event.target as Element).closest("button, summary")) event.preventDefault();
      }}
    >
      <header className="intro">
        <Banner
          progress={won ? 1 : settled.guesses.length / (MAX_GUESSES + 2)}
          lost={finished && !won}
        />
        <div className="title-row">
          <h1>React Wordle</h1>
          <div className="actions">
            <HowToPlay />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="device">
        <div className="lcd board-lcd">
          <Board
            draft={draft}
            guesses={save.guesses}
            rejections={rejection.count}
            revealing={revealing}
            secret={save.secret}
          />
        </div>
        <p className="lcd message" role="status">
          {message}
        </p>
        <Keyboard marks={keyMarks(settled.guesses, save.secret)} onPress={press} />
        <div className="grille" aria-hidden="true" />
      </main>

      <div className="panels">
        <WordFile ref={wordFile} word={finished ? save.secret : null} onPlayAgain={playAgain} />
        <Status save={settled} />
      </div>

      <footer className="hints">
        <p className="keys">
          <kbd>A-Z</kbd> Type <kbd>Enter</kbd> Submit <kbd>Backspace</kbd> Delete
        </p>
        <p>
          Words from <a href="https://en.wiktionary.org/">Wiktionary</a>, some shortened (
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)
        </p>
      </footer>
    </div>
  );
};

export default App;
