import { describe, it, expect } from 'vitest';
import { parseResponse } from './responseParser.js';

describe('parseResponse', () => {
  it('returns nothing for an empty response', () => {
    expect(parseResponse('')).toEqual({ quotes: [], summary: '', divergence: '' });
  });

  it('parses a single labelled passage', () => {
    const { quotes, summary } = parseResponse(
      [
        'QUOTE: You have the right to work, but never to the fruit of work.',
        'SOURCE: Bhagavad Gita 2:47',
        'REFERENCE_URL: https://bhagavadgita.io/chapter/2/verse/47',
        'CONTEXT: Krishna teaches Arjuna about acting without attachment.',
        'SUMMARY: Focus on your duty, not the outcome.'
      ].join('\n')
    );

    expect(quotes).toHaveLength(1);
    expect(quotes[0].source).toBe('Bhagavad Gita 2:47');
    expect(quotes[0].referenceUrl).toBe('https://bhagavadgita.io/chapter/2/verse/47');
    expect(summary).toBe('Focus on your duty, not the outcome.');
  });

  it('keeps a multi-line CONTEXT whole', () => {
    // The prompt asks for 4-6 lines of context. The previous parser kept only
    // the first and dropped the rest.
    const { quotes } = parseResponse(
      [
        'QUOTE: Be still, and know that I am God.',
        'SOURCE: Psalm 46:10',
        'CONTEXT: A psalm of the sons of Korah, written amid national upheaval.',
        'The stillness is not passivity but a deliberate release of control.',
        'In ordinary life it looks like stepping back before reacting.'
      ].join('\n')
    );

    expect(quotes[0].context).toContain('sons of Korah');
    expect(quotes[0].context).toContain('deliberate release of control');
    expect(quotes[0].context).toContain('stepping back before reacting');
  });

  it('separates several passages', () => {
    const { quotes } = parseResponse(
      [
        'QUOTE: First passage.',
        'SOURCE: Bhagavad Gita 3:19',
        '',
        'QUOTE: Second passage.',
        'SOURCE: John 14:27'
      ].join('\n')
    );

    expect(quotes.map((q) => q.source)).toEqual(['Bhagavad Gita 3:19', 'John 14:27']);
  });

  it('captures DIVERGENCE as its own section, not as quote context', () => {
    // This is the app's most distinctive output and the old parser folded it
    // into the preceding quote, so it never reached the page.
    const { quotes, divergence } = parseResponse(
      [
        'QUOTE: All is one.',
        'SOURCE: Chandogya Upanishad 6:8:7',
        'CONTEXT: Uddalaka instructs his son Shvetaketu.',
        'DIVERGENCE: Advaita non-dualism, Islamic tawhid and Buddhist anatta are not',
        'the same claim in different words.'
      ].join('\n')
    );

    expect(divergence).toContain('tawhid');
    expect(divergence).toContain('same claim in different words');
    expect(quotes[0].context).toBe('Uddalaka instructs his son Shvetaketu.');
  });

  it('strips markdown emphasis the model sometimes adds', () => {
    const { quotes } = parseResponse('QUOTE: **Let there be light.**\nSOURCE: Genesis 1:3');
    expect(quotes[0].quote).toBe('Let there be light.');
  });

  it('leaves unstructured prose alone so callers can render it as text', () => {
    const { quotes, summary } = parseResponse('Here is some reflective guidance with no labels.');
    expect(quotes).toHaveLength(0);
    expect(summary).toBe('');
  });
});
