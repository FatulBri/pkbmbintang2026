import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        kertas: '#FAF8F3',
        'kertas-gelap': '#EFF3EF',
        tinta: '#172B23',
        'tinta-redup': '#50615A',
        garis: '#D2DAD3',
        hijau: '#1B6B46',
        'hijau-gelap': '#145235',
        merah: '#B82826',
        ungu: '#522B83',
        emas: '#E5A910',
        'status-hijau': '#1B6B46',
        'status-merah': '#B82826',
      },
      fontFamily: {
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-public-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        kontrol: '4px',
        blok: '0px',
      },
      maxWidth: {
        baca: '68ch',
      },
    },
  },
  plugins: [],
};

export default config;
