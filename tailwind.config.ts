import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Aviation theme - blues
        'aviation': {
          'dark': '#0f172a',
          'darkblue': '#1e40af',
          'blue': '#3b82f6',
          'lightblue': '#93c5fd',
          'lighter': '#dbeafe',
        },
      },
      spacing: {
        'touch': '44px', // min tap target for accessibility
      },
      screens: {
        'xs': '0px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
    },
  },
  plugins: [],
}

export default config
