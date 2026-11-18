import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/templates/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serifEditorial: ['var(--font-playfair)', 'Georgia', 'serif'],
        serifClassic: ['var(--font-cormorant)', 'Georgia', 'serif'],
        serifLora: ['var(--font-lora)', 'Georgia', 'serif'],
        sansModern: ['var(--font-be-vietnam)', 'system-ui', 'sans-serif'],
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
