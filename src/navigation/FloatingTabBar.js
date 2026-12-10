import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, I18nManager, Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import { TabActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, radius, space } from '../theme';
import { getTabBarBottom, TAB_BAR_HEIGHT } from './tabBarLayout';
const TRACK_PADDING = 5;
const HAS_GLASS = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

export default function FloatingTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [reduceTransparency, setReduceTransparency] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(() => Keyboard.isVisible());
  const position = useRef(new Animated.Value(state.index)).current;
  const itemWidth = Math.max(0, (width - TRACK_PADDING * 2) / state.routes.length);
  const nativeGlass = HAS_GLASS && !reduceTransparency;
  const blur = Platform.OS === 'ios' && !nativeGlass && !reduceTransparency;
  const dockBottom = getTabBarBottom(insets);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (mounted) setReduceMotion(value); });
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardVisible(false));
    const transparency = Platform.OS === 'ios'
      ? AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduceTransparency)
      : null;
    if (Platform.OS === 'ios') {
      AccessibilityInfo.isReduceTransparencyEnabled().then((value) => { if (mounted) setReduceTransparency(value); });
    }
    return () => {
      mounted = false;
      motion.remove();
      show.remove();
      hide.remove();
      transparency?.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      position.setValue(state.index);
      return;
    }
    const animation = Animated.spring(position, {
      toValue: state.index,
      stiffness: 360,
      damping: 33,
      mass: 0.8,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [position, reduceMotion, state.index]);

  const trackContent = (
    <>
      {!nativeGlass && (
        <View pointerEvents="none" style={[st.surface, blur ? st.blurTint : st.solid]}>
          {blur && <BlurView style={st.material} tint="light" intensity={80} />}
        </View>
      )}

      {itemWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            st.indicator,
            nativeGlass && st.glassIndicator,
            { width: itemWidth - 6, transform: [{ translateX: Animated.multiply(position, itemWidth * (I18nManager.isRTL ? -1 : 1)) }] },
          ]}
        />
      )}

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={options.tabBarAccessibilityLabel}
            accessibilityState={{ selected: focused }}
            testID={options.tabBarButtonTestID}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) {
                navigation.dispatch({ ...TabActions.jumpTo(route.name), target: state.key });
              }
            }}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            style={({ pressed }) => [st.item, pressed && st.pressed]}
          >
            {options.tabBarIcon?.({ focused, color: focused ? C.dark : '#3F584D', size: 23 })}
          </Pressable>
        );
      })}
    </>
  );

  return (
    <View
      pointerEvents="box-none"
      style={[
        st.dock,
        { bottom: dockBottom, left: insets.left + space.lg, right: insets.right + space.lg },
        keyboardVisible && st.hidden,
      ]}
    >
      {nativeGlass ? (
        <GlassView
          style={st.track}
          glassEffectStyle="regular"
          isInteractive
          tintColor="rgba(255, 255, 255, 0.28)"
          colorScheme="light"
          accessibilityRole="tablist"
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        >
          {trackContent}
        </GlassView>
      ) : (
        <View
          style={[st.track, st.elevated]}
          accessibilityRole="tablist"
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        >
          {trackContent}
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  dock: { position: 'absolute', alignItems: 'center' },
  hidden: { display: 'none' },
  track: { width: '100%', maxWidth: 460, height: TAB_BAR_HEIGHT, borderRadius: radius.pill, padding: TRACK_PADDING, flexDirection: 'row' },
  surface: { ...StyleSheet.absoluteFillObject, borderRadius: radius.pill, overflow: 'hidden' },
  material: { ...StyleSheet.absoluteFillObject, borderRadius: radius.pill },
  solid: { backgroundColor: '#FFFEF7', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  blurTint: { backgroundColor: 'rgba(255, 254, 247, 0.5)' },
  elevated: Platform.select({
    android: { elevation: 6, backgroundColor: '#FFFEF7' },
    default: { shadowColor: C.forest, shadowOpacity: 0.14, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } },
  }),
  indicator: { position: 'absolute', start: TRACK_PADDING + 3, top: TRACK_PADDING + 3, bottom: TRACK_PADDING + 3, borderRadius: radius.pill, backgroundColor: '#DEE9DA' },
  glassIndicator: { backgroundColor: 'rgba(7, 74, 58, 0.14)' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  pressed: { opacity: 0.56 },
});
