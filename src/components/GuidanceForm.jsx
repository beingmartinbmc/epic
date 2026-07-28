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
  { id: 'guidance', label: 'Seek Guidance', icon: 'fas fa-hands-praying' },
  { id: 'understand', label: 'Understand', icon: 'fas fa-book-open-reader' },
  { id: 'reflect', label: 'Reflect', icon: 'fas fa-feather' },
  { id: 'socratic', label: 'Ask Me', icon: 'fas fa-circle-question' }
];

const MODE_TIPS = {
  guidance: '💡 Be specific about your situation for more personalized guidance',
  understand: '💡 Enter a verse or passage reference (e.g. "Bhagavad Gita 2:47") to have it explained in depth',
  reflect: '💡 Share what is on your heart — you will receive one passage to dwell on, not many',
  socratic: '💡 Bring a dilemma — you will receive questions to sit with, not verdicts'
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
  const [isFocused, setIsFocused] = useState(false);
  const [showCharacterCount, setShowCharacterCount] = useState(false);

  const scripture = useMemo(() => getScripture(selectedText), [selectedText]);

  const characterData = useMemo(() => {
    const characterCount = userInput.length;
    return {
      characterCount,
      maxCharacters: MAX_CHARACTERS,
      characterPercentage: (characterCount / MAX_CHARACTERS) * 100
    };
  }, [userInput]);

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

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    setShowCharacterCount(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    if (userInput.length === 0) {
      setShowCharacterCount(false);
    }
  }, [userInput.length]);

  return (
    <form id="guidanceForm" onSubmit={onSubmit} className="enhanced-form">
      {/* Mode Toggle */}
      <div className="mode-toggle-container">
        <div className="mode-toggle">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`mode-toggle-btn ${mode === m.id ? 'active' : ''}`}
              onClick={() => onModeChange(m.id)}
            >
              <i className={m.icon} style={{ marginRight: '6px' }}></i>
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
          {' '}Share your heart&apos;s journey
          {showCharacterCount && (
            <span className="character-count">
              {characterData.characterCount}/{characterData.maxCharacters}
            </span>
          )}
        </label>

        <div className="textarea-container" style={{ position: 'relative' }}>
          <textarea
            id="userMessage"
            value={userInput}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholderText}
            className={`form-control ${isFocused ? 'focused' : ''}`}
            rows="3"
            required
            style={{
              resize: 'vertical',
              minHeight: '80px',
              transition: 'var(--transition-smooth)'
            }}
          />

          {/* Character count indicator */}
          {showCharacterCount && (
            <div className="character-indicator" style={{
              position: 'absolute',
              bottom: '10px',
              right: '12px',
              fontSize: '0.75rem',
              color: characterData.characterPercentage > 90 ? 'var(--divine-purple)' : '#9ca3af',
              transition: 'color 0.2s ease'
            }}>
              {characterData.characterCount}
            </div>
          )}

          {/* Progress bar for character count */}
          {showCharacterCount && (
            <div className="character-progress" style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'rgba(0, 0, 0, 0.04)',
              borderRadius: '0 0 var(--radius-md) var(--radius-md)',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${characterData.characterPercentage}%`,
                height: '100%',
                background: characterData.characterPercentage > 90
                  ? 'var(--divine-purple)'
                  : 'var(--divine-gradient)',
                transition: 'width 0.3s ease',
                borderRadius: '0 0 var(--radius-md) var(--radius-md)'
              }} />
            </div>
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

        <div className="form-tips">
          {MODE_TIPS[mode] || MODE_TIPS.guidance}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="selectedText" className="form-label">
          <i className="fas fa-book-open"></i> Choose your sacred source
        </label>

        <div className="select-container" style={{ position: 'relative' }}>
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

          {/* Custom select arrow */}
          <div className="select-arrow" style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none'
          }}>
            <i className="fas fa-chevron-down" style={{
              color: '#9ca3af',
              fontSize: '0.75rem'
            }}></i>
          </div>
        </div>

        {selectedText && (
          <div className="source-description">{scripture.blurb}</div>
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
        disabled={isLoading || characterData.characterCount === 0}
      >
        {isLoading ? (
          <>
            <div className="btn-loading-spinner" style={{
              display: 'inline-block',
              width: '14px',
              height: '14px',
              border: '2px solid rgba(255,255,255,0.3)',
              borderTop: '2px solid white',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              marginRight: '8px'
            }}></div>
            Seeking wisdom...
          </>
        ) : (
          <>
            <i className={mode === 'guidance' ? 'fas fa-search' : 'fas fa-lightbulb'} style={{ marginRight: '6px', fontSize: '0.85rem' }}></i>
            {mode === 'guidance' ? 'Seek Divine Guidance' : 'Explore Teachings'}
          </>
        )}
      </button>
    </form>
  );
});

GuidanceForm.displayName = 'GuidanceForm';

export default GuidanceForm;
