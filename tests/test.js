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

test('Check that the agenda is a fixed copy with a note', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2030-06-15T12:00:00Z'));
	await page.goto('/agenda');
	const main = page.locator('#page-content');
	await expect(main).toContainText(
		'Diese Agenda zeigt den Stand vom 1. Januar 2027 und wird nicht mehr aktualisiert.'
	);
	await expect(
		main.locator('[data-testid="radio-item"]', { hasText: /Januar \([1-9]\d*\)/ })
	).toBeVisible();
	await expect(main.locator('article').first()).toBeVisible();
});

test('Check footer content and accessibility', async ({ page }) => {
	await page.goto('/');
	const footer = page.getByRole('contentinfo');
	await expect(footer.getByRole('heading', { name: 'Impressum' })).toBeVisible();
	await expect(footer).toContainText('© 2017–2026 Stiftung Stadt.Geschichte.Basel');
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

test('Check project notice', async ({ page, browser }) => {
	await page.goto('/');
	const notice = page.getByRole('region', { name: 'Hinweis zum Projektstatus' });
	await expect(notice).toBeVisible();
	await expect(notice).toContainText('Wir haben Basler Geschichte geschrieben.');

	const noticeScan = await new AxeBuilder({ page })
		.include('#project-notice')
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
		.analyze();
	expect(noticeScan.violations).toEqual([]);

	const landmarkScan = await new AxeBuilder({ page })
		.withRules([
			'landmark-one-main',
			'landmark-no-duplicate-banner',
			'landmark-no-duplicate-contentinfo',
			'landmark-banner-is-top-level',
			'landmark-main-is-top-level',
			'landmark-unique'
		])
		.analyze();
	expect(landmarkScan.violations).toEqual([]);

	await notice.getByRole('button', { name: 'Hinweis schliessen' }).click();
	await expect(notice).toBeHidden();
	await expect(page.locator('#page-content')).toBeFocused();

	await page.reload();
	await expect(page.locator('#project-notice')).toBeHidden();
	await page.goto('/blog');
	await expect(page.locator('#project-notice')).toBeHidden();

	const context = await browser.newContext();
	const freshPage = await context.newPage();
	await freshPage.goto(new URL('/', page.url()).href);
	await expect(freshPage.getByRole('region', { name: 'Hinweis zum Projektstatus' })).toBeVisible();
	await context.close();
});
