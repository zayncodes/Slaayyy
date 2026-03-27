import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors, BorderRadius, FontSize, FontWeight, Shadow, Spacing } from '../constants/theme';

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
  gradient?: readonly string[];
  delay?: number;
  style?: ViewStyle;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  gradient,
  delay = 0,
  style,
}: Props) {
  const content = (
    <>
      <View style={styles.header}>
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <Text style={[styles.title, gradient && styles.titleLight]}>{title}</Text>
      </View>
      <Text style={[styles.value, gradient && styles.valueLight]}>{value}</Text>
      {subtitle && (
        <Text style={[styles.subtitle, gradient && styles.subtitleLight]}>
          {subtitle}
        </Text>
      )}
    </>
  );

  if (gradient) {
    return (
      <Animated.View entering={FadeInDown.delay(delay).springify()} style={style}>
        <LinearGradient
          colors={gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.card, Shadow.lg]}
        >
          {content}
        </LinearGradient>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify()}
      style={[styles.card, styles.cardLight, Shadow.md, style]}
    >
      {content}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    minWidth: 150,
  },
  cardLight: {
    backgroundColor: Colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  icon: {
    fontSize: 18,
  },
  title: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  titleLight: {
    color: 'rgba(255,255,255,0.8)',
  },
  value: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  valueLight: {
    color: Colors.textInverse,
  },
  subtitle: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },
  subtitleLight: {
    color: 'rgba(255,255,255,0.7)',
  },
});
