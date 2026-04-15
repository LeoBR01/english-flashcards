import { Notice, Plugin } from 'obsidian';
import { FlashcardModal } from './flashcard-modal';
import { loadAllFlashcards, type FlashCard } from './parser';
import {
  DEFAULT_SETTINGS,
  FlashcardsSettingTab,
  type PluginSettings,
} from './settings';
import { getInitialState, isDue, type CardState } from './sm2';
import { WORD_LIST } from './wordlist';

interface PluginData {
  settings: PluginSettings;
  cardStates: Record<string, CardState>;
  lastStudyDate: string;
  newCardsSeen: number;
}

export default class EnglishFlashcardsPlugin extends Plugin {
  settings!: PluginSettings;
  private pluginData!: PluginData;

  async onload(): Promise<void> {
    await this.loadPluginData();

    // Ícone na ribbon
    this.addRibbonIcon('book-open', 'English Flashcards — Estudar', () => {
      this.startStudySession();
    });

    // Command: iniciar sessão
    this.addCommand({
      id: 'start-study-session',
      name: 'Iniciar sessão de estudo',
      callback: () => this.startStudySession(),
    });

    // Command: gerar flashcards
    this.addCommand({
      id: 'generate-flashcards',
      name: 'Generate English Flashcards',
      callback: () => this.generateFlashcards(),
    });

    // Settings tab
    this.addSettingTab(new FlashcardsSettingTab(this.app, this));
  }

  async loadPluginData(): Promise<void> {
    const saved = (await this.loadData()) as Partial<PluginData> | null;
    const today = new Date().toISOString().split('T')[0];

    this.pluginData = {
      settings: DEFAULT_SETTINGS,
      cardStates: {},
      lastStudyDate: today,
      newCardsSeen: 0,
      ...saved,
    };

    // Reseta contador de novos cards se for um novo dia
    if (this.pluginData.lastStudyDate !== today) {
      this.pluginData.lastStudyDate = today;
      this.pluginData.newCardsSeen = 0;
    }

    this.settings = this.pluginData.settings;
  }

  async saveSettings(): Promise<void> {
    this.pluginData.settings = this.settings;
    await this.saveData(this.pluginData);
  }

  private async startStudySession(): Promise<void> {
    const allCards = await loadAllFlashcards(this.app);

    if (allCards.length === 0) {
      new Notice(
        'Nenhum flashcard encontrado. Use "Generate English Flashcards" primeiro.'
      );
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const sessionCards: FlashCard[] = [];
    const sessionStates = new Map<string, CardState>();
    let newThisSession = 0;
    let reviews = 0;

    const remainingNew =
      this.settings.maxNewCardsPerDay - this.pluginData.newCardsSeen;

    for (const card of allCards) {
      const existing = this.pluginData.cardStates[card.id];

      if (!existing) {
        // Card novo
        if (newThisSession < remainingNew) {
          const state = getInitialState(card.id);
          this.pluginData.cardStates[card.id] = state;
          sessionStates.set(card.id, state);
          sessionCards.push(card);
          newThisSession++;
        }
      } else if (isDue(existing, today) && reviews < this.settings.maxReviewsPerDay) {
        // Card para revisão
        sessionStates.set(card.id, existing);
        sessionCards.push(card);
        reviews++;
      }
    }

    if (sessionCards.length === 0) {
      new Notice('Nenhum card para estudar hoje! Volte amanhã.');
      return;
    }

    new FlashcardModal(
      this.app,
      sessionCards,
      sessionStates,
      async (updatedStates) => {
        for (const [id, state] of updatedStates) {
          this.pluginData.cardStates[id] = state;
        }
        this.pluginData.newCardsSeen += newThisSession;
        await this.saveData(this.pluginData);
      }
    ).open();
  }

  private async generateFlashcards(): Promise<void> {
    const folder = this.settings.flashcardsFolder;

    if (!this.app.vault.getAbstractFileByPath(folder)) {
      await this.app.vault.createFolder(folder);
    }

    let created = 0;
    let skipped = 0;

    for (const entry of WORD_LIST) {
      const filePath = `${folder}/${entry.word}.md`;

      if (this.app.vault.getAbstractFileByPath(filePath)) {
        skipped++;
        continue;
      }

      const content = `---
tags: [flashcard, english]
---
#card
Word: ${entry.word}
IPA: ${entry.ipa}
Sentence: "${entry.sentence}"
?
Translation: ${entry.translation}
PT Example: "${entry.ptExample}"
`;
      await this.app.vault.create(filePath, content);
      created++;
    }

    new Notice(
      `${created} flashcard(s) criado(s) em "${folder}". ${skipped > 0 ? `${skipped} já existiam.` : ''}`
    );
  }
}
