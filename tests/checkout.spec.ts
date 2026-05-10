import { test } from '@playwright/test';
import { runWithSelfHealing } from '../utils/selfHealing';
import { expectAI } from '../utils/aiAssertions';

test.describe('Checkout Flow', () => {
  test('User can add a product to cart', async ({ page }) => {
    // Note: this test will use AI to autonomously find a product, click it, and add it to cart.
    await runWithSelfHealing({
      page,
      testName: 'Add Product to Cart',
      userFlow: 'User explores products and adds one to the shopping cart',
      steps: [
        { description: 'Navigate to https://demo.vercel.store/' },
        { description: 'Click on any available product to view its details' },
        { description: 'Click the "Add To Cart" button' }
      ]
    });
    
    await expectAI(page, 'The shopping cart is visible and contains at least 1 item');
  });
});
