import * as fs from 'fs';
import * as path from 'path';

interface TestStepLog {
  step: string;
  status: 'passed' | 'failed';
  durationMs?: number;
  screenshotPath?: string;
  aiReasoning?: string;
  error?: string;
}

interface TestReport {
  testName: string;
  status: 'passed' | 'failed';
  steps: TestStepLog[];
}

export class ReportGenerator {
  private static reportsDir = path.resolve(process.cwd(), 'reports');
  private static tempDir = path.resolve(process.cwd(), 'reports/.temp');

  static addTestReport(report: TestReport) {
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
    const safeName = report.testName.replace(/[^a-z0-9]/gi, '_');
    const filename = `${safeName}_${Date.now()}.json`;
    fs.writeFileSync(path.join(this.tempDir, filename), JSON.stringify(report, null, 2));
  }

  static generateMarkdownReport() {
    if (!fs.existsSync(this.reportsDir)) {
      fs.mkdirSync(this.reportsDir, { recursive: true });
    }
    
    if (!fs.existsSync(this.tempDir)) return;

    const reports: TestReport[] = [];
    const files = fs.readdirSync(this.tempDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const data = fs.readFileSync(path.join(this.tempDir, file), 'utf-8');
      reports.push(JSON.parse(data));
    }

    if (reports.length === 0) return;

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `test_run_report_${timestamp}.md`;
    const filePath = path.join(this.reportsDir, filename);

    let markdown = `# AI Autonomous Test Report\n\n`;
    markdown += `**Date:** ${new Date().toLocaleString()}\n\n`;

    const passedTests = reports.filter(r => r.status === 'passed').length;
    const failedTests = reports.filter(r => r.status === 'failed').length;

    markdown += `## Summary\n`;
    markdown += `- **Total Tests:** ${reports.length}\n`;
    markdown += `- **Passed:** ✅ ${passedTests}\n`;
    markdown += `- **Failed:** ❌ ${failedTests}\n\n`;

    markdown += `## Test Details\n\n`;

    for (const report of reports) {
      markdown += `### ${report.status === 'passed' ? '✅' : '❌'} ${report.testName}\n\n`;
      markdown += `| Status | Step | Duration | Details |\n`;
      markdown += `|---|---|---|---|\n`;

      for (const step of report.steps) {
        const statusIcon = step.status === 'passed' ? '✅' : '❌';
        const duration = step.durationMs ? `${step.durationMs}ms` : '-';
        
        let details = '';
        if (step.aiReasoning) details += `*Reasoning:* ${step.aiReasoning} `;
        if (step.error) details += `*Error:* ${step.error} `;
        if (step.screenshotPath) {
          const relPath = path.relative(this.reportsDir, step.screenshotPath);
          details += `[Screenshot](${relPath})`;
        }

        markdown += `| ${statusIcon} | ${step.step} | ${duration} | ${details.trim() || '-'} |\n`;
      }
      markdown += `\n`;
    }

    fs.writeFileSync(filePath, markdown, 'utf-8');
    console.log(`\n📄 Markdown report generated: ${filePath}`);
    
    // Cleanup temp files
    for (const file of files) {
      try { fs.unlinkSync(path.join(this.tempDir, file)); } catch (e) {}
    }
  }
}
