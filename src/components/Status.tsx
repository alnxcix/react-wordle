import { type Save, WORD_COUNT } from "../game";

const BARS = 100;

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
      {/* Fills with ink as the share of words seen grows. */}
      <svg
        aria-hidden="true"
        className="barcode"
        preserveAspectRatio="none"
        viewBox={`0 0 ${BARS} 1`}
      >
        {Array.from({ length: BARS }, (_, i) => (
          <rect
            height="1"
            // biome-ignore lint/suspicious/noArrayIndexKey: bars are fixed positions
            key={i}
            opacity={i < (seen / WORD_COUNT) * BARS ? 1 : 0.2}
            width={0.25 + ((i * 7) % 5) * 0.14}
            x={i}
          />
        ))}
      </svg>
    </footer>
  );
};

export default Status;
