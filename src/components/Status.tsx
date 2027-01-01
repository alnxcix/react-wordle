import { type Save, WORD_COUNT } from "../game";

const Status = ({ save }: { save: Save }) => {
  const seen = save.seen.length;
  const winRate = save.played ? Math.round((save.won / save.played) * 100) : 0;
  const stats = [
    ["Played", save.played],
    ["Won", `${winRate}%`],
    ["Streak", save.streak],
    ["Best", save.bestStreak],
    ["Seen", `${seen}/${WORD_COUNT}`],
  ];
  return (
    <footer>
      <dl className="stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {/* One bar per word in the game, inked once that word has been seen. */}
      <svg
        aria-hidden="true"
        className="barcode"
        preserveAspectRatio="none"
        viewBox={`0 0 ${WORD_COUNT} 1`}
      >
        {Array.from({ length: WORD_COUNT }, (_, i) => (
          <rect
            height="1"
            // biome-ignore lint/suspicious/noArrayIndexKey: bars are fixed positions
            key={i}
            opacity={i < seen ? 1 : 0.2}
            width={0.3 + ((i * 7) % 5) * 0.12}
            x={i}
          />
        ))}
      </svg>
    </footer>
  );
};

export default Status;
