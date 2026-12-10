import React, { useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Screen } from '../components/ui';
import Quiz from '../components/Quiz';
import { createQuiz } from '../logic/quiz';
import { LESSONS } from '../content';
import LearnScreen from '../screens/LearnScreen';
import LessonDetailScreen from '../screens/LessonDetailScreen';
import { C, LEARN_BACKGROUND } from '../theme';

const Stack = createNativeStackNavigator();

export default function LearnNavigator({ route }) {
  const tabFocused = useIsFocused();
  const [quizState, setQuizState] = useState(createQuiz);
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: C.ink,
        headerStyle: { backgroundColor: C.white },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: C.white },
      }}
    >
      <Stack.Screen name="LearnLibrary" options={{ headerShown: false }}>
        {(props) => <LearnScreen {...props} request={route.params} tabFocused={tabFocused} />}
      </Stack.Screen>
      <Stack.Screen
        name="LessonDetail"
        component={LessonDetailScreen}
        options={({ route: detail }) => ({ title: LESSONS.find((lesson) => lesson.id === detail.params?.id)?.habit ?? 'Lesson' })}
      />
      <Stack.Screen name="SafetyQuiz" options={{ title: 'LakeSafe quiz', headerStyle: { backgroundColor: LEARN_BACKGROUND } }}>
        {({ navigation }) => (
          <Screen reserveTabBar={false} backgroundColor={LEARN_BACKGROUND}>
            <Quiz state={quizState} setState={setQuizState} onReviewLessons={() => navigation.goBack()} />
          </Screen>
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
