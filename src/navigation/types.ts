import type { LogEntry } from '../data/mockData';

export type RootStackParamList = {
  SplashReveal: undefined;
  Welcome: undefined;
  PathIntro: undefined;
  GoalQuestion: undefined;
  NotificationsPermission: undefined;
  Home: undefined;
  Settings: undefined;
  Progress: undefined;
  WeightEntry: undefined;
  Workout: { workoutId: number };
  ExercisePicker: { workoutId: number };
  AddSheet: undefined;
  Photo: undefined;
  Search: undefined;
  FoodDetail: { entry: LogEntry };
  Coach: undefined;
  Voice: undefined;
};
