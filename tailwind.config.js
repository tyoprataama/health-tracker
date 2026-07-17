/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
      },
      colors: {
        canvas: 'var(--bg)',
        surface: 'var(--surface)',
        elevated: 'var(--elevated)',
        hairline: 'var(--hairline)',
        glass: 'var(--glass)',
        glassline: 'var(--glass-border)',
        fg: { DEFAULT: 'var(--fg)', muted: 'var(--fg-muted)' },
        accent: {
          DEFAULT: 'var(--accent)',
          strong: 'var(--accent-strong)',
          soft: 'var(--accent-soft)',
        },
        pos: 'rgb(var(--pos) / <alpha-value>)',
        neg: 'rgb(var(--neg) / <alpha-value>)',
        tulus: {
          50: '#eef4fb', 100: '#d9e6f5', 200: '#b3cceb', 300: '#8cb3e0',
          400: '#5f8fce', 500: '#3263a6', 600: '#2b568f', 700: '#234876',
          800: '#1c3a60', 900: '#162d4b', 950: '#0f1f34', DEFAULT: '#3263a6',
        },
        leaf: {
          50: '#ecfbf3', 100: '#d1f5e2', 200: '#a7ecc9', 300: '#6fdda9',
          400: '#3fc98a', 500: '#1aa46a', 600: '#128455', 700: '#106945',
          800: '#0f533a', 900: '#0d4531', 950: '#04271b',
        },
        brand: {
          50: '#ecfbf3', 100: '#d1f5e2', 200: '#a7ecc9', 300: '#6fdda9',
          400: '#3fc98a', 500: '#1aa46a', 600: '#128455', 700: '#106945',
          800: '#0f533a', 900: '#0d4531',
        },
      },
      maxWidth: { content: '72rem' },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,.04), 0 10px 28px rgba(0,0,0,.06)',
        glass: '0 8px 30px rgba(0,0,0,.12), 0 2px 8px rgba(0,0,0,.06)',
      },
    },
  },
  plugins: [],
}
