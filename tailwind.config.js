/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          deep: '#0B131E',
          main: '#101B29',
          soft: '#1B2A3D',
          line: '#2A3A50',
        },
        cream: {
          pure: '#FFFFFF',
          base: '#FBF7F0',
          warm: '#F4ECE1',
          sand: '#EADDCB',
        },
        clay: {
          dark: '#9C4426',
          main: '#C25E3A',
          light: '#DD8055',
          mist: '#F6E2D8',
        },
        gold: {
          dark: '#8C6A32',
          main: '#B8894A',
          light: '#D9BC85',
          mist: '#F3E9D6',
        },
        body: {
          main: '#1B2430',
          soft: '#42505F',
          muted: '#6E7A88',
        },
      },
      fontFamily: {
        title: ['"Tajawal"', '"IBM Plex Sans Arabic"', 'sans-serif'],
        body: ['"IBM Plex Sans Arabic"', 'Tajawal', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px rgba(16, 27, 41, 0.06)',
        lift: '0 18px 40px -18px rgba(16, 27, 41, 0.35)',
        bar: '0 1px 0 rgba(16, 27, 41, 0.08)',
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'soft-pulse': 'soft-pulse 3.2s ease-in-out infinite',
        'slide-in': 'slide-in 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'soft-pulse': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
