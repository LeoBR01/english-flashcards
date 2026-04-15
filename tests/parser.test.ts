import { describe, it, expect } from 'vitest';
import { parseCardContent } from '../src/parser';

const VALID_CARD = `---
tags: [flashcard, english]
---
#card
Word: serendipity
IPA: /ˌser.ənˈdɪp.ɪ.ti/
Sentence: "Finding this café was pure serendipity."
?
Translation: Encontrar algo bom sem estar procurando.
PT Example: "Encontrar esse café foi pura serendipidade."
`;

describe('parseCardContent', () => {
  it('parseia card válido com todos os campos', () => {
    const result = parseCardContent(VALID_CARD, 'Flashcards/serendipity.md');
    expect(result).not.toBeNull();
    expect(result?.word).toBe('serendipity');
    expect(result?.ipa).toBe('/ˌser.ənˈdɪp.ɪ.ti/');
    expect(result?.sentence).toBe('Finding this café was pure serendipity.');
    expect(result?.translation).toBe('Encontrar algo bom sem estar procurando.');
    expect(result?.ptExample).toBe('Encontrar esse café foi pura serendipidade.');
    expect(result?.filePath).toBe('Flashcards/serendipity.md');
  });

  it('gera id a partir da palavra (lowercase, hífens)', () => {
    const result = parseCardContent(VALID_CARD, 'file.md');
    expect(result?.id).toBe('serendipity');
  });

  it('retorna null se não tiver marcador #card', () => {
    const content = `---\ntags: [flashcard]\n---\nWord: test\n?\nTranslation: teste`;
    expect(parseCardContent(content, 'file.md')).toBeNull();
  });

  it('retorna null se não tiver delimitador ?', () => {
    const content = `#card\nWord: test\nSentence: "test."`;
    expect(parseCardContent(content, 'file.md')).toBeNull();
  });

  it('retorna null se faltar campo obrigatório Word', () => {
    const content = `#card\nSentence: "test."\n?\nTranslation: teste.\nPT Example: "teste."`;
    expect(parseCardContent(content, 'file.md')).toBeNull();
  });

  it('retorna null se faltar campo Translation', () => {
    const content = `#card\nWord: test\nSentence: "test."\n?\nPT Example: "teste."`;
    expect(parseCardContent(content, 'file.md')).toBeNull();
  });

  it('IPA é opcional — retorna undefined quando ausente', () => {
    const noIpa = `#card\nWord: test\nSentence: "test sentence."\n?\nTranslation: teste.\nPT Example: "frase de teste."`;
    const result = parseCardContent(noIpa, 'file.md');
    expect(result).not.toBeNull();
    expect(result?.ipa).toBeUndefined();
  });

  it('parseia sem aspas na Sentence', () => {
    const content = `#card\nWord: focus\nSentence: Stay focused on your goal.\n?\nTranslation: foco.\nPT Example: Mantenha o foco no seu objetivo.`;
    const result = parseCardContent(content, 'file.md');
    expect(result?.sentence).toBe('Stay focused on your goal.');
  });
});
