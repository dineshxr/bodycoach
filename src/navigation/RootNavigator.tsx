// Root stack — Home is base, the rest are pushed on top.
// AddSheet is presented as a transparent modal so the home screen stays visible.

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

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Home" component={HomeScreen} />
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
