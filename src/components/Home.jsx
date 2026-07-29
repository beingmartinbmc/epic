import React, { useState, useCallback, Suspense, lazy } from 'react';
import Header from './Header';
import GuidanceForm from './GuidanceForm';
import Footer from './Footer';
import BreathingBackground from './BreathingBackground';
import FloatingParticles from './FloatingParticles';
import SpiritualLoader from './SpiritualLoader';
import NotificationToast from './NotificationToast';
import ScrollToTop from './ScrollToTop';
import { useGuidance } from '../hooks/useGuidance';
import { useTheme } from '../hooks/useTheme';
import { getScripture } from '../scriptures.js';

// Lazy load heavy components
const ResponseSection = lazy(() => import('./ResponseSection'));

// Loading fallback component
const ResponseSectionFallback = () => (
  <div className="response-section-loading">
    <span className="spinner" role="status">
      <span className="visually-hidden">Loading...</span>
    </span>
  </div>
);

function Home() {
  const [selectedText, setSelectedText] = useState('ALL');
  const [userInput, setUserInput] = useState('');
  const [mode, setMode] = useState('guidance');
  const [shareAnonymously, setShareAnonymously] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const { isLoading, response, clearResponse, seekGuidance } = useGuidance();
  useTheme(selectedText);

  const theme = getScripture(selectedText).theme;

  const handleTextChange = useCallback((event) => {
    setSelectedText(event.target.value);
  }, []);

  const handleModeChange = useCallback((newMode) => {
    setMode(newMode);
    clearResponse();
  }, [clearResponse]);

  const addNotification = useCallback((message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();

    if (!userInput.trim()) {
      addNotification('Please enter your question or concern', 'warning');
      return;
    }

    // A word minimum only makes sense for the modes where you describe a
    // situation. Understand mode takes a citation — "John 3:16" is two words,
    // and every example chip the form offers would trip this.
    if (mode !== 'understand') {
      const wordCount = userInput.trim().split(/\s+/).filter(word => word.length > 0).length;
      if (wordCount < 5) {
        addNotification('Please share more details. At least 5 words are needed to provide meaningful guidance.', 'warning');
        return;
      }
    }

    if (!selectedText) {
      addNotification('Please select a sacred source', 'warning');
      return;
    }

    try {
      await seekGuidance(userInput, selectedText, mode, shareAnonymously);
      addNotification('Divine guidance received successfully!', 'success');
    } catch (error) {
      addNotification('Failed to receive guidance. Please try again.', 'error');
    }
  }, [userInput, selectedText, mode, shareAnonymously, seekGuidance, addNotification]);

  return (
    <>
      {/* Visual Background Components */}
      <BreathingBackground theme={theme} />
      <FloatingParticles theme={theme} />

      {/* Spiritual Loader Overlay */}
      <SpiritualLoader isLoading={isLoading} theme={theme} />

      {/* Toasts stack via the container, not computed offsets — the component
          never accepted a style prop, so they all used to land on each other. */}
      {notifications.length > 0 && (
        <div className="toast-stack">
          {notifications.map((notification) => (
            <NotificationToast
              key={notification.id}
              message={notification.message}
              type={notification.type}
              onClose={() => removeNotification(notification.id)}
            />
          ))}
        </div>
      )}

      <ScrollToTop />

      <div className="divine-background"></div>
      <div className="divine-container">
        <Header selectedText={selectedText} />

        <div className="divine-content">
          <GuidanceForm
            userInput={userInput}
            setUserInput={setUserInput}
            selectedText={selectedText}
            onTextChange={handleTextChange}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            mode={mode}
            onModeChange={handleModeChange}
            shareAnonymously={shareAnonymously}
            onShareChange={setShareAnonymously}
          />

          {/* Lazy loaded ResponseSection with Suspense */}
          <Suspense fallback={<ResponseSectionFallback />}>
            <ResponseSection response={response} isLoading={isLoading} selectedText={selectedText} mode={mode} />
          </Suspense>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Home;
