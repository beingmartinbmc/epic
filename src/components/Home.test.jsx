import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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

  // The class must land on :root, not <body>. The design tokens derive every
  // shade from --accent-h via var(), and custom properties are substituted on
  // the element that declares them — so a hue set on <body> is never read and
  // every tradition renders in the default violet.
  it('applies the tradition theme to the document root', () => {
    const themeOf = () =>
      [...document.documentElement.classList].filter((c) => c.startsWith('theme-'));

    renderHome();
    expect(themeOf()).toEqual(['theme-universal']);
    selectText('QURAN');
    expect(themeOf()).toEqual(['theme-islamic']);
    selectText('TAO_TE_CHING');
    expect(themeOf()).toEqual(['theme-taoist']);
  });

  it('swaps the placeholder copy with the chosen source', () => {
    renderHome();
    selectText('GURU_GRANTH_SAHIB');
    expect(screen.getByPlaceholderText(getScripture('GURU_GRANTH_SAHIB').prompt)).toBeInTheDocument();
  });
});

describe('Home input validation', () => {
  const TOO_SHORT = /at least 5 words/i;

  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ choices: [{ message: { content: 'QUOTE: x\nSOURCE: y' } }] })
      })
    ));
  });

  const submit = (text) => {
    fireEvent.change(screen.getByLabelText(/share your heart/i), { target: { value: text } });
    fireEvent.click(screen.getByRole('button', { name: /Seek Divine Guidance|Explore Teachings/ }));
  };

  it('asks for more detail when describing a situation too briefly', () => {
    renderHome();
    submit('I feel lost');
    expect(screen.getByText(TOO_SHORT)).toBeInTheDocument();
  });

  // Understand mode takes a citation, so the word minimum does not apply.
  // Every example chip the form offers is shorter than five words.
  it('accepts a short verse reference in understand mode', async () => {
    renderHome();
    fireEvent.click(screen.getByText('Understand'));
    submit('John 3:16');

    expect(screen.queryByText(TOO_SHORT)).not.toBeInTheDocument();
    await waitFor(() => expect(fetch).toHaveBeenCalled());
  });

  it('still rejects an empty submission in understand mode', () => {
    renderHome();
    fireEvent.click(screen.getByText('Understand'));
    fireEvent.change(screen.getByLabelText(/share your heart/i), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /Explore Teachings/ }));
    expect(fetch).not.toHaveBeenCalled();
  });
});
