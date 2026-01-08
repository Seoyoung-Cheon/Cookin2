# COOKIN - 레시피 앱

React Native와 Expo Go를 사용하여 개발된 레시피 검색 앱입니다.

## 기능

- 재료 기반 레시피 검색
- 레시피 상세 정보 보기
- 영어 레시피 자동 번역 (한국어)
- 한글 재료명 자동 변환 (영어)
- 즐겨찾기 기능
- 로컬 저장소를 통한 데이터 관리

## 시작하기

### 사전 요구사항

- Node.js (v14 이상)
- npm 또는 yarn
- Expo Go 앱 (스마트폰에 설치)

### 설치

1. 프로젝트 디렉토리로 이동:
```bash
cd recipe_app
```

2. 의존성 설치:
```bash
npm install
```

3. 앱 실행:
```bash
npm start
```

4. Expo Go 앱에서 QR 코드를 스캔하여 앱 실행

## 프로젝트 구조

```
recipe_app/
├── src/
│   ├── components/      # 재사용 가능한 컴포넌트
│   ├── contexts/       # Context API (상태 관리)
│   ├── models/         # 데이터 모델
│   ├── screens/        # 화면 컴포넌트
│   ├── services/       # API 및 데이터베이스 서비스
│   └── utils/          # 유틸리티 함수
├── assets/             # 이미지, 폰트 등
└── App.js             # 메인 앱 파일
```

## 주요 기술 스택

- React Native
- Expo
- React Navigation
- React Native Paper (UI 컴포넌트)
- Context API (상태 관리)
- AsyncStorage (로컬 저장소)
- Axios (HTTP 클라이언트)

## API 설정

`src/utils/constants.js` 파일에서 Spoonacular API 키를 설정하세요.

```javascript
export const ApiConstants = {
  spoonacularApiKey: 'YOUR_API_KEY_HERE',
  spoonacularBaseUrl: 'https://api.spoonacular.com',
};
```

## 라이선스

이 프로젝트는 개인 사용 목적으로 제작되었습니다.

