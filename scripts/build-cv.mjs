/**
 * Renders the CV HTML files in scripts/cv to PDFs in public/CV with Playwright's Chromium.
 * Edit the HTML, then run: node scripts/build-cv.mjs
 */
import { chromium } from '@playwright/test';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const builds = [
  ['scripts/cv/cv.html', 'public/CV/WorkingCV.pdf'], // designed version, linked from the site
  ['scripts/cv/cv-ats.html', 'public/CV/WorkingCV-ATS.pdf'], // plain single column for applicant tracking systems
];
for (const [src, out] of builds) {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(root, src)).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(root, out), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await page.close();
  console.log(`${out} written`);
}
await browser.close();
