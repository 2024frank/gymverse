import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'pixel-black':  '#0a0a0a',
        'pixel-dark':   '#111111',
        'pixel-card':   '#161616',
        'pixel-border': '#2a2a2a',
        'pixel-muted':  '#3a3a3a',
        'pixel-gray':   '#777777',
        'pixel-light':  '#aaaaaa',
        'pixel-white':  '#f0f0f0',
        'pixel-green':  '#00ff41',
        'pixel-cyan':   '#00d4ff',
        'pixel-orange': '#ff6b35',
        'pixel-red':    '#ff3e3e',
        'pixel-yellow': '#ffd700',
        'pixel-purple': '#b44fff',
        'pixel-pink':   '#ff44aa',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        mono:  ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'pixel':         '4px 4px 0 #000',
        'pixel-sm':      '2px 2px 0 #000',
        'pixel-green':   '0 0 20px rgba(0,255,65,0.35), 4px 4px 0 #000',
        'pixel-cyan':    '0 0 20px rgba(0,212,255,0.35), 4px 4px 0 #000',
        'pixel-orange':  '0 0 20px rgba(255,107,53,0.35), 4px 4px 0 #000',
        'pixel-red':     '0 0 20px rgba(255,62,62,0.35), 4px 4px 0 #000',
        'glow-green':    '0 0 30px rgba(0,255,65,0.5)',
        'glow-cyan':     '0 0 30px rgba(0,212,255,0.5)',
        'glow-orange':   '0 0 30px rgba(255,107,53,0.5)',
        'inset-green':   'inset 0 0 20px rgba(0,255,65,0.1)',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':       { opacity: '0' },
        },
        scanline: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'pixel-pulse': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(0,255,65,0.3)' },
          '50%':       { boxShadow: '0 0 30px rgba(0,255,65,0.7)' },
        },
        'slide-up': {
          '0%':   { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        'slide-in': {
          '0%':   { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)',      opacity: '1' },
        },
        'count-up': {
          '0%':   { transform: 'scale(1.4)', opacity: '0' },
          '100%': { transform: 'scale(1)',   opacity: '1' },
        },
      },
      animation: {
        blink:         'blink 1s step-end infinite',
        scanline:      'scanline 8s linear infinite',
        'pixel-pulse': 'pixel-pulse 2s ease-in-out infinite',
        'slide-up':    'slide-up 0.2s ease-out',
        'slide-in':    'slide-in 0.2s ease-out',
        'count-up':    'count-up 0.15s ease-out',
      },
      backgroundImage: {
        'pixel-grid': `linear-gradient(rgba(0,255,65,0.03) 1px, transparent 1px),
                       linear-gradient(90deg, rgba(0,255,65,0.03) 1px, transparent 1px)`,
        'scanlines':  `repeating-linear-gradient(
                         0deg,
                         transparent,
                         transparent 2px,
                         rgba(0,0,0,0.05) 2px,
                         rgba(0,0,0,0.05) 4px
                       )`,
      },
      backgroundSize: {
        'pixel-grid': '24px 24px',
      },
    },
  },
  plugins: [],
};

export default config;
