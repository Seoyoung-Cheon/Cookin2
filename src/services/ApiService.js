import axios from 'axios';
import Recipe from '../models/Recipe';
import RecipeDetail from '../models/RecipeDetail';
import Ingredient from '../models/Ingredient';
import { ApiConstants } from '../utils/constants';
import IngredientTranslator from '../utils/ingredient_translator';

/**
 * 외부 API 호출 서비스
 */
class ApiService {
  constructor() {
    this.baseUrl = ApiConstants.spoonacularBaseUrl;
    this.apiKey = ApiConstants.spoonacularApiKey;
    this.koreanFriendlyTags = [
      'asian',
      'korean',
      'japanese',
      'chinese',
      'soup',
      'rice',
      'noodles',
      'stir fry',
      'fried',
      'boiled',
    ];
  }

  // 레시피 목록 가져오기
  async getRecipes(query = null) {
    try {
      const url = `${this.baseUrl}/recipes${query ? `?q=${query}` : ''}`;
      const response = await axios.get(url);

      if (response.status === 200) {
        return response.data.map((json) => Recipe.fromJson(json));
      } else {
        throw new Error('레시피를 불러오는데 실패했습니다.');
      }
    } catch (error) {
      throw new Error(`네트워크 오류: ${error.message}`);
    }
  }

  // 특정 레시피 가져오기 (Spoonacular API)
  async getRecipeById(id) {
    try {
      const url = `${this.baseUrl}/recipes/${id}/information?apiKey=${this.apiKey}`;
      const response = await axios.get(url);

      if (response.status === 200) {
        return this._recipeFromSpoonacularJson(response.data);
      } else {
        console.log('레시피 상세 정보 가져오기 실패:', response.data);
        throw new Error(
          `레시피를 불러오는데 실패했습니다. (${response.status})`
        );
      }
    } catch (error) {
      console.log('레시피 상세 정보 API 호출 에러:', error);
      throw new Error(`네트워크 오류: ${error.message}`);
    }
  }

  // Spoonacular API 응답을 Recipe 모델로 변환
  _recipeFromSpoonacularJson(json) {
    // 재료 목록 파싱
    const ingredients = [];
    if (json.extendedIngredients) {
      for (const item of json.extendedIngredients) {
        ingredients.push(
          new Ingredient({
            id:
              item.id?.toString() ||
              Date.now().toString(),
            name: item.name || item.nameClean || '',
            unit: item.unit,
            quantity: item.amount ? parseFloat(item.amount) : null,
          })
        );
      }
    }

    // 조리 단계 파싱
    const steps = [];
    if (json.analyzedInstructions && json.analyzedInstructions.length > 0) {
      const instructions = json.analyzedInstructions[0];
      if (instructions.steps) {
        for (const step of instructions.steps) {
          steps.push(step.step || '');
        }
      }
    }

    return new Recipe({
      id: json.id?.toString() || '',
      title: json.title || '레시피',
      description: json.summary?.replace(/<[^>]*>/g, '') || '',
      ingredients: ingredients,
      steps: steps,
      cookingTime: json.readyInMinutes || 0,
      servingSize: json.servings || 1,
      imageUrl: json.image,
      rating: json.spoonacularScore ? parseFloat(json.spoonacularScore) : null,
      difficulty: this._getDifficulty(
        json.spoonacularScore ? parseFloat(json.spoonacularScore) : null
      ),
    });
  }

  _getDifficulty(score) {
    if (score == null) return null;
    if (score >= 80) return '어려움';
    if (score >= 50) return '보통';
    return '쉬움';
  }

  // 한국인이 좋아할 만한 요리인지 확인
  _isKoreanFriendly(recipeDetail) {
    // cuisines 확인
    if (recipeDetail.cuisines) {
      for (const cuisine of recipeDetail.cuisines) {
        const lowerCuisine = cuisine.toLowerCase();
        if (this.koreanFriendlyTags.some((tag) => lowerCuisine.includes(tag))) {
          return true;
        }
      }
    }

    // dishTypes 확인
    if (recipeDetail.dishTypes) {
      for (const dishType of recipeDetail.dishTypes) {
        const lowerDishType = dishType.toLowerCase();
        if (
          this.koreanFriendlyTags.some((tag) => lowerDishType.includes(tag))
        ) {
          return true;
        }
      }
    }

    // 제목 확인 (한국인이 좋아할 만한 키워드 포함 여부)
    const lowerTitle = recipeDetail.title.toLowerCase();
    if (this.koreanFriendlyTags.some((tag) => lowerTitle.includes(tag))) {
      return true;
    }

    return false;
  }

  // 재료로 레시피 검색 (Spoonacular API)
  async searchRecipesByIngredients(ingredientNames) {
    try {
      // 한글 재료명을 영어로 변환
      const englishNames = IngredientTranslator.translateList(ingredientNames);

      console.log('원본 재료:', ingredientNames);
      console.log('변환된 재료:', englishNames);

      // 재료 이름들을 쉼표로 구분하여 연결 (공백 제거 및 URL 인코딩)
      const ingredientsString = englishNames
        .map((name) => encodeURIComponent(name.trim()))
        .join(',');

      const url = `${this.baseUrl}/recipes/findByIngredients?ingredients=${ingredientsString}&apiKey=${this.apiKey}&number=10`;

      console.log('API 호출 URL:', url);

      const response = await axios.get(url);

      console.log('API 응답 상태 코드:', response.status);
      console.log(
        'API 응답 본문:',
        response.data.substring
          ? response.data.substring(0, 500)
          : JSON.stringify(response.data).substring(0, 500)
      );

      if (response.status === 200) {
        const data = response.data;

        if (!Array.isArray(data) || data.length === 0) {
          throw new Error('검색 결과가 없습니다. 다른 재료를 시도해보세요.');
        }

        console.log('검색된 레시피 수:', data.length);

        const recipes = [];
        let checkedCount = 0;
        const maxRecipes = 10; // 최대 10개의 한식 레시피
        const maxCheck = 30; // 최대 30개까지 확인

        // 한식 레시피만 필터링하여 가져오기
        for (
          let i = 0;
          i < data.length && recipes.length < maxRecipes && checkedCount < maxCheck;
          i++
        ) {
          const item = data[i];
          const recipeId = item.id.toString();
          checkedCount++;

          try {
            console.log('레시피 상세 정보 가져오는 중:', recipeId);
            const recipeDetail = await this.getRecipeDetail(
              parseInt(recipeId)
            );

            if (recipeDetail) {
              // 한국인이 좋아할 만한 요리인지 확인
              const isKoreanFriendly = this._isKoreanFriendly(recipeDetail);

              if (isKoreanFriendly) {
                // 한국인이 좋아할 만한 요리인 경우 추가
                const recipe = recipeDetail.toRecipe();
                recipes.push(recipe);
                console.log('한국인 선호 레시피 추가:', recipe.title);
              } else {
                console.log(
                  '한국인 선호가 아닌 레시피 건너뜀:',
                  recipeDetail.title
                );
              }
            }
          } catch (error) {
            console.log('레시피 상세 정보 가져오기 실패:', error);
            // 에러 발생 시 건너뛰기
            continue;
          }
        }

        // 한식 레시피가 충분하지 않으면 추가로 검색
        if (recipes.length < 5 && data.length < maxCheck) {
          // 더 많은 결과를 가져오기 위해 number 파라미터 증가
          const extendedUrl = `${this.baseUrl}/recipes/findByIngredients?ingredients=${ingredientsString}&apiKey=${this.apiKey}&number=30`;

          try {
            const extendedResponse = await axios.get(extendedUrl);
            if (extendedResponse.status === 200) {
              const extendedData = extendedResponse.data;

              // 이미 확인한 레시피 ID 목록
              const checkedIds = new Set(
                data.map((item) => item.id.toString())
              );

              for (const item of extendedData) {
                if (recipes.length >= maxRecipes) break;

                const recipeId = item.id.toString();
                if (checkedIds.has(recipeId)) continue; // 이미 확인한 레시피는 건너뛰기

                try {
                  const recipeDetail = await this.getRecipeDetail(
                    parseInt(recipeId)
                  );
                  if (recipeDetail) {
                    const isKoreanFriendly = this._isKoreanFriendly(
                      recipeDetail
                    );

                    if (isKoreanFriendly) {
                      const recipe = recipeDetail.toRecipe();
                      recipes.push(recipe);
                      console.log('추가 한국인 선호 레시피:', recipe.title);
                    }
                  }
                } catch (error) {
                  continue;
                }
              }
            }
          } catch (error) {
            console.log('추가 검색 실패:', error);
          }
        }

        if (recipes.length === 0) {
          throw new Error(
            '한국인 선호 레시피를 찾을 수 없습니다. 다른 재료를 시도해보세요.'
          );
        }

        console.log('최종 한국인 선호 레시피 수:', recipes.length);
        return recipes;
      } else {
        const errorBody = response.data;
        console.log('API 에러 응답:', errorBody);
        throw new Error(
          `레시피 검색에 실패했습니다. (상태 코드: ${response.status})\n${errorBody}`
        );
      }
    } catch (error) {
      console.log('API 호출 에러:', error);
      throw new Error(`네트워크 오류: ${error.message}`);
    }
  }

  // 레시피 상세 정보 가져오기 (RecipeDetail 반환)
  async getRecipeDetail(recipeId) {
    try {
      const url = `${this.baseUrl}/recipes/${recipeId}/information?apiKey=${this.apiKey}`;
      const response = await axios.get(url);

      if (response.status === 200) {
        return RecipeDetail.fromJson(response.data);
      } else {
        const errorBody = response.data;
        console.log('레시피 상세 정보 가져오기 실패:', errorBody);
        return null;
      }
    } catch (error) {
      console.log('레시피 상세 정보 API 호출 에러:', error);
      return null;
    }
  }

  // 레시피 생성
  async createRecipe(recipe) {
    try {
      const url = `${this.baseUrl}/recipes`;
      const response = await axios.post(url, recipe.toJson(), {
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.status === 201) {
        return Recipe.fromJson(response.data);
      } else {
        throw new Error('레시피 생성에 실패했습니다.');
      }
    } catch (error) {
      throw new Error(`네트워크 오류: ${error.message}`);
    }
  }
}

export default ApiService;

