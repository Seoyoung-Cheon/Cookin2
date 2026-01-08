import React, { createContext, useContext, useState, useCallback } from 'react';
import Recipe from '../models/Recipe';
import RecipeDetail from '../models/RecipeDetail';
import ApiService from '../services/ApiService';
import DatabaseService from '../services/DatabaseService';

const RecipeContext = createContext();

export const useRecipe = () => {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error('useRecipe must be used within a RecipeProvider');
  }
  return context;
};

export const RecipeProvider = ({ children }) => {
  const [recipes, setRecipes] = useState([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const apiService = new ApiService();
  const databaseService = new DatabaseService();

  // 레시피 목록 불러오기
  const loadRecipes = useCallback(async (query = null) => {
    setIsLoading(true);
    setError(null);
    try {
      const loadedRecipes = await apiService.getRecipes(query);
      setRecipes(loadedRecipes);
    } catch (err) {
      setError(err.toString());
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 재료로 레시피 검색 (번역 포함)
  const searchRecipes = useCallback(async (ingredients) => {
    if (ingredients.length === 0) {
      setError('재료를 추가해주세요');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const searchedRecipes = await apiService.searchRecipesByIngredients(
        ingredients
      );

      // 레시피 제목 번역
      for (const recipe of searchedRecipes) {
        await recipe.translate();
      }

      if (searchedRecipes.length === 0) {
        setError('검색 결과가 없습니다');
      } else {
        setRecipes(searchedRecipes);
      }
    } catch (err) {
      setError(`레시피를 불러오는데 실패했습니다: ${err.message}`);
      setRecipes([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 특정 레시피 불러오기
  const loadRecipeById = useCallback(async (id) => {
    setIsLoading(true);
    setError(null);
    try {
      const recipe = await apiService.getRecipeById(id);
      // 레시피 번역
      if (recipe) {
        await recipe.translate();
      }
      setSelectedRecipe(recipe);
    } catch (err) {
      setError(err.toString());
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 레시피 상세 정보 가져오기
  const getRecipeDetail = useCallback(async (recipeId) => {
    try {
      const recipeDetail = await apiService.getRecipeDetail(recipeId);
      // RecipeDetail을 Recipe로 변환하여 번역
      if (recipeDetail) {
        const recipe = recipeDetail.toRecipe();
        await recipe.translate();
        // 번역된 내용을 RecipeDetail에 반영
        return new RecipeDetail({
          id: recipe.id,
          title: recipe.title,
          description: recipe.description,
          ingredients: recipe.ingredients,
          steps: recipe.displaySteps, // 번역된 단계 사용
          cookingTime: recipe.cookingTime,
          servingSize: recipe.servingSize,
          imageUrl: recipe.imageUrl,
          rating: recipe.rating,
          difficulty: recipe.difficulty,
          summary: recipe.translatedDescription || recipeDetail.summary,
          cuisines: recipeDetail.cuisines,
          dishTypes: recipeDetail.dishTypes,
          diets: recipeDetail.diets,
          preparationMinutes: recipeDetail.preparationMinutes,
          totalMinutes: recipeDetail.totalMinutes,
          sourceUrl: recipeDetail.sourceUrl,
          sourceName: recipeDetail.sourceName,
        });
      }
      return recipeDetail;
    } catch (err) {
      console.log('Error getting recipe detail:', err);
      return null;
    }
  }, []);

  // 즐겨찾기 레시피 불러오기
  const loadFavoriteRecipes = useCallback(async () => {
    try {
      const favorites = await databaseService.loadFavoriteRecipes();
      setFavoriteRecipes(favorites);
    } catch (err) {
      setError(err.toString());
    }
  }, []);

  // 즐겨찾기 추가
  const addFavoriteRecipe = useCallback(async (recipe) => {
    try {
      await databaseService.addFavoriteRecipe(recipe);
      await loadFavoriteRecipes();
    } catch (err) {
      setError(err.toString());
    }
  }, [loadFavoriteRecipes]);

  // 즐겨찾기 제거
  const removeFavoriteRecipe = useCallback(async (recipeId) => {
    try {
      await databaseService.removeFavoriteRecipe(recipeId);
      await loadFavoriteRecipes();
    } catch (err) {
      setError(err.toString());
    }
  }, [loadFavoriteRecipes]);

  // 선택된 레시피 설정
  const setSelected = useCallback((recipe) => {
    setSelectedRecipe(recipe);
  }, []);

  // 에러 초기화
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // 검색 결과 초기화
  const clearSearchResults = useCallback(() => {
    setRecipes([]);
    setError(null);
    setIsLoading(false);
  }, []);

  const value = {
    recipes,
    favoriteRecipes,
    selectedRecipe,
    isLoading,
    error,
    loadRecipes,
    searchRecipes,
    loadRecipeById,
    getRecipeDetail,
    loadFavoriteRecipes,
    addFavoriteRecipe,
    removeFavoriteRecipe,
    setSelectedRecipe: setSelected,
    clearError,
    clearSearchResults,
  };

  return (
    <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>
  );
};

