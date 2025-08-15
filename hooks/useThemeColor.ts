/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { useColorScheme } from 'react-native';

type ThemeColorName = 
  | 'text'
  | 'background'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'card'
  | 'border'
  | 'notification'
  | 'success'
  | 'warning'
  | 'error'
  | 'gray'
  | 'gray.100'
  | 'gray.200'
  | 'gray.300'
  | 'gray.400'
  | 'gray.500'
  | 'gray.600'
  | 'gray.700'
  | 'gray.800'
  | 'gray.900';

const Colors = {
  light: {
    text: '#1A1A1A',
    background: '#FFFFFF',
    primary: '#4A90E2',
    secondary: '#6DBE45',
    accent: '#FF6B6B',
    card: '#F8F9FA',
    border: '#E9ECEF',
    notification: '#FF3B30',
    success: '#28A745',
    warning: '#FFC107',
    error: '#DC3545',
    gray: '#6C757D',
    'gray.100': '#F8F9FA',
    'gray.200': '#E9ECEF',
    'gray.300': '#DEE2E6',
    'gray.400': '#CED4DA',
    'gray.500': '#ADB5BD',
    'gray.600': '#6C757D',
    'gray.700': '#495057',
    'gray.800': '#343A40',
    'gray.900': '#212529',
  },
  dark: {
    text: '#FFFFFF',
    background: '#121212',
    primary: '#64B5F6',
    secondary: '#81C784',
    accent: '#FF8A80',
    card: '#1E1E1E',
    border: '#2D2D2D',
    notification: '#FF453A',
    success: '#34C759',
    warning: '#FFD60A',
    error: '#FF453A',
    gray: '#8D8D8D',
    'gray.100': '#1E1E1E',
    'gray.200': '#2D2D2D',
    'gray.300': '#3D3D3D',
    'gray.400': '#4D4D4D',
    'gray.500': '#6D6D6D',
    'gray.600': '#8D8D8D',
    'gray.700': '#ADADAD',
    'gray.800': '#CDCDCD',
    'gray.900': '#EDEDED',
  }
};

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: ThemeColorName
) {
  const theme = useColorScheme() ?? 'light';
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  } else {
    return Colors[theme][colorName];
  }
}
