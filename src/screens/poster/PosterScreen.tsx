import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Sharing from 'expo-sharing';
import ViewShot from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Outfit, PosterStyle } from '../../types';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import GradientButton from '../../components/GradientButton';
import ScoreRing from '../../components/ScoreRing';
import { formatDate, getScoreLabel } from '../../utils/helpers';

const { width } = Dimensions.get('window');

const POSTER_STYLES: PosterStyle[] = [
  {
    id: 'minimal',
    name: 'Minimal',
    gradient: ['#1A1A2E', '#2D2D44'],
    textColor: '#FFFFFF',
    fontStyle: 'sans',
  },
  {
    id: 'sunset',
    name: 'Sunset',
    gradient: ['#E94560', '#FF9500'],
    textColor: '#FFFFFF',
    fontStyle: 'sans',
  },
  {
    id: 'arctic',
    name: 'Arctic',
    gradient: ['#667eea', '#764ba2'],
    textColor: '#FFFFFF',
    fontStyle: 'serif',
  },
  {
    id: 'mint',
    name: 'Mint',
    gradient: ['#11998e', '#38ef7d'],
    textColor: '#FFFFFF',
    fontStyle: 'mono',
  },
  {
    id: 'noir',
    name: 'Noir',
    gradient: ['#000000', '#1a1a1a'],
    textColor: '#FFFFFF',
    fontStyle: 'serif',
  },
  {
    id: 'blush',
    name: 'Blush',
    gradient: ['#ffecd2', '#fcb69f'],
    textColor: '#1A1A2E',
    fontStyle: 'sans',
  },
];

interface Props {
  navigation: any;
  route: { params?: { outfit?: Outfit } };
}

export default function PosterScreen({ navigation, route }: Props) {
  const outfit = route.params?.outfit;
  const [selectedStyle, setSelectedStyle] = useState<PosterStyle>(POSTER_STYLES[0]);
  const viewShotRef = useRef<ViewShot>(null);

  if (!outfit) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safe} edges={['top']}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.backButton}>‹ Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Poster</Text>
            <View style={{ width: 50 }} />
          </View>
          <View style={styles.noOutfit}>
            <Text style={styles.noOutfitEmoji}>🎨</Text>
            <Text style={styles.noOutfitTitle}>No outfit selected</Text>
            <Text style={styles.noOutfitSubtitle}>
              Upload an outfit first, then create a poster
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const handleSave = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant media library access to save posters.');
        return;
      }

      if (viewShotRef.current?.capture) {
        const uri = await viewShotRef.current.capture();
        await MediaLibrary.saveToLibraryAsync(uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Saved!', 'Poster saved to your photo library');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to save poster');
    }
  };

  const handleShare = async () => {
    try {
      if (viewShotRef.current?.capture) {
        const uri = await viewShotRef.current.capture();
        await Sharing.shareAsync(uri);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to share poster');
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.backButton}>‹ Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Create Poster</Text>
            <View style={{ width: 50 }} />
          </Animated.View>

          {/* Poster Preview */}
          <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.posterSection}>
            <ViewShot
              ref={viewShotRef}
              options={{ format: 'png', quality: 1 }}
            >
              <View style={[styles.poster, Shadow.lg]}>
                {/* Background Image */}
                <Image
                  source={{ uri: outfit.imageUrl || outfit.localUri }}
                  style={styles.posterImage}
                />

                {/* Gradient Overlay */}
                <LinearGradient
                  colors={['transparent', selectedStyle.gradient[0], selectedStyle.gradient[1]]}
                  locations={[0.3, 0.7, 1]}
                  style={styles.posterOverlay}
                >
                  {/* OOTD Label */}
                  <View style={styles.posterTopBadge}>
                    <Text style={[styles.posterOotd, { color: selectedStyle.textColor }]}>
                      OOTD
                    </Text>
                  </View>

                  {/* Bottom Content */}
                  <View style={styles.posterBottom}>
                    {/* Score */}
                    {outfit.score !== undefined && (
                      <View style={styles.posterScoreRow}>
                        <Text style={[styles.posterScore, { color: selectedStyle.textColor }]}>
                          {outfit.score}
                        </Text>
                        <Text
                          style={[styles.posterScoreMax, { color: selectedStyle.textColor + '99' }]}
                        >
                          /10
                        </Text>
                        <Text
                          style={[
                            styles.posterScoreLabel,
                            { color: selectedStyle.textColor + 'CC' },
                          ]}
                        >
                          {getScoreLabel(outfit.score)}
                        </Text>
                      </View>
                    )}

                    {/* Date */}
                    <Text style={[styles.posterDate, { color: selectedStyle.textColor + 'CC' }]}>
                      {formatDate(outfit.createdAt)}
                    </Text>

                    {/* Tags */}
                    {outfit.tags.length > 0 && (
                      <View style={styles.posterTags}>
                        {outfit.tags.slice(0, 4).map((tag) => (
                          <View
                            key={tag}
                            style={[
                              styles.posterTag,
                              { borderColor: selectedStyle.textColor + '40' },
                            ]}
                          >
                            <Text
                              style={[styles.posterTagText, { color: selectedStyle.textColor + 'CC' }]}
                            >
                              {tag}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {/* Memory */}
                    {(outfit.event || outfit.location) && (
                      <Text
                        style={[styles.posterMemory, { color: selectedStyle.textColor + '99' }]}
                      >
                        {[outfit.event, outfit.location].filter(Boolean).join(' · ')}
                      </Text>
                    )}

                    {/* App Branding */}
                    <Text style={[styles.posterBrand, { color: selectedStyle.textColor + '60' }]}>
                      slaayyy
                    </Text>
                  </View>
                </LinearGradient>
              </View>
            </ViewShot>
          </Animated.View>

          {/* Style Picker */}
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <Text style={styles.styleLabel}>Choose Style</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.styleRow}
            >
              {POSTER_STYLES.map((ps) => (
                <TouchableOpacity
                  key={ps.id}
                  style={[
                    styles.styleOption,
                    selectedStyle.id === ps.id && styles.styleOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedStyle(ps);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <LinearGradient
                    colors={ps.gradient as [string, string]}
                    style={styles.stylePreview}
                  />
                  <Text
                    style={[
                      styles.styleName,
                      selectedStyle.id === ps.id && styles.styleNameActive,
                    ]}
                  >
                    {ps.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>

          {/* Actions */}
          <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.actions}>
            <GradientButton title="Share" onPress={handleShare} size="lg" style={styles.actionBtn} />
            <GradientButton
              title="Save to Photos"
              onPress={handleSave}
              variant="secondary"
              size="lg"
              style={styles.actionBtn}
            />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  backButton: {
    fontSize: FontSize.md,
    color: Colors.accent,
    fontWeight: FontWeight.medium,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },

  // No outfit
  noOutfit: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl * 2,
  },
  noOutfitEmoji: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  noOutfitTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  noOutfitSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },

  // Poster
  posterSection: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.xl,
  },
  poster: {
    width: width - Spacing.base * 2,
    height: (width - Spacing.base * 2) * 1.4,
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceSecondary,
  },
  posterImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  posterOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: Spacing.xl,
  },
  posterTopBadge: {
    alignSelf: 'flex-start',
  },
  posterOotd: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  posterBottom: {
    gap: Spacing.sm,
  },
  posterScoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.xs,
  },
  posterScore: {
    fontSize: FontSize.hero,
    fontWeight: FontWeight.heavy,
  },
  posterScoreMax: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.medium,
  },
  posterScoreLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginLeft: Spacing.sm,
  },
  posterDate: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  posterTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  posterTag: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  posterTagText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  posterMemory: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  posterBrand: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginTop: Spacing.sm,
  },

  // Style picker
  styleLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
  },
  styleRow: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  styleOption: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  styleOptionActive: {
    transform: [{ scale: 1.05 }],
  },
  stylePreview: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: Colors.borderLight,
  },
  styleName: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  styleNameActive: {
    color: Colors.accent,
    fontWeight: FontWeight.bold,
  },

  // Actions
  actions: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
  },
  actionBtn: {
    width: '100%',
  },

  bottomSpacer: {
    height: 60,
  },
});
