import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeInDown, FadeInRight, FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import OutfitCard from '../../components/OutfitCard';
import FloatingActionButton from '../../components/FloatingActionButton';
import EmptyState from '../../components/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { formatCurrency, getScoreColor } from '../../utils/helpers';
import { calculateWeeklyReward } from '../../services/aiService';

const { width } = Dimensions.get('window');

interface Props {
  navigation: any;
}

export default function HomeScreen({ navigation }: Props) {
  const { state } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const totalItems = state.clothingItems.length;
  const totalValue = state.clothingItems.reduce((sum, i) => sum + (i.price || 0), 0);
  const recentOutfits = state.outfits.slice(0, 6);
  const thisWeekOutfits = state.outfits.filter((o) => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return o.createdAt >= weekAgo;
  });
  const avgScore =
    thisWeekOutfits.length > 0
      ? thisWeekOutfits.reduce((sum, o) => sum + (o.score || 0), 0) / thisWeekOutfits.length
      : 0;

  const reward = calculateWeeklyReward(
    thisWeekOutfits.length,
    thisWeekOutfits.map((o) => o.score || 0),
    thisWeekOutfits.length, // simplified streak
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
          }
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
            <View>
              <Text style={styles.greeting}>Hello,</Text>
              <Text style={styles.title}>Your Style</Text>
            </View>
            <TouchableOpacity
              style={styles.avatar}
              onPress={() => navigation.navigate('Profile')}
            >
              <LinearGradient
                colors={Colors.gradientPrimary as unknown as [string, string]}
                style={styles.avatarGradient}
              >
                <Text style={styles.avatarText}>S</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Weekly Reward Banner */}
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <TouchableOpacity activeOpacity={0.9}>
              <LinearGradient
                colors={Colors.gradientPrimary as unknown as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.rewardBanner, Shadow.accent]}
              >
                <Text style={styles.rewardBadge}>{reward.badge}</Text>
                <View style={styles.rewardContent}>
                  <Text style={styles.rewardTitle}>Weekly Style Reward</Text>
                  <Text style={styles.rewardMessage}>{reward.message}</Text>
                </View>
                <Text style={styles.rewardArrow}>›</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Stats Row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.statsScroll}
            contentContainerStyle={styles.statsContent}
          >
            <StatCard
              title="Outfits"
              value={state.outfits.length}
              icon="📸"
              subtitle="Total logged"
              delay={200}
              style={styles.statCard}
            />
            <StatCard
              title="This Week"
              value={thisWeekOutfits.length}
              icon="🔥"
              subtitle={avgScore > 0 ? `Avg score: ${avgScore.toFixed(1)}` : 'Log outfits!'}
              gradient={Colors.gradientSunset}
              delay={300}
              style={styles.statCard}
            />
            <StatCard
              title="Closet"
              value={totalItems}
              icon="👗"
              subtitle={totalValue > 0 ? `Worth ${formatCurrency(totalValue)}` : 'Add items'}
              delay={400}
              style={styles.statCard}
            />
            <StatCard
              title="Score"
              value={avgScore > 0 ? avgScore.toFixed(1) : '—'}
              icon="⭐"
              subtitle="Weekly avg"
              gradient={Colors.gradientPurple}
              delay={500}
              style={styles.statCard}
            />
          </ScrollView>

          {/* Quick Actions */}
          <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActions}>
              {[
                { icon: '📸', label: 'Upload', screen: 'Upload' },
                { icon: '🎨', label: 'Poster', screen: 'Poster' },
                { icon: '👗', label: 'Closet', screen: 'Closet' },
                { icon: '📅', label: 'Memory', screen: 'Memory' },
              ].map((action, i) => (
                <TouchableOpacity
                  key={action.label}
                  style={styles.quickAction}
                  onPress={() => navigation.navigate(action.screen)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.quickActionIcon, Shadow.sm]}>
                    <Text style={styles.quickActionEmoji}>{action.icon}</Text>
                  </View>
                  <Text style={styles.quickActionLabel}>{action.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>

          {/* Recent Outfits */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Outfits</Text>
              {state.outfits.length > 0 && (
                <TouchableOpacity onPress={() => navigation.navigate('Memory')}>
                  <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity>
              )}
            </View>

            {recentOutfits.length > 0 ? (
              <>
                {recentOutfits[0] && (
                  <OutfitCard
                    outfit={recentOutfits[0]}
                    variant="featured"
                    onPress={() => navigation.navigate('Poster', { outfit: recentOutfits[0] })}
                  />
                )}
                <View style={styles.grid}>
                  {recentOutfits.slice(1).map((outfit, i) => (
                    <OutfitCard
                      key={outfit.id}
                      outfit={outfit}
                      index={i + 1}
                      variant="grid"
                      onPress={() => navigation.navigate('Poster', { outfit })}
                    />
                  ))}
                </View>
              </>
            ) : (
              <EmptyState
                icon="👗"
                title="No outfits yet"
                subtitle="Start logging your daily looks to track your style journey"
                actionLabel="Upload First Outfit"
                onAction={() => navigation.navigate('Upload')}
              />
            )}
          </View>

          {/* Style Tips */}
          {avgScore > 0 && (
            <Animated.View entering={FadeIn.delay(600)} style={styles.section}>
              <Text style={styles.sectionTitle}>Style Tips</Text>
              <View style={[styles.tipCard, Shadow.sm]}>
                <Text style={styles.tipEmoji}>💡</Text>
                <Text style={styles.tipText}>
                  {avgScore >= 7
                    ? 'Your style is on point! Try experimenting with new accessories.'
                    : 'Try coordinating your colors better for a more polished look.'}
                </Text>
              </View>
            </Animated.View>
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>

        <FloatingActionButton
          onPress={() => navigation.navigate('Upload')}
          icon={<Text style={styles.fabIcon}>+</Text>}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  greeting: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  avatarGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textInverse,
  },

  // Reward Banner
  rewardBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
  },
  rewardBadge: {
    fontSize: 32,
    marginRight: Spacing.md,
  },
  rewardContent: {
    flex: 1,
  },
  rewardTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
  },
  rewardMessage: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  rewardArrow: {
    fontSize: FontSize.xxl,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: FontWeight.bold,
  },

  // Stats
  statsScroll: {
    marginBottom: Spacing.xl,
  },
  statsContent: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
  },
  statCard: {
    width: 160,
  },

  // Sections
  section: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.base,
  },
  seeAll: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.accent,
    marginBottom: Spacing.base,
  },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  quickActionIcon: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionEmoji: {
    fontSize: 24,
  },
  quickActionLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  // Tips
  tipCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    gap: Spacing.md,
    alignItems: 'center',
  },
  tipEmoji: {
    fontSize: 24,
  },
  tipText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },

  // FAB
  fabIcon: {
    fontSize: 28,
    color: Colors.textInverse,
    fontWeight: FontWeight.bold,
    marginTop: -2,
  },

  bottomSpacer: {
    height: 120,
  },
});
