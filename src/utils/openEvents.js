import * as WebBrowser from 'expo-web-browser';
import { C } from '../theme';
import { URLS } from '../content';
import { openLink } from './openLink';

export async function openEvents() {
  try {
    await WebBrowser.openBrowserAsync(URLS.events, {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
      controlsColor: C.dark,
      toolbarColor: C.dark,
      dismissButtonStyle: 'close',
      enableBarCollapsing: true,
    });
  } catch {
    await openLink(URLS.events);
  }
}
