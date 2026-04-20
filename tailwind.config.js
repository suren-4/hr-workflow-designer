/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        canvas: '#f0f2f7',
        panel: {
          DEFAULT: 'rgba(255,255,255,0.9)',
          solid: '#ffffff',
        },
        border: {
          DEFAULT: 'rgba(226,232,240,1)',
          subtle: 'rgba(241,245,249,1)',
          strong: 'rgba(203,213,225,1)',
        },
        text: {
          main: '#0f172a',
          sub:  '#334155',
          muted: '#64748b',
          light: '#94a3b8',
          xlight: '#cbd5e1',
        },
        brand: {
          50:  '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        accent: {
          purple: '#8b5cf6',
          violet: '#6d28d9',
          indigo: '#4f46e5',
        },
        emerald: {
          50: '#ecfdf5', 100: '#d1fae5',
          400: '#34d399', 500: '#10b981', 600: '#059669',
        },
        amber: {
          50: '#fffbeb', 100: '#fef3c7',
          400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309',
        },
        rose: {
          50: '#fff1f2', 100: '#ffe4e6',
          400: '#fb7185', 500: '#f43f5e', 600: '#e11d48',
        },
        slate: {
          50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 
          300: '#cbd5e1', 400: '#94a3b8', 500: '#64748b',
          600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#0f172a',
        },
      },
      boxShadow: {
        'sm':          '0 1px 2px rgba(0,0,0,.04)',
        'card':        '0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04)',
        'card-hover':  '0 10px 30px rgba(0,0,0,.08), 0 2px 6px rgba(0,0,0,.04)',
        'node':        '0 4px 6px -1px rgba(0,0,0,.06), 0 2px 4px -1px rgba(0,0,0,.03), 0 0 0 1px rgba(0,0,0,.04)',
        'node-active': '0 20px 40px -8px rgba(59,130,246,.25), 0 0 0 2px rgba(59,130,246,.4)',
        'panel':       '0 8px 32px rgba(0,0,0,.08), 0 2px 8px rgba(0,0,0,.04)',
        'floating':    '0 20px 60px rgba(0,0,0,.12), 0 4px 16px rgba(0,0,0,.06)',
        'glow-brand':  '0 0 20px rgba(59,130,246,.35)',
        'glow-emerald':'0 0 20px rgba(16,185,129,.35)',
        'glow-amber':  '0 0 20px rgba(245,158,11,.35)',
        'glow-rose':   '0 0 20px rgba(244,63,94,.35)',
        'glow-indigo': '0 0 20px rgba(99,102,241,.35)',
      },
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      keyframes: {
        'slide-in-right': { from: { opacity: '0', transform: 'translateX(20px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        'slide-in-up':    { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'slide-in-left':  { from: { opacity: '0', transform: 'translateX(-20px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        'fade-in':        { from: { opacity: '0' }, to: { opacity: '1' } },
        'scale-in':       { from: { opacity: '0', transform: 'scale(0.95)' }, to: { opacity: '1', transform: 'scale(1)' } },
        'pulse-ring': {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(59,130,246,0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(59,130,246,0)' },
        },
        'pulse-ring-green': {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(16,185,129,0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(16,185,129,0)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'float': {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'bounce-in': {
          '0%': { opacity: '0', transform: 'scale(0.3)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'gradient-x': {
          '0%,100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        'slide-in-right': 'slide-in-right 0.3s cubic-bezier(0.4,0,0.2,1) forwards',
        'slide-in-up':    'slide-in-up 0.25s cubic-bezier(0.4,0,0.2,1) forwards',
        'slide-in-left':  'slide-in-left 0.3s cubic-bezier(0.4,0,0.2,1) forwards',
        'fade-in':        'fade-in 0.2s ease-out forwards',
        'scale-in':       'scale-in 0.2s cubic-bezier(0.4,0,0.2,1) forwards',
        'pulse-ring':     'pulse-ring 1.8s ease-in-out infinite',
        'pulse-ring-green': 'pulse-ring-green 1.8s ease-in-out infinite',
        'shimmer':        'shimmer 2s linear infinite',
        'float':          'float 3s ease-in-out infinite',
        'spin-slow':      'spin-slow 8s linear infinite',
        'bounce-in':      'bounce-in 0.5s cubic-bezier(0.36,0.07,0.19,0.97)',
        'gradient-x':     'gradient-x 4s ease infinite',
      },
      backgroundImage: {
        'grid-pattern': "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e2e8f0' fill-opacity='0.7'%3E%3Ccircle cx='1' cy='1' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        'brand-gradient': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'shimmer-gradient': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)',
      },
    },
  },
  plugins: [],
};
