import AsyncStorage from '@react-native-async-storage/async-storage';
import UserPantry from '../models/UserPantry';
import Recipe from '../models/Recipe';

/**
 * 로컬 데이터베이스 관리 서비스
 */
class DatabaseService {
  static _pantryKey = 'user_pantry';
  static _favoriteRecipesKey = 'favorite_recipes';

  // 냉장고 데이터 저장
  async savePantry(pantry) {
    try {
      await AsyncStorage.setItem(
        this.constructor._pantryKey,
        JSON.stringify(pantry.toJson())
      );
    } catch (error) {
      throw new Error(`냉장고 데이터 저장 실패: ${error.message}`);
    }
  }

  // 냉장고 데이터 불러오기
  async loadPantry(userId) {
    try {
      const pantryJson = await AsyncStorage.getItem(
        this.constructor._pantryKey
      );

      if (pantryJson) {
        const data = JSON.parse(pantryJson);
        return UserPantry.fromJson(data);
      }
      return null;
    } catch (error) {
      throw new Error(`냉장고 데이터 불러오기 실패: ${error.message}`);
    }
  }

  // 즐겨찾기 레시피 저장
  async saveFavoriteRecipes(recipes) {
    try {
      const recipesJson = recipes.map((r) => r.toJson());
      await AsyncStorage.setItem(
        this.constructor._favoriteRecipesKey,
        JSON.stringify(recipesJson)
      );
    } catch (error) {
      throw new Error(`즐겨찾기 레시피 저장 실패: ${error.message}`);
    }
  }

  // 즐겨찾기 레시피 불러오기
  async loadFavoriteRecipes() {
    try {
      const recipesJson = await AsyncStorage.getItem(
        this.constructor._favoriteRecipesKey
      );

      if (recipesJson) {
        const data = JSON.parse(recipesJson);
        return data.map((json) => Recipe.fromJson(json));
      }
      return [];
    } catch (error) {
      throw new Error(`즐겨찾기 레시피 불러오기 실패: ${error.message}`);
    }
  }

  // 즐겨찾기 레시피 추가
  async addFavoriteRecipe(recipe) {
    try {
      const favorites = await this.loadFavoriteRecipes();
      if (!favorites.some((r) => r.id === recipe.id)) {
        favorites.push(recipe);
        await this.saveFavoriteRecipes(favorites);
      }
    } catch (error) {
      throw new Error(`즐겨찾기 추가 실패: ${error.message}`);
    }
  }

  // 즐겨찾기 레시피 제거
  async removeFavoriteRecipe(recipeId) {
    try {
      const favorites = await this.loadFavoriteRecipes();
      const filtered = favorites.filter((r) => r.id !== recipeId);
      await this.saveFavoriteRecipes(filtered);
    } catch (error) {
      throw new Error(`즐겨찾기 제거 실패: ${error.message}`);
    }
  }

  // 데이터 초기화
  async clearAllData() {
    try {
      await AsyncStorage.removeItem(this.constructor._pantryKey);
      await AsyncStorage.removeItem(this.constructor._favoriteRecipesKey);
    } catch (error) {
      throw new Error(`데이터 초기화 실패: ${error.message}`);
    }
  }
}

export default DatabaseService;

