import Ingredient from './Ingredient';

/**
 * 사용자 냉장고 모델 클래스
 */
class UserPantry {
  constructor({ userId, ingredients = [] }) {
    this.userId = userId;
    this.ingredients = ingredients;
  }

  // 재료 추가
  addIngredient(ingredient) {
    this.ingredients.push(ingredient);
  }

  // 재료 제거
  removeIngredient(ingredientId) {
    this.ingredients = this.ingredients.filter(
      (ingredient) => ingredient.id !== ingredientId
    );
  }

  // 재료 찾기
  findIngredient(ingredientId) {
    return this.ingredients.find((ingredient) => ingredient.id === ingredientId) || null;
  }

  // 카테고리별 재료 필터링
  getIngredientsByCategory(category) {
    return this.ingredients.filter(
      (ingredient) => ingredient.category === category
    );
  }

  // 유통기한 임박 재료 필터링
  getExpiringSoon(days = 3) {
    const now = new Date();
    const expiryDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return this.ingredients.filter((ingredient) => {
      if (!ingredient.expiryDate) return false;
      const expDate = new Date(ingredient.expiryDate);
      return expDate < expiryDate && expDate > now;
    });
  }

  // JSON으로 변환
  toJson() {
    return {
      userId: this.userId,
      ingredients: this.ingredients.map((i) => i.toJson()),
    };
  }

  // JSON에서 생성
  static fromJson(json) {
    return new UserPantry({
      userId: json.userId,
      ingredients: json.ingredients.map((i) => Ingredient.fromJson(i)),
    });
  }
}

export default UserPantry;

