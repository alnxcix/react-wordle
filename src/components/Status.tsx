import { type Save, WORD_COUNT } from "../game";

const Status = ({ save }: { save: Save }) => {
  const winRate = save.played ? Math.round((save.won / save.played) * 100) : 0;
  const stats = [
    ["Played", save.played],
    ["Won", `${winRate}%`],
    ["Streak", save.streak],
    ["Best", save.bestStreak],
    ["Seen", `${save.seen.length}/${WORD_COUNT}`],
  ];
  return (
    <dl className="stats">
      {stats.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
};

export default Status;
