import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import ScoreRing from '../../components/ScoreRing';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { getStyleEmoji, getScoreColor } from '../../utils/helpers';
import {
  calculateWeeklyReward,
  generateStyleAdvice,
  detectStyleCategory,
} from '../../services/aiService';

interface Props {
  navigation: any;
}

export default function AICoachScreen({ navigation }: Props) {
  const { state } = useApp();

  const weekOutfits = useMemo(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return state.outfits.filter((o) => new Date(o.createdAt) >= weekAgo);
  }, [state.outfits]);

  const allScores = state.outfits.map((o) => o.score || 0).filter((s) => s > 0);
  const avgScore = allScores.length > 0 ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;
  const bestScore = allScores.length > 0 ? Math.max(...allScores) : 0;
  const weekScores = weekOutfits.map((o) => o.score || 0).filter((s) => s > 0);
  const weekAvg = weekScores.length > 0 ? weekScores.reduce((a, b) => a + b, 0) / weekScores.length : 0;

  const reward = calculateWeeklyReward(weekOutfits.length, weekScores, weekOutfits.length);

  // Detect dominant style
  const allTags = state.outfits.flatMap((o) => o.tags);
  const dominantStyle = detectStyleCategory(allTags);

  // Generate tips
  const tips = generateStyleAdvice(avgScore, dominantStyle, state.clothingItems);

  // Style distribution
  const styleCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    state.outfits.forEach((o) => {
      if (o.aiCategory) {
        counts[o.aiCategory] = (counts[o.aiCategory] || 0) + 1;
      }
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [state.outfits]);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
            <Text style={styles.title}>Style Coach</Text>
            <Text style={styles.subtitle}>AI-powered fashion insights</Text>
          </Animated.View>

          {/* Score Overview */}
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <LinearGradient
              colors={Colors.gradientPrimary as unknown as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.scoreCard, Shadow.lg]}
            >
              <View style={styles.scoreLeft}>
                <Text style={styles.scoreCardTitle}>Your Style Score</Text>
                <Text style={styles.scoreCardSubtitle}>
                  Based on {state.outfits.length} outfits
                </Text>
                <View style={styles.scoreStats}>
                  <View style={styles.scoreStat}>
                    <Text style={styles.scoreStatValue}>{avgScore.toFixed(1)}</Text>
                    <Text style={styles.scoreStatLabel}>Average</Text>
                  </View>
                  <View style={styles.scoreStatDivider} />
                  <View style={styles.scoreStat}>
                    <Text style={styles.scoreStatValue}>{bestScore}</Text>
                    <Text style={styles.scoreStatLabel}>Best</Text>
                  </View>
                  <View style={styles.scoreStatDivider} />
                  <View style={styles.scoreStat}>
                    <Text style={styles.scoreStatValue}>{weekAvg.toFixed(1)}</Text>
                    <Text style={styles.scoreStatLabel}>This Week</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Weekly Reward */}
          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
            <Text style={styles.sectionTitle}>Weekly Reward</Text>
            <View style={[styles.rewardCard, Shadow.md]}>
              <Text style={styles.rewardBadge}>{reward.badge}</Text>
              <View style={styles.rewardContent}>
                <Text style={styles.rewardMessage}>{reward.message}</Text>
                <View style={styles.rewardStats}>
                  <Text style={styles.rewardStat}>
                    {weekOutfits.length}/7 outfits logged
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* Style Distribution */}
          {styleCounts.length > 0 && (
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.section}>
              <Text style={styles.sectionTitle}>Your Style DNA</Text>
              <View style={[styles.dnaCard, Shadow.sm]}>
                {styleCounts.map(([style, count], i) => {
                  const percentage = (count / state.outfits.length) * 100;
                  return (
                    <View key={style} style={styles.dnaRow}>
                      <Text style={styles.dnaEmoji}>
                        {getStyleEmoji(style as any)}
                      </Text>
                      <Text style={styles.dnaStyle}>
                        {style.charAt(0).toUpperCase() + style.slice(1)}
                      </Text>
                      <View style={styles.dnaBarContainer}>
                        <View
                          style={[
                            styles.dnaBar,
                            { width: `${percentage}%` },
                          ]}
                        />
                      </View>
                      <Text style={styles.dnaCount}>{count}</Text>
                    </View>
                  );
                })}
              </View>
            </Animated.View>
          )}

          {/* AI Tips */}
          <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.section}>
            <Text style={styles.sectionTitle}>Style Tips</Text>
            {tips.map((tip, i) => (
              <Animated.View
                key={i}
                entering={FadeIn.delay(500 + i * 100)}
                style={[styles.tipCard, Shadow.sm]}
              >
                <View style={styles.tipNumber}>
                  <Text style={styles.tipNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.tipText}>{tip}</Text>
              </Animated.View>
            ))}
          </Animated.View>

          {/* Score History */}
          {allScores.length > 0 && (
            <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Scores</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scoresRow}
              >
                {state.outfits.slice(0, 10).map((outfit, i) => (
                  <TouchableOpacity
                    key={outfit.id}
                    style={[styles.scoreHistoryItem, Shadow.sm]}
                    onPress={() => navigation.navigate('Poster', { outfit })}
                  >
                    <Text
                      style={[
                        styles.scoreHistoryValue,
                        { color: getScoreColor(outfit.score || 0) },
                      ]}
                    >
                      {outfit.score || '—'}
                    </Text>
                    <Text style={styles.scoreHistoryDate}>
                      {new Date(outfit.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Animated.View>
          )}

          {state.outfits.length === 0 && (
            <Animated.View entering={FadeIn.delay(300)} style={styles.emptySection}>
              <Text style={styles.emptyIcon}>🤖</Text>
              <Text style={styles.emptyTitle}>Start Tracking</Text>
              <Text style={styles.emptySubtitle}>
                Upload outfits to unlock AI-powered style insights and tips
              </Text>
              <GradientButton
                title="Upload Outfit"
                onPress={() => navigation.navigate('Upload')}
                size="md"
              />
            </Animated.View>
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// Need to import this for the empty state button
import GradientButton from '../../components/GradientButton';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  safe: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },

  // Score Card
  scoreCard: {
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  scoreLeft: {
    flex: 1,
  },
  scoreCardTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textInverse,
  },
  scoreCardSubtitle: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    marginTop: Spacing.xs,
  },
  scoreStats: {
    flexDirection: 'row',
    marginTop: Spacing.lg,
    gap: Spacing.base,
  },
  scoreStat: {
    alignItems: 'center',
  },
  scoreStatValue: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.heavy,
    color: Colors.textInverse,
  },
  scoreStatLabel: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  scoreStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },

  // Section
  section: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },

  // Reward
  rewardCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md,
  },
  rewardBadge: {
    fontSize: 40,
  },
  rewardContent: {
    flex: 1,
  },
  rewardMessage: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    lineHeight: 22,
  },
  rewardStats: {
    marginTop: Spacing.sm,
  },
  rewardStat: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },

  // Style DNA
  dnaCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  dnaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dnaEmoji: {
    fontSize: 18,
    width: 24,
  },
  dnaStyle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    width: 80,
  },
  dnaBarContainer: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.surfaceSecondary,
    overflow: 'hidden',
  },
  dnaBar: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  dnaCount: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    width: 24,
    textAlign: 'right',
  },

  // Tips
  tipCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    alignItems: 'center',
    gap: Spacing.md,
  },
  tipNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipNumberText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.accent,
  },
  tipText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },

  // Score History
  scoresRow: {
    gap: Spacing.md,
  },
  scoreHistoryItem: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    minWidth: 60,
  },
  scoreHistoryValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  scoreHistoryDate: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 4,
  },

  // Empty
  emptySection: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xxxl,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },

  bottomSpacer: {
    height: 120,
  },
});
