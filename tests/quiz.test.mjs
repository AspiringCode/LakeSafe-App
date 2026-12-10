import test from 'node:test';
import assert from 'node:assert/strict';
import { createQuiz, selectAnswer, nextQuestion, getResult } from '../src/logic/quiz.js';
import { QUIZ_QUESTIONS } from '../src/quizQuestions.js';

const Q = [
  { id: 'a', theme: 'WATCH IT', options: ['x', 'y'], answer: 1 },
  { id: 'b', theme: 'WEAR IT', options: ['x', 'y'], answer: 0 },
  { id: 'c', theme: 'WEAR IT', options: ['x', 'y', 'z'], answer: 2 },
];

test('starts on the first question with no answer and zero score', () => {
  const s = createQuiz();
  assert.equal(s.index, 0);
  assert.equal(s.selected, null);
  assert.equal(s.score, 0);
  assert.equal(s.finished, false);
});

test('selecting the correct answer scores once and locks the question', () => {
  let s = selectAnswer(createQuiz(), Q, 1);
  assert.equal(s.selected, 1);
  assert.equal(s.score, 1);
  const again = selectAnswer(s, Q, 0);
  assert.equal(again, s, 'second tap on a locked question is ignored');
});

test('wrong answer records feedback without scoring', () => {
  const s = selectAnswer(createQuiz(), Q, 0);
  assert.equal(s.score, 0);
  assert.deepEqual(s.answers, [{ id: 'a', selected: 0, correct: false }]);
});

test('cannot advance before answering', () => {
  const s = createQuiz();
  assert.equal(nextQuestion(s, Q), s);
});

test('out-of-range answers are ignored', () => {
  const s = createQuiz();
  assert.equal(selectAnswer(s, Q, 5), s);
  assert.equal(selectAnswer(s, Q, -1), s);
});

test('progresses through all questions and finishes with a result', () => {
  let s = createQuiz();
  s = nextQuestion(selectAnswer(s, Q, 1), Q);
  assert.equal(s.index, 1);
  assert.equal(s.selected, null);
  s = nextQuestion(selectAnswer(s, Q, 1), Q);
  s = nextQuestion(selectAnswer(s, Q, 2), Q);
  assert.equal(s.finished, true);
  assert.equal(s.index, 2);
  const r = getResult(s, Q);
  assert.equal(r.score, 2);
  assert.equal(r.total, 3);
  assert.deepEqual(r.byTheme, { 'WATCH IT': { correct: 1, total: 1 }, 'WEAR IT': { correct: 1, total: 2 } });
  assert.ok(r.message.length > 0);
});

test('finished quiz ignores further input', () => {
  let s = createQuiz();
  for (const q of Q) s = nextQuestion(selectAnswer(s, Q, q.answer), Q);
  assert.equal(selectAnswer(s, Q, 0), s);
  assert.equal(nextQuestion(s, Q), s);
  assert.equal(getResult(s, Q).score, 3);
});

test('real quiz content covers all four themes with valid answers and sources', () => {
  const themes = new Set(QUIZ_QUESTIONS.map((q) => q.theme));
  assert.deepEqual([...themes].sort(), ['BE READY', 'KNOW IT', 'WATCH IT', 'WEAR IT']);
  assert.ok(QUIZ_QUESTIONS.length >= 6);
  const ids = new Set();
  for (const q of QUIZ_QUESTIONS) {
    assert.ok(!ids.has(q.id), `duplicate id ${q.id}`);
    ids.add(q.id);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${q.id} answer index`);
    assert.ok(q.explanation && q.source && /^https:\/\//.test(q.url), `${q.id} needs explanation and https source`);
  }
});
