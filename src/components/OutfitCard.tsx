import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Outfit } from '../types';
import { Colors, BorderRadius, FontSize, FontWeight, Shadow, Spacing } from '../constants/theme';
import { formatShortDate, getRelativeTime, getScoreColor, getScoreLabel } from '../utils/helpers';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.base * 3) / 2;

interface Props {
  outfit: Outfit;
  index?: number;
  onPress?: () => void;
  variant?: 'grid' | 'list' | 'featured';
}

export default function OutfitCard({ outfit, index = 0, onPress, variant = 'grid' }: Props) {
  if (variant === 'featured') {
    return (
      <Animated.View entering={FadeInUp.delay(index * 100).springify()}>
        <TouchableOpacity
          style={[styles.featuredCard, Shadow.lg]}
          onPress={onPress}
          activeOpacity={0.9}
        >
          <Image
            source={{ uri: outfit.imageUrl || outfit.localUri }}
            style={styles.featuredImage}
          />
          <View style={styles.featuredOverlay}>
            <View style={styles.featuredBottom}>
              <View>
                <Text style={styles.featuredDate}>
                  {formatShortDate(outfit.createdAt)}
                </Text>
                {outfit.tags.length > 0 && (
                  <Text style={styles.featuredTags}>
                    {outfit.tags.slice(0, 3).join(' · ')}
                  </Text>
                )}
              </View>
              {outfit.score !== undefined && (
                <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(outfit.score) }]}>
                  <Text style={styles.scoreText}>{outfit.score}</Text>
                  <Text style={styles.scoreLabel}>{getScoreLabel(outfit.score)}</Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  if (variant === 'list') {
    return (
      <Animated.View entering={FadeInUp.delay(index * 80).springify()}>
        <TouchableOpacity
          style={[styles.listCard, Shadow.sm]}
          onPress={onPress}
          activeOpacity={0.8}
        >
          <Image
            source={{ uri: outfit.imageUrl || outfit.localUri }}
            style={styles.listImage}
          />
          <View style={styles.listContent}>
            <Text style={styles.listDate}>{formatShortDate(outfit.createdAt)}</Text>
            <Text style={styles.listTime}>{getRelativeTime(outfit.createdAt)}</Text>
            {outfit.tags.length > 0 && (
              <View style={styles.tagRow}>
                {outfit.tags.slice(0, 2).map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
          {outfit.score !== undefined && (
            <View style={styles.listScore}>
              <Text style={[styles.listScoreValue, { color: getScoreColor(outfit.score) }]}>
                {outfit.score}
              </Text>
              <Text style={styles.listScoreMax}>/10</Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  // Grid variant (default)
  return (
    <Animated.View entering={FadeInUp.delay(index * 80).springify()}>
      <TouchableOpacity
        style={[styles.gridCard, Shadow.md]}
        onPress={onPress}
        activeOpacity={0.85}
      >
        <Image
          source={{ uri: outfit.imageUrl || outfit.localUri }}
          style={styles.gridImage}
        />
        <View style={styles.gridInfo}>
          <Text style={styles.gridDate}>{formatShortDate(outfit.createdAt)}</Text>
          {outfit.score !== undefined && (
            <Text style={[styles.gridScore, { color: getScoreColor(outfit.score) }]}>
              {outfit.score}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Grid
  gridCard: {
    width: CARD_WIDTH,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
    marginBottom: Spacing.base,
  },
  gridImage: {
    width: '100%',
    height: CARD_WIDTH * 1.3,
    backgroundColor: Colors.surfaceSecondary,
  },
  gridInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
  },
  gridDate: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  gridScore: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
  },

  // Featured
  featuredCard: {
    width: width - Spacing.base * 2,
    height: 400,
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.surfaceSecondary,
  },
  featuredOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    background: 'transparent',
  },
  featuredBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: Spacing.lg,
    paddingTop: Spacing.xxxl,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  featuredDate: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textInverse,
  },
  featuredTags: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: Spacing.xs,
  },
  scoreBadge: {
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  scoreText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textInverse,
  },
  scoreLabel: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: FontWeight.medium,
  },

  // List
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  listImage: {
    width: 60,
    height: 80,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceSecondary,
  },
  listContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  listDate: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
  },
  listTime: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  tagRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  tag: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  listScore: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  listScoreValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  listScoreMax: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
});
