// Mock data for Sprout — mirrors the prototype's data.js, typed.

export type LogStatus = 'logged' | 'thinking' | 'sources' | 'ai';

export type LogEntry = {
  id: number;
  name: string;
  status: LogStatus;
  cal?: number;
  p?: number;
  c?: number;
  f?: number;
  sources?: number;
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

export const sproutData = {
  user: { name: 'amy', goalCal: 2100, goalP: 140, goalC: 240, goalF: 70, streak: 12 },
  today: [
    { id: 1, name: 'owyn protein shake', status: 'logged', cal: 180, p: 20, c: 11, f: 7, time: '8:14a' },
    { id: 2, name: '2/3 chicken bowl with most toppings like sour cream, cheese, lettuce, etc. from chipotle', status: 'thinking', time: '12:42p' },
    { id: 3, name: 'iced sweet potato latte with rice milk from la casita bakery', status: 'sources', sources: 7, time: '2:08p' },
    { id: 4, name: 'shin ramen with two eggs', status: 'ai', cal: 620, p: 24, c: 78, f: 22, time: '7:31p' },
  ] as LogEntry[],
  resolvedEntry2: { cal: 845, p: 38, c: 72, f: 41 } as Macros,
  resolvedEntry3: { cal: 320, p: 6, c: 48, f: 11 } as Macros,
  searchResults: [
    { name: 'banana, medium', brand: 'fresh produce', cal: 105, serving: '1 banana (118g)', p: 1.3, c: 27, f: 0.4 },
    { name: 'banana bread', brand: 'starbucks', cal: 420, serving: '1 slice', p: 6, c: 65, f: 16 },
    { name: 'banana, baby', brand: 'fresh produce', cal: 72, serving: '1 banana (81g)', p: 0.9, c: 18, f: 0.3 },
    { name: 'banana chips', brand: "trader joe's", cal: 145, serving: '1 oz (28g)', p: 0.6, c: 17, f: 9 },
    { name: 'banana smoothie', brand: 'jamba juice', cal: 320, serving: '16 fl oz', p: 5, c: 71, f: 1.5 },
    { name: 'banana protein shake', brand: 'owyn', cal: 180, serving: '12 fl oz', p: 20, c: 11, f: 7 },
  ] as SearchResult[],
  recentSearches: ['banana', 'oat milk', 'cottage cheese', 'avocado toast'],
  coachThread: [
    { from: 'coach', text: "morning amy ☀️ — i looked at yesterday's log. you nailed protein (148g!) but carbs were on the lower side around your evening run.", time: '8:02a' },
    { from: 'user', text: 'yeah i felt sluggish on that run honestly', time: '8:14a' },
    { from: 'coach', text: 'makes sense. your last meal before was 4hrs out and only ~30g carbs. for runs >30min, try a small carb top-up 45-60min before. a banana, a few dates, or 1/2 a rice cake works.', time: '8:14a' },
    { from: 'coach', text: 'want me to set a pre-run reminder on running days?', time: '8:14a' },
  ] as ChatMsg[],
  coachInsights: [
    { type: 'win', text: 'protein streak — 7 days hitting your goal' },
    { type: 'nudge', text: 'you tend to undereat before workouts. consider a snack ~1hr before.' },
  ] as Insight[],
};

export type SproutData = typeof sproutData;
