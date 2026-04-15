import { describe, it, expect } from 'vitest';
import {
  getInitialState,
  reviewCard,
  isDue,
  type CardState,
} from '../src/sm2';

describe('getInitialState', () => {
  it('retorna valores SM-2 padrão', () => {
    const state = getInitialState('serendipity');
    expect(state.id).toBe('serendipity');
    expect(state.easeFactor).toBe(2.5);
    expect(state.interval).toBe(0);
    expect(state.repetitions).toBe(0);
  });

  it('dueDate é hoje no formato YYYY-MM-DD', () => {
    const state = getInitialState('test');
    const today = new Date().toISOString().split('T')[0];
    expect(state.dueDate).toBe(today);
  });
});

describe('reviewCard — Again (quality=0)', () => {
  it('reseta repetitions e interval para 1', () => {
    const state: CardState = {
      id: 'card',
      easeFactor: 2.5,
      interval: 30,
      dueDate: '2024-01-01',
      repetitions: 5,
    };
    const result = reviewCard(state, 0);
    expect(result.repetitions).toBe(0);
    expect(result.interval).toBe(1);
  });
});

describe('reviewCard — Hard (quality=3)', () => {
  it('na primeira revisão bem-sucedida, interval=1', () => {
    const state = getInitialState('card');
    const result = reviewCard(state, 3);
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(1);
  });
});

describe('reviewCard — Good (quality=4)', () => {
  it('na segunda revisão bem-sucedida, interval=6', () => {
    const state: CardState = {
      id: 'card',
      easeFactor: 2.5,
      interval: 1,
      dueDate: '2024-01-01',
      repetitions: 1,
    };
    const result = reviewCard(state, 4);
    expect(result.interval).toBe(6);
    expect(result.repetitions).toBe(2);
  });

  it('na terceira revisão, interval = round(prev * easeFactor)', () => {
    const state: CardState = {
      id: 'card',
      easeFactor: 2.5,
      interval: 6,
      dueDate: '2024-01-01',
      repetitions: 2,
    };
    const result = reviewCard(state, 4);
    expect(result.interval).toBe(15); // round(6 * 2.5)
    expect(result.repetitions).toBe(3);
  });
});

describe('reviewCard — easeFactor', () => {
  it('não cai abaixo de 1.3', () => {
    const state: CardState = {
      id: 'card',
      easeFactor: 1.3,
      interval: 6,
      dueDate: '2024-01-01',
      repetitions: 2,
    };
    const result = reviewCard(state, 0);
    expect(result.easeFactor).toBeGreaterThanOrEqual(1.3);
  });

  it('aumenta easeFactor com Easy (quality=5)', () => {
    const state = getInitialState('card');
    const result = reviewCard(state, 5);
    expect(result.easeFactor).toBeGreaterThan(2.5);
  });
});

describe('isDue', () => {
  it('retorna true quando dueDate === hoje', () => {
    const today = new Date().toISOString().split('T')[0];
    const state = { ...getInitialState('card'), dueDate: today };
    expect(isDue(state, today)).toBe(true);
  });

  it('retorna true quando dueDate é anterior a hoje', () => {
    const state = { ...getInitialState('card'), dueDate: '2020-01-01' };
    const today = new Date().toISOString().split('T')[0];
    expect(isDue(state, today)).toBe(true);
  });

  it('retorna false quando dueDate é futuro', () => {
    const state = { ...getInitialState('card'), dueDate: '2099-12-31' };
    const today = new Date().toISOString().split('T')[0];
    expect(isDue(state, today)).toBe(false);
  });
});
