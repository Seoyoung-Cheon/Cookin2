import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Card } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

const RecipeCard = ({ recipe, onPress }) => {
  return (
    <Card style={styles.card} onPress={onPress}>
      {recipe.imageUrl ? (
        <Image source={{ uri: recipe.imageUrl }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons name="image-outline" size={64} color="#999" />
        </View>
      )}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.displayTitle}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {recipe.displayDescription}
        </Text>
        <View style={styles.infoRow}>
          <View style={styles.infoChip}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.infoText}>{recipe.cookingTime}분</Text>
          </View>
          <View style={styles.infoChip}>
            <Ionicons name="people-outline" size={16} color="#666" />
            <Text style={styles.infoText}>{recipe.servingSize}인분</Text>
          </View>
          {recipe.rating != null && (
            <View style={styles.infoChip}>
              <Ionicons name="star-outline" size={16} color="#666" />
              <Text style={styles.infoText}>
                {recipe.rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
  },
});

export default RecipeCard;

