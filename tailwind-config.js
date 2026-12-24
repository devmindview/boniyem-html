/* Tailwind (CDN) theme - loaded after cdn.tailwindcss.com on every page */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        merlot: { DEFAULT: '#2a0e18', 800: '#38121f', 700: '#4a1829' },
        claret: '#5a1b2e',
        oyster: '#ece7df',
        linen: '#f6f3ee',
        brass: { DEFAULT: '#b8975a', dark: '#85692f', light: '#d4b985' },
        ink: '#1b1416',
        wa: { DEFAULT: '#1fa855', dark: '#188a46' }
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif']
      }
    }
  }
};
