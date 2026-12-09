/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#7C3AED',
        'primary-hover': '#6D28D9',
        midnight: '#1A103D',
        'midnight-light': '#2D1B69',
        lavender: '#A78BFA',
        'lavender-soft': '#EDE9FE',
        peach: '#FDBA74',
        coral: '#FB7185',
        cream: '#FDFBF7',
        secondary: '#1A103D',
        background: '#FDFBF7',
        card: '#FFFFFF',
        'text-main': '#1A103D',
        'text-secondary': '#5E547A',
        border: '#E7E0F5',
        success: '#10B981',
        error: '#E11D48',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '12px',
      },
      boxShadow: {
        card: '0 2px 10px rgba(26, 16, 61, 0.04), 0 10px 30px rgba(124, 58, 237, 0.06)',
        'card-hover': '0 10px 26px rgba(26, 16, 61, 0.08), 0 18px 44px rgba(124, 58, 237, 0.14)',
        glow: '0 0 36px rgba(124, 58, 237, 0.24), 0 8px 24px rgba(251, 113, 133, 0.16)',
        'glow-coral': '0 8px 28px rgba(251, 113, 133, 0.30)',
      },
    },
  },
  plugins: [],
};
