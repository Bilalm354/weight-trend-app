import { useColorScheme } from 'react-native';

import { palettes, type Palette } from './palette';
import { useStore } from './store';

export function useDark(): boolean {
  const system = useColorScheme();
  const { theme } = useStore().settings;
  return theme === 'system' ? system === 'dark' : theme === 'dark';
}

export function useTheme(): Palette {
  return useDark() ? palettes.dark : palettes.light;
}
