import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const keyPages = ['/', '/bookings', '/stays', '/team'];

test(`has no WCAG violations on /`, async ({ page }) => {
  await page.goto('/');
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

test(`has no WCAG violations on /bookings`, async ({ page }) => {
  await page.goto('/bookings');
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

test(`has no WCAG violations on /stays`, async ({ page }) => {
  await page.goto('/stays');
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

test(`has no WCAG violations on /team`, async ({ page }) => {
  await page.goto('/team');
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