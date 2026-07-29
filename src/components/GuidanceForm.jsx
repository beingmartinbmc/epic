import React, { useState, useMemo, useCallback } from 'react';
import { SCRIPTURES, getScripture } from '../scriptures.js';
import ScriptureIcon from './ScriptureIcon.jsx';

const MAX_CHARACTERS = 1000;

// Short description shown under the mode toggle for each mode.
const MODE_DESCRIPTIONS = {
  guidance: 'Share your situation and receive warm, personalized reflections rooted in scripture',
  understand: 'Enter a specific verse or passage reference and have it explained in depth — pick an example below or type your own',
  reflect: 'Receive a single passage to sit with quietly, and an open question to carry',
  socratic: 'Instead of answers, receive the questions a tradition might gently ask you'
};

const MODES = [
  { id: 'guidance', label: 'Seek Guidance' },
  { id: 'understand', label: 'Understand' },
  { id: 'reflect', label: 'Reflect' },
  { id: 'socratic', label: 'Ask Me' }
];

const MODE_TIPS = {
  guidance: 'Be specific about your situation for more personalized guidance',
  understand: 'Enter a verse or passage reference (e.g. "Bhagavad Gita 2:47") to have it explained in depth',
  reflect: 'Share what is on your heart — you will receive one passage to dwell on, not many',
  socratic: 'Bring a dilemma — you will receive questions to sit with, not verdicts'
};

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
  const [showCharacterCount, setShowCharacterCount] = useState(false);

  const scripture = useMemo(() => getScripture(selectedText), [selectedText]);

  const characterCount = userInput.length;
  const characterPercentage = (characterCount / MAX_CHARACTERS) * 100;
  const nearLimit = characterPercentage > 90;

  const placeholderText = useMemo(() => {
    if (mode === 'understand') {
      return `Enter a ${scripture.unit} to understand, e.g. '${scripture.examples[0]}'`;
    }
    return scripture.prompt;
  }, [scripture, mode]);

  const handleInputChange = useCallback((e) => {
    const value = e.target.value;
    if (value.length <= MAX_CHARACTERS) {
      setUserInput(value);
    }
  }, [setUserInput]);

  const handleBlur = useCallback(() => {
    if (userInput.length === 0) {
      setShowCharacterCount(false);
    }
  }, [userInput.length]);

  return (
    <form id="guidanceForm" onSubmit={onSubmit} className="enhanced-form">
      <div className="mode-toggle-container">
        <div className="mode-toggle" role="tablist">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              className={`mode-toggle-btn ${mode === m.id ? 'active' : ''}`}
              onClick={() => onModeChange(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="mode-description">
          {MODE_DESCRIPTIONS[mode] || MODE_DESCRIPTIONS.guidance}
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="userMessage" className="form-label">
          <ScriptureIcon icon={scripture.icon} />
          Share your heart&apos;s journey
          {showCharacterCount && (
            <span className="character-count">
              {characterCount}/{MAX_CHARACTERS}
            </span>
          )}
        </label>

        <div className="textarea-container">
          <textarea
            id="userMessage"
            value={userInput}
            onChange={handleInputChange}
            onFocus={() => setShowCharacterCount(true)}
            onBlur={handleBlur}
            placeholder={placeholderText}
            className="form-control"
            rows="3"
            required
          />

          {showCharacterCount && (
            <>
              <span className={`character-indicator ${nearLimit ? 'is-near-limit' : ''}`}>
                {characterCount}
              </span>
              <div className="character-progress">
                <div className="character-progress__bar" style={{ width: `${characterPercentage}%` }} />
              </div>
            </>
          )}
        </div>

        {/* Example verse chips (Understand mode): show ready-made references
            per book so the user knows what to type, and let them one-tap fill. */}
        {mode === 'understand' && (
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

        <p className="form-tips">{MODE_TIPS[mode] || MODE_TIPS.guidance}</p>
      </div>

      <div className="form-group">
        <label htmlFor="selectedText" className="form-label">
          <i className="fas fa-book-open" aria-hidden="true"></i>
          Choose your sacred source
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

        {selectedText && (
          <p className="source-description">{scripture.blurb}</p>
        )}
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
        <p className="share-consent-note">
          Off by default. Your words stay private unless you tick this. Nothing you
          write is ever stored when the conversation turns to crisis.
        </p>
      </div>

      <button
        type="submit"
        className={`divine-btn ${isLoading ? 'loading' : ''}`}
        disabled={isLoading || characterCount === 0}
      >
        {isLoading ? (
          <>
            <span className="btn-loading-spinner" aria-hidden="true"></span>
            Seeking wisdom...
          </>
        ) : (
          mode === 'guidance' ? 'Seek Divine Guidance' : 'Explore Teachings'
        )}
      </button>
    </form>
  );
});

GuidanceForm.displayName = 'GuidanceForm';

export default GuidanceForm;
