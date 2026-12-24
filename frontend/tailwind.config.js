export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8FAFC',
        surface: '#FFFFFF',
        ink: '#0F172A',
        muted: '#64748B',
        accent: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          soft: '#EFF6FF',
        },
        lab: {
          bg: '#050816',
          surface: '#0B1120',
          card: '#0F172A',
          border: '#1E293B',
          cyan: '#22D3EE',
          blue: '#3B82F6',
        },
        line: '#E2E8F0',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 1px 3px 0 rgba(15, 23, 42, 0.05)',
        'card-hover': '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.04)',
        'lab-glow': '0 0 0 1px rgba(56, 189, 248, 0.16), 0 20px 45px -15px rgba(6, 182, 212, 0.18)',
        'lab-card': '0 0 0 1px rgba(148, 163, 184, 0.12), 0 12px 30px -12px rgba(2, 6, 23, 0.75)',
      },
    },
  },
  plugins: [],
};
