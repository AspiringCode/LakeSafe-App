import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Content, Screen, SectionTitle, TabHeader } from '../components/ui';
import { C, MIN_TOUCH, space, type } from '../theme';
import { openEvents } from '../utils/openEvents';

const GROUPS = [
  {
    title: 'Get involved',
    items: [
      { title: 'Events', icon: 'calendar-outline', events: true },
      { title: 'Community', icon: 'people-outline', screen: 'Community' },
      { title: 'Donate', icon: 'heart-outline', screen: 'Donate' },
    ],
  },
  {
    title: 'About & support',
    items: [
      { title: 'Partners', icon: 'people-circle-outline', screen: 'Partners' },
      { title: 'Recognition', icon: 'ribbon-outline', screen: 'Recognition' },
      { title: 'Feedback', icon: 'chatbubble-outline', screen: 'Feedback' },
      { title: 'Contact', icon: 'mail-outline', screen: 'Contact' },
      { title: 'Privacy policy', icon: 'lock-closed-outline', screen: 'PrivacyPolicy' },
    ],
  },
];

export default function MoreScreen({ navigation }) {
  const focused = useIsFocused();
  return (
    <>
      {focused && <StatusBar style="light" />}
      <TabHeader title="More" />
      <Screen>
        <Content>
          {GROUPS.map(({ title, items }) => (
            <View key={title} style={st.group}>
              <SectionTitle style={st.title}>{title}</SectionTitle>
              <View style={st.card}>
                {items.map((item, index) => (
                  <Pressable
                    key={item.title}
                    accessibilityRole="button"
                    accessibilityLabel={item.title}
                    accessibilityHint={item.events ? 'Opens LakeSafe events popup' : undefined}
                    onPress={() => item.events ? openEvents() : navigation.navigate(item.screen)}
                    style={({ pressed }) => [st.row, index < items.length - 1 && st.divider, pressed && st.pressed]}
                  >
                    <Ionicons name={item.icon} size={22} color={C.dark} />
                    <Text style={st.label}>{item.title}</Text>
                    <Ionicons name="chevron-forward" size={18} color={C.muted} />
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </Content>
      </Screen>
    </>
  );
}

const st = StyleSheet.create({
  group: { marginBottom: space.xl },
  title: { ...type.h3, fontWeight: '700', marginTop: 0, marginBottom: space.sm },
  card: { backgroundColor: C.white, borderRadius: 14, overflow: 'hidden' },
  row: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  label: { ...type.body, flex: 1, color: C.ink },
  pressed: { backgroundColor: C.mint },
});
