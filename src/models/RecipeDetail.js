import Ingredient from './Ingredient';
import Recipe from './Recipe';

/**
 * 레시피 상세 정보 모델 클래스
 * Recipe 모델을 확장하여 더 상세한 정보를 포함
 */
class RecipeDetail {
  constructor({
    id,
    title,
    description,
    ingredients,
    steps,
    cookingTime,
    servingSize,
    imageUrl = null,
    rating = null,
    difficulty = null,
    summary = null,
    cuisines = null,
    dishTypes = null,
    diets = null,
    preparationMinutes = null,
    totalMinutes = null,
    sourceUrl = null,
    sourceName = null,
  }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.ingredients = ingredients;
    this.steps = steps;
    this.cookingTime = cookingTime;
    this.servingSize = servingSize;
    this.imageUrl = imageUrl;
    this.rating = rating;
    this.difficulty = difficulty;
    this.summary = summary;
    this.cuisines = cuisines;
    this.dishTypes = dishTypes;
    this.diets = diets;
    this.preparationMinutes = preparationMinutes;
    this.totalMinutes = totalMinutes;
    this.sourceUrl = sourceUrl;
    this.sourceName = sourceName;
  }

  // JSON에서 생성
  static fromJson(json) {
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
    if (
      json.analyzedInstructions &&
      json.analyzedInstructions.length > 0
    ) {
      const instructions = json.analyzedInstructions[0];
      if (instructions.steps) {
        for (const step of instructions.steps) {
          steps.push(step.step || '');
        }
      }
    }

    return new RecipeDetail({
      id: json.id?.toString() || '',
      title: json.title || '레시피',
      description: json.summary?.replace(/<[^>]*>/g, '') || '',
      ingredients: ingredients,
      steps: steps,
      cookingTime: json.readyInMinutes || 0,
      servingSize: json.servings || 1,
      imageUrl: json.image,
      rating: json.spoonacularScore ? parseFloat(json.spoonacularScore) : null,
      difficulty: RecipeDetail._getDifficulty(
        json.spoonacularScore ? parseFloat(json.spoonacularScore) : null
      ),
      summary: json.summary?.replace(/<[^>]*>/g, ''),
      cuisines: json.cuisines ? [...json.cuisines] : null,
      dishTypes: json.dishTypes ? [...json.dishTypes] : null,
      diets: json.diets ? [...json.diets] : null,
      preparationMinutes: json.preparationMinutes,
      totalMinutes: json.totalMinutes,
      sourceUrl: json.sourceUrl,
      sourceName: json.sourceName,
    });
  }

  static _getDifficulty(score) {
    if (score == null) return null;
    if (score >= 80) return '어려움';
    if (score >= 50) return '보통';
    return '쉬움';
  }

  // Recipe 모델로 변환
  toRecipe() {
    return new Recipe({
      id: this.id,
      title: this.title,
      description: this.description,
      ingredients: this.ingredients,
      steps: this.steps,
      cookingTime: this.cookingTime,
      servingSize: this.servingSize,
      imageUrl: this.imageUrl,
      rating: this.rating,
      difficulty: this.difficulty,
    });
  }
}

export default RecipeDetail;

