import { MAX_GUESSES, score, WORD_LENGTH } from "../game";
import Tile from "./Tile";

type Props = {
  draft: string;
  guesses: string[];
  /** Goes up with every refused guess, which restarts the shake animation. */
  rejections: number;
  revealing: boolean;
  secret: string;
};

const Board = ({ draft, guesses, rejections, revealing, secret }: Props) => (
  <ol className="board" aria-label="Guesses">
    {Array.from({ length: MAX_GUESSES }, (_, row) => {
      const isCurrent = row === guesses.length;
      const guess = guesses[row];
      const letters = guess ?? (isCurrent ? draft : "");
      const marks = guess ? score(guess, secret) : [];
      const classes = [
        "row",
        isCurrent && rejections > 0 && "shake",
        revealing && row === guesses.length - 1 && "reveal",
      ];
      return (
        <li
          className={classes.filter(Boolean).join(" ")}
          key={isCurrent ? `${row}-${rejections}` : row}
        >
          {Array.from({ length: WORD_LENGTH }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: tiles are fixed positions
            <Tile key={i} letter={letters[i]} mark={marks[i]} />
          ))}
        </li>
      );
    })}
  </ol>
);

export default Board;
