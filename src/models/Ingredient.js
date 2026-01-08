/**
 * 재료 모델 클래스
 */
class Ingredient {
    constructor({
        id,
        name,
        unit = null,
        quantity = null,
        expiryDate = null,
        category = null,
        translatedName = null,
    }) {
        this.id = id;
        this.name = name;
        this.unit = unit;
        this.quantity = quantity;
        this.expiryDate = expiryDate;
        this.category = category;
        this.translatedName = translatedName;
    }

    // 표시용 이름 (번역본 우선)
    get displayName() {
        return this.translatedName || this.name;
    }

    // JSON으로 변환
    toJson() {
        return {
            id: this.id,
            name: this.name,
            unit: this.unit,
            quantity: this.quantity,
            expiryDate: this.expiryDate?.toISOString(),
            category: this.category,
        };
    }

    // JSON에서 생성
    static fromJson(json) {
        return new Ingredient({
            id: json.id,
            name: json.name,
            unit: json.unit,
            quantity: json.quantity,
            expiryDate: json.expiryDate ? new Date(json.expiryDate) : null,
            category: json.category,
        });
    }

    // 복사본 생성
    copyWith({
        id = null,
        name = null,
        unit = null,
        quantity = null,
        expiryDate = null,
        category = null,
        translatedName = null,
    }) {
        return new Ingredient({
            id: id ?? this.id,
            name: name ?? this.name,
            unit: unit ?? this.unit,
            quantity: quantity ?? this.quantity,
            expiryDate: expiryDate ?? this.expiryDate,
            category: category ?? this.category,
            translatedName: translatedName ?? this.translatedName,
        });
    }
}

export default Ingredient;
