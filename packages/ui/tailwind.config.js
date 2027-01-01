/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{ts,tsx}', './stories/**/*.{ts,tsx}', './.ladle/**/*.{ts,tsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--bb-font-ui)'],
        mono: ['var(--bb-font-mono)'],
      },
      colors: {
        black: 'rgb(var(--bb-color-contrast-low) / <alpha-value>)',
        white: 'rgb(var(--bb-color-contrast-high) / <alpha-value>)',
        primary: {
          50: 'rgb(var(--bb-color-accent-50) / <alpha-value>)',
          100: 'rgb(var(--bb-color-accent-100) / <alpha-value>)',
          200: 'rgb(var(--bb-color-accent-200) / <alpha-value>)',
          300: 'rgb(var(--bb-color-accent-300) / <alpha-value>)',
          400: 'rgb(var(--bb-color-accent-400) / <alpha-value>)',
          500: 'rgb(var(--bb-color-accent-500) / <alpha-value>)',
          600: 'rgb(var(--bb-color-accent-600) / <alpha-value>)',
          700: 'rgb(var(--bb-color-accent-700) / <alpha-value>)',
          800: 'rgb(var(--bb-color-accent-800) / <alpha-value>)',
          900: 'rgb(var(--bb-color-accent-900) / <alpha-value>)',
          950: 'rgb(var(--bb-color-accent-950) / <alpha-value>)',
        },
        gray: {
          50: 'rgb(var(--bb-color-neutral-50) / <alpha-value>)',
          100: 'rgb(var(--bb-color-neutral-100) / <alpha-value>)',
          200: 'rgb(var(--bb-color-neutral-200) / <alpha-value>)',
          300: 'rgb(var(--bb-color-neutral-300) / <alpha-value>)',
          400: 'rgb(var(--bb-color-neutral-400) / <alpha-value>)',
          500: 'rgb(var(--bb-color-neutral-500) / <alpha-value>)',
          600: 'rgb(var(--bb-color-neutral-600) / <alpha-value>)',
          700: 'rgb(var(--bb-color-neutral-700) / <alpha-value>)',
          750: 'rgb(var(--bb-color-neutral-750) / <alpha-value>)',
          800: 'rgb(var(--bb-color-neutral-800) / <alpha-value>)',
          900: 'rgb(var(--bb-color-neutral-900) / <alpha-value>)',
          950: 'rgb(var(--bb-color-neutral-950) / <alpha-value>)',
        },
        surface: {
          canvas: 'rgb(var(--bb-color-surface-1) / <alpha-value>)',
          panel: 'rgb(var(--bb-color-surface-2) / <alpha-value>)',
          control: 'rgb(var(--bb-color-surface-3) / <alpha-value>)',
          raised: 'rgb(var(--bb-color-surface-raised) / <alpha-value>)',
        },
      },
    },
  },
};
