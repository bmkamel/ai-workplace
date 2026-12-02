export interface TestItem {
  id: string;
  difficulty: number;
  topic: string;
  question: string;
  options: string[];
  correct_index: number;
}

export interface LearnerState {
  ability_estimate: number;
  items_answered: number;
  correct_count: number;
  history: Array<{ item_id: string; correct: boolean; difficulty: number }>;
}

export function initLearnerState(): LearnerState {
  return { ability_estimate: 0.5, items_answered: 0, correct_count: 0, history: [] };
}

export function selectNextItem(state: LearnerState, pool: TestItem[]): TestItem | null {
  if (pool.length === 0) return null;
  const answered = new Set(state.history.map(h => h.item_id));
  const available = pool.filter(i => !answered.has(i.id));
  if (available.length === 0) return null;
  available.sort((a, b) => Math.abs(a.difficulty - state.ability_estimate) - Math.abs(b.difficulty - state.ability_estimate));
  return available[0];
}

export function updateEstimate(state: LearnerState, item: TestItem, correct: boolean): LearnerState {
  const delta = correct ? 0.1 * (1 - state.ability_estimate) : -0.1 * state.ability_estimate;
  return {
    ability_estimate: Math.max(0, Math.min(1, state.ability_estimate + delta)),
    items_answered: state.items_answered + 1,
    correct_count: state.correct_count + (correct ? 1 : 0),
    history: [...state.history, { item_id: item.id, correct, difficulty: item.difficulty }],
  };
}

export function shouldTerminate(state: LearnerState, maxItems: number, confidenceThreshold: number): boolean {
  if (state.items_answered >= maxItems) return true;
  if (state.items_answered < 5) return false;
  const recent = state.history.slice(-5);
  const consistency = recent.filter(h => {
    const expected = h.difficulty <= state.ability_estimate;
    return h.correct === expected;
  }).length / recent.length;
  return consistency >= confidenceThreshold;
}

export function generateErrorExplanation(item: TestItem, selectedIndex: number): { explanation_en: string; explanation_ar: string } {
  return {
    explanation_en: `The correct answer is option ${item.correct_index + 1}. You selected option ${selectedIndex + 1}. Review the topic: ${item.topic}.`,
    explanation_ar: `الإجابة الصحيحة هي الخيار ${item.correct_index + 1}. اخترت الخيار ${selectedIndex + 1}. راجع الموضوع: ${item.topic}.`,
  };
}
