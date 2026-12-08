import { expect, test } from '@playwright/test';

test('navigates from submission form to the CFP dashboard', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Submeta sua palestra' })).toBeVisible();
  await page.getByRole('link', { name: 'Ver palestras submetidas' }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { name: 'Palestras submetidas' })).toBeVisible();
});

test('renders submitted talks in the semantic dashboard table', async ({ page }) => {
  await page.route('**/api/speakers', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 'speaker-1',
          name: 'Ada Lovelace',
          email: 'ada@example.com',
          talkTitle: 'Signals na prática',
          isGDE: true,
        },
      ]),
    });
  });

  await page.goto('/dashboard');

  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByRole('row', { name: /Ada Lovelace/ })).toContainText('Signals na prática');
  await expect(page.getByRole('row', { name: /Ada Lovelace/ })).toContainText('Sim');
});
