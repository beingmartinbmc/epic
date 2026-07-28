import { describe, it, expect } from 'vitest';
import { SCRIPTURES, SINGLE_TEXTS, getScripture, subjectOf, urlPatternTable } from './scriptures.js';

// The registry is the single source of truth for the header, the form, the
// theme, the response heading, the archive filters and every prompt. A row
// missing a field used to mean a silently broken screen — Header only covered
// six of thirteen texts, so picking the Talmud rendered an Om over the wrong
// title. This is the check that would have caught that.
const REQUIRED_FIELDS = [
  'id', 'label', 'glyph', 'icon', 'theme', 'title', 'blurb',
  'prompt', 'unit', 'examples', 'citation', 'url', 'focus', 'closing'
];

describe('scripture registry', () => {
  it('gives every scripture every field the UI and prompts read', () => {
    for (const scripture of SCRIPTURES) {
      for (const field of REQUIRED_FIELDS) {
        expect(scripture[field], `${scripture.id} is missing "${field}"`).toBeTruthy();
      }
      expect(scripture.examples.length, `${scripture.id} needs example references`).toBeGreaterThan(0);
    }
  });

  it('keeps ids unique', () => {
    const ids = SCRIPTURES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('treats ALL as the aggregate, excluded from the single-text list', () => {
    expect(SCRIPTURES.some((s) => s.id === 'ALL')).toBe(true);
    expect(SINGLE_TEXTS.some((s) => s.id === 'ALL')).toBe(false);
    expect(SINGLE_TEXTS).toHaveLength(SCRIPTURES.length - 1);
  });

  it('falls back to the aggregate for unknown or empty ids', () => {
    expect(getScripture('NOPE').id).toBe('ALL');
    expect(getScripture(undefined).id).toBe('ALL');
    expect(getScripture('BIBLE').id).toBe('BIBLE');
  });

  it('builds a readable mid-sentence phrase for every label', () => {
    expect(subjectOf(getScripture('VEDAS'))).toBe('the Vedas');
    expect(subjectOf(getScripture('BHAGAVAD_GITA'))).toBe('the Bhagavad Gita');
    expect(subjectOf(getScripture('QURAN'))).toBe('the Holy Quran');
    // ALL overrides the derivation — "the All Sacred Texts" reads badly.
    expect(subjectOf(getScripture('ALL'))).toBe('ancient texts');
    for (const scripture of SCRIPTURES) {
      expect(subjectOf(scripture).startsWith('The ')).toBe(false);
    }
  });

  it('lists a reference URL pattern for every single text', () => {
    const table = urlPatternTable();
    for (const scripture of SINGLE_TEXTS) {
      expect(table).toContain(scripture.label);
    }
  });
});
