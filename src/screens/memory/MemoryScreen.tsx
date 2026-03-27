import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import OutfitCard from '../../components/OutfitCard';
import EmptyState from '../../components/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { getCalendarDateString, getYearsAgo, formatDate } from '../../utils/helpers';

const { width } = Dimensions.get('window');

type ViewMode = 'calendar' | 'timeline' | 'onthisday';

interface Props {
  navigation: any;
}

export default function MemoryScreen({ navigation }: Props) {
  const { state } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const [selectedDate, setSelectedDate] = useState<string>(
    getCalendarDateString(new Date()),
  );

  const today = new Date();

  // On This Day outfits
  const onThisDayOutfits = useMemo(
    () =>
      state.outfits.filter((o) => {
        const d = new Date(o.createdAt);
        return (
          d.getMonth() === today.getMonth() &&
          d.getDate() === today.getDate() &&
          d.getFullYear() !== today.getFullYear()
        );
      }),
    [state.outfits],
  );

  // Calendar marked dates
  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};
    state.outfits.forEach((o) => {
      const key = getCalendarDateString(new Date(o.createdAt));
      marks[key] = {
        marked: true,
        dotColor: Colors.accent,
        selected: key === selectedDate,
        selectedColor: Colors.accent,
      };
    });
    if (!marks[selectedDate]) {
      marks[selectedDate] = { selected: true, selectedColor: Colors.accentSoft };
    }
    return marks;
  }, [state.outfits, selectedDate]);

  // Outfits for selected date
  const selectedDateOutfits = useMemo(
    () =>
      state.outfits.filter(
        (o) => getCalendarDateString(new Date(o.createdAt)) === selectedDate,
      ),
    [state.outfits, selectedDate],
  );

  // Group outfits by month for timeline
  const timelineGroups = useMemo(() => {
    const groups: Record<string, typeof state.outfits> = {};
    state.outfits.forEach((o) => {
      const d = new Date(o.createdAt);
      const key = `${d.toLocaleString('default', { month: 'long' })} ${d.getFullYear()}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(o);
    });
    return Object.entries(groups);
  }, [state.outfits]);

  const renderViewToggle = () => (
    <View style={styles.toggleRow}>
      {(['timeline', 'calendar', 'onthisday'] as ViewMode[]).map((mode) => (
        <TouchableOpacity
          key={mode}
          style={[styles.toggleBtn, viewMode === mode && styles.toggleBtnActive]}
          onPress={() => setViewMode(mode)}
        >
          <Text
            style={[
              styles.toggleText,
              viewMode === mode && styles.toggleTextActive,
            ]}
          >
            {mode === 'onthisday' ? 'On This Day' : mode.charAt(0).toUpperCase() + mode.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
            <Text style={styles.title}>Memories</Text>
            <Text style={styles.subtitle}>Your style journey over time</Text>
          </Animated.View>

          {renderViewToggle()}

          {/* On This Day */}
          {viewMode === 'onthisday' && (
            <Animated.View entering={FadeIn.duration(300)} style={styles.content}>
              <View style={[styles.onThisDayHeader, Shadow.sm]}>
                <Text style={styles.onThisDayEmoji}>📸</Text>
                <Text style={styles.onThisDayTitle}>On This Day</Text>
                <Text style={styles.onThisDayDate}>
                  {today.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </Text>
              </View>

              {onThisDayOutfits.length > 0 ? (
                onThisDayOutfits.map((outfit, i) => (
                  <View key={outfit.id} style={styles.memoryCard}>
                    <Text style={styles.yearsAgo}>
                      {getYearsAgo(new Date(outfit.createdAt))} year{getYearsAgo(new Date(outfit.createdAt)) > 1 ? 's' : ''} ago
                    </Text>
                    <OutfitCard
                      outfit={outfit}
                      index={i}
                      variant="list"
                      onPress={() => navigation.navigate('Poster', { outfit })}
                    />
                  </View>
                ))
              ) : (
                <EmptyState
                  icon="🕰️"
                  title="No memories yet"
                  subtitle="Keep logging outfits and check back to see what you wore on this day in the past"
                />
              )}
            </Animated.View>
          )}

          {/* Calendar View */}
          {viewMode === 'calendar' && (
            <Animated.View entering={FadeIn.duration(300)} style={styles.content}>
              <View style={[styles.calendarContainer, Shadow.md]}>
                <Calendar
                  markedDates={markedDates}
                  onDayPress={(day: { dateString: string }) => setSelectedDate(day.dateString)}
                  theme={{
                    backgroundColor: Colors.surface,
                    calendarBackground: Colors.surface,
                    textSectionTitleColor: Colors.textSecondary,
                    selectedDayBackgroundColor: Colors.accent,
                    selectedDayTextColor: Colors.textInverse,
                    todayTextColor: Colors.accent,
                    dayTextColor: Colors.text,
                    textDisabledColor: Colors.textTertiary,
                    dotColor: Colors.accent,
                    monthTextColor: Colors.text,
                    arrowColor: Colors.accent,
                    textDayFontWeight: FontWeight.medium,
                    textMonthFontWeight: FontWeight.bold,
                    textDayHeaderFontWeight: FontWeight.semibold,
                    textDayFontSize: FontSize.base,
                    textMonthFontSize: FontSize.md,
                    textDayHeaderFontSize: FontSize.xs,
                  }}
                />
              </View>

              {selectedDateOutfits.length > 0 ? (
                <View style={styles.selectedOutfits}>
                  <Text style={styles.selectedDate}>{selectedDate}</Text>
                  {selectedDateOutfits.map((outfit, i) => (
                    <OutfitCard
                      key={outfit.id}
                      outfit={outfit}
                      index={i}
                      variant="list"
                      onPress={() => navigation.navigate('Poster', { outfit })}
                    />
                  ))}
                </View>
              ) : (
                <View style={styles.noOutfitsDate}>
                  <Text style={styles.noOutfitsText}>No outfits on this day</Text>
                </View>
              )}
            </Animated.View>
          )}

          {/* Timeline View */}
          {viewMode === 'timeline' && (
            <Animated.View entering={FadeIn.duration(300)} style={styles.content}>
              {timelineGroups.length > 0 ? (
                timelineGroups.map(([month, outfits]) => (
                  <View key={month} style={styles.timelineGroup}>
                    <Text style={styles.timelineMonth}>{month}</Text>
                    {outfits.map((outfit, i) => (
                      <OutfitCard
                        key={outfit.id}
                        outfit={outfit}
                        index={i}
                        variant="list"
                        onPress={() => navigation.navigate('Poster', { outfit })}
                      />
                    ))}
                  </View>
                ))
              ) : (
                <EmptyState
                  icon="📅"
                  title="No outfits logged"
                  subtitle="Start tracking your daily looks to build your timeline"
                  actionLabel="Log Your First Look"
                  onAction={() => navigation.navigate('Upload')}
                />
              )}
            </Animated.View>
          )}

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

  // Toggle
  toggleRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  toggleBtn: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  toggleBtnActive: {
    backgroundColor: Colors.accent,
  },
  toggleText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  toggleTextActive: {
    color: Colors.textInverse,
  },

  content: {
    paddingHorizontal: Spacing.base,
  },

  // On This Day
  onThisDayHeader: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  onThisDayEmoji: {
    fontSize: 36,
    marginBottom: Spacing.sm,
  },
  onThisDayTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  onThisDayDate: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  memoryCard: {
    marginBottom: Spacing.md,
  },
  yearsAgo: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.accent,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Calendar
  calendarContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  selectedOutfits: {
    marginTop: Spacing.sm,
  },
  selectedDate: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  noOutfitsDate: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  noOutfitsText: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },

  // Timeline
  timelineGroup: {
    marginBottom: Spacing.xl,
  },
  timelineMonth: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },

  bottomSpacer: {
    height: 120,
  },
});
