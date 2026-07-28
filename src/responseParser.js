// Parses the labelled response contract the prompts ask the model to follow.
//
// Shared by ResponseSection and the conversations archive, which previously
// carried two separate, subtly different parsers.
//
// Two behaviours worth noting, both fixes rather than ports:
//   - Field values continue across lines until the next known label, so a
//     multi-line CONTEXT is kept whole instead of being truncated to its
//     first line.
//   - DIVERGENCE (where traditions genuinely differ, requested for all-texts
//     answers) is captured as its own section instead of being absorbed into
//     whichever quote happened to precede it.
//
// Anything the model returns that does not follow the contract is left alone —
// callers render unparsed responses as prose rather than guessing at structure.

const QUOTE_FIELDS = {
  QUOTE: 'quote',
  SOURCE: 'source',
  REFERENCE_URL: 'referenceUrl',
  CONTEXT: 'context'
};

const DOC_FIELDS = {
  SUMMARY: 'summary',
  DIVERGENCE: 'divergence'
};

const LABELS = [...Object.keys(QUOTE_FIELDS), ...Object.keys(DOC_FIELDS), 'REFLECT'];

const stripMarkdown = (value) => value.replace(/\*\*/g, '').trim();

const labelAt = (line) => LABELS.find((label) => line.startsWith(`${label}:`));

export function parseResponse(response) {
  const empty = { quotes: [], summary: '', divergence: '' };
  if (!response) return empty;

  const quotes = [];
  const doc = { summary: '', divergence: '' };
  let quote = null;
  let target = null; // where unlabelled continuation lines get appended

  const commit = () => {
    if (quote?.quote) quotes.push(quote);
    quote = null;
  };

  const append = (text) => {
    if (!target) return;
    target.on[target.key] = `${target.on[target.key]} ${text}`.trim();
  };

  for (const raw of response.split('\n')) {
    const line = raw.trim();
    if (!line) continue;

    const label = labelAt(line);
    if (!label) {
      append(stripMarkdown(line));
      continue;
    }

    const value = stripMarkdown(line.slice(label.length + 1));

    if (label === 'QUOTE') {
      commit();
      quote = { quote: value };
      target = { on: quote, key: 'quote' };
    } else if (QUOTE_FIELDS[label] && quote) {
      const key = QUOTE_FIELDS[label];
      quote[key] = value;
      target = { on: quote, key };
    } else if (DOC_FIELDS[label]) {
      const key = DOC_FIELDS[label];
      doc[key] = value;
      target = { on: doc, key };
    } else {
      // A known label in a position we do not model (e.g. REFLECT, or a stray
      // SOURCE before any QUOTE). Stop appending rather than misattributing it.
      target = null;
    }
  }

  commit();
  return { quotes, ...doc };
}
