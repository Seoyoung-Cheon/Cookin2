import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const RecipeDetailScreen = ({ route }) => {
  const { recipe } = route.params;

  const InfoChip = ({ icon, label }) => (
    <View style={styles.infoChip}>
      <Ionicons name={icon} size={18} color="#666" />
      <Text style={styles.infoChipText}>{label}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {recipe.imageUrl && (
          <Image source={{ uri: recipe.imageUrl }} style={styles.image} />
        )}
        <Text style={styles.title}>{recipe.displayTitle}</Text>
        <Text style={styles.description}>{recipe.displayDescription}</Text>
        <View style={styles.infoRow}>
          <InfoChip icon="time-outline" label={`${recipe.cookingTime}분`} />
          {recipe.difficulty && (
            <InfoChip icon="star-outline" label={recipe.difficulty} />
          )}
        </View>
        <Text style={styles.sectionTitle}>필요한 재료</Text>
        {recipe.displayIngredients.map((ingredient, index) => (
          <View key={index} style={styles.ingredientRow}>
            <Ionicons name="checkmark-circle-outline" size={20} color="#4caf50" />
            <Text style={styles.ingredientText}>
              {ingredient.displayName || ingredient.name}
            </Text>
            {ingredient.quantity != null && ingredient.unit && (
              <Text style={styles.ingredientQuantity}>
                {ingredient.quantity} {ingredient.unit}
              </Text>
            )}
          </View>
        ))}
        <Text style={styles.sectionTitle}>조리 방법</Text>
        {recipe.displaySteps.map((step, index) => (
          <View key={index} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
    resizeMode: 'cover',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  infoChipText: {
    fontSize: 14,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 24,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  ingredientText: {
    flex: 1,
    fontSize: 16,
  },
  ingredientQuantity: {
    fontSize: 14,
    color: '#666',
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ff6b35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
});

export default RecipeDetailScreen;

