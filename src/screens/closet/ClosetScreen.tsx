import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Modal,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp, FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import ClothingItemCard from '../../components/ClothingItemCard';
import GradientButton from '../../components/GradientButton';
import EmptyState from '../../components/EmptyState';
import { ClothingCategory, ClothingItem } from '../../types';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { formatCurrency, getCategoryIcon, getCategoryLabel } from '../../utils/helpers';
import { v4 as uuidv4 } from 'uuid';

const { width } = Dimensions.get('window');

const CATEGORIES: ClothingCategory[] = [
  'tops', 'bottoms', 'shoes', 'outerwear', 'accessories',
  'dresses', 'bags', 'jewelry', 'hats', 'other',
];

interface Props {
  navigation: any;
}

export default function ClosetScreen({ navigation }: Props) {
  const { state, dispatch } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<ClothingCategory | 'all'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // New item form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ClothingCategory>('tops');
  const [newBrand, setNewBrand] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newLink, setNewLink] = useState('');
  const [newColor, setNewColor] = useState('');
  const [newImageUri, setNewImageUri] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    let items = state.clothingItems;
    if (selectedCategory !== 'all') {
      items = items.filter((i) => i.category === selectedCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.brand?.toLowerCase().includes(q) ||
          i.category.includes(q),
      );
    }
    return items;
  }, [state.clothingItems, selectedCategory, searchQuery]);

  const totalValue = state.clothingItems.reduce((sum, i) => sum + (i.price || 0), 0);
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    state.clothingItems.forEach((i) => {
      counts[i.category] = (counts[i.category] || 0) + 1;
    });
    return counts;
  }, [state.clothingItems]);

  const pickItemImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setNewImageUri(result.assets[0].uri);
    }
  };

  const handleAddItem = () => {
    if (!newName.trim()) {
      Alert.alert('Name required', 'Please enter an item name');
      return;
    }

    const item: ClothingItem = {
      id: uuidv4(),
      name: newName.trim(),
      category: newCategory,
      brand: newBrand.trim() || undefined,
      price: newPrice ? parseFloat(newPrice) : undefined,
      shoppingLink: newLink.trim() || undefined,
      color: newColor.trim() || undefined,
      localUri: newImageUri || undefined,
      timesWorn: 0,
      isFavorite: false,
    };

    dispatch({ type: 'ADD_ITEM', payload: item });

    if (item.price) {
      dispatch({
        type: 'ADD_SPENDING',
        payload: {
          id: uuidv4(),
          itemId: item.id,
          itemName: item.name,
          amount: item.price,
          date: new Date(),
          category: item.category,
        },
      });
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    resetForm();
    setShowAddModal(false);
  };

  const resetForm = () => {
    setNewName('');
    setNewCategory('tops');
    setNewBrand('');
    setNewPrice('');
    setNewLink('');
    setNewColor('');
    setNewImageUri(null);
  };

  const handleDeleteItem = (item: ClothingItem) => {
    Alert.alert(
      'Delete Item',
      `Remove "${item.name}" from your closet?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            dispatch({ type: 'DELETE_ITEM', payload: item.id });
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
            <Text style={styles.title}>My Closet</Text>
            <Text style={styles.subtitle}>Your digital wardrobe</Text>
          </Animated.View>

          {/* Stats */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.statsRow}
          >
            <StatCard
              title="Total Items"
              value={state.clothingItems.length}
              icon="👗"
              gradient={Colors.gradientPrimary}
              delay={100}
              style={styles.statCard}
            />
            <StatCard
              title="Closet Worth"
              value={formatCurrency(totalValue)}
              icon="💰"
              subtitle="Net value"
              delay={200}
              style={styles.statCard}
            />
            <StatCard
              title="Favorites"
              value={state.clothingItems.filter((i) => i.isFavorite).length}
              icon="❤️"
              delay={300}
              style={styles.statCard}
            />
          </ScrollView>

          {/* Search */}
          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.searchSection}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search items..."
              placeholderTextColor={Colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </Animated.View>

          {/* Category Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            <TouchableOpacity
              style={[styles.categoryChip, selectedCategory === 'all' && styles.categoryChipActive]}
              onPress={() => setSelectedCategory('all')}
            >
              <Text style={[styles.categoryChipText, selectedCategory === 'all' && styles.categoryChipTextActive]}>
                All ({state.clothingItems.length})
              </Text>
            </TouchableOpacity>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.categoryChipText, selectedCategory === cat && styles.categoryChipTextActive]}>
                  {getCategoryIcon(cat)} {getCategoryLabel(cat)} ({categoryCounts[cat] || 0})
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Items */}
          <View style={styles.itemsSection}>
            {filteredItems.length > 0 ? (
              filteredItems.map((item, i) => (
                <ClothingItemCard
                  key={item.id}
                  item={item}
                  index={i}
                  onPress={() => handleDeleteItem(item)}
                />
              ))
            ) : (
              <EmptyState
                icon="🧥"
                title={searchQuery ? 'No matches' : 'Your closet is empty'}
                subtitle={
                  searchQuery
                    ? 'Try a different search term'
                    : 'Add your clothing items to build your digital wardrobe'
                }
                actionLabel={searchQuery ? undefined : 'Add First Item'}
                onAction={searchQuery ? undefined : () => setShowAddModal(true)}
              />
            )}
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* FAB */}
        <TouchableOpacity
          style={[styles.fab, Shadow.accent]}
          onPress={() => setShowAddModal(true)}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={Colors.gradientPrimary as unknown as [string, string]}
            style={styles.fabGradient}
          >
            <Text style={styles.fabIcon}>+</Text>
          </LinearGradient>
        </TouchableOpacity>
      </SafeAreaView>

      {/* Add Item Modal */}
      <Modal visible={showAddModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalSafe}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.flex}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => { setShowAddModal(false); resetForm(); }}>
                  <Text style={styles.modalCancel}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Add Item</Text>
                <TouchableOpacity onPress={handleAddItem}>
                  <Text style={styles.modalSave}>Save</Text>
                </TouchableOpacity>
              </View>

              {/* Image */}
              <TouchableOpacity style={styles.modalImagePicker} onPress={pickItemImage}>
                {newImageUri ? (
                  <Image source={{ uri: newImageUri }} style={styles.modalImage} />
                ) : (
                  <View style={styles.modalImagePlaceholder}>
                    <Text style={styles.modalImageEmoji}>📷</Text>
                    <Text style={styles.modalImageText}>Add Photo</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Name */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Name *</Text>
                <TextInput
                  style={styles.formInput}
                  value={newName}
                  onChangeText={setNewName}
                  placeholder="e.g., Black Nike Air Force 1"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>

              {/* Category */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.categoryPickerRow}>
                    {CATEGORIES.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        style={[
                          styles.categoryPicker,
                          newCategory === cat && styles.categoryPickerActive,
                        ]}
                        onPress={() => setNewCategory(cat)}
                      >
                        <Text style={styles.categoryPickerEmoji}>{getCategoryIcon(cat)}</Text>
                        <Text
                          style={[
                            styles.categoryPickerText,
                            newCategory === cat && styles.categoryPickerTextActive,
                          ]}
                        >
                          {getCategoryLabel(cat)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Brand & Price */}
              <View style={styles.formRow}>
                <View style={[styles.formGroup, styles.flex]}>
                  <Text style={styles.formLabel}>Brand</Text>
                  <TextInput
                    style={styles.formInput}
                    value={newBrand}
                    onChangeText={setNewBrand}
                    placeholder="Nike, Zara..."
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
                <View style={[styles.formGroup, styles.flex]}>
                  <Text style={styles.formLabel}>Price ($)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={newPrice}
                    onChangeText={setNewPrice}
                    placeholder="0"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Color */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Color</Text>
                <TextInput
                  style={styles.formInput}
                  value={newColor}
                  onChangeText={setNewColor}
                  placeholder="e.g., Black, Navy Blue"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>

              {/* Shopping Link */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Shopping Link</Text>
                <TextInput
                  style={styles.formInput}
                  value={newLink}
                  onChangeText={setNewLink}
                  placeholder="Paste product URL"
                  placeholderTextColor={Colors.textTertiary}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>

              <View style={styles.modalBottomSpacer} />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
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

  // Stats
  statsRow: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCard: {
    width: 150,
  },

  // Search
  searchSection: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  searchInput: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontSize: FontSize.base,
    color: Colors.text,
  },

  // Categories
  categoryRow: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  categoryChip: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  categoryChipActive: {
    backgroundColor: Colors.accent,
  },
  categoryChipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  categoryChipTextActive: {
    color: Colors.textInverse,
  },

  // Items
  itemsSection: {
    paddingHorizontal: Spacing.base,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    borderRadius: 30,
    overflow: 'hidden',
  },
  fabGradient: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabIcon: {
    fontSize: 28,
    color: Colors.textInverse,
    fontWeight: FontWeight.bold,
    marginTop: -2,
  },

  // Modal
  modalSafe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  modalCancel: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  modalTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  modalSave: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.accent,
  },
  modalImagePicker: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  modalImage: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.lg,
  },
  modalImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.borderLight,
    borderStyle: 'dashed',
  },
  modalImageEmoji: {
    fontSize: 32,
    marginBottom: Spacing.xs,
  },
  modalImageText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },

  // Form
  formGroup: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.lg,
  },
  formLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  formInput: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontSize: FontSize.base,
    color: Colors.text,
  },
  formRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.lg,
  },
  categoryPickerRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingRight: Spacing.base,
  },
  categoryPicker: {
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceSecondary,
    minWidth: 70,
  },
  categoryPickerActive: {
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  categoryPickerEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  categoryPickerText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  categoryPickerTextActive: {
    color: Colors.accent,
    fontWeight: FontWeight.semibold,
  },

  modalBottomSpacer: {
    height: 40,
  },
  bottomSpacer: {
    height: 120,
  },
});
