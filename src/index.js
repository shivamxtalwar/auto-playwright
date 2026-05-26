import OpenAI from 'openai';
import * as dotenv from 'dotenv';
dotenv.config();

const openai = new OpenAI();

// strips out a bunch of garbage from the DOM so we don't blow through our OpenAI token limit
async function getSimplifiedDom(page) {
  return await page.evaluate(() => {
    const clone = document.body.cloneNode(true); // don't mutate the actual page lol
    
    // remove noisy elements that the LLM doesn't care about
    const noisyTags = ['script', 'style', 'svg', 'path', 'img', 'noscript'];
    noisyTags.forEach(tag => {
      const elements = clone.querySelectorAll(tag);
      elements.forEach(el => el.remove());
    });

    return clone.innerHTML;
  });
}

// this is the magic wrapper function
export async function autoAction(page, instruction) {
  console.log(`🤖 auto-playwright executing: "${instruction}"...`);
  
  const domHtml = await getSimplifiedDom(page);

  const prompt = `
    you are an expert playwright automation engineer.
    i'm giving you a stripped-down HTML string of the current webpage, and an instruction.
    
    instruction: "${instruction}"
    
    return ONLY a valid JSON object with two keys:
    1. "selector": the exact CSS selector to hit.
    2. "action": the action to take ('click', 'fill', 'hover').
    
    no markdown. no yapping. just JSON.
    
    HTML:
    ${domHtml.substring(0, 50000)} // truncating because huge DOMs crash the API tbh
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' }
  });

  try {
    const result = JSON.parse(response.choices[0].message.content);
    console.log(`✅ AI identified selector: ${result.selector} (Action: ${result.action})`);

    // run the actual playwright command
    if (result.action === 'click') {
      await page.click(result.selector);
    } else if (result.action === 'fill') {
      // hack: just clicking for now in the MVP. full version will type text
      await page.click(result.selector);
    } else {
      await page.hover(result.selector);
    }
    
    return true;
  } catch (error) {
    console.error('❌ auto-playwright failed. the LLM probably hallucinated a bad selector.', error);
    throw error;
  }
}
