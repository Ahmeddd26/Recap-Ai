/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#14171A',
          soft: '#2B2F30',
          muted: '#5B6360',
        },
        paper: {
          DEFAULT: '#F6F3EC',
          raised: '#FFFFFF',
          line: '#E4DFD3',
        },
        signal: {
          50: '#E7F3EC',
          100: '#CDE7DA',
          400: '#1E9970',
          500: '#0E7C5A',
          600: '#0B6448',
          700: '#084C37',
        },
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '10px',
        lg: '16px',
        xl: '22px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(20,23,26,0.04), 0 8px 24px -12px rgba(20,23,26,0.12)',
        pop: '0 4px 10px rgba(20,23,26,0.06), 0 20px 40px -16px rgba(20,23,26,0.18)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
        settle: {
          '0%': { opacity: '0', transform: 'translateX(-6px) scale(0.9)' },
          '100%': { opacity: '1', transform: 'translateX(0) scale(1)' },
        },
      },
      animation: {
        rise: 'rise 0.7s cubic-bezier(0.16,1,0.3,1) both',
        wave: 'wave 1.1s ease-in-out infinite',
        settle: 'settle 0.5s cubic-bezier(0.16,1,0.3,1) both',
      },
    },
  },
  plugins: [],
};
