import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { ClothingItem } from '../types';
import { Colors, BorderRadius, FontSize, FontWeight, Shadow, Spacing } from '../constants/theme';
import { getCategoryIcon, formatCurrency } from '../utils/helpers';

interface Props {
  item: ClothingItem;
  index?: number;
  onPress?: () => void;
  compact?: boolean;
}

export default function ClothingItemCard({ item, index = 0, onPress, compact }: Props) {
  if (compact) {
    return (
      <TouchableOpacity style={[styles.compact, Shadow.sm]} onPress={onPress} activeOpacity={0.8}>
        {item.imageUrl || item.localUri ? (
          <Image source={{ uri: item.imageUrl || item.localUri }} style={styles.compactImage} />
        ) : (
          <View style={styles.compactPlaceholder}>
            <Text style={styles.compactEmoji}>{getCategoryIcon(item.category)}</Text>
          </View>
        )}
        <Text style={styles.compactName} numberOfLines={1}>{item.name}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <Animated.View entering={FadeInUp.delay(index * 60).springify()}>
      <TouchableOpacity style={[styles.card, Shadow.md]} onPress={onPress} activeOpacity={0.8}>
        {item.imageUrl || item.localUri ? (
          <Image source={{ uri: item.imageUrl || item.localUri }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderEmoji}>{getCategoryIcon(item.category)}</Text>
          </View>
        )}
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
            {item.isFavorite && <Text>❤️</Text>}
          </View>
          <Text style={styles.category}>
            {getCategoryIcon(item.category)} {item.category}
          </Text>
          <View style={styles.metaRow}>
            {item.brand && (
              <Text style={styles.brand}>{item.brand}</Text>
            )}
            {item.price !== undefined && (
              <Text style={styles.price}>{formatCurrency(item.price)}</Text>
            )}
          </View>
          <Text style={styles.worn}>Worn {item.timesWorn}x</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  image: {
    width: 80,
    height: 100,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceSecondary,
  },
  placeholder: {
    width: 80,
    height: 100,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: {
    fontSize: 32,
  },
  info: {
    flex: 1,
    marginLeft: Spacing.md,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    flex: 1,
  },
  category: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  brand: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
  price: {
    fontSize: FontSize.xs,
    color: Colors.accent,
    fontWeight: FontWeight.semibold,
  },
  worn: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 4,
  },

  // Compact
  compact: {
    width: 80,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
  },
  compactImage: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceSecondary,
  },
  compactPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactEmoji: {
    fontSize: 24,
  },
  compactName: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});
