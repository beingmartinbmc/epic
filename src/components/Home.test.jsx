import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Home from './Home.jsx';
import { getScripture, subjectOf } from '../scriptures.js';

// Home wires the scripture registry through Header, GuidanceForm, useTheme and
// the background visuals at once. Rendering it end to end is what catches a
// mis-rewired lookup — previously Header covered only six of thirteen texts, so
// selecting the Talmud showed an Om symbol above the wrong title.
const renderHome = () => render(<Home />, { wrapper: MemoryRouter });

const selectText = (id) =>
  fireEvent.change(screen.getByLabelText(/choose your sacred source/i), { target: { value: id } });

describe('Home', () => {
  it('starts on all sacred texts', () => {
    renderHome();
    expect(screen.getByRole('heading', { name: /Divine Wisdom/ })).toBeInTheDocument();
    expect(screen.getByText('Sacred guidance from ancient texts')).toBeInTheDocument();
  });

  it('retitles the header for every scripture, not just the six it used to know', () => {
    renderHome();
    for (const scripture of [
      getScripture('TALMUD'),
      getScripture('TAO_TE_CHING'),
      getScripture('AVESTA'),
      getScripture('DHAMMAPADA'),
      getScripture('ANALECTS_OF_CONFUCIUS'),
      getScripture('UPANISHADS')
    ]) {
      selectText(scripture.id);
      expect(screen.getByRole('heading', { name: new RegExp(scripture.title) })).toBeInTheDocument();
      expect(
        screen.getByText(`Sacred guidance from ${subjectOf(scripture)}`)
      ).toBeInTheDocument();
    }
  });

  it('applies the tradition theme to the document body', () => {
    renderHome();
    expect(document.body.className).toBe('theme-universal');
    selectText('QURAN');
    expect(document.body.className).toBe('theme-islamic');
    selectText('TAO_TE_CHING');
    expect(document.body.className).toBe('theme-taoist');
  });

  it('swaps the placeholder copy with the chosen source', () => {
    renderHome();
    selectText('GURU_GRANTH_SAHIB');
    expect(screen.getByPlaceholderText(getScripture('GURU_GRANTH_SAHIB').prompt)).toBeInTheDocument();
  });
});
