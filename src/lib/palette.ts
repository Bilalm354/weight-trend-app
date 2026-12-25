type Hex = `#${string}`;
export type Palette = Record<
  'background' | 'card' | 'button' | 'text' | 'muted' | 'accent' | 'onAccent' | 'grid' | 'dot',
  Hex
>;

/** Black and blue, or white and blue. Shared by the app and the widget. */
export const palettes: Record<'light' | 'dark', Palette> = {
  light: {
    background: '#FFFFFF',
    card: '#EEF3FB',
    button: '#D9E4F5',
    text: '#0A1424',
    muted: '#4F5E76',
    accent: '#0B5FE0',
    onAccent: '#FFFFFF',
    grid: '#DCE4EF',
    dot: '#8FA1BC',
  },
  dark: {
    background: '#000000',
    card: '#10161F',
    button: '#1F2937',
    text: '#F3F6FB',
    muted: '#9DABC0',
    accent: '#5CA4FF',
    onAccent: '#00132E',
    grid: '#1D2632',
    dot: '#5E6E86',
  },
};

export const fonts = {
  regular: 'Barlow_400Regular',
  medium: 'Barlow_500Medium',
  semibold: 'Barlow_600SemiBold',
  number: 'BarlowSemiCondensed_600SemiBold',
} as const;
