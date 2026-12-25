module.exports = {
  darkMode: 'class',
  content: ['./src/app.jsx', './index.html'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: {
        soft: '0 2px 15px -3px rgba(0,0,0,0.07), 0 10px 20px -2px rgba(0,0,0,0.04)',
        glow: '0 0 0 1px rgba(99,102,241,0.08), 0 8px 24px -8px rgba(99,102,241,0.25)',
      }
    }
  },
  plugins: []
};
