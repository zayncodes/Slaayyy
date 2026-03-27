export interface Outfit {
  id: string;
  imageUrl: string;
  localUri?: string;
  createdAt: Date;
  tags: string[];
  note: string;
  score?: number;
  event?: string;
  location?: string;
  items: ClothingItem[];
  aiCategory?: StyleCategory;
  aiFeedback?: string;
}

export interface ClothingItem {
  id: string;
  name: string;
  imageUrl?: string;
  localUri?: string;
  category: ClothingCategory;
  brand?: string;
  price?: number;
  purchaseDate?: Date;
  shoppingLink?: string;
  color?: string;
  style?: StyleCategory;
  timesWorn: number;
  isFavorite: boolean;
}

export type ClothingCategory =
  | 'tops'
  | 'bottoms'
  | 'shoes'
  | 'outerwear'
  | 'accessories'
  | 'dresses'
  | 'bags'
  | 'jewelry'
  | 'hats'
  | 'other';

export type StyleCategory =
  | 'minimalist'
  | 'streetwear'
  | 'vintage'
  | 'classic'
  | 'bohemian'
  | 'sporty'
  | 'glamorous'
  | 'casual'
  | 'preppy'
  | 'artsy';

export interface ClosetStats {
  totalItems: number;
  totalValue: number;
  mostWornItem?: ClothingItem;
  favoriteCategory?: ClothingCategory;
  monthlySpend: number;
}

export interface SpendingEntry {
  id: string;
  itemId: string;
  itemName: string;
  amount: number;
  date: Date;
  category: ClothingCategory;
}

export interface PosterStyle {
  id: string;
  name: string;
  gradient: readonly [string, string];
  textColor: string;
  fontStyle: 'serif' | 'sans' | 'mono';
}

export interface WeeklyReward {
  weekStart: Date;
  weekEnd: Date;
  outfitsLogged: number;
  averageScore: number;
  streak: number;
  badge?: string;
  tips: string[];
}

export interface Memory {
  id: string;
  outfitId: string;
  date: Date;
  event?: string;
  location?: string;
  note?: string;
}
