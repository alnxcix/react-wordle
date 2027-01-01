// Syncs words.json and senses.json with word-list.json: fetches new words, drops removed ones.
// words.json holds the one meaning shown first and is yours to edit. senses.json holds every meaning.
// Existing entries are kept as they are. To refetch a word, delete its entry from words.json.
// Wiktionary throttles per-word requests, so every call here covers a batch of words.
import { readFile, writeFile } from "node:fs/promises";

const LIST = new URL("../src/data/word-list.json", import.meta.url);
const WORDS = new URL("../src/data/words.json", import.meta.url);
const SENSES = new URL("../src/data/senses.json", import.meta.url);
const WORDS_PER_REQUEST = 50; // The API's limit for page titles.
const PARTS_OF_SPEECH =
  /^===+ ?(Noun|Proper noun|Verb|Adjective|Adverb|Preposition|Conjunction|Pronoun|Determiner|Numeral|Particle|Interjection) ?===+$/;
const LABELS = /\{\{(lb|lbl|label|tlb)\|[^{}]*\}\}/g;

async function callApi(params, attempt = 1) {
  const response = await fetch("https://en.wiktionary.org/w/api.php", {
    method: "POST",
    headers: { "User-Agent": "wordlist-builder/1.0" },
    body: new URLSearchParams({ format: "json", formatversion: "2", ...params }),
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 429 && attempt <= 3) {
    const seconds = Number(response.headers.get("retry-after")) || 30;
    console.info(`Wiktionary asked to wait ${seconds}s`);
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    return callApi(params, attempt + 1);
  }
  if (!response.ok) throw new Error(`Wiktionary answered HTTP ${response.status}`);
  return response.json();
}

async function fetchEnglishSections(words) {
  const { query } = await callApi({
    action: "query",
    prop: "revisions",
    rvprop: "content",
    rvslots: "main",
    titles: words.join("|"),
  });
  return query.pages.map(({ title, revisions }) => {
    const page = revisions?.[0].slots.main.content ?? "";
    const english = page.split(/^==English==$/m)[1]?.split(/^==[^=]/m)[0] ?? "";
    return { word: title, english };
  });
}

/** Prefers a General American reading, then one without an accent label, then the first listed. */
function findIpa(english) {
  const templates = (english.match(/\{\{IPA\|en\|[^}]*\}\}/g) ?? []).filter((t) => /\|\//.test(t));
  const american = templates.find(
    (t) => /\b(GA|GenAm|US|United States)\b/.test(t) && !t.includes("unstressed"),
  );
  const unlabelled = templates.find((t) => !t.includes("|a="));
  return (american ?? unlabelled ?? templates[0])?.match(/\|(\/[^/|<]+\/)/)?.[1];
}

/** Every sense in page order, still in wiki markup. Examples and quotations are left out. */
function findSenses(english) {
  const senses = [];
  let partOfSpeech;
  for (const line of english.replace(/<!--[\s\S]*?-->/g, "").split("\n")) {
    if (line.startsWith("=")) partOfSpeech = line.match(PARTS_OF_SPEECH)?.[1].toLowerCase();
    if (!partOfSpeech || !/^#+ /.test(line)) continue;
    const markup = line
      .replace(/^#+ /, "")
      .replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, "")
      .replace(/\{\{(senseno|sno)\|[^{}]*\}\}/g, "another sense") // Only resolves on the word's own page.
      .replace(
        /\{\{(senseid|sid|defdate|rfdef|rfv-sense|rfquote-sense|attn|attention)\|[^{}]*\}\}/g,
        "",
      )
      .trim();
    if (markup.replace(LABELS, "").trim()) senses.push({ partOfSpeech, markup });
  }
  return senses;
}

const toText = (html) =>
  html
    .replace(/<style\b[\s\S]*?<\/style>|<sup[^>]*class="reference[\s\S]*?<\/sup>/g, "")
    .replace(/<sup\b[^>]*>/g, "^")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

async function renderMarkup(snippets) {
  const { parse } = await callApi({
    action: "parse",
    contentmodel: "wikitext",
    prop: "text",
    disablelimitreport: "1",
    text: snippets.map((markup) => `<div class="sense">${markup}</div>`).join("\n"),
  });
  return parse.text.split('<div class="sense">').slice(1).map(toText);
}

const readJson = async (url) => JSON.parse(await readFile(url, "utf8").catch(() => "{}"));
const writeJson = (url, data) => writeFile(url, `${JSON.stringify(data, null, 2)}\n`);

const list = JSON.parse(await readFile(LIST, "utf8"));
const known = await readJson(WORDS);
const allSenses = await readJson(SENSES);
const tiers = Object.entries(list).flatMap(([tier, words]) => words.map((word) => [word, tier]));
const missing = tiers.map(([word]) => word).filter((word) => !known[word] || !allSenses[word]);

for (let i = 0; i < missing.length; i += WORDS_PER_REQUEST) {
  const sections = await fetchEnglishSections(missing.slice(i, i + WORDS_PER_REQUEST));
  const found = sections
    .map(({ word, english }) => ({ word, ipa: findIpa(english), senses: findSenses(english) }))
    .filter(({ word, ipa, senses }) => (ipa || known[word]) && senses.length > 0);

  // The main meaning goes first and without its labels, followed by all meanings with them.
  const snippets = found.flatMap(({ senses }) => [
    senses[0].markup.replace(LABELS, ""),
    ...senses.map(({ markup }) => markup),
  ]);
  const texts = await renderMarkup(snippets);
  if (texts.length !== snippets.length || texts.some((text) => text.includes("Lua error"))) {
    throw new Error("Wiktionary returned a garbled batch");
  }

  for (const { word, ipa, senses } of found) {
    const [definition, ...definitions] = texts.splice(0, senses.length + 1);
    known[word] ??= { ipa, partOfSpeech: senses[0].partOfSpeech, definition };
    allSenses[word] = senses
      .map(({ partOfSpeech }, at) => ({ partOfSpeech, definition: definitions[at] }))
      .filter((sense) => sense.definition);
  }
}

const complete = tiers.filter(([word]) => known[word] && allSenses[word]);
await writeJson(
  WORDS,
  Object.fromEntries(complete.map(([word, tier]) => [word, { ...known[word], tier }])),
);
await writeJson(SENSES, Object.fromEntries(complete.map(([word]) => [word, allSenses[word]])));
console.info(`${complete.length} words saved, ${missing.length} looked up`);

const failed = missing.filter((word) => !known[word] || !allSenses[word]);
if (failed.length > 0) {
  console.error(`No definition or pronunciation found for: ${failed.join(", ")}`);
  process.exitCode = 1;
}
