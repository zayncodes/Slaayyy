import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import GradientButton from '../../components/GradientButton';
import TagInput from '../../components/TagInput';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { uploadImage, saveOutfit } from '../../services/outfitService';
import { calculateOutfitScore, detectStyleCategory, generateStyleAdvice } from '../../services/aiService';
import { v4 as uuidv4 } from 'uuid';

const { width } = Dimensions.get('window');

interface Props {
  navigation: any;
}

export default function UploadScreen({ navigation }: Props) {
  const { dispatch } = useApp();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [event, setEvent] = useState('');
  const [location, setLocation] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const pickImage = async (useCamera: boolean) => {
    try {
      const permissionResult = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Permission needed', `Please grant ${useCamera ? 'camera' : 'photo library'} access.`);
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.8,
          });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
        setError(null);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (err) {
      setError('Failed to pick image. Please try again.');
    }
  };

  const handleUpload = async () => {
    if (!imageUri) {
      setError('Please select an image first');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // Calculate AI score
      const score = calculateOutfitScore(tags, []);
      const category = detectStyleCategory(tags);

      // Upload image
      let imageUrl = '';
      try {
        imageUrl = await uploadImage(imageUri, setUploadProgress);
      } catch {
        // If Firebase isn't configured, use local URI
        imageUrl = imageUri;
      }

      const outfit = {
        id: uuidv4(),
        imageUrl,
        localUri: imageUri,
        createdAt: new Date(),
        tags,
        note,
        score,
        event: event || undefined,
        location: location || undefined,
        items: [],
        aiCategory: category,
        aiFeedback: generateStyleAdvice(score, category, [])[0],
      };

      // Save to Firestore (gracefully handle if not configured)
      try {
        await saveOutfit(outfit);
      } catch {
        // Save locally via context
      }

      dispatch({ type: 'ADD_OUTFIT', payload: outfit });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      Alert.alert(
        'Outfit Saved! 🎉',
        `Style Score: ${score}/10\nCategory: ${category}\n\n${generateStyleAdvice(score, category, [])[0]}`,
        [
          { text: 'Create Poster', onPress: () => navigation.navigate('Poster', { outfit }) },
          { text: 'Done', onPress: () => navigation.goBack() },
        ],
      );
    } catch (err) {
      setError('Upload failed. Please check your connection and try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.backButton}>‹ Back</Text>
              </TouchableOpacity>
              <Text style={styles.title}>New Outfit</Text>
              <View style={{ width: 50 }} />
            </Animated.View>

            {/* Image Area */}
            <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.imageSection}>
              {imageUri ? (
                <TouchableOpacity
                  onPress={() => setImageUri(null)}
                  activeOpacity={0.9}
                  style={[styles.imageContainer, Shadow.lg]}
                >
                  <Image source={{ uri: imageUri }} style={styles.image} />
                  <View style={styles.changeOverlay}>
                    <Text style={styles.changeText}>Tap to change</Text>
                  </View>
                </TouchableOpacity>
              ) : (
                <View style={[styles.imagePlaceholder, Shadow.sm]}>
                  <Text style={styles.placeholderEmoji}>📸</Text>
                  <Text style={styles.placeholderTitle}>Add Your Outfit</Text>
                  <Text style={styles.placeholderSubtitle}>
                    Take a photo or choose from gallery
                  </Text>
                  <View style={styles.imageButtons}>
                    <GradientButton
                      title="Camera"
                      onPress={() => pickImage(true)}
                      size="sm"
                      icon={<Text style={styles.btnIcon}>📷</Text>}
                    />
                    <GradientButton
                      title="Gallery"
                      onPress={() => pickImage(false)}
                      variant="secondary"
                      size="sm"
                      icon={<Text style={styles.btnIcon}>🖼️</Text>}
                    />
                  </View>
                </View>
              )}
            </Animated.View>

            {imageUri && (
              <Animated.View entering={FadeInUp.delay(200).springify()}>
                <View style={styles.imageButtons2}>
                  <GradientButton
                    title="Camera"
                    onPress={() => pickImage(true)}
                    variant="outline"
                    size="sm"
                  />
                  <GradientButton
                    title="Gallery"
                    onPress={() => pickImage(false)}
                    variant="outline"
                    size="sm"
                  />
                </View>
              </Animated.View>
            )}

            {/* Tags */}
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.formSection}>
              <Text style={styles.label}>Style Tags</Text>
              <TagInput
                tags={tags}
                onAddTag={(tag) => setTags([...tags, tag])}
                onRemoveTag={(tag) => setTags(tags.filter((t) => t !== tag))}
              />
            </Animated.View>

            {/* Note */}
            <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.formSection}>
              <Text style={styles.label}>Note (optional)</Text>
              <TextInput
                style={styles.textInput}
                value={note}
                onChangeText={setNote}
                placeholder="How does this outfit make you feel?"
                placeholderTextColor={Colors.textTertiary}
                multiline
                numberOfLines={3}
              />
            </Animated.View>

            {/* Event & Location */}
            <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.formSection}>
              <Text style={styles.label}>Memory Link (optional)</Text>
              <View style={styles.memoryRow}>
                <TextInput
                  style={[styles.textInput, styles.halfInput]}
                  value={event}
                  onChangeText={setEvent}
                  placeholder="📅 Event"
                  placeholderTextColor={Colors.textTertiary}
                />
                <TextInput
                  style={[styles.textInput, styles.halfInput]}
                  value={location}
                  onChangeText={setLocation}
                  placeholder="📍 Location"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>
            </Animated.View>

            {/* Error */}
            {error && (
              <Animated.View entering={FadeIn} style={styles.errorContainer}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </Animated.View>
            )}

            {/* Upload Progress */}
            {isUploading && (
              <Animated.View entering={FadeIn} style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <LinearGradient
                    colors={Colors.gradientPrimary as unknown as [string, string]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.progressFill, { width: `${uploadProgress}%` }]}
                  />
                </View>
                <Text style={styles.progressText}>
                  Uploading... {Math.round(uploadProgress)}%
                </Text>
              </Animated.View>
            )}

            {/* Save Button */}
            <View style={styles.saveSection}>
              <GradientButton
                title={isUploading ? 'Saving...' : 'Save Outfit'}
                onPress={handleUpload}
                disabled={!imageUri || isUploading}
                loading={isUploading}
                size="lg"
                style={styles.saveButton}
              />
            </View>

            <View style={styles.bottomSpacer} />
          </ScrollView>
        </KeyboardAvoidingView>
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
  flex: {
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
  title: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },

  // Image
  imageSection: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.lg,
  },
  imageContainer: {
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceSecondary,
  },
  image: {
    width: '100%',
    height: width * 1.1,
    resizeMode: 'cover',
  },
  changeOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: Spacing.md,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
  },
  changeText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  imagePlaceholder: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xxxl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.borderLight,
    borderStyle: 'dashed',
  },
  placeholderEmoji: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  placeholderTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  placeholderSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  imageButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  imageButtons2: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.lg,
  },
  btnIcon: {
    fontSize: 16,
  },

  // Form
  formSection: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.xl,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: Spacing.md,
    letterSpacing: 0.3,
  },
  textInput: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontSize: FontSize.base,
    color: Colors.text,
    minHeight: 48,
  },
  memoryRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  halfInput: {
    flex: 1,
  },

  // Error
  errorContainer: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  errorText: {
    fontSize: FontSize.sm,
    color: Colors.error,
    textAlign: 'center',
  },

  // Progress
  progressContainer: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.lg,
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
  },

  // Save
  saveSection: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.md,
  },
  saveButton: {
    width: '100%',
  },

  bottomSpacer: {
    height: 60,
  },
});
