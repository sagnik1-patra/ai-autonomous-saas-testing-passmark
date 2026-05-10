# 🚀 Passmark: AI-Native Autonomous SaaS Testing Framework

![Passmark Banner](https://via.placeholder.com/1200x400/1e1e1e/ffffff?text=Passmark%20-%20AI%20Autonomous%20Testing)

**"What happens when AI replaces selectors and page objects in E2E testing?"**

Passmark is a next-generation, AI-native End-to-End (E2E) testing framework built on top of **Playwright**, **TypeScript**, and **OpenRouter**. Instead of writing brittle CSS or XPath selectors, tests are written in natural language describing user intent. The AI automatically understands the DOM, executes the necessary actions, asserts visually/semantically, and self-heals when UI changes occur.

## ✨ Features

- 🧠 **AI-Native Testing**: Write test steps in plain English (e.g., `Click the "Add to Cart" button`). No selectors needed.
- 🔄 **Self-Healing AI**: If an action fails due to a UI layout change, the AI automatically re-evaluates the page and tries an alternative path without failing the test suite.
- 🎯 **Intent-Driven Assertions**: Validate page states semantically (`expectAI(page, "The shopping cart is visible and contains 1 item")`).
- 📸 **Automated Screenshot Capture**: Captures timestamped screenshots on failure automatically.
- 📊 **Markdown Reporting**: Generates beautiful, readable markdown reports detailing AI reasoning, execution times, and screenshots.
- 🌐 **Multi-Browser Support**: Runs flawlessly on Chromium, Firefox, and WebKit.
- ⚡ **CI/CD Ready**: Pre-configured GitHub Actions workflow for continuous testing.

## 🏗️ Architecture Overview

The framework acts as an intelligent layer over Playwright:
1. **DOM Extraction**: Extracts an actionable, lightweight representation of interactive elements.
2. **AI Action Engine (`utils/aiFlows.ts`)**: Sends the goal, current step, and DOM to an LLM via OpenRouter. The LLM returns a structured JSON command (`click`, `fill`, `goto`, etc.).
3. **Execution & Healing (`utils/selfHealing.ts`)**: Playwright executes the JSON command. If it fails, the error is fed back to the LLM to deduce a recovery action.

## 🛠️ Installation Guide

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/ai-autonomous-saas-testing-passmark.git
   cd ai-autonomous-saas-testing-passmark
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   npx playwright install --with-deps
   ```

3. **Configure Environment:**
   Rename `.env.example` to `.env` and add your [OpenRouter](https://openrouter.ai/) API key.
   ```env
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   AI_MODEL=google/gemini-1.5-pro # Or anthropic/claude-3.5-sonnet
   ```

## 📝 Example AI Flow

Tests are incredibly readable and highly resistant to UI changes:

```typescript
import { test } from '@playwright/test';
import { runWithSelfHealing } from '../utils/selfHealing';
import { expectAI } from '../utils/aiAssertions';

test('User can checkout successfully', async ({ page }) => {
  await runWithSelfHealing({
    page,
    testName: 'Checkout Flow',
    userFlow: 'User explores products and proceeds to checkout',
    steps: [
      { description: 'Navigate to https://demo.vercel.store/' },
      { description: 'Search for "shoes"' },
      { description: 'Open the first shoe product' },
      { description: 'Add it to the cart' }
    ]
  });
  
  await expectAI(page, 'The cart sidebar is open and shows the selected shoe');
});
```

## 🔄 CI/CD Integration

The repository includes a `.github/workflows/playwright.yml` file to automatically run tests on every push and PR.

- The workflow installs dependencies.
- Runs the test suite across browsers.
- Uploads HTML reports, Markdown reports, and screenshots as build artifacts.

*Note: Ensure you add `OPENROUTER_API_KEY` to your GitHub Repository Secrets.*

## 💡 Why AI-Native Testing Matters

Modern SaaS applications iterate rapidly. Traditional E2E testing using static selectors (like `.btn-primary` or `[data-test-id="login"]`) creates massive technical debt. QA engineers spend hours maintaining tests rather than expanding coverage. 

By replacing selectors with **semantic UI understanding**, we enable autonomous browser testing that adapts to changes just like a human tester would. Welcome to the future of QA automation.

## 🚀 Future Roadmap

- [ ] Implement Redis Caching for successful AI actions to drastically reduce LLM costs.
- [ ] Add visual regression testing using Vision LLMs.
- [ ] Support for dynamic waiting based on network traffic heuristics.
- [ ] Integration with Jira/Linear for automatic bug reporting.

---

*Built with ❤️ for modern SaaS Engineering.*
