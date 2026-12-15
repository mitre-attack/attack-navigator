import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { matrixSDO, TA0000, T0001, T0003 } from '../src/tests/utils/mock-data';
import { mockAttackData } from './mock-attack-data';

test('create, score, rename, and export an Enterprise layer', { tag: '@smoke' }, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));

    // Reuse existing synthetic STIX fixtures; only data responses are replaced.
    await mockAttackData(page, [matrixSDO, TA0000, { ...T0001, name: 'Smoke technique' }, { ...T0003, name: 'Untouched technique' }]);

    await page.goto('./');
    await page.getByText('Create New Layer', { exact: true }).click();
    await page.getByRole('button', { name: 'Enterprise', exact: true }).click();
    await expect(page.locator('technique-cell')).toHaveCount(2);
    await page.locator('technique-cell').getByText('Smoke technique', { exact: true }).click();

    await page.getByText('Technique Controls', { exact: true }).click();
    await page.locator('span[alt="score"]').click();
    await page.getByLabel('score', { exact: true }).fill('1');

    await page.getByText('Layer Controls', { exact: true }).click();
    await page.locator('span[alt="layer information"]').click();
    await page.getByLabel('Name', { exact: true }).fill('Smoke layer');
    await expect(page.locator('.tab-title.active')).toContainText('Smoke layer');

    await page.locator('span[alt="export"]').click();
    const downloadPromise = page.waitForEvent('download');
    await page.locator('span[alt="save layer"]').filter({ hasText: /^code$/ }).click();
    const download = await downloadPromise;
    const file = testInfo.outputPath('layer.json');
    await download.saveAs(file);
    const layer = JSON.parse(await readFile(file, 'utf8'));
    expect(layer).toMatchObject({
        name: 'Smoke layer',
        domain: 'enterprise-attack',
        versions: { attack: '13', layer: '4.5', navigator: expect.any(String) },
    });
    expect(layer.techniques).toHaveLength(1);
    expect(layer.techniques[0]).toMatchObject({ techniqueID: 'T0001', tactic: 'tactic-name', score: 1 });
    expect(errors).toEqual([]);
});

test('identify, apply, and clear a technique background color by keyboard', async ({ page }) => {
    await mockAttackData(page, [matrixSDO, TA0000, { ...T0001, name: 'Example technique' }]);
    await page.goto('./');
    await page.getByText('Create New Layer', { exact: true }).click();
    await page.getByRole('button', { name: 'Enterprise', exact: true }).click();
    await page.getByText('Technique Controls', { exact: true }).click();

    const picker = page.getByRole('button', { name: 'background color', exact: true });
    await expect(picker).toBeDisabled();
    const cell = page.locator('technique-cell .technique-cell').filter({ hasText: 'Example technique' });
    await cell.getByText('Example technique', { exact: true }).click();
    // Move off the technique so its hover highlight doesn't mask the assigned color.
    await picker.hover();
    await picker.press('Enter');
    await expect(picker).toHaveAttribute('aria-expanded', 'true');

    const palette = page.getByRole('group', { name: 'Background colors' });
    await expect(palette.getByText('Red', { exact: true })).toBeVisible();
    await expect(palette.getByText('Green', { exact: true })).toBeVisible();
    await page.keyboard.press('Tab');
    const clear = palette.getByRole('button', { name: 'no color' });
    await expect(clear).toBeFocused();
    await page.keyboard.press('Tab');
    const red = palette.getByRole('button', { name: 'Red 1', exact: true });
    await expect(red).toBeFocused();
    await expect(red).toHaveAccessibleDescription('#e60d0d');
    await page.keyboard.press('Space');
    await expect(cell).toHaveCSS('background-color', 'rgb(230, 13, 13)');

    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(cell).not.toHaveClass(/colored/);
    await page.keyboard.press('Escape');
    await expect(picker).toBeFocused();
    await expect(picker).toHaveAttribute('aria-expanded', 'false');

    await page.emulateMedia({ forcedColors: 'active' });
    await page.keyboard.press('Enter');
    await expect(red).toHaveCSS('background-color', 'rgb(230, 13, 13)');
});
