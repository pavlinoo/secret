export type HeartIntensity = 'off' | 'subtle' | 'normal' | 'lots';
export type GalleryLayout = 'polaroid' | 'scrapbook' | 'grid';

export interface Photo {
  id: string;
  /** storage path inside the "media" bucket */
  path: string;
  title: string;
  caption: string;
  date: string;
  location: string;
  width?: number;
  height?: number;
}

export interface SiteContent {
  version: 1;
  settings: {
    siteTitle: string;
    recipientName: string;
    /** Shown above the question, e.g. "Hey {name}," — leave empty to hide */
    greeting: string;
    footerText: string;
  };
  question: {
    eyebrow: string;
    headline: string;
    subtext: string;
    yesLabel: string;
    noLabel: string;
    noMessages: string[];
    heroImagePath: string | null;
  };
  yes: {
    heading: string;
    subtext: string;
    message: string;
    continueLabel: string;
  };
  memories: {
    heading: string;
    subtitle: string;
    closingLine: string;
    nextLabel: string;
    emptyStateText: string;
  };
  photos: Photo[];
  promises: {
    heading: string;
    subtitle: string;
    items: string[];
    revealLabel: string;
    buttonLabel: string;
  };
  letter: {
    heading: string;
    envelopeHint: string;
    body: string;
    closingLine: string;
    restartLabel: string;
  };
  design: {
    primary: string;
    secondary: string;
    accent: string;
    cream: string;
    bgFrom: string;
    bgVia: string;
    bgTo: string;
    headingFont: string;
    bodyFont: string;
    letterFont: string;
    heartIntensity: HeartIntensity;
    galleryLayout: GalleryLayout;
    confetti: boolean;
    pageTransitions: boolean;
    sparkles: boolean;
  };
  music: {
    enabled: boolean;
    path: string | null;
    fileName: string;
    volume: number;
    /** true = only starts after the visitor clicks somewhere (recommended) */
    startOnInteraction: boolean;
    loop: boolean;
  };
}

export interface Revision {
  id: number;
  kind: 'draft' | 'publish';
  label: string | null;
  created_at: string;
  content: SiteContent;
}

export type Stage = 'question' | 'yes' | 'memories' | 'promises' | 'letter';
export const STAGES: Stage[] = ['question', 'yes', 'memories', 'promises', 'letter'];
