import { useEffect } from 'react';
import { getScripture } from '../scriptures.js';

// The theme class has to land on the same element that declares the design
// tokens, which is :root.
//
// Custom properties are substituted at computed-value time on the element
// where they are declared. `--accent: hsl(var(--accent-h) ...)` declared on
// :root therefore resolves --accent-h against :root and nowhere else; putting
// the theme class on <body> set a hue that nothing ever read, and every
// tradition rendered in the default violet.
export const useTheme = (selectedText) => {
  useEffect(() => {
    const theme = `theme-${getScripture(selectedText).theme}`;
    const root = document.documentElement;

    root.classList.add(theme);
    return () => root.classList.remove(theme);
  }, [selectedText]);
};
