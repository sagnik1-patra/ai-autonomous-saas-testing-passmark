import { ReportGenerator } from './reportGenerator';

async function globalTeardown() {
  console.log('Generating final markdown report...');
  ReportGenerator.generateMarkdownReport();
}

export default globalTeardown;
