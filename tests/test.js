import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readdirSync } from 'fs';

let pages = [];

try {
	pages = readdirSync('src/pages').filter(
		(file) => file.endsWith('.md') && file !== 'startseite.md'
	);
} catch (error) {
	console.error('Failed to read directory:', error);
}

pages.forEach((page) => {
	const pageName = page.replace('.md', '');
	test(`Check ${pageName}`, async ({ page }) => {
		await page.goto(`/${pageName}`);
	});
});

test('Check navigation menu items', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('nav >> text=Startseite')).toBeVisible();
	await expect(page.locator('nav >> text=Agenda')).toBeVisible();
	await expect(page.locator('nav >> text=Bände')).toBeVisible();
	await expect(page.locator('nav >> text=Blog')).toBeVisible();
	await expect(page.locator('nav >> text=Partner')).toBeVisible();
	await expect(page.locator('nav >> text=Projekt')).toBeVisible();
	await expect(page.locator('nav >> text=Über uns')).toBeVisible();
});

test('Check footer content and accessibility', async ({ page }) => {
	await page.goto('/');
	const footer = page.getByRole('contentinfo');
	await expect(footer.getByRole('heading', { name: 'Impressum' })).toBeVisible();
	await expect(footer).toContainText('© 2017–2026 Stiftung Stadt.Geschichte.Basel');
	await expect(footer).toContainText('endet am 31. Dezember 2026');
	await expect(footer.locator('address')).toContainText('info@stadtgeschichtebasel.ch');

	const nav = footer.getByRole('navigation', { name: 'Fusszeile' });
	await expect(nav.getByRole('listitem')).toHaveCount(5);
	await expect(nav.getByRole('link', { name: 'Forschung (öffnet in neuem Tab)' })).toBeVisible();
	await expect(nav.getByRole('link', { name: 'Open Access (öffnet in neuem Tab)' })).toBeVisible();

	const results = await new AxeBuilder({ page })
		.include('#page-footer')
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
		.analyze();
	expect(results.violations).toEqual([]);
});
