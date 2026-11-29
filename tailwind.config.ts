import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/templates/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        tBgPrimary: 'rgb(var(--t-bg-primary-rgb) / <alpha-value>)',
        tSurface: 'rgb(var(--t-bg-surface-rgb) / <alpha-value>)',
        tTextPrimary: 'rgb(var(--t-text-primary-rgb) / <alpha-value>)',
        tTextMuted: 'rgb(var(--t-text-muted-rgb) / <alpha-value>)',
        tAccent: 'rgb(var(--t-accent-rgb) / <alpha-value>)',
        tAccentText: 'rgb(var(--t-accent-text-rgb) / <alpha-value>)',
        site: {
          bg: 'rgb(var(--site-bg) / <alpha-value>)',
          surface: 'rgb(var(--site-surface) / <alpha-value>)',
          'surface-soft': 'rgb(var(--site-surface-soft) / <alpha-value>)',
          ink: 'rgb(var(--site-ink) / <alpha-value>)',
          muted: 'rgb(var(--site-muted) / <alpha-value>)',
          line: 'rgb(var(--site-line) / <alpha-value>)',
          'line-strong': 'rgb(var(--site-line-strong) / <alpha-value>)',
          accent: 'rgb(var(--site-accent) / <alpha-value>)',
          'accent-hover': 'rgb(var(--site-accent-hover) / <alpha-value>)',
          'on-accent': 'rgb(var(--site-on-accent) / <alpha-value>)',
          'accent-text': 'rgb(var(--site-accent-text) / <alpha-value>)',
          'accent-soft': 'rgb(var(--site-accent-soft) / <alpha-value>)',
          'accent-soft-text': 'rgb(var(--site-accent-soft-text) / <alpha-value>)',
          focus: 'rgb(var(--site-focus) / <alpha-value>)',
        },
        brand: {
          50: '#FFF5F7',
          100: '#F8ECEE',
          300: '#FF9FB3',
          400: '#F06C88',
          500: '#E35B77',
          600: '#B83B58',
          700: '#8C3B4A',
          800: '#6E2332',
        },
        paper: '#FAF8F5',
        'paper-soft': '#F5F0EB',
        ink: '#2D2426',
        'ink-muted': '#6A5C5F',
        line: '#E8E1DD',
        'line-strong': '#94827D',
        night: {
          DEFAULT: '#160F12',
          surface: '#241A1D',
          raised: '#2A1E22',
          line: '#3A2C31',
          'line-strong': '#7D6A71',
          muted: '#BEB5B8',
        },
        zalo: '#0068FF',
        success: {
          DEFAULT: '#047857',
          soft: '#ECFDF5',
        },
        danger: {
          DEFAULT: '#B91C1C',
          soft: '#FEF2F2',
        },
        warning: {
          DEFAULT: '#B45309',
          soft: '#FFFBEB',
        },
        phone: {
          frame: '#251E20',
          notch: '#151112',
        },
      },
      fontFamily: {
        serif: ['var(--font-lora)', 'var(--font-playfair)', '"Times New Roman"', 'Times', 'serif'],
        sans: ['var(--font-be-vietnam)', 'system-ui', 'sans-serif'],
        headingTheme: ['var(--t-font-heading)', '"Times New Roman"', 'Times', 'serif'],
        bodyTheme: ['var(--t-font-body)', 'system-ui', 'sans-serif'],
<<<<<<< HEAD
        serifSoft: ['var(--font-fraunces)', 'var(--font-playfair)', 'Georgia', 'serif'],
        serifEditorial: ['var(--font-playfair)', 'Georgia', 'serif'],
        serifClassic: ['var(--font-cormorant)', 'Georgia', 'serif'],
        serifLora: ['var(--font-lora)', 'Georgia', 'serif'],
        sansModern: ['var(--font-be-vietnam)', 'system-ui', 'sans-serif'],
        roundedCute: ['var(--font-quicksand)', 'var(--font-be-vietnam)', 'sans-serif'],
        sansClean: ['var(--font-plus-jakarta)', 'var(--font-be-vietnam)', 'sans-serif'],
        scriptRomantic: ['var(--font-dancing-script)', 'var(--font-playfair)', 'serif'],
        scriptAccent: ['var(--font-charm)', 'var(--font-dancing-script)', 'cursive'],
=======
        serifEditorial: ['var(--font-playfair)', '"Times New Roman"', 'Times', 'serif'],
        serifClassic: ['var(--font-cormorant)', '"Times New Roman"', 'Times', 'serif'],
        serifLora: ['var(--font-lora)', '"Times New Roman"', 'Times', 'serif'],
        sansModern: ['var(--font-be-vietnam)', 'system-ui', 'sans-serif'],
        roundedCute: ['var(--font-quicksand)', 'var(--font-be-vietnam)', 'sans-serif'],
        sansClean: ['var(--font-plus-jakarta)', 'var(--font-be-vietnam)', 'sans-serif'],
        scriptRomantic: ['var(--font-dancing-script)', 'var(--font-playfair)', '"Times New Roman"', 'serif'],
>>>>>>> 056fa7509fad4cd641e18ad5692c3f0ed461bed1
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'seal-pulse': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.04)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.7s ease-out forwards',
        'seal-pulse': 'seal-pulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
