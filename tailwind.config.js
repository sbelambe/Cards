/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#0A0F0D',
        surface: '#111A15',
        card: '#F5F0E8',
        cardBack: '#1A3A2A',
        accent: '#C9A84C',
        accentSoft: '#E8C96A',
        'text-primary': '#F0EDE6',
        'text-muted': '#7A8A7E',
        success: '#4CAF72',
        danger: '#E05252',
        border: '#1E3028',
        felt: '#1C4A30',
      },
      fontFamily: {
        playfair: ['PlayfairDisplay_700Bold'],
        'playfair-regular': ['PlayfairDisplay_400Regular'],
        'playfair-italic': ['PlayfairDisplay_400Regular_Italic'],
        sans: ['DMSans_400Regular'],
        'sans-medium': ['DMSans_500Medium'],
        'sans-bold': ['DMSans_700Bold'],
      },
    },
  },
  plugins: [],
};
