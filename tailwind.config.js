/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
        cinzel: ['Cinzel', 'serif'],
        // Tipografías de Jujutsu Mode: mincho japonés para titulares y
        // gótica japonesa para interfaz, con respaldos del sistema.
        mincho: ['"Shippori Mincho B1"', '"Noto Serif JP"', 'serif'],
        gotica: ['"Zen Kaku Gothic New"', 'Inter', 'sans-serif'],
      },
      colors: {
        pergamino: {
          50: '#fbf7ee',
          100: '#f3ead2',
          200: '#e6d3a5',
          800: '#4a3620',
          900: '#2f2313',
        },
        sangre: {
          50: 'rgb(var(--sangre-50) / <alpha-value>)',
          100: 'rgb(var(--sangre-100) / <alpha-value>)',
          200: 'rgb(var(--sangre-200) / <alpha-value>)',
          300: 'rgb(var(--sangre-300) / <alpha-value>)',
          400: 'rgb(var(--sangre-400) / <alpha-value>)',
          500: 'rgb(var(--sangre-500) / <alpha-value>)',
          600: 'rgb(var(--sangre-600) / <alpha-value>)',
          700: 'rgb(var(--sangre-700) / <alpha-value>)',
          800: 'rgb(var(--sangre-800) / <alpha-value>)',
          900: 'rgb(var(--sangre-900) / <alpha-value>)',
        },
        dndoscuro: {
          50: '#2a2a2a',
          100: '#222222',
          200: '#1a1a1a',
          300: '#151515',
          400: '#111111',
          500: '#0a0a0a',
          600: '#0d0d0d',
          700: '#090909',
          800: '#070707',
          900: '#050505',
        },
        // --- Paleta de Jujutsu Mode -----------------------------------------
        // Base oscura (vacío/carbón/humo) sobre la que actúan los acentos.
        vacio: {
          50: '#22222c',
          100: '#1c1c25',
          200: '#16161d',
          300: '#111117',
          400: '#0d0d12',
          500: '#0a0a0e',
          600: '#08080b',
          700: '#060608',
          800: '#040405',
          900: '#020203',
        },
        // Energía maldita: violeta profundo con acento luminoso.
        maldito: {
          50: 'rgb(var(--maldito-50) / <alpha-value>)',
          100: 'rgb(var(--maldito-100) / <alpha-value>)',
          200: 'rgb(var(--maldito-200) / <alpha-value>)',
          300: 'rgb(var(--maldito-300) / <alpha-value>)',
          400: 'rgb(var(--maldito-400) / <alpha-value>)',
          500: 'rgb(var(--maldito-500) / <alpha-value>)',
          600: 'rgb(var(--maldito-600) / <alpha-value>)',
          700: 'rgb(var(--maldito-700) / <alpha-value>)',
          800: 'rgb(var(--maldito-800) / <alpha-value>)',
          900: 'rgb(var(--maldito-900) / <alpha-value>)',
        },
        // Rojo maldición: reservado a acciones críticas y a las maldiciones.
        maldicion: {
          50: '#ffeced',
          100: '#ffd0d3',
          200: '#f79ba1',
          300: '#ef6a72',
          400: '#e5323d',
          500: '#c8121f',
          600: '#9c0e18',
          700: '#730b12',
          800: '#4d070c',
          900: '#2e0407',
        },
        // Energía inversa (TMI): positiva, fría y luminosa.
        inversa: {
          300: '#7ee7c7',
          400: '#41d3a5',
          500: '#1fae83',
          600: '#128063',
        },
        // Oro de sello, para grados altos y elementos ceremoniales.
        sello: {
          300: '#e8cf7a',
          400: '#d4b247',
          500: '#b08d23',
          600: '#836616',
        },
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-light': '0 8px 32px 0 rgba(255, 255, 255, 0.1)',
        neon: '0 0 10px rgb(var(--sangre-700) / 0.8), 0 0 20px rgb(var(--sangre-700) / 0.5)',
        'maldito-sm': '0 0 12px -2px rgb(var(--maldito-400) / 0.55)',
        maldito: '0 0 24px -4px rgb(var(--maldito-400) / 0.6), 0 0 60px -20px rgb(var(--maldito-400) / 0.5)',
        maldicion: '0 0 22px -4px rgba(229, 50, 61, 0.55)',
        placa: 'inset 0 1px 0 0 rgba(255,255,255,0.05), 0 10px 30px -12px rgba(0,0,0,0.9)',
      },
      backgroundImage: {
        'dnd-texture': "url('https://www.transparenttextures.com/patterns/dark-leather.png')",
      },
      keyframes: {
        'jj-aparecer': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'jj-pulso': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        'jj-flujo': {
          from: { backgroundPosition: '0% 50%' },
          to: { backgroundPosition: '200% 50%' },
        },
        'jj-girar-lento': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'jj-girar-inverso': {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
        'jj-onda': {
          '0%': { transform: 'scale(0.2)', opacity: '0.9' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
      },
      animation: {
        'jj-aparecer': 'jj-aparecer 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'jj-pulso': 'jj-pulso 2.6s ease-in-out infinite',
        'jj-flujo': 'jj-flujo 6s linear infinite',
        'jj-girar-lento': 'jj-girar-lento 26s linear infinite',
        'jj-girar-inverso': 'jj-girar-inverso 38s linear infinite',
      },
    },
  },
  plugins: [],
};
