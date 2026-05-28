export const colors = {
  // Backgrounds — near-black with a deep green undertone, like velvet
  background: '#050C08',
  surface: '#0A1710',
  surfaceElevated: '#0F2018',

  // Table felt — rich hunter green, like a Rolls-Royce interior
  felt: '#12381E',
  feltLight: '#1A4D28',
  feltDark: '#0A2514',

  // Cards
  card: '#F7F2EA',           // warm cream face
  cardBack: '#0E2D18',       // deep forest green back
  cardBackAccent: '#1A4426', // slightly lighter for pattern

  // Gold — antique, warm, never gaudy
  accent: '#C8A24A',
  accentSoft: '#DDB96A',
  accentDim: '#8A6E32',

  // Text
  text: '#EAE4D8',           // warm off-white, not pure white
  textMuted: '#5E7568',      // muted sage
  textSubtle: '#3A4E42',     // barely visible

  // Status
  success: '#3A9B5C',
  danger: '#B84040',

  // Borders — extremely subtle, just enough to define depth
  border: '#162A1E',
  borderLight: '#1E3828',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 36,
  display: 48,
} as const;

export const cardDimensions = {
  width: 70,
  height: 100,
  widthLarge: 90,
  heightLarge: 130,
} as const;

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.55,
    shadowRadius: 10,
    elevation: 10,
  },
  glow: {
    shadowColor: '#C8A24A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 12,
  },
  modal: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.7,
    shadowRadius: 20,
    elevation: 20,
  },
} as const;

// Gradient presets
export const gradients = {
  background: ['#050C08', '#091510', '#0A1A12'] as const,
  felt: ['#0A2515', '#12381E', '#0E2D18'] as const,
  feltTable: ['#0E2D18', '#12381E', '#0A2515', '#050C08'] as const,
  gold: ['#C8A24A', '#A07830'] as const,
  surface: ['#0F2018', '#0A1710'] as const,
  cardBack: ['#0E2D18', '#1A4426'] as const,
} as const;
