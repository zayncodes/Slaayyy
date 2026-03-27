import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { FadeInRight, FadeOutRight } from 'react-native-reanimated';
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from '../constants/theme';

interface Props {
  tags: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  placeholder?: string;
  suggestions?: string[];
}

const DEFAULT_SUGGESTIONS = [
  'casual', 'formal', 'streetwear', 'minimal', 'vintage',
  'sporty', 'cozy', 'date night', 'work', 'party',
  'brunch', 'travel', 'gym', 'boho', 'preppy',
];

export default function TagInput({
  tags,
  onAddTag,
  onRemoveTag,
  placeholder = 'Add a tag...',
  suggestions = DEFAULT_SUGGESTIONS,
}: Props) {
  const [input, setInput] = useState('');

  const handleSubmit = () => {
    const trimmed = input.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed)) {
      onAddTag(trimmed);
      setInput('');
    }
  };

  const availableSuggestions = suggestions.filter((s) => !tags.includes(s));

  return (
    <View style={styles.container}>
      <View style={styles.tagRow}>
        {tags.map((tag) => (
          <Animated.View
            key={tag}
            entering={FadeInRight.springify()}
            exiting={FadeOutRight.springify()}
          >
            <TouchableOpacity style={styles.tag} onPress={() => onRemoveTag(tag)}>
              <Text style={styles.tagText}>{tag}</Text>
              <Text style={styles.tagRemove}>×</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
      <TextInput
        style={styles.input}
        value={input}
        onChangeText={setInput}
        placeholder={placeholder}
        placeholderTextColor={Colors.textTertiary}
        onSubmitEditing={handleSubmit}
        returnKeyType="done"
      />
      {tags.length < 5 && (
        <View style={styles.suggestions}>
          {availableSuggestions.slice(0, 6).map((s) => (
            <TouchableOpacity
              key={s}
              style={styles.suggestion}
              onPress={() => onAddTag(s)}
            >
              <Text style={styles.suggestionText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    gap: Spacing.xs,
  },
  tagText: {
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    fontWeight: FontWeight.medium,
  },
  tagRemove: {
    fontSize: FontSize.md,
    color: 'rgba(255,255,255,0.8)',
    marginTop: -1,
  },
  input: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontSize: FontSize.base,
    color: Colors.text,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  suggestion: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  suggestionText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
});
