import { type Save, WORD_COUNT } from "../game";

const Status = ({ save }: { save: Save }) => {
  const winRate = save.played ? Math.round((save.won / save.played) * 100) : 0;
  const rows = [
    ["Played", save.played],
    ["Win rate", `${winRate}%`],
    ["Streak", save.streak],
    ["Best streak", save.bestStreak],
  ];
  return (
    <section className="panel" aria-labelledby="status-title">
      <h2 className="panel-title" id="status-title">
        Status
      </h2>
      <div className="panel-body">
        <dl className="stats">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <label className="lcd seen">
          <span>Words seen</span>
          <span>
            {save.seen.length}/{WORD_COUNT}
          </span>
          <progress max={WORD_COUNT} value={save.seen.length} />
        </label>
      </div>
    </section>
  );
};

export default Status;
