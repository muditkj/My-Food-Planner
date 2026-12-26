export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface MealCategoryMeta {
  id: MealCategory;
  label: string;
  order: number;
}

export const MEAL_CATEGORIES: MealCategoryMeta[] = [
  { id: 'breakfast', label: 'नाश्ता', order: 1 },
  { id: 'lunch', label: 'दोपहर का भोजन', order: 2 },
  { id: 'dinner', label: 'रात्रि का भोजन', order: 3 },
  { id: 'snacks', label: 'स्नैक्स', order: 4 },
];

export const MEAL_CATEGORY_LABEL: Record<MealCategory, string> = {
  breakfast: 'नाश्ता',
  lunch: 'दोपहर का भोजन',
  dinner: 'रात्रि का भोजन',
  snacks: 'स्नैक्स',
};

export interface RecipeCategory {
  id: number;
  name: string;
  displayOrder: number;
  createdAt: number;
}

export interface Recipe {
  id: number;
  name: string;
  categoryId: number;
  preparationMethod: string;
  youtubeUrl: string;
  ingredients: string;
  remarks: string;
  createdAt: number;
  modifiedAt: number;
  isActive: boolean;
}

export interface FoodPlan {
  id: number;
  planningDate: string; // ISO YYYY-MM-DD (no max-year limit)
  createdAt: number;
  modifiedAt: number;
}

export interface FoodPlanItem {
  id: number;
  foodPlanId: number;
  mealCategory: MealCategory;
  recipeId: number | null;
  recipeNameSnapshot: string;
  displayOrder: number;
}

export interface DatabaseSnapshot {
  recipeCategories: RecipeCategory[];
  recipes: Recipe[];
  foodPlans: FoodPlan[];
  foodPlanItems: FoodPlanItem[];
}

export interface BackupPayload {
  appName: string;
  schemaVersion: number;
  exportedAt: string;
  data: DatabaseSnapshot;
}

export type AppScreen =
  | { name: 'home' }
  | { name: 'planner'; date?: string }
  | { name: 'recipeMaster'; categoryId?: number | null }
  | { name: 'recipeDetail'; recipeId: number | null; fallbackName?: string; startEditing?: boolean }
  | { name: 'today' }
  | { name: 'upcoming' }
  | { name: 'settings' };
