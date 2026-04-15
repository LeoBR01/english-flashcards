export interface CardState {
  id: string;
  easeFactor: number;
  interval: number;
  dueDate: string; // formato YYYY-MM-DD
  repetitions: number;
}

export type Quality = 0 | 1 | 2 | 3 | 4 | 5;

export function getInitialState(id: string): CardState {
  return {
    id,
    easeFactor: 2.5,
    interval: 0,
    dueDate: new Date().toISOString().split('T')[0],
    repetitions: 0,
  };
}

/**
 * Algoritmo SM-2 clássico.
 * quality: 0=Again, 3=Hard, 4=Good, 5=Easy
 */
export function reviewCard(state: CardState, quality: Quality): CardState {
  let { easeFactor, interval, repetitions } = state;

  if (quality < 3) {
    // Não lembrou — reinicia
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor =
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  easeFactor = Math.max(1.3, easeFactor);

  const due = new Date();
  due.setDate(due.getDate() + interval);
  const dueDate = due.toISOString().split('T')[0];

  return { ...state, easeFactor, interval, repetitions, dueDate };
}

export function isDue(state: CardState, today: string): boolean {
  return state.dueDate <= today;
}
