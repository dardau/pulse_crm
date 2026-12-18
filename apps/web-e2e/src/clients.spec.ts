import { expect, test } from '@playwright/test';

test.describe('Clients', () => {
  test('filters are kept in the URL', async ({ page }) => {
    await page.goto('/clients');
    await expect(page.getByRole('heading', { name: 'Клиенты' })).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(10);

    await page.getByLabel('Статус').selectOption('active');
    await expect(page).toHaveURL(/status=active/);

    await page.getByRole('button', { name: /Вперёд/ }).click();
    await expect(page).toHaveURL(/page=2/);

    await page.reload();
    await expect(page.getByLabel('Статус')).toHaveValue('active');
    await expect(page.locator('.range')).toContainText('11–20');
  });

  test('search is debounced and resets the page', async ({ page }) => {
    await page.goto('/clients?page=3');
    await page.getByLabel('Поиск').fill('energy');
    await expect(page).toHaveURL(/search=energy/);
    await expect(page).not.toHaveURL(/page=/);
    for (const row of await page.locator('tbody tr').all()) {
      await expect(row).toContainText(/energy/i);
    }
  });

  test('the form shows validation errors', async ({ page }) => {
    await page.goto('/clients/new');
    await page.getByRole('button', { name: 'Сохранить' }).click();
    await expect(page.getByText('Обязательное поле').first()).toBeVisible();
    await expect(
      page.getByText('У компании должен быть хотя бы один контакт'),
    ).toBeVisible();

    await page.getByLabel('БИН').fill('123456789012');
    await page.getByLabel('БИН').blur();
    await expect(page.getByText(/Неверный БИН\/ИИН/)).toBeVisible();

    await page.getByLabel('Физлицо').check();
    await expect(page.getByLabel('ИИН')).toBeVisible();
    await expect(page.getByText('Контактные лица')).toBeHidden();
  });
});
