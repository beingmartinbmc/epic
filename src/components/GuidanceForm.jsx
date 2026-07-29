import React, { useMemo, useCallback } from 'react';
import { SCRIPTURES, getScripture } from '../scriptures.js';
import ScriptureIcon from './ScriptureIcon.jsx';

// The four modes want genuinely different things from you. Understand takes a
// citation, so it gets a single-line field with a short cap and one-tap
// examples; the other three take a situation in your own words. Everything
// that differs between them lives here rather than being scattered through
// the markup as conditionals.
const MODES = {
  guidance: {
    label: 'Seek Guidance',
    description:
      'Share your situation and receive warm, personalized reflections rooted in scripture',
    fieldLabel: "Share your heart's journey",
    tip: 'Be specific about your situation for more personalized guidance',
    sourceLabel: 'Choose your sacred source',
    submit: 'Seek Divine Guidance',
    consentNote:
      'Off by default. Your words stay private unless you tick this. Nothing you write is ever stored when the conversation turns to crisis.',
    multiline: true,
    maxLength: 1000
  },
  understand: {
    label: 'Understand',
    description:
      'Enter a specific verse or passage reference and have it explained in depth — pick an example below or type your own',
    fieldLabel: 'Which passage?',
    tip: 'A chapter and verse is enough — the explanation does the rest',
    sourceLabel: 'Which book is it from?',
    submit: 'Explain this passage',
    consentNote:
      'Off by default. A reference is not personal, but the explanation is only added to the public archive if you ask for it.',
    multiline: false,
    maxLength: 120,
    examples: true
  },
  reflect: {
    label: 'Reflect',
    description: 'Receive a single passage to sit with quietly, and an open question to carry',
    fieldLabel: 'What are you sitting with?',
    tip: 'You will receive one passage to dwell on, not many',
    sourceLabel: 'Where should it come from?',
    submit: 'Offer me a passage',
    consentNote:
      'Off by default. Your words stay private unless you tick this. Nothing you write is ever stored when the conversation turns to crisis.',
    multiline: true,
    maxLength: 1000
  },
  socratic: {
    label: 'Ask Me',
    description: 'Instead of answers, receive the questions a tradition might gently ask you',
    fieldLabel: 'What are you weighing?',
    tip: 'Bring a dilemma — you will receive questions to sit with, not verdicts',
    sourceLabel: 'Which tradition should ask?',
    submit: 'Ask me questions',
    consentNote:
      'Off by default. Your words stay private unless you tick this. Nothing you write is ever stored when the conversation turns to crisis.',
    multiline: true,
    maxLength: 1000
  }
};

const MODE_ORDER = ['guidance', 'understand', 'reflect', 'socratic'];

// Counting characters while you are trying to describe something painful is
// the opposite of helpful, so the count stays hidden until the limit is
// actually within reach.
const COUNTER_THRESHOLD = 0.7;

const GuidanceForm = React.memo(({
  userInput,
  setUserInput,
  selectedText,
  onTextChange,
  onSubmit,
  isLoading,
  mode,
  onModeChange,
  shareAnonymously,
  onShareChange
}) => {
  const config = MODES[mode] || MODES.guidance;
  const scripture = useMemo(() => getScripture(selectedText), [selectedText]);

  const used = userInput.length / config.maxLength;
  const showCount = used > COUNTER_THRESHOLD;

  const placeholder = config.multiline
    ? scripture.prompt
    : `e.g. ${scripture.examples[0]}`;

  const handleInputChange = useCallback((e) => {
    const { value } = e.target;
    if (value.length <= config.maxLength) {
      setUserInput(value);
    }
  }, [setUserInput, config.maxLength]);

  const inputProps = {
    id: 'userMessage',
    value: userInput,
    onChange: handleInputChange,
    placeholder,
    className: 'form-control',
    required: true
  };

  return (
    <form id="guidanceForm" onSubmit={onSubmit} className="enhanced-form">
      <div className="mode-toggle-container">
        <div className="mode-toggle" role="tablist">
          {MODE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              className={`mode-toggle-btn ${mode === id ? 'active' : ''}`}
              onClick={() => onModeChange(id)}
            >
              {MODES[id].label}
            </button>
          ))}
        </div>
        <p className="mode-description">{config.description}</p>
      </div>

      <div className="form-group">
        <label htmlFor="userMessage" className="form-label">
          <ScriptureIcon icon={scripture.icon} />
          {config.fieldLabel}
          {showCount && (
            <span className="character-count">
              {userInput.length}/{config.maxLength}
            </span>
          )}
        </label>

        <div className="textarea-container">
          {config.multiline ? (
            <textarea {...inputProps} rows="3" />
          ) : (
            <input {...inputProps} type="text" className="form-control form-control--single" />
          )}

          {showCount && (
            <div className="character-progress">
              <div className="character-progress__bar" style={{ width: `${used * 100}%` }} />
            </div>
          )}
        </div>

        {/* Ready-made references so it is obvious what to type, one tap to fill. */}
        {config.examples && (
          <div className="verse-examples" role="group" aria-label="Example verses to understand">
            <span className="verse-examples-label">Try a verse:</span>
            {scripture.examples.map((verse) => (
              <button
                key={verse}
                type="button"
                className="verse-chip"
                onClick={() => setUserInput(verse)}
              >
                {verse}
              </button>
            ))}
          </div>
        )}

        <p className="form-tips">{config.tip}</p>
      </div>

      <div className="form-group">
        <label htmlFor="selectedText" className="form-label">
          <i className="fas fa-book-open" aria-hidden="true"></i>
          {config.sourceLabel}
        </label>

        <div className="select-container">
          <select
            id="selectedText"
            value={selectedText}
            onChange={onTextChange}
            className="form-select"
            required
          >
            <option value="">Select divine wisdom...</option>
            {SCRIPTURES.map((s) => (
              <option key={s.id} value={s.id}>{s.glyph} {s.label}</option>
            ))}
          </select>
          <span className="select-arrow">
            <i className="fas fa-chevron-down" aria-hidden="true"></i>
          </span>
        </div>

        {selectedText && <p className="source-description">{scripture.blurb}</p>}
      </div>

      {/* What people write here reveals religious belief and personal
          circumstance, so publishing it to the community archive is opt-in
          and off by default rather than automatic. */}
      <div className="share-consent">
        <label className="share-consent-label" htmlFor="shareAnonymously">
          <input
            id="shareAnonymously"
            type="checkbox"
            checked={shareAnonymously}
            onChange={(e) => onShareChange(e.target.checked)}
          />
          <span>Share this anonymously in the public reflections archive</span>
        </label>
        <p className="share-consent-note">{config.consentNote}</p>
      </div>

      <button
        type="submit"
        className={`divine-btn ${isLoading ? 'loading' : ''}`}
        disabled={isLoading || userInput.length === 0}
      >
        {isLoading ? (
          <>
            <span className="btn-loading-spinner" aria-hidden="true"></span>
            Seeking wisdom...
          </>
        ) : (
          config.submit
        )}
      </button>
    </form>
  );
});

GuidanceForm.displayName = 'GuidanceForm';

export default GuidanceForm;
