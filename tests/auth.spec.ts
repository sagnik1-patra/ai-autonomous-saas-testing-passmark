import { test } from '@playwright/test';
import { runWithSelfHealing } from '../utils/selfHealing';
import { expectAI } from '../utils/aiAssertions';

test.describe('Auth and Navigation', () => {
  test('User can navigate and view about page', async ({ page }) => {
    await runWithSelfHealing({
      page,
      testName: 'User views about page',
      userFlow: 'Navigation and reading about page content',
      steps: [
        { description: 'Navigate to https://demo.vercel.store/' },
        { description: 'Click on the "About" link in the navigation menu or footer' }
      ]
    });
    
    await expectAI(page, 'The page displays information about the company or store, containing an About section');
  });
});
