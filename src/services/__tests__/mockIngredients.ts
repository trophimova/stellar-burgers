import type { TIngredient } from '@utils-types';

export const mockBun: TIngredient = {
  _id: 'bun-1',
  name: 'Тестовая булка',
  type: 'bun',
  proteins: 10,
  fat: 5,
  carbohydrates: 20,
  calories: 165,
  price: 100,
  image: '',
  image_large: '',
  image_mobile: '',
};

export const mockIngredient: TIngredient = {
  _id: 'ingredient-1',
  name: 'Тестовая начинка',
  type: 'main',
  proteins: 20,
  fat: 10,
  carbohydrates: 5,
  calories: 190,
  price: 200,
  image: '',
  image_large: '',
  image_mobile: '',
};

export const mockIngredients = [mockBun, mockIngredient];
