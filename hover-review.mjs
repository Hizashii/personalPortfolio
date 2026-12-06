import { chromium } from '@playwright/test';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});
await page.goto('http://localhost:4321/');
await page.locator('.hover-preview').hover();
for(const delay of [100,2200,1800]){await page.waitForTimeout(delay);console.log(await page.locator('.hover-preview-frames img').evaluateAll(imgs=>imgs.map(i=>({opacity:getComputedStyle(i).opacity,animation:getComputedStyle(i).animationName,duration:getComputedStyle(i).animationDuration}))));}
await page.screenshot({path:'homepage-review.png',fullPage:true});
await page.goto('http://localhost:4321/work/applyer/');await page.locator('[data-replay]').click();await page.waitForTimeout(4300);console.log('Replay:',await page.locator('[data-replay-status]').textContent());
await browser.close();
