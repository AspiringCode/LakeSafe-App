import React from 'react';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import FloatingTabBar from './FloatingTabBar';
import AppHeader from '../components/AppHeader';
import { APP_BACKGROUND, C } from '../theme';
import HomeScreen from '../screens/HomeScreen';
import ProgramsScreen from '../screens/ProgramsScreen';
import LakeReadyScreen from '../screens/LakeReadyScreen';
import LearnNavigator from './LearnNavigator';
import MoreScreen from '../screens/MoreScreen';
import { DonateScreen, PartnersScreen, RecognitionScreen, CommunityScreen, ContactScreen } from '../screens/MoreDetailScreens';
import FeedbackScreen from '../screens/FeedbackScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';

const Tab = createBottomTabNavigator();
const MoreStack = createNativeStackNavigator();

const ICONS = {
  Home: 'home',
  Programs: 'grid',
  LakeReady: 'checkmark-circle',
  Learn: 'book',
  More: 'ellipsis-horizontal-circle',
};

function MoreNavigator() {
  return (
    <MoreStack.Navigator
      screenOptions={{
        headerTintColor: C.teal,
        headerTitleStyle: { color: C.ink, fontWeight: '800' },
        headerStyle: { backgroundColor: APP_BACKGROUND },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: APP_BACKGROUND },
        gestureEnabled: true,
      }}
    >
      <MoreStack.Screen name="MoreOverview" component={MoreScreen} options={{ headerShown: false, title: 'More' }} />
      <MoreStack.Screen name="Donate" component={DonateScreen} options={{ title: 'Donate' }} />
      <MoreStack.Screen name="Partners" component={PartnersScreen} options={{ title: 'Partners' }} />
      <MoreStack.Screen name="Recognition" component={RecognitionScreen} options={{ title: 'Recognition' }} />
      <MoreStack.Screen name="Community" component={CommunityScreen} options={{ title: 'Community' }} />
      <MoreStack.Screen name="Feedback" component={FeedbackScreen} options={{ title: 'Feedback' }} />
      <MoreStack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} options={{ title: 'Privacy policy' }} />
      <MoreStack.Screen name="Contact" component={ContactScreen} options={{ title: 'Contact' }} />
    </MoreStack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => {
        const activeRoute = props.state.routes[props.state.index];
        const learnRoute = activeRoute.name === 'Learn' && getFocusedRouteNameFromRoute(activeRoute);
        return learnRoute && learnRoute !== 'LearnLibrary' ? null : <FloatingTabBar {...props} />;
      }}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarAccessibilityLabel: route.name === 'LakeReady' ? 'LakeReady checklist' : route.name,
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? ICONS[route.name] : `${ICONS[route.name]}-outline`} size={size} color={color} />
        ),
        sceneStyle: { backgroundColor: APP_BACKGROUND },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: true, header: () => <AppHeader /> }} />
      <Tab.Screen name="Programs" component={ProgramsScreen} />
      <Tab.Screen name="LakeReady" component={LakeReadyScreen} />
      <Tab.Screen name="Learn" component={LearnNavigator} />
      <Tab.Screen name="More" component={MoreNavigator} />
    </Tab.Navigator>
  );
}
