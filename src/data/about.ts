/**
 * Copy for /about. Everything here is drawn from facts already on the site and the CV.
 * Edit freely: the page layout reads only from this file.
 */

export const intro = {
  headline: ['I like building systems', 'that hold up, and explaining', 'how they work.'],
  where: 'Based in Esbjerg, Denmark · Copenhagen from January 2027',
  columns: [
    'I started in technical support at Cisco and Microsoft: diagnosing enterprise environments, documenting what I found and explaining it to customers. Then I moved into development, first at Visma Creditro and now at Weblager.',
    "I'm finishing a Professional Bachelor's in Web Development in January 2027, after an AP degree in multimedia design. On this page: where I learned what I know, the languages I work in, and answers to the questions people usually ask first.",
  ],
};

/** "Where I learned it" carousel. Kanji are a visual pun on each place, not a translation of its name. */
export const learned = [
  { org: 'Weblager', role: 'Full-stack web developer', kanji: '倉', gloss: 'kura · warehouse (lager)', detail: 'Angular and TypeScript on a large application: complex search and filtering, permissions, role-based access, clearance and archive access. State synchronisation, forms, data mapping, and tracing behaviour across the interface and the API.' },
  { org: 'Visma Creditro', role: 'Full-stack developer', kanji: '信', gloss: 'shin · trust, credit', detail: 'NestJS, Go, Vue and Node.js across a microservice product. Redis caching, OCR and document extraction, internal metrics and observability, localisation, and debugging behaviour between services.' },
  { org: 'Microsoft', role: 'Technical support', kanji: '雲', gloss: 'kumo · cloud', detail: 'Enterprise Microsoft 365 environments: Exchange Online, Azure, Commerce, licensing, SharePoint and OneDrive. Diagnosing systems through PowerShell and CMD, documenting findings, and explaining technical problems to customers.' },
  { org: 'Cisco', role: 'Technical support', kanji: '網', gloss: 'ami · net, network', detail: 'Hardware, account and network troubleshooting in Bulgaria. Customer-facing diagnosis, case documentation, and escalation to networking teams.' },
  { org: 'School', role: 'Web development · multimedia design', kanji: '学', gloss: 'manabu · to learn', detail: "Professional Bachelor's in Web Development, finishing January 2027, taught in English. Before that, an AP degree in multimedia design." },
];

/** [Languages] — typed out line by line. `level` is highlighted in seal red. */
export const languages = [
  { name: 'Bulgarian', level: 'Native', note: '.' },
  { name: 'English', level: 'Fluent', note: ', I work in it every day.' },
  { name: 'Polish', level: 'Fluent', note: '.' },
  { name: 'Japanese', level: 'Fluent', note: ', studied formally and used in Japan. I won an international public-speaking competition in it at 17.' },
  { name: 'Danish', level: 'A2', note: ' and climbing.' },
];
export const languagesOutro = "Right now I'm finishing my degree, learning Danish and getting ready to move to Copenhagen.";

/** Japanese details hidden around this site. */
export const marks = [
  { kanji: '日差し', reading: 'Hizashi', title: 'Hizashi means sunlight.', body: "日差し is Japanese for sunlight. It's the name I use online, and the seal at the top of every page." },
  { kanji: '手毬', reading: 'Temari', title: 'The ball on the homepage is a temari.', body: 'Temari are thread balls stitched in geometric patterns. The one on the homepage is drawn the same way: a frame of great circles first, then the stitches, then a red obi thread.' },
  { kanji: '碁盤', reading: 'Goban', title: 'The Lab is laid out on a go board.', body: 'Nineteen lines by nineteen. The nine pieces sit on the nine star points, and the centre point, tengen, holds number 01. You can play on the empty points.' },
  { kanji: '判子', reading: 'Hanko', title: 'Seals, not signatures.', body: 'In Japan a hanko seal often does the job a signature does here. The hanko maker in the Lab turns your initials into one you can copy as SVG.' },
];

export const terminal = [
  { cmd: 'whoami', out: 'lachezar  # hizashi online' },
  { cmd: 'cat ~/languages', out: 'bulgarian  english  polish  japanese  danish(a2)' },
  { cmd: 'ls ~/stack', out: 'typescript  angular  vue  react  astro  nestjs  fastify  go  python  postgres  redis  docker' },
  { cmd: 'uname -o', out: 'GNU/Linux  # arch, fedora, omarchy. all customised' },
];

export const faq = [
  { q: 'What kind of work do you do?', a: 'Full-stack web platforms, internal tools and integrations, from the database to the interface. I also help teams understand a system before they change it.' },
  { q: 'Which stack do you use?', a: 'TypeScript across the stack: Angular, Vue, React and Astro on the front; Node.js, NestJS, Fastify and Go behind them; PostgreSQL and Redis for data; Docker and Linux to run it.' },
  { q: 'Can you work in an existing codebase?', a: "Most of my work has been inside large existing systems: Weblager's Angular application and Visma Creditro's microservices. Reading code someone else wrote is a big part of the job." },
  { q: 'Where are you based?', a: 'Esbjerg, Denmark. I move to Copenhagen in January 2027.' },
  { q: 'Do you work in Danish?', a: 'I work in English. My Danish is around A2 and improving. I also speak Bulgarian, Polish and Japanese.' },
  { q: 'How do I reach you?', a: 'Use the contact form or email me directly. LinkedIn and GitHub are linked at the bottom of every page.' },
];
