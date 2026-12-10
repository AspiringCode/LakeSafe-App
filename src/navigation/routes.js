export const TABS = ['Home', 'Programs', 'LakeReady', 'Learn', 'More'];
export const MORE_SCREENS = ['MoreOverview', 'Donate', 'Partners', 'Recognition', 'Community', 'Feedback', 'PrivacyPolicy', 'Contact'];

export function navigateTo(navigation, dest) {
  if (dest.screen) {
    navigation.navigate(dest.tab, { screen: dest.screen, params: dest.params, initial: false });
  } else {
    navigation.navigate(dest.tab, { ...dest.params, nonce: Date.now() });
  }
}
