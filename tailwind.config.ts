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
      },
      fontFamily: {
        headingTheme: ['var(--t-font-heading)', 'Georgia', 'serif'],
        bodyTheme: ['var(--t-font-body)', 'system-ui', 'sans-serif'],
        serifEditorial: ['var(--font-playfair)', 'Georgia', 'serif'],
        serifClassic: ['var(--font-cormorant)', 'Georgia', 'serif'],
        serifLora: ['var(--font-lora)', 'Georgia', 'serif'],
        sansModern: ['var(--font-be-vietnam)', 'system-ui', 'sans-serif'],
        roundedCute: ['var(--font-quicksand)', 'var(--font-be-vietnam)', 'sans-serif'],
        sansClean: ['var(--font-plus-jakarta)', 'var(--font-be-vietnam)', 'sans-serif'],
        scriptRomantic: ['var(--font-dancing-script)', 'var(--font-playfair)', 'serif'],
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
