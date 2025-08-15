/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { useColorScheme } from '@/hooks/useColorScheme';

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark
) {
  const theme = useColorScheme() ?? 'light';
  const color = Colors[theme][colorName];

  return color;
}

const Colors = {
  light: {
    text: '#1A1A1A',
    background: '#FFFFFF',
    card: '#F8F9FA',
    primary: '#2E7D32', // Ugaoo-inspired professional green
    secondary: '#4CAF50', // Lighter green for accents
    accent: '#66BB6A', // Soft green for highlights
    border: '#E0E0E0',
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#2196F3',
    'gray.50': '#FAFAFA',
    'gray.100': '#F5F5F5',
    'gray.200': '#EEEEEE',
    'gray.300': '#E0E0E0',
    'gray.400': '#BDBDBD',
    'gray.500': '#9E9E9E',
    'gray.600': '#757575',
    'gray.700': '#616161',
    'gray.800': '#424242',
    'gray.900': '#212121',
    'green.50': '#E8F5E8',
    'green.100': '#C8E6C9',
    'green.200': '#A5D6A7',
    'green.300': '#81C784',
    'green.400': '#66BB6A',
    'green.500': '#4CAF50',
    'green.600': '#43A047',
    'green.700': '#388E3C',
    'green.800': '#2E7D32',
    'green.900': '#1B5E20',
  },
  dark: {
    text: '#FFFFFF',
    background: '#121212',
    card: '#1E1E1E',
    primary: '#4CAF50', // Brighter green for dark mode
    secondary: '#66BB6A',
    accent: '#81C784',
    border: '#333333',
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#2196F3',
    'gray.50': '#212121',
    'gray.100': '#424242',
    'gray.200': '#616161',
    'gray.300': '#757575',
    'gray.400': '#9E9E9E',
    'gray.500': '#BDBDBD',
    'gray.600': '#E0E0E0',
    'gray.700': '#EEEEEE',
    'gray.800': '#F5F5F5',
    'gray.900': '#FAFAFA',
    'green.50': '#1B5E20',
    'green.100': '#2E7D32',
    'green.200': '#388E3C',
    'green.300': '#43A047',
    'green.400': '#4CAF50',
    'green.500': '#66BB6A',
    'green.600': '#81C784',
    'green.700': '#A5D6A7',
    'green.800': '#C8E6C9',
    'green.900': '#E8F5E8',
  },
};
