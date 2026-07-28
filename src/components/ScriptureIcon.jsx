import React from 'react';

// A scripture's icon is either a FontAwesome class ("fas fa-om") or a unicode
// glyph ("☬", "☯️") for the traditions FontAwesome has no symbol for. Rendering
// a glyph as `<i className="☬">` produces an invisible element, so both callers
// go through here.
const ScriptureIcon = ({ icon }) =>
  icon?.startsWith('fa') ? (
    <i className={icon} aria-hidden="true"></i>
  ) : (
    <span className="unicode-icon" aria-hidden="true">{icon}</span>
  );

export default ScriptureIcon;
