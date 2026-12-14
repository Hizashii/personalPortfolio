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
    context: 'Solo engineer - Security tooling',
  },
  applyer: {
    video: '/media/applyer.mp4',
    poster: '/media/applyer-poster.webp',
    panel: '/media/applyer-panel.webp',
    context: 'Founding engineer - Small product team',
  },
  'freight-desk': {
    video: '/media/freight-desk.mp4',
    poster: '/media/freight-desk-poster.webp',
    panel: '/media/freight-desk-panel.webp',
    illustration: true,
    context: 'Full-stack engineer - Client project',
  },
};

export type Experiment = {
  slug: string;
  title: string;
  year?: string;
  tools: string;
  summary: string;
  /** The use case in one sentence: who has the problem and what it costs them. */
  problem?: string;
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
    tools: 'Electron, React, TypeScript, Ollama',
    summary: 'A small desktop companion for Windows. Say "Hey Kiwi" and it opens apps, finds files and sets timers, but only through a short list of named, safe actions.',
    problem: 'Voice assistants either do too little or are trusted with too much. Kiwi is useful without ever treating speech or model output as a shell command.',
    tags: ['AI', 'Tools'],
    media: { video: '/media/kiwi.mp4', poster: '/media/kiwi-poster.webp', panel: '/media/kiwi-panel.webp' },
  },
  {
    slug: 'dockproof',
    title: 'DockProof',
    year: '2026',
    tools: 'React, FastAPI, local OCR, Ollama',
    summary: 'Scan a purchase order and a delivery note. DockProof matches the lines, finds the shortage and drafts the supplier claim for you to approve. Built with a team at an AI hackathon.',
    problem: 'A restaurant orders 24 cases of tomatoes and receives 18, under a slightly different product name. Spotting that by hand is slow, so shortages go unclaimed.',
    tags: ['AI', 'Tools'],
    media: { video: '/media/dockproof.mp4', poster: '/media/dockproof-poster.webp', panel: '/media/dockproof-panel.webp' },
  },
  {
    slug: 'qwaiter',
    title: 'QWaiter',
    year: '2026',
    tools: 'Fastify, Postgres, Zod',
    summary: 'Queueing and QR ordering for restaurants. Guests join the queue or order from their phone with no account, and staff run the queue, orders and menu from a dashboard.',
    problem: 'Busy restaurants manage waiting lists and orders on paper or by shouting across the room. Guests should not need an app or an account just to wait for a table.',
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

/* Source repositories for the experiments that have a card in Selected projects. */
export const experimentRepos: Record<string, string> = {
  kiwi: 'https://github.com/Sinyedu/Hackathon/tree/main/kiwi',
  dockproof: 'https://github.com/Sinyedu/Hackathon',
  qwaiter: 'https://github.com/Sinyedu/Spisnem',
};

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

/* The hero ball only carries the projects that have a card in the Selected projects section. */
export const temariProjects = temariItems
  .filter((i) => i.img && i.name !== 'About me')
  .map((i) => ({ ...i, slug: i.href.split(/[\/#]/).filter(Boolean).pop() as string }));

export type Skill = { kind: 'Skill' | '!Skill'; title: string; glyph: string; rating: number; caption: string; jp?: boolean };

export const skills: Skill[] = [
  { kind: 'Skill', title: 'Japanese', glyph: '日本語', rating: 5, caption: 'Public-speaking champion at 17', jp: true },
  { kind: 'Skill', title: 'Bulgarian', glyph: 'БГ', rating: 5, caption: 'Native' },
  { kind: 'Skill', title: 'English', glyph: 'EN', rating: 5, caption: 'Every working day' },
  { kind: 'Skill', title: 'Polish', glyph: 'PL', rating: 3, caption: 'B1' },
  { kind: '!Skill', title: 'Danish', glyph: 'DA', rating: 2, caption: 'A2 and climbing' },
  { kind: 'Skill', title: 'Linux', glyph: '$_', rating: 4, caption: 'Arch, Fedora, Omarchy, all customised' },
  { kind: 'Skill', title: 'Explaining systems', glyph: '?!', rating: 5, caption: 'Microsoft and Cisco support taught me' },
];

/* Places on the dotted globe (ISO 3166-1 numeric codes, as in world-atlas). */
export const places = {
  lived: [{ code: '100', name: 'Bulgaria' }, { code: '208', name: 'Denmark' }],
  visited: [{ code: '392', name: 'Japan' }],
};

export const marquee = [
  ['Lachezar', 'Dimchov'],
  ['Full-stack', 'engineer'],
  ['Фулстак', 'разработчик'],
  ['フルスタック', 'エンジニア'],
  ['Inżynier', 'full-stack'],
  ['Full-stack', 'udvikler'],
];
