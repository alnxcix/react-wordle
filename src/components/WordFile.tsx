import type { Ref } from "react";
import { WORDS } from "../game";
import AllMeanings from "./AllMeanings";

type Props = { ref: Ref<HTMLElement>; word: string | null; onPlayAgain: () => void };

const speak = (word: string) => {
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-US";
  utterance.rate = 0.8;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
};

const WordFile = ({ ref, word, onPlayAgain }: Props) => {
  const entry = word ? WORDS[word] : undefined;
  return (
    <section className="panel word-file" aria-labelledby="word-title" ref={ref}>
      <h2 className="panel-title" id="word-title">
        Word file
        {entry && <span>{entry.tier}</span>}
      </h2>
      <div className="panel-body">
        <p className="plate">{word ?? "?????"}</p>
        {word && entry ? (
          <>
            <p className="pronunciation">
              <span className="ipa">{entry.ipa}</span>
              {"speechSynthesis" in window && (
                <button className="pill" onClick={() => speak(word)} type="button">
                  Hear it
                </button>
              )}
            </p>
            <p className="definition">
              <span className="part-of-speech">[{entry.partOfSpeech}]</span> {entry.definition}
            </p>
            <AllMeanings word={word} />
            <div className="word-actions">
              <button className="pill accent" onClick={onPlayAgain} type="button">
                Play again
              </button>
              <a href={`https://en.wiktionary.org/wiki/${word}#English`}>More on Wiktionary</a>
            </div>
          </>
        ) : (
          <p className="definition">
            Finish the round to open this word's meaning and pronunciation.
          </p>
        )}
      </div>
    </section>
  );
};

export default WordFile;
