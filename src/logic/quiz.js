export function createQuiz() {
  return { index: 0, selected: null, score: 0, answers: [], finished: false };
}

export function selectAnswer(state, questions, optionIndex) {
  const q = questions[state.index];
  if (state.finished || state.selected !== null || !q) return state;
  if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= q.options.length) return state;
  const correct = optionIndex === q.answer;
  return {
    ...state,
    selected: optionIndex,
    score: state.score + (correct ? 1 : 0),
    answers: [...state.answers, { id: q.id, selected: optionIndex, correct }],
  };
}

export function nextQuestion(state, questions) {
  if (state.finished || state.selected === null) return state;
  if (state.index >= questions.length - 1) return { ...state, finished: true };
  return { ...state, index: state.index + 1, selected: null };
}

export function getResult(state, questions) {
  const byTheme = {};
  questions.forEach((q) => {
    const t = (byTheme[q.theme] ||= { correct: 0, total: 0 });
    t.total += 1;
    if (state.answers.find((a) => a.id === q.id)?.correct) t.correct += 1;
  });
  const total = questions.length;
  const ratio = total ? state.score / total : 0;
  const message =
    ratio === 1 ? 'Perfect score. You know your lake-safety habits.'
    : ratio >= 0.75 ? 'Great work. Review the explanations for anything you missed.'
    : ratio >= 0.5 ? 'Good start. The lessons can help fill in the gaps.'
    : 'Keep learning. Review the lessons and try again.';
  return { score: state.score, total, byTheme, message };
}
