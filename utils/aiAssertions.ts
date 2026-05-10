import { Page, expect } from '@playwright/test';
import OpenAI from 'openai';
import { config } from './config';
import { extractDOM } from './aiFlows';

const openai = new OpenAI({
  baseURL: config.openRouterBaseUrl,
  apiKey: config.openRouterApiKey,
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "Passmark AI Testing Framework"
  }
});

/**
 * Intelligent assertions using the AI to evaluate the DOM state
 * rather than hardcoded assertions.
 */
export async function expectAI(page: Page, assertionDescription: string) {
  console.log(`  👁️ Asserting: "${assertionDescription}"`);
  
  await page.waitForLoadState('networkidle');
  const domElements = await extractDOM(page);
  const currentUrl = page.url();
  const pageTitle = await page.title();
  
  const domContext = domElements.map(e => `[${e.index}] ${e.description}`).join('\n');
  
  const prompt = `
You are an AI QA agent verifying a test assertion.
Current URL: ${currentUrl}
Page Title: ${pageTitle}

Assertion: "${assertionDescription}"

Interactive Elements on Page:
${domContext}

Based on the elements present on the page and the URL, evaluate if the assertion is TRUE or FALSE.
Respond with ONLY a valid JSON object matching this schema:
{
  "passed": boolean,
  "reasoning": string // Briefly explain why you marked it true or false
}
`;

  const response = await openai.chat.completions.create({
    model: config.aiModel,
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: "json_object" }
  });

  const responseContent = response.choices[0]?.message?.content || '{}';
  let result;
  try {
    result = JSON.parse(responseContent);
  } catch (error) {
    throw new Error(`Failed to parse AI assertion response: ${responseContent}`);
  }

  console.log(`    ↳ Assertion Result: ${result.passed ? '✅ Passed' : '❌ Failed'} - ${result.reasoning}`);

  expect(result.passed, `AI Assertion Failed: ${assertionDescription}. Reasoning: ${result.reasoning}`).toBe(true);
}
