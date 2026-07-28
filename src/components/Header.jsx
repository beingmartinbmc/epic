import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getScripture, subjectOf } from '../scriptures.js';
import ScriptureIcon from './ScriptureIcon.jsx';

const Header = React.memo(({ selectedText }) => {
  const scripture = useMemo(() => getScripture(selectedText), [selectedText]);

  return (
    <div className="divine-header">
      <div className="header-content">
        <h1 className="divine-title">
          <ScriptureIcon icon={scripture.icon} />
          <span>{scripture.title}</span>
          <Link
            to="/conversations"
            className="conversations-emoji-btn"
            title="View shared reflections"
            aria-label="View shared reflections"
          >
            💬
          </Link>
        </h1>
        <p className="divine-subtitle">Sacred guidance from {subjectOf(scripture)}</p>
      </div>
    </div>
  );
});

Header.displayName = 'Header';

export default Header;
