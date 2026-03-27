import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeInUp,
} from 'react-native-reanimated';
import { Colors, Shadow, Animation } from '../constants/theme';

interface Props {
  onPress: () => void;
  icon: React.ReactNode;
  gradient?: readonly string[];
  size?: number;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function FloatingActionButton({
  onPress,
  icon,
  gradient = Colors.gradientPrimary,
  size = 60,
}: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInUp.springify()}
      style={styles.container}
    >
      <AnimatedTouchable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.9, Animation.springBouncy);
        }}
        onPressOut={() => {
          scale.value = withSpring(1, Animation.springBouncy);
        }}
        style={[animatedStyle]}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.button,
            Shadow.accent,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          {icon}
        </LinearGradient>
      </AnimatedTouchable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    zIndex: 100,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
