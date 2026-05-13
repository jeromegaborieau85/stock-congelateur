// Types principaux de l'application

export type FoodUnit = 'g' | 'unit';

export interface Family {
  id: string;
  name: string;
  icon?: string;
  order: number;
}

export interface Food {
  id: string;
  name: string;
  familyId: string;
  unit: FoodUnit;
  alertMonths: number;      // seuil d'ancienneté en mois (défaut 6)
  lowQuantityThreshold: number; // seuil de quantité faible (en g ou en unités)
}

export interface StockEntry {
  id: string;
  foodId: string;
  addedAt: Date;
  initialQuantity: number;
  remainingQuantity: number;
  note?: string;
}

export interface InventorySession {
  id: string;
  date: Date;
  note?: string;
}

// Vue agrégée pour l'affichage du stock
export interface StockSummaryItem {
  food: Food;
  family: Family;
  totalQuantity: number;
  entries: StockEntry[];
  hasAncientyAlert: boolean;  // au moins un lot trop vieux
  hasLowQuantityAlert: boolean;
  isEmpty: boolean;
}
