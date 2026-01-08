import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRecipe } from '../contexts/RecipeContext';
import RecipeCard from '../components/RecipeCard';
import { Ionicons } from '@expo/vector-icons';

const RecipeSearchScreen = ({ navigation }) => {
  const [ingredientText, setIngredientText] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const { recipes, isLoading, error, searchRecipes, clearSearchResults } =
    useRecipe();

  useEffect(() => {
    // 화면 진입 시 검색 결과 초기화
    clearSearchResults();
  }, []);

  const addIngredient = () => {
    const ingredient = ingredientText.trim();
    if (ingredient && !selectedIngredients.includes(ingredient)) {
      setSelectedIngredients([...selectedIngredients, ingredient]);
      setIngredientText('');
    }
  };

  const removeIngredient = (ingredient) => {
    setSelectedIngredients(
      selectedIngredients.filter((item) => item !== ingredient)
    );
  };

  const handleSearch = async () => {
    if (selectedIngredients.length === 0) {
      Alert.alert('알림', '재료를 하나 이상 추가해주세요.');
      return;
    }

    await searchRecipes(selectedIngredients);

    if (recipes.length === 0 && !isLoading && !error) {
      Alert.alert(
        '알림',
        '검색 결과가 없습니다. 다른 재료를 시도해보세요.'
      );
    }

    if (error) {
      Alert.alert('오류', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchSection}>
        <Text style={styles.sectionTitle}>음식 재료를 입력하세요</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="예: 양파, 당근, 감자, 닭고기"
            value={ingredientText}
            onChangeText={setIngredientText}
            onSubmitEditing={addIngredient}
          />
          <TouchableOpacity style={styles.addButton} onPress={addIngredient}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        {selectedIngredients.length > 0 && (
          <>
            <Text style={styles.label}>선택한 재료:</Text>
            <View style={styles.chipContainer}>
              {selectedIngredients.map((ingredient, index) => (
                <View key={index} style={styles.chip}>
                  <Text style={styles.chipText}>{ingredient}</Text>
                  <TouchableOpacity
                    onPress={() => removeIngredient(ingredient)}
                  >
                    <Ionicons name="close-circle" size={18} color="#666" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.searchButton, isLoading && styles.disabledButton]}
              onPress={handleSearch}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="restaurant-outline" size={20} color="#fff" />
                  <Text style={styles.searchButtonText}>요리하기</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>
      <View style={styles.divider} />
      <ScrollView style={styles.resultsSection}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#ff6b35" />
            <Text style={styles.loadingText}>레시피를 찾고 있어요...</Text>
            <Text style={styles.loadingSubtext}>잠시만 기다려주세요</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={64} color="#f44336" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : recipes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              재료를 추가하고 "요리하기" 버튼을 눌러주세요.
            </Text>
          </View>
        ) : (
          recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onPress={() =>
                navigation.navigate('RecipeDetail', { recipe })
              }
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  searchSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#ff6b35',
    borderRadius: 8,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 12,
    marginBottom: 8,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff3e0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipText: {
    fontSize: 14,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ff6b35',
    paddingVertical: 16,
    borderRadius: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  resultsSection: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 24,
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  errorText: {
    color: '#f44336',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default RecipeSearchScreen;

