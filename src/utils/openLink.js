import { Alert, Linking } from 'react-native';

export async function openLink(url) {
  try {
    if (url.startsWith('http')) {
      await Linking.openURL(url);
      return;
    }
    const ok = await Linking.canOpenURL(url);
    if (!ok) throw new Error('Unsupported link');
    await Linking.openURL(url);
  } catch {
    Alert.alert('Link unavailable', 'This link could not be opened. Please visit lakesafeinitiative.org directly.');
  }
}
