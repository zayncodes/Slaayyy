import { StyleCategory, ClothingItem } from '../types';

// AI Style scoring logic
export function calculateOutfitScore(tags: string[], items: ClothingItem[]): number {
  let score = 5; // Base score

  // Color coordination bonus
  const colors = items.map((i) => i.color).filter(Boolean);
  const uniqueColors = new Set(colors);
  if (uniqueColors.size <= 3 && uniqueColors.size > 0) score += 1; // Coordinated palette
  if (uniqueColors.size === 2) score += 0.5; // Perfect duo

  // Completeness bonus
  const categories = new Set(items.map((i) => i.category));
  if (categories.has('tops') && categories.has('bottoms')) score += 1;
  if (categories.has('shoes')) score += 0.5;
  if (categories.has('accessories')) score += 0.5;

  // Style consistency bonus
  const styles = items.map((i) => i.style).filter(Boolean);
  const styleSet = new Set(styles);
  if (styleSet.size === 1 && styles.length > 1) score += 1; // Consistent style

  // Tag bonus
  if (tags.length >= 2) score += 0.5;

  return Math.min(10, Math.round(score * 10) / 10);
}

// AI style category detection
export function detectStyleCategory(tags: string[]): StyleCategory {
  const tagStr = tags.join(' ').toLowerCase();

  const styleMap: Record<string, StyleCategory> = {
    'clean simple neutral basic': 'minimalist',
    'street urban hype sneaker': 'streetwear',
    'retro old school thrift vintage': 'vintage',
    'formal elegant timeless suit': 'classic',
    'boho flowy natural earthy': 'bohemian',
    'athletic sport gym active': 'sporty',
    'glam sparkle luxury designer': 'glamorous',
    'relaxed comfy everyday chill': 'casual',
    'polo prep ivy classic': 'preppy',
    'creative unique bold artistic': 'artsy',
  };

  let bestMatch: StyleCategory = 'casual';
  let bestScore = 0;

  for (const [keywords, category] of Object.entries(styleMap)) {
    const words = keywords.split(' ');
    const matchCount = words.filter((w) => tagStr.includes(w)).length;
    if (matchCount > bestScore) {
      bestScore = matchCount;
      bestMatch = category;
    }
  }

  return bestMatch;
}

// AI Style advice generator
export function generateStyleAdvice(
  score: number,
  category: StyleCategory,
  items: ClothingItem[],
): string[] {
  const tips: string[] = [];

  if (score < 6) {
    tips.push('Try adding an accessory to elevate your look');
    tips.push('Consider a more cohesive color palette');
  } else if (score < 8) {
    tips.push('Great foundation! A statement piece could take this to the next level');
    tips.push('Consider layering to add depth');
  } else {
    tips.push('This outfit is fire! You have great style instincts');
    tips.push('This look would make a great poster — share it!');
  }

  const categoryTips: Record<StyleCategory, string> = {
    minimalist: 'Focus on quality fabrics and perfect fit for that clean look',
    streetwear: 'Mix high and low pieces for the best street style impact',
    vintage: 'Add one modern piece to keep the vintage vibe fresh',
    classic: 'Tailoring is everything — get those proportions right',
    bohemian: 'Natural textures and layered jewelry complete this vibe',
    sporty: 'Elevate with one dressy piece — sneakers + blazer is a classic combo',
    glamorous: 'Less is more with glam — let one piece be the star',
    casual: 'Upgrade basics with unique textures or subtle patterns',
    preppy: 'Play with proportion — oversized blazer + fitted pants',
    artsy: 'Keep experimenting — your creativity is your best accessory',
  };

  tips.push(categoryTips[category]);

  // Item-specific tips
  const hasShoes = items.some((i) => i.category === 'shoes');
  if (!hasShoes) {
    tips.push('Don\'t forget to log your shoes — they make or break an outfit!');
  }

  return tips;
}

// Weekly reward calculation
export function calculateWeeklyReward(
  outfitCount: number,
  scores: number[],
  streak: number,
): { badge: string; message: string } {
  const avgScore =
    scores.length > 0
      ? scores.reduce((a, b) => a + b, 0) / scores.length
      : 0;

  if (outfitCount >= 7 && avgScore >= 8) {
    return { badge: '👑', message: 'Style Royalty! Perfect week with consistently high scores' };
  }
  if (outfitCount >= 5 && avgScore >= 7) {
    return { badge: '🔥', message: 'On Fire! Your style game is strong this week' };
  }
  if (outfitCount >= 3) {
    return { badge: '⭐', message: 'Rising Star! Keep logging to unlock better rewards' };
  }
  if (streak >= 3) {
    return { badge: '🎯', message: `${streak}-day streak! Consistency is key to great style` };
  }
  return { badge: '💫', message: 'Log more outfits this week to earn style rewards!' };
}
