import { describe, it, expect } from 'vitest';
import { parseResponse } from './responseParser.js';

describe('parseResponse', () => {
  it('returns nothing for an empty response', () => {
    expect(parseResponse('')).toEqual({
      quotes: [],
      questions: [],
      summary: '',
      divergence: '',
      reflect: '',
      opening: '',
      closing: ''
    });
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

  it('captures the REFLECT question instead of discarding it', () => {
    // The open question is the entire point of Reflect mode, and the parser
    // used to recognise the label only to throw the value away.
    const { reflect } = parseResponse(
      [
        'QUOTE: Be still, and know that I am God.',
        'SOURCE: Psalm 46:10',
        'REFLECT: Where in your life are you holding on rather than being still?'
      ].join('\n')
    );

    expect(reflect).toBe('Where in your life are you holding on rather than being still?');
  });

  it('collects each labelled QUESTION in order', () => {
    const { questions } = parseResponse(
      [
        'QUESTION: What would it cost you to be wrong about this?',
        'QUESTION: Whose voice do you hear when you imagine failing?',
        'QUESTION: What are you protecting?'
      ].join('\n')
    );

    expect(questions).toEqual([
      'What would it cost you to be wrong about this?',
      'Whose voice do you hear when you imagine failing?',
      'What are you protecting?'
    ]);
  });

  it('keeps the framing prose around a passage', () => {
    const { opening, closing, quotes } = parseResponse(
      [
        'I hear how tired you are.',
        'QUOTE: Come to me, all who are weary.',
        'SOURCE: Matthew 11:28',
        'REFLECT: What would rest actually look like this week?',
        'Take it back to the text itself when you can.'
      ].join('\n')
    );

    expect(opening).toBe('I hear how tired you are.');
    expect(closing).toBe('Take it back to the text itself when you can.');
    expect(quotes[0].quote).toBe('Come to me, all who are weary.');
  });

  it('does not glue a trailing sentence onto a reference URL', () => {
    // SOURCE and REFERENCE_URL are single-line by nature; treating them as
    // block fields corrupted the link with whatever prose followed.
    const { quotes, closing } = parseResponse(
      [
        'QUOTE: Let each examine their own actions first.',
        'SOURCE: Bhagavad Gita 3.9',
        'REFERENCE_URL: https://bhagavadgita.io/chapter/3/verse/9',
        'These questions are yours to live with.'
      ].join('\n')
    );

    expect(quotes[0].referenceUrl).toBe('https://bhagavadgita.io/chapter/3/verse/9');
    expect(closing).toBe('These questions are yours to live with.');
  });
});
