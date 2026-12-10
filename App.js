import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { AudienceProvider } from './src/context/AudienceContext';
import AppNavigator from './src/navigation/AppNavigator';
import { APP_BACKGROUND, C } from './src/theme';

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: C.teal, background: APP_BACKGROUND, card: C.white, text: C.ink, border: C.line },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AudienceProvider>
        <NavigationContainer theme={theme}>
          <StatusBar style="dark" />
          <AppNavigator />
        </NavigationContainer>
      </AudienceProvider>
    </SafeAreaProvider>
  );
}
