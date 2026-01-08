import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

const IngredientChip = ({ ingredient, onDelete, isSelected = false }) => {
  return (
    <Chip
      icon={() => (
        <Ionicons
          name={isSelected ? 'checkmark-circle' : 'restaurant-outline'}
          size={18}
          color={isSelected ? '#fff' : '#666'}
        />
      )}
      onClose={onDelete}
      style={[styles.chip, isSelected && styles.selectedChip]}
      textStyle={styles.chipText}
    >
      {ingredient.displayName || ingredient.name}
    </Chip>
  );
};

const styles = StyleSheet.create({
  chip: {
    margin: 4,
  },
  selectedChip: {
    backgroundColor: '#4caf50',
  },
  chipText: {
    fontSize: 14,
  },
});

export default IngredientChip;

