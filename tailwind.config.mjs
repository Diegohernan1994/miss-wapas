/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        brand: {
          cream: '#FAF7F2',
          sand: '#F2ECE4',
          ink: '#1B1918',
          muted: '#6B6560',
          accent: '#A84438',
          accentHover: '#8E352B',
          soft: '#F7E9E6',
          border: '#E7E0D8'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
