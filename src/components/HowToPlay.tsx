import { useRef } from "react";
import type { Mark } from "../game";
import Tile from "./Tile";

const EXAMPLES: { word: string; at: number; mark: Mark; meaning: string }[] = [
  { word: "weary", at: 0, mark: "correct", meaning: "is in the word, in this exact spot." },
  { word: "pills", at: 1, mark: "present", meaning: "is in the word, but in another spot." },
  { word: "vague", at: 3, mark: "absent", meaning: "is not in the word, or not this many times." },
];

const HowToPlay = () => {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="pill" onClick={() => dialog.current?.showModal()} type="button">
        Help
      </button>
      <dialog aria-labelledby="how-to-play" ref={dialog}>
        <h2 className="panel-title" id="how-to-play">
          How to play
        </h2>
        <div className="panel-body">
          <p>Guess the secret five-letter word in six tries. After each guess the tiles change:</p>
          {EXAMPLES.map(({ word, at, mark, meaning }) => (
            <div className="example lcd" key={word}>
              <div className="row">
                {[...word].map((letter, i) => (
                  <Tile
                    key={letter + word.indexOf(letter, i)}
                    letter={letter}
                    mark={i === at ? mark : undefined}
                  />
                ))}
              </div>
              <p>
                <strong>{word[at]}</strong> {meaning}
              </p>
            </div>
          ))}
          <p>When the round ends, you get the word's meaning and how to say it.</p>
          <form method="dialog">
            <button className="pill accent" type="submit">
              Got it
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
};

export default HowToPlay;
