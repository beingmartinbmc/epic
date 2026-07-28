import React, { useState, useMemo, useCallback } from 'react';
import { cleanUrl } from '../utils';
import { parseResponse } from '../responseParser.js';
import { getScripture } from '../scriptures.js';
import { CRISIS_MESSAGE } from '../crisisDetection.js';
import prompts from '../prompts.js';

// Render a free-form (prose) response — used for the Socratic ("Ask Me") and
// Reflect modes, which intentionally return flowing text (questions, an open
// invitation, an optional single passage) rather than a grid of quote cards.
// Known field labels are surfaced cleanly; REFERENCE_URL becomes a link.
const FreeformResponse = ({ response }) => {
  const blocks = useMemo(() => {
    const KNOWN_LABELS = ['QUOTE', 'SOURCE', 'REFERENCE_URL', 'CONTEXT', 'REFLECT', 'SUMMARY', 'DIVERGENCE'];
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

  const prettyLabel = (label) =>
    label.charAt(0) + label.slice(1).toLowerCase().replace('_', ' ');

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

const ResponseSection = React.memo(({ response, isLoading, selectedText, mode = 'guidance' }) => {
  const [copiedQuote, setCopiedQuote] = useState(null);

  const scripture = useMemo(() => getScripture(selectedText), [selectedText]);

  // Detect the compassionate crisis response so we can render it as a
  // supportive message rather than parsing it for scripture quotes.
  // (Ideology: no verse-dump for someone in acute distress.)
  const isCrisisResponse = useMemo(
    () => Boolean(response) && response.startsWith(CRISIS_MESSAGE.title),
    [response]
  );

  const parsed = useMemo(() => parseResponse(response), [response]);

  const processedQuotes = useMemo(() => {
    return parsed.quotes.map((quote, index) => ({
      ...quote,
      referenceUrl: cleanUrl(quote.referenceUrl),
      id: `quote-${index}-${quote.quote?.substring(0, 20)?.replace(/\s+/g, '-') || index}`
    }));
  }, [parsed.quotes]);

  const copyQuote = useCallback(async (quote) => {
    try {
      await navigator.clipboard.writeText(quote);
      setCopiedQuote(quote);
      setTimeout(() => setCopiedQuote(null), 2000);
    } catch (err) {
      console.error('Failed to copy quote:', err);
    }
  }, []);

  if (isLoading) {
    return (
      <div className="response-section">
        <div className="response-loading">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading guidance...</span>
          </div>
          <p className="mt-3">Seeking divine wisdom...</p>
        </div>
      </div>
    );
  }

  if (!response) {
    return null;
  }

  // Crisis-aware compassionate response: lead with human warmth and real-world
  // help. Render as a dedicated support card, never as parsed scripture quotes.
  if (isCrisisResponse) {
    return (
      <div className="response-section">
        <div className="crisis-support" role="alert" aria-live="assertive">
          <h3 className="crisis-title">
            <i className="fas fa-heart" style={{ marginRight: '8px' }}></i>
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

  // Reflect & Socratic ("Ask Me") modes return intentional free-form prose
  // (open questions, an invitation to sit with a passage), not a grid of quote
  // cards. Render that prose directly so it never silently disappears.
  const isFreeformMode = mode === 'socratic' || mode === 'reflect';

  // Fallback safety net: if the model returned text we couldn't parse into any
  // quote cards, show the prose rather than a blank screen.
  const hasStructuredContent = processedQuotes.length > 0 || Boolean(parsed.summary);

  if (isFreeformMode || !hasStructuredContent) {
    return (
      <div className="response-section">
        <FreeformResponse response={response} />
        <p className="humility-disclaimer" role="note">
          <i className="fas fa-circle-info" style={{ marginRight: '6px' }}></i>
          {prompts.humilityDisclaimer}
        </p>
      </div>
    );
  }

  return (
    <div className="response-section">
      {processedQuotes.length > 0 && (
        <div className="quotes-section">
          <h3 className="quotes-title">{scripture.title}</h3>
          {processedQuotes.map((quote) => (
            <div key={quote.id} className="quote-card">
              <div className="quote-content">
                <div className="quote-section">
                  <h4 className="section-title">Quote</h4>
                  <blockquote className="quote-text">
                    {quote.quote}
                  </blockquote>
                </div>

                <div className="source-section">
                  <h4 className="section-title">Source</h4>
                  <div className="source-content">
                    <span className="quote-source">{quote.source}</span>
                    {quote.referenceUrl && (
                      <a
                        href={quote.referenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="quote-link"
                        title="View Reference"
                      >
                        <i className="fas fa-external-link-alt"></i>
                      </a>
                    )}
                  </div>
                </div>

                {quote.context && (
                  <div className="context-section">
                    <h4 className="section-title">Context</h4>
                    <div className="context-content">
                      {quote.context}
                    </div>
                  </div>
                )}

                <div className="quote-actions">
                  <button
                    className="btn btn-sm btn-outline-primary copy-btn"
                    onClick={() => copyQuote(quote.quote)}
                    title="Copy Quote"
                  >
                    <i className="fas fa-copy"></i>
                    {copiedQuote === quote.quote ? ' Copied!' : ' Copy'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Where the traditions genuinely differ. The prompt has always asked for
          this on all-texts answers, but the old parser folded it into whichever
          quote came before it, so it never reached the page. */}
      {parsed.divergence && (
        <div className="divergence-section">
          <h3 className="divergence-title">Where these traditions differ</h3>
          <div className="divergence-content">{parsed.divergence}</div>
        </div>
      )}

      <div className="summary-section">
        <h3 className="summary-title">Guidance Summary</h3>
        <div className="summary-content">
          {parsed.summary || scripture.closing}
        </div>
      </div>

      {/* Humility / transparency disclaimer (Ideology D). */}
      <p className="humility-disclaimer" role="note">
        <i className="fas fa-circle-info" style={{ marginRight: '6px' }}></i>
        {prompts.humilityDisclaimer}
      </p>
    </div>
  );
});

ResponseSection.displayName = 'ResponseSection';

export default ResponseSection;
