/**
 * Everything the homepage shows that isn't long-form content.
 * Media lives in /public/media. Projects keep their case studies in src/content/projects.
 */

export type Media = { video?: string; poster: string; panel: string; illustration?: boolean };

export const projectMedia: Record<string, Media & { context: string }> = {
  spectre: {
    video: '/media/spectre.mp4',
    poster: '/media/spectre-poster.webp',
    panel: '/media/spectre-panel.webp',
    context: 'Solo engineer — Security tooling',
  },
  applyer: {
    video: '/media/applyer.mp4',
    poster: '/media/applyer-poster.webp',
    panel: '/media/applyer-panel.webp',
    context: 'Founding engineer — Small product team',
  },
  'freight-desk': {
    video: '/media/freight-desk.mp4',
    poster: '/media/freight-desk-poster.webp',
    panel: '/media/freight-desk-panel.webp',
    illustration: true,
    context: 'Full-stack engineer — Client project',
  },
};

export type Experiment = {
  slug: string;
  title: string;
  year?: string;
  tools: string;
  summary: string;
  tags: string[];
  media?: Media;
  /** Live demos render in the card instead of media. */
  demo?: 'type' | 'hanko' | 'tax';
  link?: string;
};

export const experiments: Experiment[] = [
  {
    slug: 'kiwi',
    title: 'Kiwi',
    year: '2026',
    tools: 'Electron, React, Ollama',
    summary: 'A local-first desktop companion. It listens for "Hey Kiwi" and runs a small set of safe, explicit desktop actions.',
    tags: ['AI', 'Tools'],
    media: { video: '/media/kiwi.mp4', poster: '/media/kiwi-poster.webp', panel: '/media/kiwi-panel.webp' },
  },
  {
    slug: 'dockproof',
    title: 'DockProof',
    year: '2026',
    tools: 'React, FastAPI, local OCR',
    summary: 'Compares what a business ordered with what arrived, flags what is missing and prepares the supplier claim. Built with a team at an AI hackathon.',
    tags: ['AI', 'Tools'],
    media: { video: '/media/dockproof.mp4', poster: '/media/dockproof-poster.webp', panel: '/media/dockproof-panel.webp' },
  },
  {
    slug: 'qwaiter',
    title: 'QWaiter',
    year: '2026',
    tools: 'Fastify, Postgres, Zod',
    summary: 'Queueing and QR ordering for restaurants: guests join from their phone, the owner runs the room from a dashboard.',
    tags: ['Tools'],
    media: { video: '/media/qwaiter.mp4', poster: '/media/qwaiter-poster.webp', panel: '/media/qwaiter-panel.webp' },
  },
  {
    slug: 'tax-helper',
    title: 'Tax helper',
    tools: 'AI, explanation UI',
    summary: 'An AI-assisted tax calculator that explains where each number comes from.',
    tags: ['AI'],
    demo: 'tax',
  },
  {
    slug: 'type',
    title: 'Variable type toy',
    year: '2026',
    tools: 'CSS, variable fonts',
    summary: 'Move across the word to stretch Archivo along its width axis, from 62 to 125.',
    tags: ['Play'],
    demo: 'type',
  },
  {
    slug: 'hanko',
    title: 'Hanko maker',
    year: '2026',
    tools: 'SVG, TypeScript',
    summary: 'Type a name and copy a personal seal as SVG. The mark on this site came from it.',
    tags: ['Play', 'Tools'],
    demo: 'hanko',
  },
];

/* Temari panels: the ten linked faces of the ball, with the role the corner label shows. */
export const temariItems = [
  { name: 'SPECTRE', role: 'security tooling', href: '/work/spectre/', img: '/media/spectre-panel.webp' },
  { name: 'Applyer', role: 'product engineer', href: '/work/applyer/', img: '/media/applyer-panel.webp' },
  { name: 'Freight desk', role: 'client platform', href: '/work/freight-desk/', img: '/media/freight-desk-panel.webp' },
  { name: 'Kiwi', role: 'desktop + ai', href: '/lab/#kiwi', img: '/media/kiwi-panel.webp' },
  { name: 'DockProof', role: 'hackathon build', href: '/lab/#dockproof', img: '/media/dockproof-panel.webp' },
  { name: 'QWaiter', role: 'full-stack developer', href: '/lab/#qwaiter', img: '/media/qwaiter-panel.webp' },
  { name: 'Tax helper', role: 'ai tooling', href: '/lab/#tax-helper' },
  { name: 'Hanko maker', role: 'creative coding', href: '/lab/#hanko' },
  { name: 'About me', role: 'consultant', href: '/about/', img: '/media/portrait-panel.webp' },
  { name: 'Contact', role: 'say hello', href: '#contact-form' },
];

export type Skill = { kind: 'Skill' | '!Skill'; title: string; glyph: string; rating: number; caption: string; jp?: boolean };

export const skills: Skill[] = [
  { kind: 'Skill', title: 'Japanese', glyph: '日本語', rating: 5, caption: 'Public-speaking champion at 17', jp: true },
  { kind: 'Skill', title: 'Bulgarian', glyph: 'БГ', rating: 5, caption: 'Native' },
  { kind: 'Skill', title: 'English', glyph: 'EN', rating: 5, caption: 'Every working day' },
  { kind: 'Skill', title: 'Polish', glyph: 'PL', rating: 4, caption: 'Fluent' },
  { kind: '!Skill', title: 'Danish', glyph: 'DA', rating: 2, caption: 'A2 and climbing' },
  { kind: 'Skill', title: 'Linux', glyph: '$_', rating: 4, caption: 'Arch, Fedora, Omarchy, all customised' },
  { kind: 'Skill', title: 'Explaining systems', glyph: '?!', rating: 5, caption: 'Microsoft and Cisco support taught me' },
];

/* Places on the dotted globe (ISO 3166-1 numeric codes, as in world-atlas). */
export const places = {
  lived: [{ code: '100', name: 'Bulgaria' }, { code: '208', name: 'Denmark' }],
  visited: [{ code: '392', name: 'Japan' }],
  next: { name: 'Copenhagen', lat: 55.676, lon: 12.568 },
};

export const marquee = [
  ['Lachezar', 'Dimchov'],
  ['Full-stack', 'engineer'],
  ['Фулстак', 'разработчик'],
  ['フルスタック', 'エンジニア'],
  ['Inżynier', 'full-stack'],
  ['Full-stack', 'udvikler'],
];
