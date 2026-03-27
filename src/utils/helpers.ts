import { ClothingCategory, StyleCategory } from '../types';

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

export function getYearsAgo(date: Date): number {
  const now = new Date();
  return now.getFullYear() - date.getFullYear();
}

export function getCategoryIcon(category: ClothingCategory): string {
  const icons: Record<ClothingCategory, string> = {
    tops: '👕',
    bottoms: '👖',
    shoes: '👟',
    outerwear: '🧥',
    accessories: '⌚',
    dresses: '👗',
    bags: '👜',
    jewelry: '💍',
    hats: '🧢',
    other: '🏷️',
  };
  return icons[category];
}

export function getCategoryLabel(category: ClothingCategory): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function getStyleEmoji(style: StyleCategory): string {
  const emojis: Record<StyleCategory, string> = {
    minimalist: '◽',
    streetwear: '🔥',
    vintage: '🕰️',
    classic: '🎩',
    bohemian: '🌸',
    sporty: '⚡',
    glamorous: '✨',
    casual: '☀️',
    preppy: '🎓',
    artsy: '🎨',
  };
  return emojis[style];
}

export function getScoreColor(score: number): string {
  if (score >= 8) return '#34C759';
  if (score >= 6) return '#FF9500';
  return '#FF3B30';
}

export function getScoreLabel(score: number): string {
  if (score >= 9) return 'Iconic';
  if (score >= 8) return 'Fire';
  if (score >= 7) return 'Great';
  if (score >= 6) return 'Good';
  if (score >= 5) return 'Okay';
  return 'Needs Work';
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function getCalendarDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
