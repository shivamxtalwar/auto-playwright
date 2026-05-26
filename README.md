# auto-playwright 🎭🤖

stop writing fragile E2E tests man. auto-playwright is an open-source wrapper for playwright that lets you interact with the DOM using english instead of CSS.

### the problem
playwright and cypress tests are notorious for breaking. a frontend dev changes `<button class="btn-primary">` to `<button class="btn-blue">` and suddenly your entire CI/CD pipeline explodes. it's stupid.

### the solution
instead of writing brittle CSS selectors, you write human instructions. if the UI changes, the AI analyzes the DOM at runtime and instantly figures out the new selector, "self-healing" your test without failing the build.

### usage

```javascript
import { chromium } from 'playwright';
import { autoAction } from 'auto-playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://news.ycombinator.com');

  // instead of passing a brittle selector like:
  // await page.click('table > tbody > tr:nth-child(1) > td.title > a')
  
  // just do this:
  await autoAction(page, 'click the login button in the top right corner');
  
  await browser.close();
})();
```

### how it works
auto-playwright intercepts your command, strips all the noise (SVGs, scripts, styles) out of the current DOM to save on tokens, and feeds it to OpenAI. the LLM returns the exact CSS selector needed to execute the action, and then playwright clicks it.

### features
- **self-healing:** never update a broken test selector again tbh.
- **fast af:** stripping the DOM keeps token usage incredibly low and responses sub-second.

mit license.
