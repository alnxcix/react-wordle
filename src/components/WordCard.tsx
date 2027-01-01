import type { Ref } from "react";
import { WORDS } from "../game";

type Props = { ref: Ref<HTMLElement>; word: string; onPlayAgain: () => void };

const speak = (word: string) => {
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-US";
  utterance.rate = 0.8;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
};

const WordCard = ({ ref, word, onPlayAgain }: Props) => {
  const entry = WORDS[word];
  if (!entry) return null;
  return (
    <section className="word-card" aria-labelledby="word" ref={ref}>
      <div className="word-row">
        <h2 id="word">{word}</h2>
        <span className="ipa">{entry.ipa}</span>
        {"speechSynthesis" in window && (
          <button className="link" onClick={() => speak(word)} type="button">
            Hear it
          </button>
        )}
      </div>
      <p className="kind">
        {entry.partOfSpeech} / {entry.tier}
      </p>
      <p className="definition">{entry.definition}</p>
      <div className="word-row">
        <p className="source">
          <a href={`https://en.wiktionary.org/wiki/${word}#English`}>More on Wiktionary</a>
          <small>
            Text adapted, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
          </small>
        </p>
        <button className="sticker" onClick={onPlayAgain} type="button">
          Play again
        </button>
      </div>
    </section>
  );
};

export default WordCard;
