import { test, expect } from '@playwright/test';
import axe from 'axe-core';

describe('Accessibility WCAG 2.1 AA', () => {
  const keyPages = ['/', '/bookings', '/admin/bookings', '/stays', '/team'];

  keyPages.forEach((page) => {
    test(`has no WCAG violations on ${page}`, async ({ page }) => {
      await page.goto(page);
      await page.waitForLoadState('networkidle');

      // Run axe-core accessibility test
      const results = await axe(page).disableRules(['region'], {
        url: page.url().toString(),
      });

      // Filter for WCAG 2.1 AA violations only
      const violations = results.violations.filter(
        (v) => v.tags.includes('wcag2aa')
      );

      // Must have 0 WCAG 2.1 AA violations
      expect(violations).toHaveLength(0);
    });
  });
});