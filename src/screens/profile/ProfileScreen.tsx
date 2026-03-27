import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { formatCurrency, getCategoryIcon, getCategoryLabel } from '../../utils/helpers';

const { width } = Dimensions.get('window');

interface Props {
  navigation: any;
}

export default function ProfileScreen({ navigation }: Props) {
  const { state } = useApp();

  const totalValue = state.clothingItems.reduce((sum, i) => sum + (i.price || 0), 0);
  const totalSpent = state.spending.reduce((sum, s) => sum + s.amount, 0);

  const monthlySpending = useMemo(() => {
    const now = new Date();
    const thisMonth = state.spending.filter((s) => {
      const d = new Date(s.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    return thisMonth.reduce((sum, s) => sum + s.amount, 0);
  }, [state.spending]);

  const spendingByCategory = useMemo(() => {
    const cats: Record<string, number> = {};
    state.spending.forEach((s) => {
      cats[s.category] = (cats[s.category] || 0) + s.amount;
    });
    return Object.entries(cats).sort((a, b) => b[1] - a[1]);
  }, [state.spending]);

  const allScores = state.outfits.map((o) => o.score || 0).filter((s) => s > 0);
  const avgScore = allScores.length > 0 ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Profile Header */}
          <Animated.View entering={FadeInDown.duration(500)}>
            <LinearGradient
              colors={Colors.gradientPrimary as unknown as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.profileHeader}
            >
              <View style={styles.avatarLarge}>
                <Text style={styles.avatarLargeText}>S</Text>
              </View>
              <Text style={styles.profileName}>Slaayyy</Text>
              <Text style={styles.profileBio}>Fashion enthusiast</Text>

              <View style={styles.profileStats}>
                <View style={styles.profileStat}>
                  <Text style={styles.profileStatValue}>{state.outfits.length}</Text>
                  <Text style={styles.profileStatLabel}>Outfits</Text>
                </View>
                <View style={styles.profileStatDivider} />
                <View style={styles.profileStat}>
                  <Text style={styles.profileStatValue}>{state.clothingItems.length}</Text>
                  <Text style={styles.profileStatLabel}>Items</Text>
                </View>
                <View style={styles.profileStatDivider} />
                <View style={styles.profileStat}>
                  <Text style={styles.profileStatValue}>
                    {avgScore > 0 ? avgScore.toFixed(1) : '—'}
                  </Text>
                  <Text style={styles.profileStatLabel}>Avg Score</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Finance Section */}
          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
            <Text style={styles.sectionTitle}>Fashion Finance</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.financeCards}
            >
              <StatCard
                title="Closet Value"
                value={formatCurrency(totalValue)}
                icon="💎"
                gradient={Colors.gradientPurple}
                delay={200}
                style={styles.financeCard}
              />
              <StatCard
                title="Total Spent"
                value={formatCurrency(totalSpent)}
                icon="💳"
                subtitle="All time"
                delay={300}
                style={styles.financeCard}
              />
              <StatCard
                title="This Month"
                value={formatCurrency(monthlySpending)}
                icon="📊"
                gradient={Colors.gradientSunset}
                delay={400}
                style={styles.financeCard}
              />
            </ScrollView>
          </Animated.View>

          {/* Spending by Category */}
          {spendingByCategory.length > 0 && (
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.section}>
              <Text style={styles.sectionTitle}>Spending by Category</Text>
              <View style={[styles.spendingCard, Shadow.sm]}>
                {spendingByCategory.map(([category, amount]) => (
                  <View key={category} style={styles.spendingRow}>
                    <Text style={styles.spendingIcon}>
                      {getCategoryIcon(category as any)}
                    </Text>
                    <Text style={styles.spendingCategory}>
                      {getCategoryLabel(category as any)}
                    </Text>
                    <View style={styles.spendingBarContainer}>
                      <View
                        style={[
                          styles.spendingBar,
                          {
                            width: `${
                              (amount / Math.max(...spendingByCategory.map((s) => s[1]))) * 100
                            }%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.spendingAmount}>{formatCurrency(amount)}</Text>
                  </View>
                ))}
              </View>
            </Animated.View>
          )}

          {/* Recent Purchases */}
          {state.spending.length > 0 && (
            <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Purchases</Text>
              {state.spending.slice(0, 5).map((entry) => (
                <View key={entry.id} style={[styles.purchaseRow, Shadow.sm]}>
                  <Text style={styles.purchaseIcon}>
                    {getCategoryIcon(entry.category)}
                  </Text>
                  <View style={styles.purchaseInfo}>
                    <Text style={styles.purchaseName}>{entry.itemName}</Text>
                    <Text style={styles.purchaseDate}>
                      {new Date(entry.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                  </View>
                  <Text style={styles.purchaseAmount}>
                    -{formatCurrency(entry.amount)}
                  </Text>
                </View>
              ))}
            </Animated.View>
          )}

          {/* Menu Items */}
          <Animated.View entering={FadeIn.delay(500)} style={styles.section}>
            <Text style={styles.sectionTitle}>Settings</Text>
            <View style={[styles.menuCard, Shadow.sm]}>
              {[
                { icon: '🔔', label: 'Notifications', subtitle: 'Daily outfit reminders' },
                { icon: '🎨', label: 'Appearance', subtitle: 'Theme & display' },
                { icon: '🔒', label: 'Privacy', subtitle: 'Data & sharing' },
                { icon: '💬', label: 'Feedback', subtitle: 'Help us improve' },
                { icon: '⭐', label: 'Rate App', subtitle: 'Love Slaayyy? Let us know!' },
              ].map((item, i) => (
                <TouchableOpacity key={item.label} style={styles.menuItem} activeOpacity={0.7}>
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                  </View>
                  <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={FadeIn.delay(600)} style={styles.footer}>
            <Text style={styles.footerText}>Slaayyy v1.0.0</Text>
            <Text style={styles.footerSubtext}>Made with love for fashion lovers</Text>
          </Animated.View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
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

  // Profile Header
  profileHeader: {
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xxl,
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarLargeText: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.textInverse,
  },
  profileName: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textInverse,
  },
  profileBio: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: Spacing.xs,
  },
  profileStats: {
    flexDirection: 'row',
    marginTop: Spacing.xl,
    gap: Spacing.xl,
  },
  profileStat: {
    alignItems: 'center',
  },
  profileStatValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.heavy,
    color: Colors.textInverse,
  },
  profileStatLabel: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  profileStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },

  // Section
  section: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },

  // Finance
  financeCards: {
    gap: Spacing.md,
  },
  financeCard: {
    width: 160,
  },

  // Spending
  spendingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  spendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  spendingIcon: {
    fontSize: 18,
    width: 24,
  },
  spendingCategory: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    width: 80,
  },
  spendingBarContainer: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.surfaceSecondary,
    overflow: 'hidden',
  },
  spendingBar: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  spendingAmount: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    width: 60,
    textAlign: 'right',
  },

  // Purchases
  purchaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  purchaseIcon: {
    fontSize: 20,
  },
  purchaseInfo: {
    flex: 1,
  },
  purchaseName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.text,
  },
  purchaseDate: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  purchaseAmount: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.error,
  },

  // Menu
  menuCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: Spacing.md,
  },
  menuIcon: {
    fontSize: 20,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.text,
  },
  menuSubtitle: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  menuArrow: {
    fontSize: FontSize.xl,
    color: Colors.textTertiary,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    marginTop: Spacing.xl,
  },
  footerText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textTertiary,
  },
  footerSubtext: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },

  bottomSpacer: {
    height: 120,
  },
});
