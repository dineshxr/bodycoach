import type { LogEntry, SearchResult } from '../data/mockData';

export type RootStackParamList = {
  Home: undefined;
  AddSheet: undefined;
  Photo: undefined;
  Search: undefined;
  FoodDetail: { entry: LogEntry | (SearchResult & { status: 'logged'; time: string }) };
  Coach: undefined;
  Voice: undefined;
};
