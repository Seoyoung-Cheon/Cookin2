import React, { createContext, useContext, useState, useCallback } from 'react';
import UserPantry from '../models/UserPantry';
import Ingredient from '../models/Ingredient';
import DatabaseService from '../services/DatabaseService';

const PantryContext = createContext();

export const usePantry = () => {
  const context = useContext(PantryContext);
  if (!context) {
    throw new Error('usePantry must be used within a PantryProvider');
  }
  return context;
};

export const PantryProvider = ({ children }) => {
  const [pantry, setPantry] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const databaseService = new DatabaseService();

  // 냉장고 초기화
  const initializePantry = useCallback(async (userId) => {
    setIsLoading(true);
    setError(null);
    try {
      const loadedPantry =
        (await databaseService.loadPantry(userId)) ||
        new UserPantry({ userId, ingredients: [] });
      setPantry(loadedPantry);
    } catch (err) {
      setError(err.toString());
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 재료 추가
  const addIngredient = useCallback(async (ingredient) => {
    if (!pantry) return;

    const newPantry = new UserPantry({
      userId: pantry.userId,
      ingredients: [...pantry.ingredients, ingredient],
    });
    setPantry(newPantry);

    try {
      await databaseService.savePantry(newPantry);
    } catch (err) {
      setError(err.toString());
      // 롤백
      setPantry(pantry);
    }
  }, [pantry]);

  // 재료 제거
  const removeIngredient = useCallback(
    async (ingredientId) => {
      if (!pantry) return;

      const newPantry = new UserPantry({
        userId: pantry.userId,
        ingredients: pantry.ingredients.filter((ing) => ing.id !== ingredientId),
      });
      setPantry(newPantry);

      try {
        await databaseService.savePantry(newPantry);
      } catch (err) {
        setError(err.toString());
      }
    },
    [pantry]
  );

  // 카테고리별 재료 필터링
  const getIngredientsByCategory = useCallback(
    (category) => {
      return pantry?.getIngredientsByCategory(category) || [];
    },
    [pantry]
  );

  // 유통기한 임박 재료 가져오기
  const getExpiringSoon = useCallback(
    (days = 3) => {
      return pantry?.getExpiringSoon(days) || [];
    },
    [pantry]
  );

  // 에러 초기화
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const ingredients = pantry?.ingredients || [];

  const value = {
    pantry,
    ingredients,
    isLoading,
    error,
    initializePantry,
    addIngredient,
    removeIngredient,
    getIngredientsByCategory,
    getExpiringSoon,
    clearError,
  };

  return (
    <PantryContext.Provider value={value}>{children}</PantryContext.Provider>
  );
};

