import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import CelebrationOverlay from '../components/CelebrationOverlay';
import { Body, Button, Content, Screen, TabHeader } from '../components/ui';
import { C, MIN_TOUCH, radius, space, type } from '../theme';
import { CHECKS, URLS } from '../content';
import { openLink } from '../utils/openLink';

const TITLES = [
  'Choose a Water Watcher',
  'Check weather and water',
  'Check life-jacket fit',
  'Identify hazards',
  'Make an emergency plan',
];

const STEP_EMOJIS = ['👀', '🌤️', '🦺', '🧭', '🛟'];

export default function LakeReadyScreen() {
  const focused = useIsFocused();
  const [done, setDone] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [celebration, setCelebration] = useState(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const pct = Math.round((done.length / CHECKS.length) * 100);
  const complete = done.length === CHECKS.length;
  const resetDisabled = !done.length && expanded == null;

  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: done.length / CHECKS.length,
      friction: 8,
      tension: 90,
      useNativeDriver: false,
    }).start();
  }, [done.length, progressAnim]);

  const fireCheckOnEffects = (stepIndex, nextCount) => {
    const allComplete = nextCount === CHECKS.length;
    if (allComplete) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      }, 140);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    setCelebration({ stepIndex, doneCount: nextCount, totalCount: CHECKS.length, allComplete });
  };

  const toggle = (index) => {
    if (done.includes(index)) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setDone((previous) => previous.filter((item) => item !== index));
      return;
    }
    const next = [...done, index];
    setDone(next);
    fireCheckOnEffects(index, next.length);
  };

  const markReviewed = (index) => {
    if (done.includes(index)) return;
    const next = [...done, index];
    setDone(next);
    fireCheckOnEffects(index, next.length);
  };

  const resetButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Reset checklist"
      accessibilityState={{ disabled: resetDisabled }}
      disabled={resetDisabled}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        setDone([]);
        setExpanded(null);
      }}
      style={({ pressed }) => [st.reset, resetDisabled && st.resetDisabled, pressed && !resetDisabled && st.pressed]}
    >
      <Ionicons name="refresh" size={15} color={resetDisabled ? C.onDarkMuted : C.white} />
      <Text style={[st.resetText, resetDisabled && st.resetTextMuted]}>Reset</Text>
    </Pressable>
  );

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={st.root}>
      {focused && <StatusBar style="light" />}
      <TabHeader title="LakeReady" subtitle="Five quick checks before you enter the water." right={resetButton}>
        <View style={st.progressCard}>
          <View style={st.progressRow}>
            <Text accessibilityLiveRegion="polite" style={st.progressText}>
              {complete ? 'All 5 reviewed' : `${done.length}/${CHECKS.length} Reviewed`}
            </Text>
            <Text style={st.progressPct}>{pct}%</Text>
          </View>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="Checklist progress"
            accessibilityValue={{ min: 0, max: CHECKS.length, now: done.length }}
            style={st.track}
          >
            <Animated.View style={[st.fill, { width: barWidth }]} />
          </View>
        </View>
      </TabHeader>

      <Screen backgroundColor="#EEF4F0">
        <Content>
          {CHECKS.map((check, index) => {
            const title = TITLES[index];
            const emoji = STEP_EMOJIS[index];
            const checked = done.includes(index);
            const isOpen = expanded === index;
            return (
              <View key={check.title} style={[st.entry, checked && st.entryChecked]}>
                <View style={st.checkRow}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    accessibilityLabel={`${title} reviewed`}
                    onPress={() => toggle(index)}
                    style={({ pressed }) => [st.checkTarget, pressed && st.pressed]}
                  >
                    <View style={[st.checkBox, checked && st.checked]}>
                      {checked && <Ionicons name="checkmark" size={17} color={C.white} />}
                    </View>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: isOpen }}
                    accessibilityHint={isOpen ? 'Hides guidance' : 'Shows guidance'}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setExpanded(isOpen ? null : index);
                    }}
                    style={({ pressed }) => [st.disclosure, pressed && st.pressed]}
                  >
                    <View style={[st.emojiBadge, checked && st.emojiBadgeChecked]}>
                      <Text style={st.emojiText}>{emoji}</Text>
                    </View>
                    <View style={st.titleCopy}>
                      <Text style={[st.checkTitle, checked && st.checkTitleDone]}>{title}</Text>
                      <Text style={st.checkSub} numberOfLines={2}>{check.sub}</Text>
                    </View>
                    <Ionicons name={isOpen ? 'chevron-down' : 'chevron-forward'} size={18} color={C.muted} />
                  </Pressable>
                </View>
                {isOpen && (
                  <View style={st.expanded}>
                    <Text style={st.subtitle}>{check.sub}</Text>
                    <Body>{check.detail}</Body>
                    {!checked && (
                      <Button
                        variant="forest"
                        label="Mark reviewed"
                        icon="checkmark"
                        onPress={() => markReviewed(index)}
                        style={st.review}
                      />
                    )}
                  </View>
                )}
              </View>
            );
          })}

          <Pressable
            accessibilityRole="link"
            accessibilityHint="Opens in your browser"
            onPress={() => openLink(URLS.cold)}
            style={({ pressed }) => [st.link, pressed && st.pressed]}
          >
            <Ionicons name="thermometer-outline" size={18} color={C.dark} />
            <Text style={st.linkText}>Cold-water guidance</Text>
            <Ionicons name="open-outline" size={15} color={C.teal} />
          </Pressable>

          <Text style={st.caveat}>
            Check official advisories and on-site instructions. Completing this checklist does not certify water safety.
          </Text>
        </Content>
      </Screen>

      <CelebrationOverlay celebration={celebration} onDismiss={() => setCelebration(null)} />
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EEF4F0' },
  reset: {
    minHeight: 38,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  resetDisabled: { backgroundColor: 'rgba(255, 255, 255, 0.08)' },
  resetText: { ...type.small, color: C.white, fontWeight: '700' },
  resetTextMuted: { color: C.onDarkMuted, opacity: 0.7 },
  progressCard: {
    marginTop: space.md,
    backgroundColor: C.white,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
    gap: space.sm,
  },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressText: { ...type.body, fontWeight: '700', color: C.dark },
  progressPct: { ...type.body, fontWeight: '800', color: C.teal },
  track: { height: 8, borderRadius: 4, backgroundColor: '#DCE6DF', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: C.dark },
  entry: {
    backgroundColor: C.white,
    borderRadius: radius.md,
    marginBottom: space.sm + 2,
    paddingEnd: space.md,
    paddingStart: space.xs,
    borderWidth: 1,
    borderColor: '#E2EBE4',
  },
  entryChecked: {
    backgroundColor: '#F5FAF6',
    borderColor: '#A9CEB9',
  },
  checkRow: { flexDirection: 'row', alignItems: 'stretch' },
  checkTarget: { minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, justifyContent: 'center', alignItems: 'center' },
  checkBox: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: '#7A9284', alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: C.dark, borderColor: C.dark },
  disclosure: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 68, paddingVertical: space.sm + 2 },
  emojiBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF5F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiBadgeChecked: { backgroundColor: '#DDF0E4' },
  emojiText: { fontSize: 19 },
  titleCopy: { flex: 1, gap: 2 },
  checkTitle: { ...type.body, color: C.ink, fontWeight: '700' },
  checkTitleDone: { color: C.dark },
  checkSub: { ...type.small, color: C.muted },
  expanded: { marginStart: MIN_TOUCH, paddingBottom: space.md, paddingTop: space.xs, gap: space.xs, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  subtitle: { ...type.body, color: C.ink, fontWeight: '700' },
  review: { alignSelf: 'flex-start' },
  link: {
    minHeight: MIN_TOUCH,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs + 2,
    marginTop: space.sm,
    paddingVertical: space.xs,
  },
  linkText: { ...type.body, fontWeight: '600', color: C.dark, textDecorationLine: 'underline' },
  caveat: {
    fontSize: 12,
    lineHeight: 17,
    color: C.muted,
    marginTop: space.md,
  },
  pressed: { opacity: 0.72 },
});
