// Shared types + empty defaults.
// No seeded demo data — the app starts empty and fills as the user logs.

export type LogStatus = 'logged' | 'thinking' | 'sources' | 'ai' | 'error';

export type LogEntry = {
  id: number;
  name: string;
  status: LogStatus;
  cal?: number;
  p?: number;
  c?: number;
  f?: number;
  sources?: number;
  errorMessage?: string;
  time: string;
};

export type Macros = { cal: number; p: number; c: number; f: number };

export type SearchResult = {
  name: string;
  brand: string;
  cal: number;
  serving: string;
  p: number;
  c: number;
  f: number;
};

export type ChatMsg = {
  from: 'coach' | 'user';
  text: string;
  time: string;
};

export type Insight = { type: 'win' | 'nudge' | 'info'; text: string };

export type UserProfile = {
  name: string;
  goalCal: number;
  goalP: number;
  goalC: number;
  goalF: number;
  streak: number;
};

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  goalCal: 2000,
  goalP: 130,
  goalC: 220,
  goalF: 65,
  streak: 0,
};

export const emptyAppData = {
  user: DEFAULT_PROFILE,
  today: [] as LogEntry[],
  searchResults: [] as SearchResult[],
  recentSearches: [] as string[],
  coachThread: [
    {
      from: 'coach',
      text: "hey — i'm your coach. log a meal, weight, or workout and i'll pick up on patterns over time.",
      time: 'now',
    },
  ] as ChatMsg[],
  coachInsights: [] as Insight[],
};

export type AppData = typeof emptyAppData;
