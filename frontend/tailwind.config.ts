import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'primary': '#b4c5ff',
        'primary-container': '#2563eb',
        'on-primary': '#002a78',
        'on-primary-container': '#eeefff',
        'secondary': '#a4c9ff',
        'secondary-container': '#0267b8',
        'tertiary': '#ffb596',
        'tertiary-container': '#bc4800',
        'surface': '#131316',
        'surface-dim': '#131316',
        'surface-bright': '#3a393b',
        'surface-container-lowest': '#0e0e10',
        'surface-container-low': '#1c1b1e',
        'surface-container': '#201f22',
        'surface-container-high': '#2a2a2c',
        'surface-container-highest': '#353437',
        'on-surface': '#e5e1e5',
        'on-surface-variant': '#c3c6d7',
        'background': '#131316',
        'on-background': '#e5e1e5',
        'outline': '#8d90a0',
        'outline-variant': '#434655',
        'error': '#ffb4ab',
        'error-container': '#93000a',
        'inverse-surface': '#e5e1e5',
        'inverse-primary': '#0053db',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['48px', { lineHeight: '1.1', letterSpacing: '-0.04em', fontWeight: '600' }],
        'h1': ['32px', { lineHeight: '1.2', letterSpacing: '-0.03em', fontWeight: '600' }],
        'h2': ['24px', { lineHeight: '1.3', letterSpacing: '-0.02em', fontWeight: '500' }],
        'body-base': ['14px', { lineHeight: '1.6', letterSpacing: '-0.01em', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '1.5', letterSpacing: '-0.01em', fontWeight: '400' }],
        'mono-label': ['12px', { lineHeight: '1', letterSpacing: '0.02em', fontWeight: '500' }],
      },
      spacing: {
        'xs': '4px', 'sm': '8px', 'md': '16px', 'lg': '24px', 'xl': '48px',
        'unit': '4px', 'gutter': '24px', 'container-max': '1440px',
      },
      borderRadius: {
        DEFAULT: '0.125rem', 'lg': '0.25rem', 'xl': '0.5rem', 'full': '0.75rem',
      },
      boxShadow: {
        'glow-blue': '0 0 15px rgba(37,99,235,0.3)',
        'glow-blue-lg': '0 0 25px rgba(37,99,235,0.5)',
        'glass': '0 20px 40px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}

export default config
