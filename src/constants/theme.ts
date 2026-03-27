// Slaayyy Design System — Apple-inspired minimal theme

export const Colors = {
  // Primary
  primary: '#1A1A2E',
  primaryLight: '#2D2D44',
  accent: '#E94560',
  accentLight: '#FF6B81',
  accentSoft: 'rgba(233, 69, 96, 0.1)',

  // Backgrounds
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceSecondary: '#F5F5F7',
  surfaceTertiary: '#EFEFEF',

  // Text
  text: '#1A1A2E',
  textSecondary: '#6E6E80',
  textTertiary: '#9E9EB0',
  textInverse: '#FFFFFF',

  // Semantic
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  info: '#5AC8FA',

  // Borders
  border: '#E5E5EA',
  borderLight: '#F0F0F5',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.4)',
  overlayLight: 'rgba(0, 0, 0, 0.08)',

  // Gradients
  gradientPrimary: ['#E94560', '#FF6B81'] as const,
  gradientDark: ['#1A1A2E', '#2D2D44'] as const,
  gradientSunset: ['#FF6B81', '#FF9500'] as const,
  gradientPurple: ['#667eea', '#764ba2'] as const,
  gradientMint: ['#11998e', '#38ef7d'] as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 28,
  xxxl: 34,
  hero: 42,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 6,
  },
  accent: {
    shadowColor: '#E94560',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
};

export const Animation = {
  fast: 200,
  normal: 300,
  slow: 500,
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 0.5,
  },
  springBouncy: {
    damping: 12,
    stiffness: 180,
    mass: 0.4,
  },
};
