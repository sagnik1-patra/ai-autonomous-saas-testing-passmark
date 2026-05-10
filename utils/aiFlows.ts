import { Page } from '@playwright/test';
import OpenAI from 'openai';
import { config } from './config';

const openai = new OpenAI({
  baseURL: config.openRouterBaseUrl,
  apiKey: config.openRouterApiKey,
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "Passmark AI Testing Framework"
  }
});

export interface AIAction {
  action: 'click' | 'fill' | 'goto' | 'hover' | 'press' | 'wait' | 'done';
  elementIndex?: number;
  value?: string;
  url?: string;
  key?: string;
  timeMs?: number;
}

export interface Step {
  description: string;
}

export interface RunStepsOptions {
  page: Page;
  userFlow: string;
  steps: Step[];
}

export async function extractDOM(page: Page) {
  return await page.evaluate(() => {
    const interactiveElements = document.querySelectorAll('button, a, input, select, textarea, [role="button"], [role="link"], [role="menuitem"], [role="tab"]');
    let index = 0;
    const domElements: { index: number; description: string }[] = [];
    
    // Also include text nodes that might be clickable but don't have proper tags
    // For simplicity we just use standard interactive elements
    
    interactiveElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        el.setAttribute('data-ai-id', index.toString());
        const tagName = el.tagName.toLowerCase();
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);
        const placeholder = el.getAttribute('placeholder') || '';
        const ariaLabel = el.getAttribute('aria-label') || '';
        const type = el.getAttribute('type') || '';
        const href = el.getAttribute('href') || '';
        
        let desc = `<${tagName}`;
        if (type) desc += ` type="${type}"`;
        if (placeholder) desc += ` placeholder="${placeholder}"`;
        if (ariaLabel) desc += ` aria-label="${ariaLabel}"`;
        if (href) desc += ` href="${href}"`;
        desc += `>`;
        if (text) desc += text + `</${tagName}>`;
        
        domElements.push({ index, description: desc });
        index++;
      }
    });
    return domElements;
  });
}

export async function askAIToDetermineAction(
  userFlow: string,
  step: string,
  domElements: { index: number; description: string }[],
  url: string
): Promise<AIAction> {
  const domContext = domElements.map(e => `[${e.index}] ${e.description}`).join('\n');
  
  const prompt = `
You are an AI web testing agent.
Current URL: ${url}
Goal of the test: ${userFlow}
Current Step to execute: "${step}"

Interactive Elements on Page:
${domContext}

Based on the current step, what action should be taken? 
Respond with ONLY a valid JSON object matching this schema:
{
  "action": "click" | "fill" | "goto" | "hover" | "press" | "wait" | "done",
  "elementIndex": number, // Optional, the index of the element to interact with
  "value": string, // Optional, text to fill if action is "fill"
  "url": string, // Optional, url to goto if action is "goto"
  "key": string, // Optional, key to press if action is "press" (e.g. "Enter")
  "timeMs": number // Optional, time to wait if action is "wait"
}
`;

  const response = await openai.chat.completions.create({
    model: config.aiModel,
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: "json_object" }
  });

  const responseContent = response.choices[0]?.message?.content || '{}';
  try {
    return JSON.parse(responseContent) as AIAction;
  } catch (error) {
    throw new Error(`Failed to parse AI response: ${responseContent}`);
  }
}

export async function executeAIAction(page: Page, action: AIAction) {
  if (action.action === 'goto' && action.url) {
    await page.goto(action.url);
    await page.waitForLoadState('networkidle');
  } else if (action.action === 'wait' && action.timeMs) {
    await page.waitForTimeout(action.timeMs);
  } else if (action.action === 'press' && action.key) {
    await page.keyboard.press(action.key);
  } else if (action.action === 'done') {
    // Do nothing
  } else if (action.elementIndex !== undefined) {
    const selector = `[data-ai-id="${action.elementIndex}"]`;
    await page.waitForSelector(selector, { timeout: 5000 });
    
    // Ensure element is actionable
    const element = page.locator(selector);
    
    if (action.action === 'click') {
      await element.scrollIntoViewIfNeeded();
      await element.click();
    } else if (action.action === 'fill' && action.value !== undefined) {
      await element.scrollIntoViewIfNeeded();
      await element.fill(action.value);
    } else if (action.action === 'hover') {
      await element.scrollIntoViewIfNeeded();
      await element.hover();
    }
    
    // Small wait after interaction to allow UI to update
    await page.waitForTimeout(500);
  } else {
    throw new Error(`Invalid action or missing elementIndex: ${JSON.stringify(action)}`);
  }
}

export async function runSteps({ page, userFlow, steps }: RunStepsOptions) {
  console.log(`\n🤖 Starting AI Flow: "${userFlow}"`);
  
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    console.log(`  ➤ Step ${i+1}/${steps.length}: ${step.description}`);
    
    // Allow any previous navigations or animations to settle
    await page.waitForLoadState('domcontentloaded');
    
    const domElements = await extractDOM(page);
    const currentUrl = page.url();
    
    const action = await askAIToDetermineAction(userFlow, step.description, domElements, currentUrl);
    console.log(`    ↳ AI decided: ${JSON.stringify(action)}`);
    
    await executeAIAction(page, action);
  }
}
