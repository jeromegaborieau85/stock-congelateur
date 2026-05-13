import type { StockEntry, Food, Family, StockSummaryItem } from '../types';

/**
 * Formate une quantité avec son unité
 */
export function formatQuantity(quantity: number, unit: 'g' | 'unit'): string {
  if (unit === 'g') {
    if (quantity >= 1000) {
      return `${(quantity / 1000).toFixed(quantity % 1000 === 0 ? 0 : 1)} kg`;
    }
    return `${quantity} g`;
  }
  return `${quantity} unité${quantity > 1 ? 's' : ''}`;
}

/**
 * Calcule le nombre de mois entre deux dates
 */
export function monthsDiff(from: Date, to: Date = new Date()): number {
  return (
    (to.getFullYear() - from.getFullYear()) * 12 +
    (to.getMonth() - from.getMonth())
  );
}

/**
 * Formate une date en format court français
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Agrège les entrées de stock par aliment et calcule les alertes
 */
export function buildStockSummary(
  entries: StockEntry[],
  foods: Food[],
  families: Family[]
): StockSummaryItem[] {
  const foodMap = new Map(foods.map((f) => [f.id, f]));
  const familyMap = new Map(families.map((f) => [f.id, f]));

  // Grouper par foodId
  const grouped = new Map<string, StockEntry[]>();
  for (const entry of entries) {
    if (entry.remainingQuantity <= 0) continue;
    const list = grouped.get(entry.foodId) ?? [];
    list.push(entry);
    grouped.set(entry.foodId, list);
  }

  const now = new Date();
  const result: StockSummaryItem[] = [];

  for (const [foodId, foodEntries] of grouped) {
    const food = foodMap.get(foodId);
    if (!food) continue;
    const family = familyMap.get(food.familyId);
    if (!family) continue;

    const totalQuantity = foodEntries.reduce((s, e) => s + e.remainingQuantity, 0);
    const hasAncientyAlert = foodEntries.some(
      (e) => monthsDiff(e.addedAt, now) >= food.alertMonths
    );
    const hasLowQuantityAlert = totalQuantity < food.lowQuantityThreshold;

    result.push({
      food,
      family,
      totalQuantity,
      entries: foodEntries.sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime()),
      hasAncientyAlert,
      hasLowQuantityAlert,
      isEmpty: false,
    });
  }

  // Trier par famille (order) puis par nom d'aliment
  result.sort((a, b) => {
    if (a.family.order !== b.family.order) return a.family.order - b.family.order;
    return a.food.name.localeCompare(b.food.name, 'fr');
  });

  return result;
}
