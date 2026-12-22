import { expect, test } from '@playwright/test';

test('home page shows the name and the projects', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('John Can Aygin');
	await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
});

test('a project opens on its own page', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'Taskuni', exact: true }).click();
	await expect(page).toHaveURL(/\/posts\/Taskuni$/);
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Taskuni');
	await expect(page.getByRole('link', { name: /Visit/ })).toHaveAttribute(
		'href',
		'https://taskuni.com'
	);
});

test('an unknown post is a 404', async ({ page }) => {
	const response = await page.goto('/posts/no-such-post');
	expect(response?.status()).toBe(404);
});

test("an app's page lists its updates, newest open", async ({ page }) => {
	await page.goto('/posts/WowUpNight');
	const updates = page.getByRole('region', { name: 'Updates' });
	await expect(updates.locator('details').first()).toHaveAttribute('open', '');
	await expect(updates.locator('details[open]')).toHaveCount(1);
	await page.getByRole('link', { name: /^Updated/ }).click();
	await expect(page).toHaveURL(/#updates$/);
});
