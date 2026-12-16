import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'fs';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Representative pages: home, volumes, blog list, an article, partners, data stories and a CMS statement
const pages = [
	'/',
	'/baende',
	'/blog',
	'/blog/radioserie-studierende-berichten-ueber-die-umnutzung-und-den-wandel-der-basler-kaserne',
	'/partner',
	'/data-stories',
	'/barrierefreiheitserklaerung'
];

for (const path of pages) {
	test(`Complete page ${path} has no axe violations`, async ({ page }) => {
		await page.goto(path);
		await page.waitForLoadState('networkidle');
		const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
		expect(results.violations).toEqual([]);
	});

	test(`Page ${path} does not scroll horizontally at 320 CSS pixels`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		await page.goto(path);
		await page.waitForLoadState('networkidle');
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow).toBeLessThanOrEqual(0);
	});
}

test('Skip link moves to the main content', async ({ page }) => {
	await page.goto('/blog');
	await page.keyboard.press('Tab');
	const skipLink = page.getByRole('link', { name: 'zum Seiteninhalt springen' });
	await expect(skipLink).toBeFocused();
	await expect(skipLink).toBeInViewport();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/#page-content$/);
});

test.describe('Mobile navigation', () => {
	test.use({ viewport: { width: 375, height: 700 } });

	test('The hidden sidebar does not take keyboard focus', async ({ page }) => {
		await page.goto('/blog');
		const focused = [];
		for (let i = 0; i < 5; i++) {
			await page.keyboard.press('Tab');
			focused.push(
				await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '')
			);
		}
		// The next stop after the header is the page content, not an invisible sidebar link
		expect(focused.slice(1)).toEqual([
			'Navigationsmenü öffnen',
			'Startseite',
			'LinkedIn',
			'Instagram'
		]);
		await page.keyboard.press('Tab');
		const inMain = await page.evaluate(() => !!document.activeElement?.closest('#page-content'));
		expect(inMain).toBe(true);
	});

	test('The drawer is a named dialog and returns the focus on Escape', async ({ page }) => {
		await page.goto('/blog');
		const opener = page.getByRole('button', { name: 'Navigationsmenü öffnen' });
		await opener.focus();
		await page.keyboard.press('Enter');
		const dialog = page.getByRole('dialog', { name: 'Menü' });
		await expect(dialog).toBeVisible();
		await expect(dialog.getByRole('link', { name: 'Startseite' })).toBeFocused();

		// Wait for the opening transition, so that axe reads the final colors
		await page.waitForTimeout(500);
		const results = await new AxeBuilder({ page })
			.include('[role="dialog"]')
			.withTags(wcagTags)
			.analyze();
		expect(results.violations).toEqual([]);

		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
		await expect(opener).toBeFocused();
	});

	test('A link in the drawer opens its page', async ({ page }) => {
		await page.goto('/blog');
		await page.getByRole('button', { name: 'Navigationsmenü öffnen' }).click();
		await page.getByRole('dialog', { name: 'Menü' }).getByRole('link', { name: 'Partner' }).click();
		await expect(page).toHaveURL(/\/partner$/);
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});
});

test('Each data story frame has the title of its story', async ({ page }) => {
	await page.goto('/data-stories/schulden-in-der-stadt', { waitUntil: 'domcontentloaded' });
	await expect(page.locator('iframe')).toHaveAttribute('title', 'Schulden in der Stadt');
});

test.describe('Partner page', () => {
	const map = JSON.parse(readFileSync('src/lib/data/map.json', 'utf8'));

	test('The selector has a name and the list repeats the map', async ({ page }) => {
		await page.goto('/partner');
		// The selector is part of the map, which loads its style from swisstopo
		await expect(
			page.getByRole('combobox', { name: 'Partner auf der Karte anzeigen' })
		).toBeVisible({ timeout: 20_000 });
		// The map and its controls use German names, as the page does
		await expect(page.locator('canvas')).toHaveAttribute(
			'aria-label',
			'Karte der Kooperationspartner'
		);
		await expect(page.getByRole('button', { name: 'Vergrössern' })).toBeVisible();

		const list = page.getByRole('region', { name: 'Liste aller Partner' });
		const items = list.getByRole('listitem');
		await expect(items).toHaveCount(map.features.length);
		await expect(items.first()).toContainText(map.features[0].properties.address);
		await expect(
			list.getByRole('link', { name: map.features[0].properties.name.trim() })
		).toHaveAttribute('href', map.features[0].properties.website);
	});

	test('A skip link leads from the map to the list', async ({ page }) => {
		await page.goto('/partner');
		const link = page.getByRole('link', { name: 'Zur Liste aller Partner springen' });
		await link.focus();
		await expect(link).toBeInViewport();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(/#partnerliste$/);
	});
});
