/**
 * 번역 서비스
 * Google Translate API를 사용하여 영어를 한국어로 번역
 */
class TranslationService {
  constructor() {
    // Google Translate API는 무료 버전이 제한적이므로
    // 간단한 번역 라이브러리나 API를 사용할 수 있습니다.
    // 여기서는 @vitalets/google-translate-api를 사용하거나
    // 다른 번역 서비스를 사용할 수 있습니다.
    // 실제 구현은 번역 라이브러리에 따라 달라집니다.
  }

  // 영어 → 한국어 번역
  async translateToKorean(text) {
    try {
      // 간단한 번역 API 사용 (예: LibreTranslate 또는 다른 무료 API)
      // 실제로는 번역 라이브러리를 설치하고 사용해야 합니다.
      // npm install @vitalets/google-translate-api
      
      // 임시로 원문 반환 (실제 구현 시 번역 라이브러리 사용)
      // const { translate } = require('@vitalets/google-translate-api');
      // const result = await translate(text, { from: 'en', to: 'ko' });
      // return result.text;
      
      return text; // 임시로 원문 반환
    } catch (error) {
      console.log('Translation error:', error);
      return text; // 실패하면 원문 반환
    }
  }

  // 여러 문장 한번에 번역
  async translateList(texts) {
    const translated = [];
    for (const text of texts) {
      translated.push(await this.translateToKorean(text));
    }
    return translated;
  }
}

export default TranslationService;

