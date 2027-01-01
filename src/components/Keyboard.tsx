import type { Mark } from "../game";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

type Props = { marks: Record<string, Mark>; onPress: (key: string) => void };

const Keyboard = ({ marks, onPress }: Props) => (
  <section className="keyboard" aria-label="Keyboard">
    {ROWS.map((row, i) => (
      <div className="key-row" key={row}>
        {i === 2 && (
          <button className="key wide" onClick={() => onPress("enter")} type="button">
            Enter
          </button>
        )}
        {[...row].map((letter) => (
          <button
            aria-label={marks[letter] ? `${letter}, ${marks[letter]}` : letter}
            className="key"
            data-mark={marks[letter]}
            key={letter}
            onClick={() => onPress(letter)}
            type="button"
          >
            {letter}
          </button>
        ))}
        {i === 2 && (
          <button
            aria-label="Backspace"
            className="key wide"
            onClick={() => onPress("backspace")}
            type="button"
          >
            Del
          </button>
        )}
      </div>
    ))}
  </section>
);

export default Keyboard;
