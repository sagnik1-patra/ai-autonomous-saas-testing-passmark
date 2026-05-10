import { test } from '@playwright/test';
import { runWithSelfHealing } from '../utils/selfHealing';
import { expectAI } from '../utils/aiAssertions';

test.describe('Self-Healing AI', () => {
  test('AI recovers from a vague step instruction', async ({ page }) => {
    await runWithSelfHealing({
      page,
      testName: 'Self-Healing Retry',
      userFlow: 'Test the AI healing mechanism by giving a vague instruction',
      steps: [
        { description: 'Navigate to https://demo.vercel.store/' },
        { description: 'Click on something that looks like terms of service or privacy policy. If it is not there, click any footer link.' } 
      ]
    });
    
    await expectAI(page, 'The page has loaded without errors and we navigated somewhere else');
  });
});
