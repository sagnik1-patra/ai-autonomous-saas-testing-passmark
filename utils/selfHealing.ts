import { Page } from '@playwright/test';
import { runSteps, Step, extractDOM, askAIToDetermineAction, executeAIAction } from './aiFlows';
import { ScreenshotManager } from './screenshotManager';
import { ReportGenerator } from './reportGenerator';

export async function runWithSelfHealing({ page, userFlow, steps, testName }: { page: Page, userFlow: string, steps: Step[], testName: string }) {
  const reportSteps = [];
  let testStatus: 'passed' | 'failed' = 'passed';

  console.log(`\n🛡️ Starting Self-Healing Flow: "${userFlow}"`);

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    console.log(`  ➤ Step ${i + 1}/${steps.length}: ${step.description}`);
    
    const startTime = Date.now();
    let stepStatus: 'passed' | 'failed' = 'passed';
    let errorMsg = '';
    let aiReasoning = '';
    let screenshotPath;

    try {
      await page.waitForLoadState('domcontentloaded');
      const domElements = await extractDOM(page);
      const currentUrl = page.url();

      let action = await askAIToDetermineAction(userFlow, step.description, domElements, currentUrl);
      aiReasoning = `Initial attempt: ${JSON.stringify(action)}`;
      console.log(`    ↳ Initial AI Action: ${JSON.stringify(action)}`);

      try {
        await executeAIAction(page, action);
      } catch (executionError: any) {
        console.warn(`    ⚠️ Execution failed: ${executionError.message}`);
        console.log(`    🔄 Triggering Self-Healing...`);
        
        // Healing logic: Re-evaluate DOM and ask AI to try again with error context
        const newDomElements = await extractDOM(page);
        action = await askAIToDetermineAction(userFlow, `The previous attempt failed. Try an alternative way to accomplish this step: "${step.description}"`, newDomElements, currentUrl);
        aiReasoning += ` | Self-healing retry: ${JSON.stringify(action)}`;
        console.log(`    ↳ Healing AI Action: ${JSON.stringify(action)}`);
        
        await executeAIAction(page, action);
        console.log(`    ✅ Self-healing successful!`);
      }

    } catch (error: any) {
      console.error(`    ❌ Step failed completely: ${error.message}`);
      stepStatus = 'failed';
      testStatus = 'failed';
      errorMsg = error.message;
      screenshotPath = await ScreenshotManager.capture(page, `failed_step_${i+1}`);
      
      // Stop execution of further steps on fatal failure
      reportSteps.push({
        step: step.description,
        status: stepStatus,
        durationMs: Date.now() - startTime,
        aiReasoning,
        error: errorMsg,
        screenshotPath
      });
      break; 
    }

    reportSteps.push({
      step: step.description,
      status: stepStatus,
      durationMs: Date.now() - startTime,
      aiReasoning
    });
  }

  ReportGenerator.addTestReport({
    testName,
    status: testStatus,
    steps: reportSteps
  });

  if (testStatus === 'failed') {
    throw new Error(`Test flow "${userFlow}" failed.`);
  }
}
