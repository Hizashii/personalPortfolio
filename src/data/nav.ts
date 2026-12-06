/** Main navigation and the names the page transition shows for each route. */
export const navLinks = [
  { href: '/#work', label: 'Work', match: '/work/' },
  { href: '/lab/', label: 'Lab', match: '/lab/' },
  { href: '/about/', label: 'About', match: '/about/' },
  { href: '/extra/', label: 'Extra', match: '/extra/' },
];

export const routeNames: { test: (path: string) => boolean; name: string; jp: string }[] = [
  { test: (p) => p === '/' || p === '', name: 'Home', jp: '家' },
  { test: (p) => p.startsWith('/work/'), name: 'Work', jp: '仕事' },
  { test: (p) => p.startsWith('/lab'), name: 'Lab', jp: '実験' },
  { test: (p) => p.startsWith('/about'), name: 'About', jp: '自己' },
  { test: (p) => p.startsWith('/extra'), name: 'Extra', jp: '余白' },
  { test: (p) => p.startsWith('/styleguide'), name: 'Style', jp: '様式' },
];

export function routeName(path: string) {
  return routeNames.find((r) => r.test(path)) ?? { name: 'Page', jp: '頁' };
}
