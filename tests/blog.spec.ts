import { test } from '@playwright/test';
import { runWithSelfHealing } from '../utils/selfHealing';
import { expectAI } from '../utils/aiAssertions';

test.describe('Blog / Content', () => {
  test('User can explore site content', async ({ page }) => {
    await runWithSelfHealing({
      page,
      testName: 'Explore Content',
      userFlow: 'User explores content or categories on the site',
      steps: [
        { description: 'Navigate to https://demo.vercel.store/' },
        { description: 'Click on one of the category links (e.g., Shirts, Stickers)' }
      ]
    });
    
    await expectAI(page, 'The page shows products filtered by the selected category');
  });
});
