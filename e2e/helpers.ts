import type { Page, TestInfo } from '@playwright/test';

export const ROUTES = [
  '',
  'how-encryption-works',
  'types-and-uses',
  'public-and-private-keys',
  'rsa-key-sizes',
  'certificates',
  'tls',
  'post-quantum',
  'ml-dsa',
  'practices',
  'demos',
  'about',
];

export const isMobileProject = (testInfo: TestInfo) => testInfo.project.name.startsWith('mobile');

/** Opens the phone menu when the page is showing it as a menu. */
export async function openMenuIfNeeded(page: Page) {
  const button = page.getByRole('button', { name: /^(Menu|Close menu)$/ });
  if ((await button.isVisible()) && (await button.getAttribute('aria-expanded')) === 'false') {
    await button.click();
  }
}
