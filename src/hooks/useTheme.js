import { useEffect } from 'react';
import { getScripture } from '../scriptures.js';

export const useTheme = (selectedText) => {
  useEffect(() => {
    document.body.className = `theme-${getScripture(selectedText).theme}`;
  }, [selectedText]);
};
