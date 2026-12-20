import { describe, expect, test } from '@jest/globals';

import ingredientsReducer, { fetchIngredients } from '../ingredientsSlice';
import { mockBun, mockIngredients } from './mockIngredients';

describe('Редьюсер слайса ingredients', () => {
  test('Возвращает начальное состояние при отсутствии состояния и неизвестном экшене', () => {
    const result = ingredientsReducer(undefined, { type: 'UNKNOWN' });

    expect(result).toEqual({ ingredients: [], isLoading: false, error: null });
  });

  test('При начале загрузки сбрасывает ошибку и сохраняет ранее загруженные ингредиенты', () => {
    const previousState = {
      ingredients: mockIngredients,
      isLoading: false,
      error: { message: 'Network error' },
    };

    const result = ingredientsReducer(
      previousState,
      fetchIngredients.pending('requestId', undefined)
    );

    expect(result).toEqual({
      ingredients: mockIngredients,
      isLoading: true,
      error: null,
    });
  });

  test('При успешной загрузке обновляет список ингредиентов и завершает загрузку', () => {
    const previousState = {
      ingredients: [mockBun],
      isLoading: true,
      error: null,
    };

    const result = ingredientsReducer(
      previousState,
      fetchIngredients.fulfilled(mockIngredients, 'requestId', undefined)
    );

    expect(result).toEqual({
      ingredients: mockIngredients,
      isLoading: false,
      error: null,
    });
  });

  test('При неудачной загрузке сохраняет ингредиенты, записывает ошибку и завершает загрузку', () => {
    const previousState = {
      ingredients: mockIngredients,
      isLoading: true,
      error: null,
    };

    const result = ingredientsReducer(
      previousState,
      fetchIngredients.rejected(new Error('Network error'), 'requestId', undefined)
    );

    expect(result).toEqual({
      ingredients: mockIngredients,
      isLoading: false,
      error: expect.objectContaining({
        name: 'Error',
        message: 'Network error',
      }),
    });
  });
});
