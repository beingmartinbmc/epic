import React, { useState, useEffect, useMemo } from 'react';

// Rotating symbols and messages per tradition. Decorative content, kept here
// rather than in the scripture registry because they are keyed by theme
// (several scriptures share one) rather than by scripture.
const SYMBOLS = {
  universal: ['🕉️', '☮️', '✨', '🌟', '💫'],
  hindu: ['🕉️', '🌸', '🌺', '🌼', '✨'],
  islamic: ['☪️', '⭐', '🌙', '✨', '🌟'],
  christian: ['✝️', '🕊️', '⭐', '✨', '🌟'],
  sikh: ['☬', '🌸', '✨', '🌟', '💫'],
  buddhist: ['☸️', '🌸', '🌺', '✨', '🌟'],
  taoist: ['☯️', '🌿', '🍃', '🌱', '✨'],
  confucian: ['📚', '🏛️', '🎓', '📖', '✨'],
  jewish: ['✡️', '🕯️', '📜', '🕍', '✨'],
  zoroastrian: ['🔥', '☀️', '⭐', '🌟', '✨']
};

const MESSAGES = {
  universal: [
    'Seeking divine wisdom...',
    'Connecting with sacred knowledge...',
    'Meditating on ancient texts...',
    'Channeling spiritual guidance...',
    'Awakening inner wisdom...'
  ],
  hindu: [
    'Meditating on the Bhagavad Gita...',
    'Seeking guidance from the Vedas...',
    'Connecting with divine consciousness...',
    'Awakening the Atman...',
    'Embracing Dharma...'
  ],
  islamic: [
    'Reflecting on the Holy Quran...',
    "Seeking Allah's guidance...",
    'Meditating on divine wisdom...',
    'Connecting with spiritual truth...',
    'Embracing Islamic teachings...'
  ],
  christian: [
    'Reflecting on the Holy Bible...',
    "Seeking God's guidance...",
    'Meditating on divine wisdom...',
    'Connecting with spiritual truth...',
    'Embracing Christian teachings...'
  ],
  sikh: [
    'Meditating on the Guru Granth Sahib...',
    'Seeking guidance from the Gurus...',
    'Connecting with divine wisdom...',
    'Awakening spiritual consciousness...',
    'Embracing Sikh teachings...'
  ],
  buddhist: [
    'Meditating on the Tripitaka...',
    'Seeking enlightenment...',
    "Connecting with Buddha's wisdom...",
    'Awakening mindfulness...',
    'Embracing the Eightfold Path...'
  ],
  taoist: [
    'Following the Tao...',
    'Embracing natural harmony...',
    'Seeking effortless action...',
    'Connecting with the Way...',
    'Awakening to simplicity...'
  ],
  confucian: [
    'Studying the Analects...',
    'Cultivating virtue...',
    'Seeking moral wisdom...',
    'Connecting with ancient teachings...',
    'Embracing ethical living...'
  ],
  jewish: [
    'Studying the Talmud...',
    'Seeking Jewish wisdom...',
    'Connecting with ancient teachings...',
    'Embracing ethical living...',
    'Awakening to community values...'
  ],
  zoroastrian: [
    'Reflecting on the Avesta...',
    'Seeking truth and goodness...',
    'Connecting with ancient wisdom...',
    'Embracing ethical dualism...',
    'Awakening to environmental stewardship...'
  ]
};

const SpiritualLoader = ({ isLoading, theme = 'universal' }) => {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const symbols = useMemo(() => SYMBOLS[theme] || SYMBOLS.universal, [theme]);
  const messages = useMemo(() => MESSAGES[theme] || MESSAGES.universal, [theme]);

  useEffect(() => {
    if (!isLoading) {
      setProgress(0);
      return;
    }

    const symbolInterval = setInterval(() => setStep((prev) => prev + 1), 800);
    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 90 ? prev : prev + Math.random() * 10));
    }, 200);

    return () => {
      clearInterval(symbolInterval);
      clearInterval(progressInterval);
    };
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div className="spiritual-loader" role="status" aria-live="polite">
      <div className="loader-card">
        <div className="loader-symbol" aria-hidden="true">
          {symbols[step % symbols.length]}
        </div>

        <div className="loader-track">
          <div className="loader-bar" style={{ width: `${progress}%` }} />
        </div>

        <p className="loader-text">{messages[step % messages.length]}</p>
        <p className="loader-subtitle">{Math.round(progress)}%</p>
      </div>
    </div>
  );
};

export default SpiritualLoader;
