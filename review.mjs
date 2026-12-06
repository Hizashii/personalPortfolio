import { chromium } from '@playwright/test';
const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const page = await browser.newPage();
for (const width of [320,390,768,1024,1440]) {
 await page.setViewportSize({width,height:900});
 for(const path of ['/','/work/applyer/']) {
  await page.goto('http://localhost:4321'+path);
  await page.waitForTimeout(300);
  console.log(width,path,await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,title:document.title})));
 }
}
await page.screenshot({path:'portfolio-review.png',fullPage:true});
await browser.close();
