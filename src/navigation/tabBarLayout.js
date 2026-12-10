import { Platform } from 'react-native';

export const TAB_BAR_HEIGHT = 56;
export const TAB_BAR_GAP = 8;

export function getTabBarBottom(insets) {
  return Platform.OS === 'ios' ? Math.max(insets.bottom - 18, 10) : Math.max(insets.bottom, 8) + 4;
}
