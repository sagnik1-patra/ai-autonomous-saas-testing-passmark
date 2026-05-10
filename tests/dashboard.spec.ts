import { test } from '@playwright/test';
import { runWithSelfHealing } from '../utils/selfHealing';
import { expectAI } from '../utils/aiAssertions';

test.describe('Dashboard / Search', () => {
  test('User can search for items from dashboard', async ({ page }) => {
    await runWithSelfHealing({
      page,
      testName: 'Search Functionality',
      userFlow: 'User uses the search bar to find shoes',
      steps: [
        { description: 'Navigate to https://demo.vercel.store/' },
        { description: 'Click on the search input field' },
        { description: 'Type "shoes" into the search bar and press Enter' }
      ]
    });
    
    await expectAI(page, 'The page displays search results related to shoes or indicates no products found');
  });
});
