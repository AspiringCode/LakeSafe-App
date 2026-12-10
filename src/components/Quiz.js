import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Body, Button, Card } from './ui';
import { C, MIN_TOUCH, radius, space, type } from '../theme';
import { QUIZ_QUESTIONS } from '../quizQuestions';
import { createQuiz, getResult, nextQuestion, selectAnswer } from '../logic/quiz';

export default function Quiz({ questions = QUIZ_QUESTIONS, onReviewLessons, state, setState }) {
  const [choice, setChoice] = useState(null);
  const total = questions.length;

  if (state.finished) {
    const r = getResult(state, questions);
    return (
      <Card style={st.panel}>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[type.h1, { color: C.ink }]}>You scored {r.score} of {r.total}</Text>
        <Body style={{ marginTop: space.sm }}>{r.message}</Body>
        <View style={{ marginTop: space.lg, gap: space.sm }}>
          {Object.entries(r.byTheme).map(([theme, t]) => (
            <View key={theme} style={st.themeRow} accessible accessibilityLabel={`${theme}: ${t.correct} of ${t.total} correct`}>
              <Text style={[type.h3, { color: C.dark }]}>{theme}</Text>
              <Text style={[type.h3, { color: t.correct === t.total ? C.teal : C.muted }]}>{t.correct}/{t.total}</Text>
            </View>
          ))}
        </View>
        <Button label="Restart quiz" icon="refresh" onPress={() => { setChoice(null); setState(createQuiz()); }} />
        {onReviewLessons ? <Button variant="secondary" label="Review the lessons" onPress={onReviewLessons} /> : null}
      </Card>
    );
  }

  const q = questions[state.index];
  const answered = state.selected !== null;
  const picked = choice?.index === state.index ? choice.answer : null;
  const correct = answered && state.selected === q.answer;
  const isLast = state.index === total - 1;

  return (
    <Card style={st.panel}>
      <View style={st.metaRow}>
        <Text style={[type.label, { color: C.teal }]}>{q.theme}</Text>
        <Text style={[type.small, { color: C.muted, fontWeight: '700' }]}>Question {state.index + 1} of {total}</Text>
      </View>
      <View style={st.track} accessible accessibilityRole="progressbar" accessibilityLabel="Quiz progress" accessibilityValue={{ min: 0, max: total, now: state.index + (answered ? 1 : 0) }}>
        <View style={[st.bar, { width: `${((state.index + (answered ? 1 : 0)) / total) * 100}%` }]} />
      </View>
      <Text accessibilityRole="header" style={[type.h2, { color: C.ink, marginTop: space.lg }]}>{q.prompt}</Text>

      <View style={{ marginTop: space.md }} accessibilityRole="radiogroup">
        {q.options.map((opt, i) => {
          const isPicked = (answered ? state.selected : picked) === i;
          const isAnswer = answered && i === q.answer;
          const wrongPick = answered && isPicked && !isAnswer;
          return (
            <Pressable
              key={opt}
              accessibilityRole="radio"
              accessibilityState={{ selected: isPicked, disabled: answered }}
              accessibilityLabel={`${opt}${isAnswer ? ', correct answer' : wrongPick ? ', incorrect' : ''}`}
              disabled={answered}
              onPress={() => setChoice({ index: state.index, answer: i })}
              style={[st.choice, isAnswer && st.choiceRight, wrongPick && st.choiceWrong, isPicked && !answered && st.choicePicked]}
            >
              <Ionicons
                name={isAnswer ? 'checkmark-circle' : wrongPick ? 'close-circle' : isPicked ? 'radio-button-on' : 'ellipse-outline'}
                size={22}
                color={isAnswer ? C.teal : wrongPick ? C.danger : isPicked ? C.dark : C.muted}
              />
              <Text style={[type.body, { color: C.ink, flex: 1, fontWeight: '600' }]}>{opt}</Text>
            </Pressable>
          );
        })}
      </View>

      {answered && (
        <View style={[st.feedback, { backgroundColor: correct ? C.mint : C.orangeSoft }]} accessibilityLiveRegion="polite">
          <Text style={[type.h3, { color: C.ink }]}>{correct ? 'Correct.' : 'Not quite.'}</Text>
          <Body style={{ marginTop: space.xs }}>{q.explanation}</Body>
          <Text style={[type.small, { color: C.muted, marginTop: space.sm, fontWeight: '700' }]}>Source: {q.source}</Text>
          <Button variant="secondary" label="Read source" url={q.url} />
        </View>
      )}

      <Button
        label={answered ? (isLast ? 'See my result' : 'Next question') : 'Check answer'}
        icon="arrow-forward"
        disabled={!answered && picked == null}
        accessibilityHint={answered || picked != null ? undefined : 'Choose an answer first'}
        onPress={() => {
          if (answered) setState((s) => nextQuestion(s, questions));
          else setState((s) => selectAnswer(s, questions, picked));
        }}
        style={st.primaryAction}
        variant="forest"
      />
    </Card>
  );
}

const st = StyleSheet.create({
  panel: { backgroundColor: 'transparent' },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: space.sm },
  track: { height: 8, backgroundColor: '#DDEAE2', borderRadius: 6, overflow: 'hidden', marginTop: space.sm },
  bar: { height: 8, backgroundColor: C.teal },
  choice: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: MIN_TOUCH + 8, padding: space.md, borderRadius: radius.md, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.white, marginTop: space.sm },
  primaryAction: { marginTop: space.lg },
  choicePicked: { borderColor: C.dark, backgroundColor: C.mint },
  choiceRight: { borderColor: C.teal, backgroundColor: C.mint },
  choiceWrong: { borderColor: '#E9B8B1', backgroundColor: C.dangerSoft },
  feedback: { borderRadius: radius.md, padding: space.lg, marginTop: space.lg },
  themeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.mint, borderRadius: radius.sm, paddingHorizontal: space.md, paddingVertical: space.sm },
});
