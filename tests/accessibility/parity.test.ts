import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const keyPages = ['/', '/bookings', '/stays', '/team'];

test.describe('Accessibility WCAG 2.1 AA', () => {
  keyPages.forEach((pagePath) => {
    test(`has no WCAG violations on ${pagePath}`, async ({ page }) => {
      await page.goto(pagePath);
      await page.waitForLoadState('networkidle');

      // Run axe-core accessibility test
      const accessibilityScanResults = await new AxeBuilder({ page })
        .disableRules(['region'])
        .analyze();

      // Filter for WCAG 2.1 AA violations only
      const wcagViolations = accessibilityScanResults.violations.filter(
        (v) => v.tags.includes('wcag2aa') || v.tags.includes('wcag2a')
      );

      // Must have 0 WCAG 2.1 AA violations
      expect(wcagViolations).toHaveLength(0);
    });
  });
});