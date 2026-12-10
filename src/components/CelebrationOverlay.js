import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { C, radius, space, type } from '../theme';

const CONFETTI_COLORS = ['#F4B75C', '#8EE3C0', '#FFFFFF', '#FFD166', '#4FD1A5'];

const STEP_CELEBRATIONS = [
  { emoji: '👀', headline: 'Eyes on the water!', sub: 'Water Watcher chosen' },
  { emoji: '🌤️', headline: 'Conditions checked!', sub: 'Weather & water reviewed' },
  { emoji: '🦺', headline: 'Snug & secure!', sub: 'Life-jacket fit checked' },
  { emoji: '🧭', headline: 'Shoreline scoped!', sub: 'Hazards & boundaries noted' },
  { emoji: '🛟', headline: 'Ready to respond!', sub: 'Emergency plan set' },
];

const GRAND_CELEBRATION = {
  emoji: '🎉',
  headline: "You're LakeReady!",
  sub: 'All five safety checks reviewed',
};

function createConfettiSpecs() {
  return Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.14;
    const distance = 92 + (i % 4) * 28;
    return {
      id: i,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance - 24,
      fall: 42 + (i % 3) * 18,
      rot: `${(i % 2 === 0 ? 1 : -1) * (140 + (i % 5) * 45)}deg`,
      size: i % 3 === 0 ? 10 : 8,
      pill: i % 2 === 0,
    };
  });
}

export default function CelebrationOverlay({ celebration, onDismiss }) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.6)).current;
  const specs = useMemo(() => createConfettiSpecs(), []);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((val) => { if (mounted) setReduceMotion(Boolean(val)); })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (val) => setReduceMotion(Boolean(val)));
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  useEffect(() => {
    if (!celebration) return undefined;
    const isGrand = celebration.allComplete;
    const duration = isGrand ? 1600 : 1150;

    if (reduceMotion) {
      progress.setValue(0.65);
      scale.setValue(1);
    } else {
      progress.setValue(0);
      scale.setValue(0.55);
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 5,
          tension: 120,
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 1,
          duration: isGrand ? 1150 : 850,
          useNativeDriver: true,
        }),
      ]).start();
    }

    const timer = setTimeout(() => {
      onDismiss?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [celebration, onDismiss, progress, reduceMotion, scale]);

  if (!celebration) return null;

  const meta = celebration.allComplete
    ? GRAND_CELEBRATION
    : STEP_CELEBRATIONS[celebration.stepIndex] || STEP_CELEBRATIONS[0];

  return (
    <Modal
      visible={Boolean(celebration)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${meta.headline} ${celebration.doneCount} of ${celebration.totalCount} reviewed. Tap to continue.`}
        onPress={onDismiss}
        style={st.backdrop}
      >
        <View style={st.stage} pointerEvents="none">
          {specs.map((p) => {
            const tx = progress.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] });
            const ty = progress.interpolate({
              inputRange: [0, 0.55, 1],
              outputRange: [0, p.dy, p.dy + p.fall],
            });
            const rot = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', p.rot] });
            const opacity = reduceMotion
              ? 0.85
              : progress.interpolate({ inputRange: [0, 0.12, 0.8, 1], outputRange: [0, 1, 1, 0] });
            return (
              <Animated.View
                key={p.id}
                style={[
                  st.confetti,
                  {
                    width: p.pill ? p.size * 1.6 : p.size,
                    height: p.size,
                    borderRadius: p.pill ? p.size / 2 : 3,
                    backgroundColor: p.color,
                    opacity,
                    transform: [{ translateX: tx }, { translateY: ty }, { rotate: rot }],
                  },
                ]}
              />
            );
          })}

          <Animated.View style={[st.centerCard, { transform: [{ scale }] }]}>
            <View style={st.medallion}>
              <Text style={st.emoji}>{meta.emoji}</Text>
            </View>
            <Text style={st.headline}>{meta.headline}</Text>
            <Text style={st.sub}>{meta.sub}</Text>
            <View style={st.pill}>
              <Text style={st.pillText}>
                {celebration.doneCount === celebration.totalCount
                  ? `All ${celebration.totalCount} of ${celebration.totalCount} reviewed`
                  : `${celebration.doneCount} of ${celebration.totalCount} reviewed`}
              </Text>
            </View>
          </Animated.View>
        </View>
      </Pressable>
    </Modal>
  );
}

const st = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 74, 58, 0.86)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
  },
  stage: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confetti: {
    position: 'absolute',
  },
  centerCard: {
    alignItems: 'center',
    paddingVertical: space.xl,
    paddingHorizontal: space.lg,
  },
  medallion: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 2,
    borderColor: 'rgba(244, 183, 92, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
  },
  emoji: {
    fontSize: 52,
    lineHeight: 60,
  },
  headline: {
    ...type.h1,
    fontWeight: '800',
    color: C.white,
    textAlign: 'center',
  },
  sub: {
    ...type.body,
    color: C.onDark,
    textAlign: 'center',
    marginTop: space.xs,
  },
  pill: {
    marginTop: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: C.orange,
  },
  pillText: {
    ...type.small,
    fontWeight: '800',
    color: C.dark,
  },
});
