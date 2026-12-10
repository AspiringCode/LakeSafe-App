import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Content, Screen, SectionTitle } from '../components/ui';
import { C, MIN_TOUCH, radius, space, type } from '../theme';
import { HOME_IMAGE } from '../content';
import { getAudience } from '../audiences';
import { useAudience } from '../context/AudienceContext';
import { navigateTo } from '../navigation/routes';
import { openEvents } from '../utils/openEvents';

const HERO_TAGS = {
  Families: 'BEFORE YOUR LAKE DAY',
  'Youth & Students': 'YOUTH & STUDENTS',
  Educators: 'FOR EDUCATORS',
  Partners: 'PARTNERS & COMMUNITY',
};

const SHORTCUTS = [
  { label: 'Lessons', icon: 'school-outline', params: { mode: 'Lessons' } },
  { label: 'Quiz', icon: 'help-circle-outline', params: { mode: 'Quiz' } },
  { label: 'FAQs', icon: 'chatbubbles-outline', params: { mode: 'Lessons', section: 'faq' } },
];

function CommunityRow({ label, icon, onPress, accessibilityHint, isEvent, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [st.communityRow, style, pressed && st.pressed]}
    >
      {icon && <Ionicons name={icon} size={22} color={C.dark} />}
      <Text style={[st.rowLabel, isEvent && st.eventLabel]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={C.muted} />
    </Pressable>
  );
}

export default function HomeScreen({ navigation }) {
  const focused = useIsFocused();
  const { audience } = useAudience();
  const { id, title, desc, primary, secondary } = getAudience(audience);
  const families = id === 'Families';

  return (
    <Screen>
      {focused && <StatusBar style="light" />}
      <Content>
        <View style={st.heroCard}>
          <View style={st.heroKicker}>
            <Text style={st.heroKickerText}>{HERO_TAGS[id] || 'BEFORE YOUR LAKE DAY'}</Text>
          </View>
          <Text accessibilityRole="header" style={st.heroTitle}>
            {families ? 'Make every lake day a safer one.' : title}
          </Text>
          <Text style={st.heroDesc}>
            {families
              ? 'Walk through five quick LakeReady safety steps before heading to the water.'
              : desc}
          </Text>
          <Button
            label={families ? 'Open LakeReady' : primary.label}
            variant="primary"
            icon="arrow-forward"
            onPress={() => navigateTo(navigation, primary.dest)}
            style={st.heroCta}
          />
        </View>

        <View style={st.shortcuts}>
          {SHORTCUTS.map(({ label, icon, params }, index) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => navigateTo(navigation, { tab: 'Learn', params })}
              style={({ pressed }) => [st.shortcut, index > 0 && st.shortcutDivider, pressed && st.pressed]}
            >
              <Ionicons name={icon} size={24} color={C.dark} />
              <Text style={st.shortcutLabel}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <SectionTitle style={st.communityTitle}>In the community</SectionTitle>
        <View style={st.programCard}>
          <View style={st.photoFrame}>
            <Image
              source={HOME_IMAGE}
              resizeMode="cover"
              style={st.photo}
              accessible
              accessibilityLabel="LakeSafe Confluence 2026 speakers, first responders, and community members at Lake Sammamish State Park"
            />
          </View>
          <CommunityRow label="Explore LakeSafe programs" onPress={() => navigateTo(navigation, { tab: 'Programs' })} style={st.programFooter} />
        </View>
        {id === 'Partners' && (
          <CommunityRow label={secondary.label} onPress={() => navigateTo(navigation, secondary.dest)} style={st.contactRow} />
        )}
        <CommunityRow
          label="Events"
          icon="calendar-outline"
          accessibilityHint="Opens LakeSafe events popup"
          isEvent
          onPress={openEvents}
          style={st.eventsRow}
        />
      </Content>
    </Screen>
  );
}

const st = StyleSheet.create({
  heroCard: {
    backgroundColor: C.dark,
    borderRadius: radius.lg,
    padding: space.xl,
  },
  heroKicker: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 1,
    borderRadius: radius.pill,
    marginBottom: space.md,
  },
  heroKickerText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: C.onDarkMuted,
  },
  heroTitle: {
    fontSize: 29,
    lineHeight: 35,
    fontWeight: '800',
    letterSpacing: -0.7,
    color: C.white,
  },
  heroDesc: {
    ...type.body,
    color: C.onDark,
    marginTop: space.sm,
  },
  heroCta: {
    marginTop: space.lg,
    borderRadius: radius.pill,
  },
  shortcuts: { flexDirection: 'row', marginTop: space.md, backgroundColor: C.white, borderRadius: 16, paddingVertical: space.sm },
  shortcut: { flex: 1, minHeight: 84, alignItems: 'center', justifyContent: 'center', gap: space.xs, padding: space.xs },
  shortcutDivider: { borderStartWidth: StyleSheet.hairlineWidth, borderStartColor: C.line },
  shortcutLabel: { ...type.small, fontWeight: '700', color: C.ink, textAlign: 'center' },
  communityTitle: { ...type.h3, fontWeight: '700' },
  programCard: { backgroundColor: C.white, borderRadius: 16, overflow: 'hidden' },
  photoFrame: { width: '100%', aspectRatio: 2.35, backgroundColor: C.mint, overflow: 'hidden' },
  photo: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  communityRow: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm },
  programFooter: { minHeight: 54 },
  rowLabel: { ...type.body, flex: 1, fontWeight: '700', color: C.ink },
  eventLabel: { fontWeight: '600' },
  contactRow: { marginTop: space.sm, backgroundColor: C.white, borderRadius: 16 },
  eventsRow: { marginTop: space.sm, backgroundColor: C.white, borderRadius: 16 },
  pressed: { opacity: 0.72 },
});
