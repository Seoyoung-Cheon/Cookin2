import Ingredient from "./Ingredient";

/**
 * 레시피 모델 클래스
 */
class Recipe {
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
        usedIngredientCount = null,
        missedIngredientCount = null,
        usedIngredients = null,
        missedIngredients = null,
        translatedTitle = null,
        translatedDescription = null,
        translatedSteps = null,
        translatedIngredients = null,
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
        this.usedIngredientCount = usedIngredientCount;
        this.missedIngredientCount = missedIngredientCount;
        this.usedIngredients = usedIngredients;
        this.missedIngredients = missedIngredients;
        this.translatedTitle = translatedTitle;
        this.translatedDescription = translatedDescription;
        this.translatedSteps = translatedSteps;
        this.translatedIngredients = translatedIngredients;
    }

    // 매칭률 계산
    get matchRate() {
        if (
            this.usedIngredientCount == null ||
            this.missedIngredientCount == null
        ) {
            return 0.0;
        }
        const total = this.usedIngredientCount + this.missedIngredientCount;
        if (total === 0) return 0.0;
        return (this.usedIngredientCount / total) * 100;
    }

    // 번역 메서드
    async translate() {
        // TranslationService를 동적으로 import하여 순환 참조 방지
        const { default: TranslationService } = await import(
            "../services/TranslationService"
        );
        const translationService = new TranslationService();
        this.translatedTitle = await translationService.translateToKorean(
            this.title
        );

        // 설명 번역 (비어있지 않은 경우만)
        if (this.description && this.description.length > 0) {
            this.translatedDescription =
                await translationService.translateToKorean(this.description);
        }

        // 조리 단계 번역
        if (this.steps && this.steps.length > 0) {
            this.translatedSteps = await translationService.translateList(
                this.steps
            );
        }

        // 재료명 번역
        if (this.ingredients && this.ingredients.length > 0) {
            const ingredientNames = this.ingredients.map((i) => i.name);
            const translatedNames = await translationService.translateList(
                ingredientNames
            );
            this.translatedIngredients = [];
            for (
                let i = 0;
                i < this.ingredients.length && i < translatedNames.length;
                i++
            ) {
                this.translatedIngredients.push(
                    this.ingredients[i].copyWith({
                        translatedName: translatedNames[i],
                    })
                );
            }
        }
    }

    // 표시용 필드들 (번역본 우선)
    get displayTitle() {
        return this.translatedTitle || this.title;
    }

    get displayDescription() {
        return this.translatedDescription || this.description;
    }

    get displaySteps() {
        return this.translatedSteps || this.steps;
    }

    get displayIngredients() {
        return this.translatedIngredients || this.ingredients;
    }

    // JSON으로 변환
    toJson() {
        return {
            id: this.id,
            title: this.title,
            description: this.description,
            ingredients: this.ingredients.map((i) => i.toJson()),
            steps: this.steps,
            cookingTime: this.cookingTime,
            servingSize: this.servingSize,
            imageUrl: this.imageUrl,
            rating: this.rating,
            difficulty: this.difficulty,
            usedIngredientCount: this.usedIngredientCount,
            missedIngredientCount: this.missedIngredientCount,
            usedIngredients: this.usedIngredients,
            missedIngredients: this.missedIngredients,
        };
    }

    // JSON에서 생성
    static fromJson(json) {
        return new Recipe({
            id: json.id?.toString() || "",
            title: json.title || "",
            description: json.description || "",
            ingredients:
                json.ingredients?.map((i) => Ingredient.fromJson(i)) || [],
            steps: json.steps || [],
            cookingTime: json.cookingTime || json.readyInMinutes || 30,
            servingSize: json.servingSize || json.servings || 2,
            imageUrl: json.imageUrl || json.image,
            rating: json.rating ? parseFloat(json.rating) : null,
            difficulty: json.difficulty,
            usedIngredientCount: json.usedIngredientCount,
            missedIngredientCount: json.missedIngredientCount,
            usedIngredients: json.usedIngredients?.map((e) =>
                typeof e === "string" ? e : e.name?.toString()
            ),
            missedIngredients: json.missedIngredients?.map((e) =>
                typeof e === "string" ? e : e.name?.toString()
            ),
        });
    }

    // 복사본 생성
    copyWith({
        id = null,
        title = null,
        description = null,
        ingredients = null,
        steps = null,
        cookingTime = null,
        servingSize = null,
        imageUrl = null,
        rating = null,
        difficulty = null,
        usedIngredientCount = null,
        missedIngredientCount = null,
        usedIngredients = null,
        missedIngredients = null,
        translatedTitle = null,
        translatedDescription = null,
        translatedSteps = null,
        translatedIngredients = null,
    }) {
        return new Recipe({
            id: id ?? this.id,
            title: title ?? this.title,
            description: description ?? this.description,
            ingredients: ingredients ?? this.ingredients,
            steps: steps ?? this.steps,
            cookingTime: cookingTime ?? this.cookingTime,
            servingSize: servingSize ?? this.servingSize,
            imageUrl: imageUrl ?? this.imageUrl,
            rating: rating ?? this.rating,
            difficulty: difficulty ?? this.difficulty,
            usedIngredientCount:
                usedIngredientCount ?? this.usedIngredientCount,
            missedIngredientCount:
                missedIngredientCount ?? this.missedIngredientCount,
            usedIngredients: usedIngredients ?? this.usedIngredients,
            missedIngredients: missedIngredients ?? this.missedIngredients,
            translatedTitle: translatedTitle ?? this.translatedTitle,
            translatedDescription:
                translatedDescription ?? this.translatedDescription,
            translatedSteps: translatedSteps ?? this.translatedSteps,
            translatedIngredients:
                translatedIngredients ?? this.translatedIngredients,
        });
    }
}

export default Recipe;
