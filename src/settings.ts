import { App, PluginSettingTab, Setting } from 'obsidian';
import type EnglishFlashcardsPlugin from './main';

export interface PluginSettings {
  flashcardsFolder: string;
  maxNewCardsPerDay: number;
  maxReviewsPerDay: number;
}

export const DEFAULT_SETTINGS: PluginSettings = {
  flashcardsFolder: 'Flashcards/English',
  maxNewCardsPerDay: 20,
  maxReviewsPerDay: 100,
};

export class FlashcardsSettingTab extends PluginSettingTab {
  constructor(app: App, private plugin: EnglishFlashcardsPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('h2', { text: 'English Flashcards SRS' });

    new Setting(containerEl)
      .setName('Pasta dos flashcards')
      .setDesc('Onde os arquivos de flashcard serão salvos pelo comando de geração')
      .addText((text) =>
        text
          .setPlaceholder('Flashcards/English')
          .setValue(this.plugin.settings.flashcardsFolder)
          .onChange(async (value) => {
            this.plugin.settings.flashcardsFolder = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Cards novos por dia')
      .setDesc('Máximo de novos flashcards introduzidos por sessão')
      .addSlider((slider) =>
        slider
          .setLimits(1, 50, 1)
          .setValue(this.plugin.settings.maxNewCardsPerDay)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.maxNewCardsPerDay = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Revisões por dia')
      .setDesc('Máximo de cards antigos revisados por sessão')
      .addSlider((slider) =>
        slider
          .setLimits(10, 500, 10)
          .setValue(this.plugin.settings.maxReviewsPerDay)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.maxReviewsPerDay = value;
            await this.plugin.saveSettings();
          })
      );
  }
}
