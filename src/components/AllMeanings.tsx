import { useState } from "react";

type Sense = { partOfSpeech: string; definition: string };

/** The full list is a large file that few rounds need, so it loads when first opened. */
const AllMeanings = ({ word }: { word: string }) => {
  const [senses, setSenses] = useState<Sense[]>([]);
  const [message, setMessage] = useState("Loading...");

  const load = async () => {
    try {
      const all: Record<string, Sense[]> = (await import("../data/senses.json")).default;
      setSenses(all[word] ?? []);
    } catch {
      setMessage("Could not load the meanings. Check your connection and reload the page.");
    }
  };

  return (
    <details onToggle={(event) => event.currentTarget.open && load()}>
      <summary>Show all meanings</summary>
      {senses.length === 0 ? (
        <p>{message}</p>
      ) : (
        <ol className="meanings">
          {senses.map(({ partOfSpeech, definition }, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the list never changes order
            <li key={i}>
              <span className="part-of-speech">[{partOfSpeech}]</span> {definition}
            </li>
          ))}
        </ol>
      )}
    </details>
  );
};

export default AllMeanings;
