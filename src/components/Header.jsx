import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getScripture, subjectOf } from '../scriptures.js';
import ScriptureIcon from './ScriptureIcon.jsx';

const Header = React.memo(({ selectedText }) => {
  const scripture = useMemo(() => getScripture(selectedText), [selectedText]);

  return (
    <header className="divine-header">
      <div className="header-content">
        <span className="divine-mark">
          <ScriptureIcon icon={scripture.icon} />
        </span>
        <h1 className="divine-title">{scripture.title}</h1>
        <p className="divine-subtitle">Sacred guidance from {subjectOf(scripture)}</p>
        <Link to="/conversations" className="archive-link">
          Shared reflections
        </Link>
      </div>
    </header>
  );
});

Header.displayName = 'Header';

export default Header;
