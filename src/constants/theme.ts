export type Palette = {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textSecondary: string;
  primary: string;
  onPrimary: string;
  danger: string;
  star: string;
};

export const Colors: { light: Palette; dark: Palette } = {
  light: {
    background: '#FAF6F0',
    surface: '#FFFFFF',
    surfaceAlt: '#EDE2CF',
    border: '#CDBB9F',
    text: '#2B2118',
    textSecondary: '#7A6A58',
    primary: '#B8662B',
    onPrimary: '#FFFFFF',
    danger: '#C0392B',
    star: '#E3A21A',
  },
  dark: {
    background: '#16120E',
    surface: '#211B15',
    surfaceAlt: '#2B231B',
    border: '#3A3026',
    text: '#F4ECE1',
    textSecondary: '#A8967F',
    primary: '#E0904F',
    onPrimary: '#1A1008',
    danger: '#E5736A',
    star: '#F0B63A',
  },
};

export const CardShadow = {
  light: '0 1px 2px rgba(60, 40, 20, 0.10), 0 4px 12px rgba(60, 40, 20, 0.07)',
  dark: undefined,
} as const;

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const Radius = { sm: 10, md: 16, lg: 24, pill: 999 } as const;
export const MaxContentWidth = 760;
export const HomeMaxWidth = 1200;
export const DetailMaxWidth = 1120;
export const WideBreakpoint = 1000;
