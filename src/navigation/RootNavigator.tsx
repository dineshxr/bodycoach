// Root stack — Home is base for the main app, the rest are pushed on top.
// AddSheet is presented as a transparent modal so the home screen stays visible.
// First launch routes through SplashReveal → Welcome → PathIntro → GoalQuestion,
// then resets the stack to Home.

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { HomeScreen } from '../screens/HomeScreen';
import { AddSheetScreen } from '../screens/AddSheetScreen';
import { PhotoScreen } from '../screens/PhotoScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { FoodDetailScreen } from '../screens/FoodDetailScreen';
import { CoachScreen } from '../screens/CoachScreen';
import { VoiceScreen } from '../screens/VoiceScreen';
import { SplashRevealScreen } from '../screens/SplashRevealScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { PathIntroScreen } from '../screens/PathIntroScreen';
import { GoalQuestionScreen } from '../screens/GoalQuestionScreen';
import { NotificationsPermissionScreen } from '../screens/NotificationsPermissionScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ProgressScreen } from '../screens/ProgressScreen';
import { WeightEntryScreen } from '../screens/WeightEntryScreen';
import { WorkoutScreen } from '../screens/WorkoutScreen';
import { ExercisePickerScreen } from '../screens/ExercisePickerScreen';
import { useStore } from '../data/store';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { onboarded } = useStore();
  if (onboarded === null) return null; // still reading AsyncStorage

  const initial: keyof RootStackParamList = onboarded ? 'Home' : 'SplashReveal';

  return (
    <Stack.Navigator
      initialRouteName={initial}
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen
        name="SplashReveal"
        component={SplashRevealScreen}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{ animation: 'fade', gestureEnabled: false }}
      />
      <Stack.Screen name="PathIntro" component={PathIntroScreen} />
      <Stack.Screen name="GoalQuestion" component={GoalQuestionScreen} />
      <Stack.Screen
        name="NotificationsPermission"
        component={NotificationsPermissionScreen}
      />

      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Progress" component={ProgressScreen} />
      <Stack.Screen
        name="WeightEntry"
        component={WeightEntryScreen}
        options={{
          presentation: 'transparentModal',
          animation: 'fade',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Stack.Screen name="Workout" component={WorkoutScreen} />
      <Stack.Screen name="ExercisePicker" component={ExercisePickerScreen} />
      <Stack.Screen
        name="AddSheet"
        component={AddSheetScreen}
        options={{
          presentation: 'transparentModal',
          animation: 'fade',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Stack.Screen
        name="Photo"
        component={PhotoScreen}
        options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="FoodDetail" component={FoodDetailScreen} />
      <Stack.Screen name="Coach" component={CoachScreen} />
      <Stack.Screen
        name="Voice"
        component={VoiceScreen}
        options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
      />
    </Stack.Navigator>
  );
}
