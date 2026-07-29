import React, { useState, useMemo } from 'react';
import { cleanUrl } from '../utils';
import { parseResponse } from '../responseParser.js';
import { getScripture } from '../scriptures.js';
import { CRISIS_MESSAGE } from '../crisisDetection.js';
import prompts from '../prompts.js';

// Each mode asks the model for a different shape of answer, so each gets a
// layout built for that shape. Previously all four collapsed into two
// renderers — Guidance and Understand both produced a flat grid of equal
// cards, Reflect and Ask Me both produced undifferentiated paragraphs — which
// made four genuinely different experiences look like one.

const LOADING_TEXT = {
  guidance: 'Seeking divine wisdom...',
  understand: 'Finding the passage...',
  reflect: 'Choosing one passage...',
  socratic: 'Sitting with your question...'
};

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy quote:', err);
    }
  };

  return (
    <button type="button" className="ghost-btn copy-btn" onClick={onCopy} title="Copy Quote">
      <i className="fas fa-copy" aria-hidden="true"></i>
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
};

const Citation = ({ source, url, children }) => {
  const href = cleanUrl(url);
  return (
    <div className="source-content">
      <span className="quote-source">{source}</span>
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="quote-link"
          title="View Reference"
        >
          <i className="fas fa-external-link-alt" aria-hidden="true"></i>
        </a>
      )}
      {children}
    </div>
  );
};

const Disclaimer = () => (
  <p className="humility-disclaimer" role="note">
    <i className="fas fa-circle-info" aria-hidden="true"></i>
    {prompts.humilityDisclaimer}
  </p>
);

// Fallback for anything that does not follow the labelled contract, including
// responses stored before a label existed. Known labels are surfaced cleanly.
const FreeformResponse = ({ response }) => {
  const blocks = useMemo(() => {
    const KNOWN_LABELS = [
      'QUOTE', 'SOURCE', 'REFERENCE_URL', 'CONTEXT', 'REFLECT', 'QUESTION', 'SUMMARY', 'DIVERGENCE'
    ];
    return response
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, index) => {
        const labelMatch = KNOWN_LABELS.find((label) => line.startsWith(`${label}:`));
        if (labelMatch) {
          const value = line.substring(labelMatch.length + 1).trim().replace(/\*\*/g, '');
          return { type: 'labeled', key: index, label: labelMatch, value };
        }
        return { type: 'text', key: index, value: line.replace(/\*\*/g, '') };
      });
  }, [response]);

  const prettyLabel = (label) => label.charAt(0) + label.slice(1).toLowerCase().replace('_', ' ');

  return (
    <div className="freeform-response">
      {blocks.map((block) => {
        if (block.type === 'labeled') {
          if (block.label === 'REFERENCE_URL') {
            const url = cleanUrl(block.value);
            if (!url) return null;
            return (
              <p key={block.key} className="freeform-reference">
                <a href={url} target="_blank" rel="noopener noreferrer">
                  View reference <i className="fas fa-external-link-alt"></i>
                </a>
              </p>
            );
          }
          return (
            <p key={block.key} className="freeform-labeled">
              <span className="freeform-label">{prettyLabel(block.label)}: </span>
              {block.value}
            </p>
          );
        }
        return (
          <p key={block.key} className="freeform-text">
            {block.value}
          </p>
        );
      })}
    </div>
  );
};

/* --- Seek Guidance: several passages of equal weight, then a summary ------ */

const GuidanceResponse = ({ parsed, scripture }) => (
  <>
    {parsed.quotes.length > 0 && (
      <div className="quotes-section">
        <h3 className="quotes-title">{scripture.title}</h3>
        {parsed.quotes.map((quote, index) => (
          <div key={`${quote.source || 'passage'}-${index}`} className="quote-card">
            <div className="quote-content">
              <blockquote className="quote-text">{quote.quote}</blockquote>
              <div className="source-section">
                <Citation source={quote.source} url={quote.referenceUrl} />
              </div>
              {quote.context && (
                <div className="context-section">
                  <h4 className="section-title">Context</h4>
                  <div className="context-content">{quote.context}</div>
                </div>
              )}
              <div className="quote-actions">
                <CopyButton text={quote.quote} />
              </div>
            </div>
          </div>
        ))}
      </div>
    )}

    {parsed.divergence && (
      <div className="divergence-section">
        <h3 className="divergence-title">Where these traditions differ</h3>
        <div className="divergence-content">{parsed.divergence}</div>
      </div>
    )}

    <div className="summary-section">
      <h3 className="summary-title">Guidance Summary</h3>
      <div className="summary-content">{parsed.summary || scripture.closing}</div>
    </div>
  </>
);

/* --- Understand: one passage explained, with supporting passages after ---- */
// The prompt makes the first passage the subject of the answer and its CONTEXT
// the substance (8-10 lines). Rendering it as one card among equals buried the
// exposition under a "Context" micro-label, so it leads here instead.

const UnderstandResponse = ({ parsed }) => {
  const [passage, ...related] = parsed.quotes;

  return (
    <>
      <article className="exposition">
        <h3 className="exposition-eyebrow">The passage</h3>
        <blockquote className="quote-text exposition-quote">{passage.quote}</blockquote>
        <div className="source-section">
          <Citation source={passage.source} url={passage.referenceUrl}>
            <CopyButton text={passage.quote} />
          </Citation>
        </div>
        {passage.context && <div className="exposition-body">{passage.context}</div>}
      </article>

      {related.length > 0 && (
        <section className="related-passages">
          <h3 className="related-title">Read alongside it</h3>
          {related.map((quote, index) => (
            <div key={`${quote.source || 'related'}-${index}`} className="related-item">
              <blockquote className="related-quote">{quote.quote}</blockquote>
              <Citation source={quote.source} url={quote.referenceUrl} />
              {quote.context && <p className="related-context">{quote.context}</p>}
            </div>
          ))}
        </section>
      )}

      {parsed.summary && (
        <div className="summary-section">
          <h3 className="summary-title">What to take from it</h3>
          <div className="summary-content">{parsed.summary}</div>
        </div>
      )}
    </>
  );
};

/* --- Reflect: one passage and one question, with room around them --------- */
// Restraint is the whole point of this mode, so the layout gives it a single
// centred composition and lets the open question be the thing you leave with.

const ReflectResponse = ({ parsed }) => {
  const passage = parsed.quotes[0];

  return (
    <div className="reflection">
      {parsed.opening && <p className="reflection-opening">{parsed.opening}</p>}

      {passage && (
        <figure className="reflection-passage">
          <blockquote className="reflection-quote">{passage.quote}</blockquote>
          <figcaption>
            <Citation source={passage.source} url={passage.referenceUrl}>
              <CopyButton text={passage.quote} />
            </Citation>
          </figcaption>
        </figure>
      )}

      {passage?.context && <p className="reflection-context">{passage.context}</p>}

      {parsed.reflect && (
        <div className="reflection-question">
          <h3 className="reflection-question-label">Sit with this</h3>
          <p className="reflection-question-text">{parsed.reflect}</p>
        </div>
      )}

      {parsed.closing && <p className="reflection-closing">{parsed.closing}</p>}
    </div>
  );
};

/* --- Ask Me: the questions are the answer --------------------------------- */

const SocraticResponse = ({ parsed }) => {
  const passage = parsed.quotes[0];

  return (
    <div className="inquiry">
      {parsed.opening && <p className="inquiry-opening">{parsed.opening}</p>}

      <ol className="inquiry-questions">
        {parsed.questions.map((question, index) => (
          <li key={index} className="inquiry-question">
            {question}
          </li>
        ))}
      </ol>

      {passage && (
        <aside className="inquiry-offering">
          <h3 className="inquiry-offering-label">If it helps, start here</h3>
          <blockquote className="inquiry-quote">{passage.quote}</blockquote>
          <Citation source={passage.source} url={passage.referenceUrl} />
        </aside>
      )}

      {parsed.closing && <p className="inquiry-closing">{parsed.closing}</p>}
    </div>
  );
};

const ResponseSection = React.memo(({ response, isLoading, selectedText, mode = 'guidance' }) => {
  const scripture = useMemo(() => getScripture(selectedText), [selectedText]);
  const parsed = useMemo(() => parseResponse(response), [response]);

  // Detect the compassionate crisis response so we can render it as a
  // supportive message rather than parsing it for scripture quotes.
  const isCrisisResponse = useMemo(
    () => Boolean(response) && response.startsWith(CRISIS_MESSAGE.title),
    [response]
  );

  if (isLoading) {
    return (
      <div className="response-section">
        <div className="response-loading">
          <span className="spinner" role="status">
            <span className="visually-hidden">Loading guidance...</span>
          </span>
          <p>{LOADING_TEXT[mode] || LOADING_TEXT.guidance}</p>
        </div>
      </div>
    );
  }

  if (!response) return null;

  // Crisis-aware compassionate response: lead with human warmth and real-world
  // help. Render as a dedicated support card, never as parsed scripture quotes.
  if (isCrisisResponse) {
    return (
      <div className="response-section">
        <div className="crisis-support" role="alert" aria-live="assertive">
          <h3 className="crisis-title">
            <i className="fas fa-heart" aria-hidden="true"></i>
            {CRISIS_MESSAGE.title}
          </h3>
          <p className="crisis-body">{CRISIS_MESSAGE.body}</p>
          <ul className="crisis-resources">
            {CRISIS_MESSAGE.resources.map((resource) => (
              <li key={resource.url}>
                <a href={resource.url} target="_blank" rel="noopener noreferrer">
                  {resource.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="crisis-closing">{CRISIS_MESSAGE.closing}</p>
        </div>
      </div>
    );
  }

  // Each layout needs the parts it is built around. When the model does not
  // supply them — or when replaying an answer stored before a label existed —
  // fall through to prose rather than rendering an empty frame.
  const layout = {
    understand: parsed.quotes.length > 0 && <UnderstandResponse parsed={parsed} />,
    reflect: (parsed.quotes.length > 0 || parsed.reflect) && <ReflectResponse parsed={parsed} />,
    socratic: parsed.questions.length > 0 && <SocraticResponse parsed={parsed} />,
    guidance: (parsed.quotes.length > 0 || parsed.summary) && (
      <GuidanceResponse parsed={parsed} scripture={scripture} />
    )
  }[mode];

  return (
    <div className={`response-section response-section--${mode}`}>
      {layout || <FreeformResponse response={response} />}
      <Disclaimer />
    </div>
  );
});

ResponseSection.displayName = 'ResponseSection';

export default ResponseSection;
