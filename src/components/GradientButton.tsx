import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Colors, BorderRadius, FontSize, FontWeight, Shadow, Spacing, Animation } from '../constants/theme';

interface Props {
  title: string;
  onPress: () => void;
  gradient?: readonly string[];
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function GradientButton({
  title,
  onPress,
  gradient = Colors.gradientPrimary,
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'md',
  icon,
  style,
  textStyle,
}: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, Animation.spring);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, Animation.spring);
  };

  const sizeStyles = {
    sm: { height: 40, paddingHorizontal: Spacing.base },
    md: { height: 50, paddingHorizontal: Spacing.xl },
    lg: { height: 56, paddingHorizontal: Spacing.xxl },
  };

  const fontSizes = { sm: FontSize.sm, md: FontSize.base, lg: FontSize.md };

  if (variant === 'outline') {
    return (
      <AnimatedTouchable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[animatedStyle, styles.outline, sizeStyles[size], disabled && styles.disabled, style]}
        activeOpacity={0.8}
      >
        {icon}
        <Text style={[styles.outlineText, { fontSize: fontSizes[size] }, textStyle]}>
          {title}
        </Text>
      </AnimatedTouchable>
    );
  }

  if (variant === 'secondary') {
    return (
      <AnimatedTouchable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[animatedStyle, styles.secondary, sizeStyles[size], disabled && styles.disabled, style]}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color={Colors.accent} size="small" />
        ) : (
          <>
            {icon}
            <Text style={[styles.secondaryText, { fontSize: fontSizes[size] }, textStyle]}>
              {title}
            </Text>
          </>
        )}
      </AnimatedTouchable>
    );
  }

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[animatedStyle, disabled && styles.disabled, style]}
      activeOpacity={0.9}
    >
      <LinearGradient
        colors={gradient as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.gradient, sizeStyles[size], Shadow.accent]}
      >
        {loading ? (
          <ActivityIndicator color="#FFF" size="small" />
        ) : (
          <>
            {icon}
            <Text style={[styles.text, { fontSize: fontSizes[size] }, textStyle]}>
              {title}
            </Text>
          </>
        )}
      </LinearGradient>
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  text: {
    color: Colors.textInverse,
    fontWeight: FontWeight.semibold,
    letterSpacing: 0.3,
  },
  outline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.accent,
    gap: Spacing.sm,
  },
  outlineText: {
    color: Colors.accent,
    fontWeight: FontWeight.semibold,
  },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.accentSoft,
    gap: Spacing.sm,
  },
  secondaryText: {
    color: Colors.accent,
    fontWeight: FontWeight.semibold,
  },
  disabled: {
    opacity: 0.5,
  },
});
