// Parses the labelled response contract the prompts ask the model to follow.
//
// Shared by ResponseSection and the conversations archive, which previously
// carried two separate, subtly different parsers.
//
// Behaviours worth noting, all fixes rather than ports:
//   - Block fields (QUOTE, CONTEXT, SUMMARY, DIVERGENCE) continue across lines
//     until the next known label, so a multi-line CONTEXT is kept whole.
//   - Single-line fields (SOURCE, REFERENCE_URL, REFLECT, QUESTION) do not
//     absorb the lines after them. A closing sentence following a reference
//     used to get glued onto the end of the URL.
//   - DIVERGENCE (where traditions genuinely differ) is its own section rather
//     than being absorbed into whichever quote preceded it.
//   - REFLECT and QUESTION are captured at all. Reflect mode's open question
//     and Ask Me's questions are the entire point of those modes, and both
//     were previously parsed and thrown away.
//   - Unlabelled prose is kept as `opening` (before any label) or `closing`
//     (after a single-line label), so the warm framing sentences survive.
//
// Anything that does not follow the contract is left alone — callers render
// unparsed responses as prose rather than guessing at structure.

const QUOTE_FIELDS = {
  QUOTE: { key: 'quote', block: true },
  SOURCE: { key: 'source', block: false },
  REFERENCE_URL: { key: 'referenceUrl', block: false },
  CONTEXT: { key: 'context', block: true }
};

const DOC_FIELDS = {
  SUMMARY: { key: 'summary', block: true },
  DIVERGENCE: { key: 'divergence', block: true },
  REFLECT: { key: 'reflect', block: false }
};

const QUESTION = 'QUESTION';

const LABELS = [...Object.keys(QUOTE_FIELDS), ...Object.keys(DOC_FIELDS), QUESTION];

const stripMarkdown = (value) => value.replace(/\*\*/g, '').trim();

const labelAt = (line) => LABELS.find((label) => line.startsWith(`${label}:`));

export function parseResponse(response) {
  const doc = {
    quotes: [],
    questions: [],
    summary: '',
    divergence: '',
    reflect: '',
    opening: '',
    closing: ''
  };

  if (!response) return doc;

  const opening = [];
  const closing = [];
  let quote = null;
  let seenLabel = false;
  let target = null; // where unlabelled continuation lines get appended

  const commit = () => {
    if (quote?.quote) doc.quotes.push(quote);
    quote = null;
  };

  for (const raw of response.split('\n')) {
    const line = raw.trim();
    if (!line) continue;

    const label = labelAt(line);

    if (!label) {
      const text = stripMarkdown(line);
      if (target) {
        target.on[target.key] = `${target.on[target.key]} ${text}`.trim();
      } else if (seenLabel) {
        closing.push(text);
      } else {
        opening.push(text);
      }
      continue;
    }

    seenLabel = true;
    const value = stripMarkdown(line.slice(label.length + 1));
    target = null;

    if (label === 'QUOTE') {
      commit();
      quote = { quote: value };
      target = { on: quote, key: 'quote' };
    } else if (label === QUESTION) {
      if (value) doc.questions.push(value);
    } else if (QUOTE_FIELDS[label] && quote) {
      const { key, block } = QUOTE_FIELDS[label];
      quote[key] = value;
      if (block) target = { on: quote, key };
    } else if (DOC_FIELDS[label]) {
      const { key, block } = DOC_FIELDS[label];
      doc[key] = value;
      if (block) target = { on: doc, key };
    }
    // A known label somewhere we do not model (e.g. a stray SOURCE before any
    // QUOTE) leaves target null, so following prose is not misattributed.
  }

  commit();
  doc.opening = opening.join(' ');
  doc.closing = closing.join(' ');
  return doc;
}
