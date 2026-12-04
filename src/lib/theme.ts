import type { CSSProperties } from 'react';
import type { SiteContent } from './types';

const SERIF = 'Georgia, serif';
const SANS = 'system-ui, -apple-system, sans-serif';

function stack(font: string, fallback: string): string {
  return `'${font}', ${fallback}`;
}

export function themeStyle(design: SiteContent['design']): CSSProperties {
  return {
    '--c-primary': design.primary,
    '--c-secondary': design.secondary,
    '--c-accent': design.accent,
    '--c-cream': design.cream,
    '--bg-from': design.bgFrom,
    '--bg-via': design.bgVia,
    '--bg-to': design.bgTo,
    '--f-heading': stack(design.headingFont, SERIF),
    '--f-body': stack(design.bodyFont, SANS),
    '--f-letter': stack(design.letterFont, 'cursive'),
  } as CSSProperties;
}

export interface ThemePreset {
  name: string;
  colors: Pick<
    SiteContent['design'],
    'primary' | 'secondary' | 'accent' | 'cream' | 'bgFrom' | 'bgVia' | 'bgTo'
  >;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    name: 'Blush Romance',
    colors: {
      primary: '#c2456b', secondary: '#e8a0b4', accent: '#7a1f3d', cream: '#fff8f0',
      bgFrom: '#fde8ee', bgVia: '#fff5f0', bgTo: '#f8d7e0',
    },
  },
  {
    name: 'Burgundy Night',
    colors: {
      primary: '#9e2a4a', secondary: '#d98ba3', accent: '#4a0f22', cream: '#fdf3ec',
      bgFrom: '#f3d5dd', bgVia: '#fbeee9', bgTo: '#e9bfcc',
    },
  },
  {
    name: 'Peach Cream',
    colors: {
      primary: '#e0796b', secondary: '#f6b8a5', accent: '#7c3a2d', cream: '#fffaf3',
      bgFrom: '#ffeadf', bgVia: '#fff8f1', bgTo: '#fbd9cc',
    },
  },
  {
    name: 'Lavender Dream',
    colors: {
      primary: '#a35d9c', secondary: '#d7b2dc', accent: '#4f2350', cream: '#fdf8ff',
      bgFrom: '#f3e6f7', bgVia: '#fdf7fb', bgTo: '#ead3ef',
    },
  },
];
