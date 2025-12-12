import { createDarkTheme, Theme } from '@fluentui/react-components';

export const appTheme: Theme = {
  ...createDarkTheme({
    10: '#030200',
    20: '#1A1600',
    30: '#3D3400',
    40: '#5C4E00',
    50: '#7A6800',
    60: '#998200',
    70: '#B89C00',
    80: '#D6B600',
    90: '#FFD700', // Primary Gold
    100: '#FFE033',
    110: '#FFE966',
    120: '#FFF299',
    130: '#FFFACC',
    140: '#FFFDFF',
    150: '#FFFFFF',
    160: '#FFFFFF'
  }), 
  colorBrandBackground: '#FFD700',
  colorBrandBackgroundHover: '#D6B600',
  colorBrandBackgroundPressed: '#B89C00',
  colorNeutralBackground1: 'rgba(0, 0, 0, 0.6)', // Acrylic-like transparency
  colorNeutralBackground2: 'rgba(32, 32, 32, 0.6)',
};

export const tokens = {
  gold: '#FFD700',
  acrylicBackground: 'rgba(20, 20, 20, 0.85)',
  micaBackground: 'rgba(32, 32, 32, 0.85)',
};
