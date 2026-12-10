import type { Config } from 'tailwindcss'

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'), surface: token('surface'), 'surface-2': token('surface-2'),
        border: token('border'), fg: token('fg'), muted: token('muted'),
        primary: token('primary'), 'primary-strong': token('primary-strong'), 'primary-fg': token('primary-fg'),
        ring: token('ring'), zone: token('zone'), 'zone-border': token('zone-border'),
        success: token('success'), danger: token('danger'),
      },
      transitionTimingFunction: { snap: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      transitionDuration: { 120: '120ms', 160: '160ms', 200: '200ms' },
      keyframes: {
        'copied-pop': { '0%': { transform: 'scale(0.9)', opacity: '0' }, '60%': { transform: 'scale(1.05)', opacity: '1' }, '100%': { transform: 'scale(1)' } },
        'card-in': { '0%': { transform: 'translateY(4px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        'skeleton': { '0%,100%': { opacity: '0.5' }, '50%': { opacity: '1' } },
      },
      animation: {
        'copied-pop': 'copied-pop 160ms cubic-bezier(0.16,1,0.3,1)',
        'card-in': 'card-in 160ms cubic-bezier(0.16,1,0.3,1)',
        'skeleton': 'skeleton 1.2s ease-in-out infinite',
      },
    },
  },
} satisfies Config
