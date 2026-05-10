import { Page } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

export class ScreenshotManager {
  private static screenshotsDir = path.resolve(process.cwd(), 'screenshots');

  /**
   * Captures a screenshot of the current page state, usually on failure.
   * @param page Playwright Page object
   * @param name Descriptive name for the screenshot
   * @returns The file path of the saved screenshot
   */
  static async capture(page: Page, name: string): Promise<string> {
    if (!fs.existsSync(this.screenshotsDir)) {
      fs.mkdirSync(this.screenshotsDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${safeName}_${timestamp}.png`;
    const filePath = path.join(this.screenshotsDir, filename);

    await page.screenshot({ path: filePath, fullPage: true });
    
    return filePath;
  }
}
