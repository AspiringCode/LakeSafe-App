import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useHeaderHeight } from '@react-navigation/elements';
import { randomUUID } from 'expo-crypto';
import { Body, Button, Card, Content, Heading, RowLink, Screen } from '../components/ui';
import { C, MIN_TOUCH, radius, space, type } from '../theme';
import { FEEDBACK_LIMITS, FEEDBACK_TOPICS, validateFeedbackInput } from '../shared/feedbackRules';
import { createSubmissionId, createSubmitGuard, resolveEndpoint, submitFeedback } from '../logic/feedback';
import { useAudience } from '../context/AudienceContext';

const ENDPOINT = resolveEndpoint(process.env.EXPO_PUBLIC_FEEDBACK_URL);
const APP_VERSION = require('../../app.json').expo.version;

export default function FeedbackScreen({ navigation }) {
  const headerHeight = useHeaderHeight();
  const { audience } = useAudience();
  const [message, setMessage] = useState('');
  const [topic, setTopic] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const guard = useRef(createSubmitGuard()).current;
  const submissionId = useRef(createSubmissionId(randomUUID));

  const onChange = (text) => {
    setMessage(text);
    submissionId.current = createSubmissionId(randomUUID);
    if (fieldError) setFieldError(null);
    if (status === 'error') { setStatus('idle'); setError(null); }
  };

  const submit = () => {
    if (guard.busy) return;
    const checked = validateFeedbackInput({ message, topic });
    if (!checked.ok) {
      setFieldError(checked.errors.message || checked.errors.topic);
      return;
    }
    setStatus('submitting');
    setError(null);
    guard.run(async () => {
      const result = await submitFeedback({
        endpoint: ENDPOINT,
        payload: { id: submissionId.current, ...checked.value, audience, platform: Platform.OS, appVersion: APP_VERSION },
      });
      if (result.ok) {
        setStatus('success');
      } else {
        setStatus('error');
        setError(result);
        if (result.fields?.message) setFieldError(result.fields.message);
      }
    });
  };

  const reset = () => {
    setMessage('');
    setTopic(null);
    setStatus('idle');
    setError(null);
    submissionId.current = createSubmissionId(randomUUID);
  };

  if (status === 'success') {
    return (
      <Screen>
        <Content>
          <Card tone="mint" style={{ alignItems: 'flex-start' }}>
            <Ionicons name="checkmark-circle" size={40} color={C.teal} />
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[type.h1, { color: C.ink, marginTop: space.sm }]}>Thank you!</Text>
            <Body style={{ marginTop: space.sm }}>Your feedback was received and saved for the LakeSafe team to review.</Body>
            <Text selectable style={st.receipt}>Feedback reference{'\n'}{submissionId.current}</Text>
            <Button variant="forest" label="Send more feedback" onPress={reset} style={{ alignSelf: 'stretch' }} />
          </Card>
          <RowLink title="Privacy policy" onPress={() => navigation.navigate('PrivacyPolicy')} last />
        </Content>
      </Screen>
    );
  }

  const submitting = status === 'submitting';
  const count = message.trim().length;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={headerHeight}>
      <Screen keyboardDismissMode="interactive">
        <Content>
          <Heading title="Help improve LakeSafe" desc="Share an app idea, request a topic, or report a problem." />

          <View style={st.notice} accessible accessibilityRole="alert">
            <Ionicons name="warning-outline" size={20} color="#8A5300" />
            <Text style={[type.small, { color: C.ink, flex: 1, fontWeight: '700' }]}>Not for emergencies. If someone is in danger, call 911.</Text>
          </View>

          <Text style={st.label}>Topic (optional)</Text>
          <View style={st.chips} accessibilityRole="radiogroup">
            {FEEDBACK_TOPICS.map((t) => {
              const on = topic === t;
              return (
                <Pressable key={t} accessibilityRole="radio" accessibilityState={{ selected: on, disabled: submitting }} disabled={submitting} onPress={() => setTopic(on ? null : t)} style={[st.chip, on && st.chipOn]}>
                  <Text style={[st.chipText, on && { color: C.white }]}>{t}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={st.label} nativeID="feedbackLabel">Your feedback</Text>
          <TextInput
            multiline
            value={message}
            onChangeText={onChange}
            readOnly={submitting}
            maxLength={FEEDBACK_LIMITS.maxLength}
            placeholder="What would make LakeSafe more useful?"
            placeholderTextColor="#6F8A7E"
            accessibilityLabel="Your feedback"
            accessibilityLabelledBy="feedbackLabel"
            accessibilityHint={`Between ${FEEDBACK_LIMITS.minLength} and ${FEEDBACK_LIMITS.maxLength} characters`}
            style={[st.input, fieldError && { borderColor: C.danger }]}
          />
          <View style={st.metaRow}>
            <Text style={[type.small, { color: fieldError ? C.danger : C.muted, flex: 1 }]} accessibilityLiveRegion="polite">
              {fieldError || 'Please leave out personal details such as your address or phone number.'}
            </Text>
            <Text style={[type.small, { color: C.muted }]}>{count}/{FEEDBACK_LIMITS.maxLength}</Text>
          </View>

          {status === 'error' && error && (
            <View style={st.error} accessibilityRole="alert" accessibilityLiveRegion="assertive">
              <Text style={[type.h3, { color: C.danger }]}>Feedback not sent</Text>
              <Body style={{ marginTop: space.xs, color: C.ink }}>{error.message}</Body>
            </View>
          )}

          <Button
            variant="forest"
            label={submitting ? 'Sending…' : status === 'error' ? 'Try again' : 'Send feedback'}
            icon={submitting ? undefined : 'send'}
            loading={submitting}
            onPress={submit}
          />
          <Body style={{ marginTop: space.md, fontSize: 14, lineHeight: 20 }}>Sending feedback shares your message and app context with LakeSafe.</Body>
          <RowLink title="Privacy policy" onPress={() => navigation.navigate('PrivacyPolicy')} last />
        </Content>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  receipt: { ...type.small, color: C.ink, marginTop: space.md },
  notice: { flexDirection: 'row', gap: space.sm, alignItems: 'center', backgroundColor: C.orangeSoft, borderRadius: radius.md, padding: space.md, marginBottom: space.lg },
  label: { fontSize: 16, fontWeight: '800', color: C.ink, marginBottom: space.sm, marginTop: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md },
  chip: { minHeight: MIN_TOUCH - 4, paddingHorizontal: space.md, borderRadius: radius.pill, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, justifyContent: 'center' },
  chipOn: { backgroundColor: C.dark, borderColor: C.dark },
  chipText: { fontSize: 15, fontWeight: '700', color: C.dark },
  input: { minHeight: 150, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.line, borderRadius: radius.md, padding: space.md, fontSize: 16, lineHeight: 22, color: C.ink, textAlignVertical: 'top' },
  metaRow: { flexDirection: 'row', gap: space.md, marginTop: space.sm },
  error: { backgroundColor: C.dangerSoft, borderRadius: radius.md, padding: space.md, marginTop: space.lg, borderWidth: 1, borderColor: '#E9B8B1' },
});
