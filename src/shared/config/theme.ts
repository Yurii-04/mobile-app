export type ThemeMode = 'dark' | 'light';

export type ThemeColors = {
  background: string;
  surface: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  accent: string;
  danger: string;
};

export const darkColors: ThemeColors = {
  background: '#0F172A',
  surface: '#1E293B',
  border: '#334155',
  borderStrong: '#475569',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  primary: '#6366F1',
  onPrimary: '#FFFFFF',
  accent: '#A5B4FC',
  danger: '#F87171',
};

export const lightColors: ThemeColors = {
  background: '#F1F5F9',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  primary: '#6366F1',
  onPrimary: '#FFFFFF',
  accent: '#4F46E5',
  danger: '#DC2626',
};

export const palettes: Record<ThemeMode, ThemeColors> = {
  dark: darkColors,
  light: lightColors,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
} as const;

export const typography = {
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 15, fontWeight: '400' },
  body: { fontSize: 16, fontWeight: '400' },
  label: { fontSize: 13, fontWeight: '600' },
  accent: { fontSize: 22, fontWeight: '600' },
} as const;
