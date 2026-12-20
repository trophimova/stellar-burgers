import { expect, test } from '@playwright/test';
import { bun, cutlet, sauce } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/hars/ingredients.har', {
    url: '**/api/ingredients',
    update: false,
  });
});

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Отображает список доступных ингредиентов', async ({ page }) => {
    await expect(page.getByTestId(`ingredient-${bun._id}`)).toBeVisible();
    await expect(page.getByTestId(`ingredient-${cutlet._id}`)).toBeVisible();
    await expect(page.getByTestId(`ingredient-${sauce._id}`)).toBeVisible();
  });

  test('Добавляет булку в конструктор', async ({ page }) => {
    const constructor = page.getByTestId('burger-constructor');
    const bunCard = page.getByTestId(`ingredient-${bun._id}`);

    await expect(constructor.getByText('Выберите булки', { exact: true })).toHaveCount(
      2
    );

    await bunCard.getByRole('button', { name: 'Добавить' }).click();

    await expect(
      constructor.getByText(`${bun.name} (верх)`, { exact: true })
    ).toBeVisible();

    await expect(
      constructor.getByText(`${bun.name} (низ)`, { exact: true })
    ).toBeVisible();

    await expect(constructor.getByText('Выберите булки', { exact: true })).toHaveCount(
      0
    );
  });

  test('Добавляет начинку в конструктор', async ({ page }) => {
    const constructor = page.getByTestId('burger-constructor');
    const ingredientCard = page.getByTestId(`ingredient-${cutlet._id}`);

    await expect(constructor.getByText('Выберите начинку', { exact: true })).toHaveCount(
      1
    );

    await ingredientCard.getByRole('button', { name: 'Добавить' }).click();

    await expect(constructor.getByText(cutlet.name, { exact: true })).toBeVisible();

    await expect(constructor.getByText('Выберите начинку', { exact: true })).toHaveCount(
      0
    );
  });

  test('Открывает модальное окно с данными выбранного ингредиента', async ({ page }) => {
    const bunCard = page.getByTestId(`ingredient-${bun._id}`);
    const modal = page.getByTestId('modal');

    await expect(modal).toHaveCount(0);

    await bunCard.getByRole('link').click();

    await expect(modal).toBeVisible();

    await expect(
      modal.getByRole('heading', { name: bun.name, exact: true })
    ).toBeVisible();

    await expect(
      modal
        .getByRole('listitem')
        .filter({ hasText: 'Калории, ккал' })
        .getByText(String(bun.calories), { exact: true })
    ).toBeVisible();

    await expect(
      modal
        .getByRole('listitem')
        .filter({ hasText: 'Белки, г' })
        .getByText(String(bun.proteins), { exact: true })
    ).toBeVisible();

    await expect(
      modal
        .getByRole('listitem')
        .filter({ hasText: 'Жиры, г' })
        .getByText(String(bun.fat), { exact: true })
    ).toBeVisible();

    await expect(
      modal
        .getByRole('listitem')
        .filter({ hasText: 'Углеводы, г' })
        .getByText(String(bun.carbohydrates), { exact: true })
    ).toBeVisible();
  });

  test('Закрывает модальное окно ингредиента по крестику', async ({ page }) => {
    const bunCard = page.getByTestId(`ingredient-${bun._id}`);
    const modal = page.getByTestId('modal');

    await expect(modal).toHaveCount(0);

    await bunCard.getByRole('link').click();

    await expect(modal).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal).toHaveCount(0);
    await expect(page.getByTestId('modal-overlay')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });

  test('Закрывает модальное окно ингредиента по клику на оверлей', async ({ page }) => {
    const bunCard = page.getByTestId(`ingredient-${bun._id}`);
    const modal = page.getByTestId('modal');

    await expect(modal).toHaveCount(0);

    await bunCard.getByRole('link').click();

    await expect(modal).toBeVisible();

    await page.getByTestId('modal-overlay').click({
      position: { x: 10, y: 10 },
    });

    await expect(modal).toHaveCount(0);
    await expect(page.getByTestId('modal-overlay')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });
});

test.describe('Оформление заказа', () => {
  test('Оформляет заказ и очищает конструктор', async ({ page, context }) => {
    await page.routeFromHAR('tests/hars/user.har', {
      url: '**/api/auth/user',
      update: false,
    });

    await page.routeFromHAR('tests/hars/order.har', {
      url: '**/api/orders',
      update: false,
    });

    await context.addCookies([
      {
        name: 'accessToken',
        value: 'fake-access-token',
        url: 'http://localhost:4000',
      },
    ]);

    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'fake-refresh-token');
    });

    await page.goto('/');

    await expect(
      page.getByRole('banner').getByText('Тестовый пользователь', {
        exact: true,
      })
    ).toBeVisible();

    const constructor = page.getByTestId('burger-constructor');
    const bunCard = page.getByTestId(`ingredient-${bun._id}`);
    const ingredientCard = page.getByTestId(`ingredient-${cutlet._id}`);
    const modal = page.getByTestId('modal');

    await bunCard.getByRole('button', { name: 'Добавить' }).click();
    await ingredientCard.getByRole('button', { name: 'Добавить' }).click();

    await expect(
      constructor.getByText(`${bun.name} (верх)`, { exact: true })
    ).toBeVisible();

    await expect(
      constructor.getByText(`${bun.name} (низ)`, { exact: true })
    ).toBeVisible();

    await expect(constructor.getByText(cutlet.name, { exact: true })).toBeVisible();

    await constructor.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(
      modal.getByRole('heading', { name: '123456', exact: true })
    ).toBeVisible();

    await expect(modal).toBeVisible();

    await expect(constructor.getByText('Выберите булки', { exact: true })).toHaveCount(
      2
    );

    await expect(constructor.getByText('Выберите начинку', { exact: true })).toHaveCount(
      1
    );

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal).toHaveCount(0);
    await expect(page.getByTestId('modal-overlay')).toHaveCount(0);
  });
});
