import { App, Modal } from 'obsidian';
import type { FlashCard } from './parser';
import type { CardState, Quality } from './sm2';
import { reviewCard } from './sm2';

type OnCompleteCallback = (updatedStates: Map<string, CardState>) => Promise<void>;

export class FlashcardModal extends Modal {
  private cards: FlashCard[];
  private states: Map<string, CardState>;
  private currentIndex = 0;
  private isFlipped = false;
  private onComplete: OnCompleteCallback;

  constructor(
    app: App,
    cards: FlashCard[],
    states: Map<string, CardState>,
    onComplete: OnCompleteCallback
  ) {
    super(app);
    this.cards = cards;
    this.states = new Map(states);
    this.onComplete = onComplete;
  }

  onOpen(): void {
    this.modalEl.addClass('english-flashcards-modal');
    this.renderCard();
    // Barra de espaço para virar
    this.scope.register([], 'Space', (evt) => {
      evt.preventDefault();
      if (!this.isFlipped) this.flipCard();
    });
  }

  private renderCard(): void {
    const { contentEl } = this;
    contentEl.empty();
    this.isFlipped = false;

    const total = this.cards.length;

    if (this.currentIndex >= total) {
      this.renderComplete();
      return;
    }

    const card = this.cards[this.currentIndex];

    // Progresso
    contentEl.createEl('p', {
      text: `${this.currentIndex + 1} de ${total} cards`,
      cls: 'fc-progress',
    });

    // Frente do card
    const front = contentEl.createDiv({ cls: 'fc-front' });
    front.createEl('h2', { text: card.word, cls: 'fc-word' });
    if (card.ipa) {
      front.createEl('p', { text: card.ipa, cls: 'fc-ipa' });
    }
    front.createEl('p', { text: `"${card.sentence}"`, cls: 'fc-sentence' });

    // Botão virar
    const flipBtn = contentEl.createEl('button', {
      text: 'Virar (Espaço)',
      cls: 'fc-flip-btn mod-cta',
    });
    flipBtn.addEventListener('click', () => this.flipCard());
  }

  private flipCard(): void {
    this.isFlipped = true;
    const { contentEl } = this;
    const card = this.cards[this.currentIndex];

    contentEl.querySelector('.fc-flip-btn')?.remove();

    // Verso do card
    const back = contentEl.createDiv({ cls: 'fc-back' });
    back.createEl('p', { text: card.translation, cls: 'fc-translation' });
    back.createEl('p', {
      text: `"${card.ptExample}"`,
      cls: 'fc-pt-example',
    });

    // Separador
    contentEl.createEl('hr');

    // Botões de avaliação
    const ratings = contentEl.createDiv({ cls: 'fc-ratings' });

    const buttons: Array<{ label: string; quality: Quality; cls: string }> = [
      { label: 'Again', quality: 0, cls: 'fc-again' },
      { label: 'Hard', quality: 3, cls: 'fc-hard' },
      { label: 'Good', quality: 4, cls: 'fc-good' },
      { label: 'Easy', quality: 5, cls: 'fc-easy' },
    ];

    for (const btn of buttons) {
      const el = ratings.createEl('button', {
        text: btn.label,
        cls: `fc-rating-btn ${btn.cls}`,
      });
      el.addEventListener('click', () => this.rate(btn.quality));
    }
  }

  private rate(quality: Quality): void {
    const card = this.cards[this.currentIndex];
    const currentState = this.states.get(card.id);
    if (!currentState) return;

    const newState = reviewCard(currentState, quality);
    this.states.set(card.id, newState);
    this.currentIndex += 1;
    this.renderCard();
  }

  private renderComplete(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl('h2', { text: 'Sessão completa!' });
    contentEl.createEl('p', {
      text: `Você revisou ${this.cards.length} card${this.cards.length !== 1 ? 's' : ''}.`,
    });
    const closeBtn = contentEl.createEl('button', {
      text: 'Fechar',
      cls: 'mod-cta',
    });
    closeBtn.addEventListener('click', () => this.close());
  }

  async onClose(): Promise<void> {
    await this.onComplete(this.states);
    this.contentEl.empty();
  }
}
