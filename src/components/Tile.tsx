import type { Mark } from "../game";

type Props = { letter?: string; mark?: Mark };

const Tile = ({ letter, mark }: Props) => (
  <span className="tile" data-filled={Boolean(letter)} data-mark={mark}>
    {letter}
    {mark && <span className="sr-only"> {mark}, </span>}
  </span>
);

export default Tile;
