import { describe, expect, test } from '@jest/globals';

import constructorReducer, {
  setBun,
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor,
} from '../constructorSlice';
import { mockBun, mockIngredient } from './mockIngredients';

describe('Редьюсер слайса burgerConstructor', () => {
  test('Возвращает начальное состояние при отсутствии состояния и неизвестном экшене', () => {
    const result = constructorReducer(undefined, { type: 'UNKNOWN' });

    expect(result).toEqual({ bun: null, ingredients: [] });
  });

  test('Добавляет булку в пустой конструктор', () => {
    const previousState = {
      bun: null,
      ingredients: [],
    };

    const result = constructorReducer(previousState, setBun(mockBun));

    expect(result).toEqual({
      bun: { ...mockBun, id: mockBun._id },
      ingredients: [],
    });
  });

  test('Добавляет начинку в пустой конструктор', () => {
    const previousState = {
      bun: null,
      ingredients: [],
    };

    const result = constructorReducer(previousState, addIngredient(mockIngredient));

    expect(result).toEqual({
      bun: null,
      ingredients: [{ ...mockIngredient, id: expect.any(String) }],
    });
  });

  test('Удаляет выбранный ингредиент, сохраняя остальные', () => {
    const firstIngredient = { ...mockIngredient, id: '1' };
    const secondIngredient = { ...mockIngredient, id: '2' };

    const previousState = {
      bun: { ...mockBun, id: mockBun._id },
      ingredients: [firstIngredient, secondIngredient],
    };

    const result = constructorReducer(previousState, removeIngredient('1'));

    expect(result).toEqual({
      bun: { ...mockBun, id: mockBun._id },
      ingredients: [secondIngredient],
    });
  });

  test('Изменяет порядок ингредиентов в конструкторе', () => {
    const firstIngredient = { ...mockIngredient, id: '1' };
    const secondIngredient = { ...mockIngredient, id: '2' };
    const thirdIngredient = { ...mockIngredient, id: '3' };

    const previousState = {
      bun: { ...mockBun, id: mockBun._id },
      ingredients: [firstIngredient, secondIngredient, thirdIngredient],
    };

    const result = constructorReducer(
      previousState,
      moveIngredient({ fromIndex: 0, toIndex: 1 })
    );

    expect(result).toEqual({
      bun: { ...mockBun, id: mockBun._id },
      ingredients: [secondIngredient, firstIngredient, thirdIngredient],
    });
  });

  test('Удаляет булку и все начинки при очистке конструктора', () => {
    const previousState = {
      bun: { ...mockBun, id: mockBun._id },
      ingredients: [{ ...mockIngredient, id: '1' }],
    };

    const result = constructorReducer(previousState, clearConstructor());

    expect(result).toEqual({
      bun: null,
      ingredients: [],
    });
  });
});
