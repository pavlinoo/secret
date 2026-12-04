import type { SiteContent } from './types';

export const HEADING_FONTS = ['Playfair Display', 'Cormorant Garamond', 'DM Serif Display', 'Lora'];
export const BODY_FONTS = ['Inter', 'Nunito', 'Poppins', 'Quicksand'];
export const LETTER_FONTS = ['Caveat', 'Dancing Script', 'Homemade Apple', 'Cormorant Garamond'];

export const DEFAULT_CONTENT: SiteContent = {
  version: 1,
  settings: {
    siteTitle: 'A little question for you ♡',
    recipientName: 'you',
    greeting: '',
    footerText: 'Made with all my heart, just for {name} ♡',
  },
  question: {
    eyebrow: 'A LITTLE QUESTION FOR YOU...',
    headline: 'Would u be my girlfriend? ♡',
    subtext: "I've been wanting to ask you something special...",
    yesLabel: 'YES! 💗',
    noLabel: 'NO 🙈',
    noMessages: [
      'Are you sure? 🥺',
      'Wait, think again!',
      'Wrong button hehe!',
      'Give me a chance? 💗',
      'The YES button is right there!',
    ],
    heroImagePath: null,
  },
  yes: {
    heading: 'YOU SAID YES! 💗',
    subtext: 'You just made me the happiest person in the world.',
    message:
      "I don't promise a perfect love story, but I promise to make every chapter worth remembering. I want to make you smile, listen to your stories, celebrate your little victories, and create beautiful memories together.",
    continueLabel: 'Continue our story →',
  },
  memories: {
    heading: '5 Little Memories With You ♡',
    subtitle: 'Every picture holds a little piece of happiness.',
    closingLine: 'To many more dates together. ♡',
    nextLabel: 'Ready for our next chapter? →',
    emptyStateText: 'Our photos are still being developed… but the memories are already in my heart. ♡',
  },
  photos: [],
  promises: {
    heading: 'My Little Promises to You',
    subtitle: 'Tap to reveal each one ♡',
    items: [
      'To make you smile, even on your hardest days.',
      'To listen to every little story you tell.',
      'To make ordinary days feel special.',
      'To support your dreams and celebrate your achievements.',
      'To choose you, every single day.',
    ],
    revealLabel: 'Reveal the next promise ♡',
    buttonLabel: 'One Last Little Surprise 💌',
  },
  letter: {
    heading: 'A letter for {name}',
    envelopeHint: 'Tap the envelope to open ♡',
    body: `Out of all the people I could have met, I'm really glad I met you.

I don't know exactly what the future holds, but I know I'd love to discover it with you.

Thank you for being you. I hope we can create countless beautiful memories together.

Here's to our little story, and hopefully, many beautiful chapters ahead.

With love,
Yours ♡`,
    closingLine: "Here's to us. ♡",
    restartLabel: 'Read our story again ↺',
  },
  design: {
    primary: '#c2456b',
    secondary: '#e8a0b4',
    accent: '#7a1f3d',
    cream: '#fff8f0',
    bgFrom: '#fde8ee',
    bgVia: '#fff5f0',
    bgTo: '#f8d7e0',
    headingFont: 'Playfair Display',
    bodyFont: 'Inter',
    letterFont: 'Caveat',
    heartIntensity: 'normal',
    galleryLayout: 'polaroid',
    confetti: true,
    pageTransitions: true,
    sparkles: true,
  },
  music: {
    enabled: false,
    path: null,
    fileName: '',
    volume: 0.5,
    startOnInteraction: true,
    loop: true,
  },
};

export const DEFAULT_PHOTO_TEXTS: Array<{ title: string; caption: string }> = [
  { title: 'Our little coffee date', caption: 'Even ordinary conversations feel special with you.' },
  { title: 'That lovely evening', caption: 'I wish moments like this could last a little longer.' },
  { title: 'Just walking with you', caption: "It's never really about where we go, but who I'm with." },
  { title: 'Our silly adventures', caption: 'My favorite memories are the ones where we laugh together.' },
  {
    title: 'My favorite memory',
    caption: 'And somehow, my favorite part is knowing there are still many memories waiting for us.',
  },
];

/** Deep-merge stored content over defaults so older saves never crash new fields. */
export function normalizeContent(raw: unknown): SiteContent {
  const d = DEFAULT_CONTENT;
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<SiteContent>;
  return {
    version: 1,
    settings: { ...d.settings, ...(r.settings ?? {}) },
    question: {
      ...d.question,
      ...(r.question ?? {}),
      noMessages: Array.isArray(r.question?.noMessages) ? r.question!.noMessages : d.question.noMessages,
    },
    yes: { ...d.yes, ...(r.yes ?? {}) },
    memories: { ...d.memories, ...(r.memories ?? {}) },
    photos: Array.isArray(r.photos) ? r.photos.filter((p) => p && typeof p.path === 'string') : [],
    promises: {
      ...d.promises,
      ...(r.promises ?? {}),
      items: Array.isArray(r.promises?.items) ? r.promises!.items : d.promises.items,
    },
    letter: { ...d.letter, ...(r.letter ?? {}) },
    design: { ...d.design, ...(r.design ?? {}) },
    music: { ...d.music, ...(r.music ?? {}) },
  };
}

/** Replace {name} placeholders with the recipient's nickname. */
export function fill(text: string, c: SiteContent): string {
  return (text ?? '').split('{name}').join(c.settings.recipientName || 'you');
}
