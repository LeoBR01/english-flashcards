import type { App } from 'obsidian';

export interface FlashCard {
  id: string;
  word: string;
  ipa?: string;
  sentence: string;
  translation: string;
  ptExample: string;
  filePath: string;
}

/**
 * Função pura: parseia o conteúdo de um arquivo .md e retorna um FlashCard.
 * Retorna null se o conteúdo não seguir o padrão esperado.
 */
export function parseCardContent(
  content: string,
  filePath: string
): FlashCard | null {
  if (!content.includes('#card')) return null;

  const parts = content.split('\n?\n');
  if (parts.length < 2) return null;

  const front = parts[0];
  const back = parts.slice(1).join('\n?\n');

  const wordMatch = front.match(/^Word:\s*(.+)$/m);
  const sentenceMatch = front.match(/^Sentence:\s*"?(.+?)"?\s*$/m);
  const ipaMatch = front.match(/^IPA:\s*(.+)$/m);
  const translationMatch = back.match(/^Translation:\s*(.+)$/m);
  const ptExampleMatch = back.match(/^PT Example:\s*"?(.+?)"?\s*$/m);

  if (!wordMatch || !sentenceMatch || !translationMatch || !ptExampleMatch) {
    return null;
  }

  const word = wordMatch[1].trim();

  return {
    id: word.toLowerCase().replace(/\s+/g, '-'),
    word,
    ipa: ipaMatch?.[1].trim(),
    sentence: sentenceMatch[1].trim(),
    translation: translationMatch[1].trim(),
    ptExample: ptExampleMatch[1].trim(),
    filePath,
  };
}

/**
 * Lê todos os arquivos do vault com tag 'flashcard' e os parseia.
 */
export async function loadAllFlashcards(app: App): Promise<FlashCard[]> {
  const files = app.vault.getMarkdownFiles();
  const cards: FlashCard[] = [];

  for (const file of files) {
    const cache = app.metadataCache.getFileCache(file);
    const rawTags = cache?.frontmatter?.tags ?? [];
    const tags: string[] = Array.isArray(rawTags) ? rawTags : [rawTags];

    if (!tags.includes('flashcard')) continue;

    const content = await app.vault.read(file);
    const card = parseCardContent(content, file.path);
    if (card) cards.push(card);
  }

  return cards;
}
