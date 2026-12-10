import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getTabBarBottom, TAB_BAR_HEIGHT } from '../navigation/tabBarLayout';
import Ionicons from '@expo/vector-icons/Ionicons';
import { APP_BACKGROUND, C, MIN_TOUCH, radius, space, type } from '../theme';
import { openLink } from '../utils/openLink';

export function Button({ label, onPress, variant = 'primary', icon, external, url, disabled, loading, style, accessibilityHint }) {
  const v = VARIANTS[variant];
  const handle = url ? () => openLink(url) : onPress;
  const trailing = url?.startsWith('mailto:') ? 'mail-outline' : external || url ? 'open-outline' : icon;
  return (
    <Pressable
      accessibilityRole={url ? 'link' : 'button'}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint || (url ? 'Opens in your browser' : undefined)}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      disabled={disabled || loading}
      onPress={handle}
      style={({ pressed }) => [s.button, v.box, (disabled || loading) && s.disabled, pressed && s.pressed, style]}
    >
      {loading ? <ActivityIndicator color={v.text.color} style={{ marginRight: space.sm }} /> : null}
      <Text style={[s.buttonLabel, v.text]} textBreakStrategy="simple">{label}</Text>
      {trailing && !loading ? <Ionicons name={trailing} size={18} color={v.text.color} style={{ marginLeft: space.sm }} /> : null}
    </Pressable>
  );
}

const VARIANTS = {
  forest: { box: { backgroundColor: C.dark }, text: { color: C.white } },
  primary: { box: { backgroundColor: C.orange }, text: { color: C.dark } },
  secondary: { box: { backgroundColor: C.mint, borderWidth: 1, borderColor: '#BBD9CB' }, text: { color: C.dark } },
  danger: { box: { backgroundColor: C.dangerSoft, borderWidth: 1, borderColor: '#E9B8B1' }, text: { color: C.danger } },
};

export function Card({ children, style, tone }) {
  return <View style={[s.card, tone === 'mint' && { backgroundColor: C.mint }, tone === 'warn' && { backgroundColor: C.orangeSoft }, style]}>{children}</View>;
}

export function Heading({ title, desc, level = 'h1', style, titleStyle }) {
  return (
    <View style={[{ marginBottom: space.md }, style]}>
      <Text accessibilityRole="header" style={[type[level], { color: C.ink }, titleStyle]}>{title}</Text>
      {desc ? <Text style={[type.body, { color: C.muted, marginTop: space.sm }]}>{desc}</Text> : null}
    </View>
  );
}

export function SectionTitle({ children, style }) {
  return <Text accessibilityRole="header" style={[type.h2, { color: C.ink, marginTop: space.xl, marginBottom: space.md }, style]}>{children}</Text>;
}

export function Body({ children, style }) {
  return <Text style={[type.body, { color: C.muted }, style]}>{children}</Text>;
}

export function Screen({ children, scrollRef, contentStyle, topInset, reserveTabBar = true, backgroundColor = APP_BACKGROUND, ...rest }) {
  const insets = useSafeAreaInsets();
  const paddingBottom = reserveTabBar ? getTabBarBottom(insets) + TAB_BAR_HEIGHT + space.xl : insets.bottom + space.lg;
  return (
    <ScrollView ref={scrollRef} style={{ flex: 1, backgroundColor }} contentContainerStyle={[{ paddingTop: topInset ? insets.top : 0, paddingBottom }, contentStyle]} keyboardShouldPersistTaps="handled" {...rest}>
      {children}
    </ScrollView>
  );
}

export const Content = ({ children, style }) => <View style={[{ padding: space.lg }, style]}>{children}</View>;

export function TabHeader({ title, subtitle, right, children }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.tabHeader, { paddingTop: insets.top + space.sm, paddingLeft: insets.left + space.lg, paddingRight: insets.right + space.lg }]}>
      <View style={s.tabHeaderRow}>
        <Text accessibilityRole="header" style={s.tabHeaderTitle}>{title}</Text>
        {right ? <View style={s.tabHeaderRight}>{right}</View> : null}
      </View>
      {subtitle ? <Text style={s.tabHeaderSubtitle}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

export function TabTitle({ children }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.tabTitleBar, { paddingTop: insets.top + space.sm }]}>
      <Text accessibilityRole="header" style={s.tabTitle}>{children}</Text>
    </View>
  );
}

export function RowLink({ title, desc, icon, onPress, url, last, inset }) {
  return (
    <Pressable
      accessibilityRole={url ? 'link' : 'button'}
      accessibilityLabel={desc ? `${title}. ${desc}` : title}
      accessibilityHint={url ? 'Opens in your browser' : undefined}
      onPress={url ? () => openLink(url) : onPress}
      style={({ pressed }) => [s.row, inset && s.rowInset, !last && s.rowDivider, pressed && { backgroundColor: C.mint }]}
    >
      {icon ? (
        <View style={s.rowIconWrap}>
          <Ionicons name={icon} size={20} color={C.teal} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[type.h3, { color: C.ink }]}>{title}</Text>
        {desc ? <Text style={[type.small, { color: C.muted, marginTop: 2 }]}>{desc}</Text> : null}
      </View>
      <Ionicons name={url ? 'open-outline' : 'chevron-forward'} size={20} color={C.teal} />
    </Pressable>
  );
}

export const s = StyleSheet.create({
  tabHeader: { backgroundColor: C.dark, paddingBottom: space.md },
  tabHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  tabHeaderTitle: { ...type.h1, color: C.white, flexShrink: 1 },
  tabHeaderRight: { flexShrink: 0 },
  tabHeaderSubtitle: { ...type.small, color: C.onDark, marginTop: space.xs },
  tabTitleBar: { backgroundColor: APP_BACKGROUND, paddingHorizontal: space.lg, paddingBottom: space.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  tabTitle: { ...type.h3, fontWeight: '700', color: C.ink, textAlign: 'center' },
  button: { minHeight: MIN_TOUCH, borderRadius: radius.sm, paddingHorizontal: space.lg, paddingVertical: space.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: space.md },
  buttonLabel: { fontSize: 16, lineHeight: 22, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.85 },
  card: { backgroundColor: C.white, padding: space.lg, borderRadius: radius.lg, marginBottom: space.md },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 64, paddingVertical: space.md, gap: space.md },
  rowInset: { paddingHorizontal: space.lg },
  rowIconWrap: { width: 24, alignItems: 'center', justifyContent: 'center' },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
});
