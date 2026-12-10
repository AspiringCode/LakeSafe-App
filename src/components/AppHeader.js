import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { C, MIN_TOUCH, radius, space } from '../theme';
import { AUDIENCES, getAudience } from '../audiences';
import { useAudience } from '../context/AudienceContext';

export default function AppHeader() {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const navigation = useNavigation();
  const { audience, setAudience } = useAudience();
  const [menuOpen, setMenuOpen] = useState(false);
  const stacked = width < 360 || fontScale > 1.25;

  const choose = (id) => {
    setAudience(id);
    setMenuOpen(false);
    navigation.navigate('Home');
  };

  const selector = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Audience: ${audience}. Change audience`}
      accessibilityState={{ expanded: menuOpen }}
      onPress={() => setMenuOpen(true)}
      hitSlop={6}
      style={({ pressed }) => [st.pill, stacked && st.pillStacked, pressed && { opacity: 0.8 }]}
    >
      <Text style={st.pillText}>{stacked ? audience : getAudience(audience).short}</Text>
      <Ionicons name="chevron-down" size={16} color={C.white} />
    </Pressable>
  );

  return (
    <View style={[st.wrap, { paddingTop: insets.top + space.sm, paddingLeft: insets.left + space.lg, paddingRight: insets.right + space.lg }]}>
      <View style={st.row}>
        <Image source={require('../../assets/lakesafe-logo.png')} resizeMode="contain" style={st.logo} accessible={false} />
        <View style={{ flex: 1, minWidth: 0 }} accessible accessibilityRole="header" accessibilityLabel="LakeSafe Initiative">
          <Text style={st.name}>LakeSafe Initiative</Text>
        </View>
        {!stacked && selector}
      </View>
      {stacked && selector}

      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <View style={[st.backdrop, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.xl }]}>
          <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={() => setMenuOpen(false)} />
          <View style={st.menu} accessibilityViewIsModal>
            <ScrollView style={st.menuScroll}>
              <View style={st.menuHeading}>
                <Text style={st.menuTitle} accessibilityRole="header">I'm visiting as…</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Close audience menu" onPress={() => setMenuOpen(false)} style={st.close}>
                  <Ionicons name="close" size={22} color={C.dark} />
                </Pressable>
              </View>
              {AUDIENCES.map((a) => {
                const on = a.id === audience;
                return (
                  <Pressable key={a.id} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => choose(a.id)} style={({ pressed }) => [st.option, on && st.optionOn, pressed && { backgroundColor: C.mint }]}>
                    <Text style={[st.optionText, on && { color: C.teal }]}>{a.id}</Text>
                    {on ? <Ionicons name="checkmark-circle" size={22} color={C.teal} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { backgroundColor: C.dark, paddingBottom: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  logo: { width: 42, height: 38, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.14)' },
  name: { fontSize: 19, lineHeight: 23, fontWeight: '700', color: C.white },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: MIN_TOUCH, paddingHorizontal: space.md, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.12)', maxWidth: 150 },
  pillStacked: { alignSelf: 'flex-start', marginTop: space.sm, maxWidth: '100%', minHeight: MIN_TOUCH },
  pillText: { fontSize: 14, fontWeight: '600', color: C.white, flexShrink: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(7,74,58,0.35)', paddingHorizontal: space.lg },
  menu: { flexShrink: 1, backgroundColor: C.white, borderRadius: radius.lg, padding: space.sm },
  menuScroll: { flexGrow: 0 },
  menuHeading: { flexDirection: 'row', alignItems: 'center', paddingStart: space.md },
  menuTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: C.muted, paddingVertical: space.sm },
  close: { minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  option: { minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.sm },
  optionOn: { backgroundColor: C.mint },
  optionText: { flexShrink: 1, fontSize: 17, fontWeight: '600', color: C.ink },
});
