import { INITIAL_RECIPE_MASTER_SEED, INITIAL_SEED_VERSION } from './seedData';
import type {
  DatabaseSnapshot,
  FoodPlan,
  FoodPlanItem,
  MealCategory,
  Recipe,
  RecipeCategory,
} from './types';

const DB_NAME = 'MeraBhojanPlannerDB';
const DB_VERSION = 1;

const STORE_CATEGORIES = 'recipeCategories';
const STORE_RECIPES = 'recipes';
const STORE_FOOD_PLANS = 'foodPlans';
const STORE_FOOD_PLAN_ITEMS = 'foodPlanItems';
const STORE_META = 'meta';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains(STORE_CATEGORIES)) {
        const catStore = db.createObjectStore(STORE_CATEGORIES, { keyPath: 'id' });
        catStore.createIndex('displayOrder', 'displayOrder', { unique: false });
        catStore.createIndex('name', 'name', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_RECIPES)) {
        const recStore = db.createObjectStore(STORE_RECIPES, { keyPath: 'id' });
        recStore.createIndex('name', 'name', { unique: false });
        recStore.createIndex('categoryId', 'categoryId', { unique: false });
        recStore.createIndex('isActive', 'isActive', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_FOOD_PLANS)) {
        const planStore = db.createObjectStore(STORE_FOOD_PLANS, { keyPath: 'id' });
        planStore.createIndex('planningDate', 'planningDate', { unique: true });
        planStore.createIndex('modifiedAt', 'modifiedAt', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_FOOD_PLAN_ITEMS)) {
        const itemStore = db.createObjectStore(STORE_FOOD_PLAN_ITEMS, { keyPath: 'id' });
        itemStore.createIndex('foodPlanId', 'foodPlanId', { unique: false });
        itemStore.createIndex('mealCategory', 'mealCategory', { unique: false });
        itemStore.createIndex('recipeId', 'recipeId', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('डेटाबेस खोलने में समस्या आई।'));
    };
  });

  return dbPromise;
}

function getAllFromStore<T>(store: IDBObjectStore): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

function getMetaValue<T>(store: IDBObjectStore, key: string): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result?.value as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

function txComplete(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('डेटा सहेजने में समस्या आई।'));
    tx.onabort = () => reject(tx.error ?? new Error('डेटाबेस लेनदेन रद्द हो गया।'));
  });
}

export async function initializeAndLoadDatabase(): Promise<DatabaseSnapshot> {
  const db = await openDatabase();

  // First check whether initial seed has already been performed
  const readTx = db.transaction([STORE_META, STORE_CATEGORIES], 'readonly');
  const seedVersion = await getMetaValue<number>(readTx.objectStore(STORE_META), 'initialSeedVersion');
  const existingCats = await getAllFromStore<RecipeCategory>(readTx.objectStore(STORE_CATEGORIES));
  await txComplete(readTx);

  if (!seedVersion && existingCats.length === 0) {
    const now = Date.now();
    const seedTx = db.transaction(
      [STORE_CATEGORIES, STORE_RECIPES, STORE_META],
      'readwrite'
    );
    const catStore = seedTx.objectStore(STORE_CATEGORIES);
    const recStore = seedTx.objectStore(STORE_RECIPES);
    const metaStore = seedTx.objectStore(STORE_META);

    let recipeId = 1;
    for (const cat of INITIAL_RECIPE_MASTER_SEED) {
      const categoryRecord: RecipeCategory = {
        id: cat.id,
        name: cat.name,
        displayOrder: cat.displayOrder,
        createdAt: now,
      };
      catStore.put(categoryRecord);

      for (const recipeName of cat.recipes) {
        const recipeRecord: Recipe = {
          id: recipeId++,
          name: recipeName,
          categoryId: cat.id,
          preparationMethod: '',
          youtubeUrl: '',
          ingredients: '',
          remarks: '',
          createdAt: now,
          modifiedAt: now,
          isActive: true,
        };
        recStore.put(recipeRecord);
      }
    }

    metaStore.put({ key: 'initialSeedVersion', value: INITIAL_SEED_VERSION });
    await txComplete(seedTx);
  } else if (!seedVersion && existingCats.length > 0) {
    // Mark seeded if categories exist so duplicates are never created
    const markTx = db.transaction([STORE_META], 'readwrite');
    markTx.objectStore(STORE_META).put({ key: 'initialSeedVersion', value: INITIAL_SEED_VERSION });
    await txComplete(markTx);
  }

  return loadSnapshot();
}

export async function loadSnapshot(): Promise<DatabaseSnapshot> {
  const db = await openDatabase();
  const tx = db.transaction(
    [STORE_CATEGORIES, STORE_RECIPES, STORE_FOOD_PLANS, STORE_FOOD_PLAN_ITEMS],
    'readonly'
  );

  const [recipeCategories, recipes, foodPlans, foodPlanItems] = await Promise.all([
    getAllFromStore<RecipeCategory>(tx.objectStore(STORE_CATEGORIES)),
    getAllFromStore<Recipe>(tx.objectStore(STORE_RECIPES)),
    getAllFromStore<FoodPlan>(tx.objectStore(STORE_FOOD_PLANS)),
    getAllFromStore<FoodPlanItem>(tx.objectStore(STORE_FOOD_PLAN_ITEMS)),
  ]);

  await txComplete(tx);

  recipeCategories.sort((a, b) => a.displayOrder - b.displayOrder || a.id - b.id);
  recipes.sort((a, b) => a.name.localeCompare(b.name, 'hi'));
  foodPlans.sort((a, b) => a.planningDate.localeCompare(b.planningDate));
  foodPlanItems.sort((a, b) => a.displayOrder - b.displayOrder || a.id - b.id);

  return { recipeCategories, recipes, foodPlans, foodPlanItems };
}

export async function saveCategoryRecord(category: RecipeCategory): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction([STORE_CATEGORIES], 'readwrite');
  tx.objectStore(STORE_CATEGORIES).put(category);
  await txComplete(tx);
}

export async function deleteCategoryRecord(categoryId: number): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction([STORE_CATEGORIES], 'readwrite');
  tx.objectStore(STORE_CATEGORIES).delete(categoryId);
  await txComplete(tx);
}

export async function saveRecipeRecord(recipe: Recipe): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction([STORE_RECIPES], 'readwrite');
  tx.objectStore(STORE_RECIPES).put(recipe);
  await txComplete(tx);
}

/**
 * Atomic transaction to save/update a date's FoodPlan and replace its FoodPlanItems.
 * If all meal lists are empty and an existing plan exists, deletes the plan cleanly.
 */
export async function saveFoodPlanTransaction(
  plan: FoodPlan,
  items: FoodPlanItem[]
): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction([STORE_FOOD_PLANS, STORE_FOOD_PLAN_ITEMS], 'readwrite');
  const planStore = tx.objectStore(STORE_FOOD_PLANS);
  const itemStore = tx.objectStore(STORE_FOOD_PLAN_ITEMS);

  const index = itemStore.index('foodPlanId');
  const existingKeys = await new Promise<IDBValidKey[]>((resolve, reject) => {
    const req = index.getAllKeys(plan.id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  for (const key of existingKeys) {
    itemStore.delete(key);
  }

  if (items.length === 0) {
    planStore.delete(plan.id);
  } else {
    planStore.put(plan);
    for (const item of items) {
      itemStore.put(item);
    }
  }

  await txComplete(tx);
}

export async function deleteFoodPlanTransaction(planId: number): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction([STORE_FOOD_PLANS, STORE_FOOD_PLAN_ITEMS], 'readwrite');
  const planStore = tx.objectStore(STORE_FOOD_PLANS);
  const itemStore = tx.objectStore(STORE_FOOD_PLAN_ITEMS);

  const index = itemStore.index('foodPlanId');
  const existingKeys = await new Promise<IDBValidKey[]>((resolve, reject) => {
    const req = index.getAllKeys(planId);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  for (const key of existingKeys) {
    itemStore.delete(key);
  }
  planStore.delete(planId);
  await txComplete(tx);
}

/**
 * Replaces the entire database atomically during Backup Restore.
 */
export async function restoreSnapshotTransaction(snapshot: DatabaseSnapshot): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(
    [STORE_CATEGORIES, STORE_RECIPES, STORE_FOOD_PLANS, STORE_FOOD_PLAN_ITEMS, STORE_META],
    'readwrite'
  );

  const catStore = tx.objectStore(STORE_CATEGORIES);
  const recStore = tx.objectStore(STORE_RECIPES);
  const planStore = tx.objectStore(STORE_FOOD_PLANS);
  const itemStore = tx.objectStore(STORE_FOOD_PLAN_ITEMS);
  const metaStore = tx.objectStore(STORE_META);

  catStore.clear();
  recStore.clear();
  planStore.clear();
  itemStore.clear();

  for (const cat of snapshot.recipeCategories) catStore.put(cat);
  for (const rec of snapshot.recipes) recStore.put(rec);
  for (const plan of snapshot.foodPlans) planStore.put(plan);
  for (const item of snapshot.foodPlanItems) itemStore.put(item);

  metaStore.put({ key: 'initialSeedVersion', value: INITIAL_SEED_VERSION });
  await txComplete(tx);
}

export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function validateBackupData(parsed: unknown): DatabaseSnapshot | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const candidate = parsed as Record<string, unknown>;
  const data = (candidate.data && typeof candidate.data === 'object'
    ? candidate.data
    : candidate) as Record<string, unknown>;

  if (
    !Array.isArray(data.recipeCategories) ||
    !Array.isArray(data.recipes) ||
    !Array.isArray(data.foodPlans) ||
    !Array.isArray(data.foodPlanItems)
  ) {
    return null;
  }

  const validMealSet = new Set<MealCategory>(['breakfast', 'lunch', 'dinner', 'snacks']);

  const recipeCategories: RecipeCategory[] = data.recipeCategories
    .filter((c): c is RecipeCategory => Boolean(c && typeof c === 'object' && typeof c.id === 'number' && typeof c.name === 'string'))
    .map((c, idx) => ({
      id: c.id,
      name: c.name.trim(),
      displayOrder: typeof c.displayOrder === 'number' ? c.displayOrder : idx + 1,
      createdAt: typeof c.createdAt === 'number' ? c.createdAt : Date.now(),
    }));

  const recipes: Recipe[] = data.recipes
    .filter((r): r is Recipe => Boolean(r && typeof r === 'object' && typeof r.id === 'number' && typeof r.name === 'string'))
    .map((r) => ({
      id: r.id,
      name: r.name.trim(),
      categoryId: typeof r.categoryId === 'number' ? r.categoryId : (recipeCategories[0]?.id ?? 1),
      preparationMethod: typeof r.preparationMethod === 'string' ? r.preparationMethod : '',
      youtubeUrl: typeof r.youtubeUrl === 'string' ? r.youtubeUrl : '',
      ingredients: typeof r.ingredients === 'string' ? r.ingredients : '',
      remarks: typeof r.remarks === 'string' ? r.remarks : '',
      createdAt: typeof r.createdAt === 'number' ? r.createdAt : Date.now(),
      modifiedAt: typeof r.modifiedAt === 'number' ? r.modifiedAt : Date.now(),
      isActive: typeof r.isActive === 'boolean' ? r.isActive : true,
    }));

  const foodPlans: FoodPlan[] = data.foodPlans
    .filter((p): p is FoodPlan => Boolean(p && typeof p === 'object' && typeof p.id === 'number' && typeof p.planningDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.planningDate)))
    .map((p) => ({
      id: p.id,
      planningDate: p.planningDate,
      createdAt: typeof p.createdAt === 'number' ? p.createdAt : Date.now(),
      modifiedAt: typeof p.modifiedAt === 'number' ? p.modifiedAt : Date.now(),
    }));

  const foodPlanItems: FoodPlanItem[] = data.foodPlanItems
    .filter((i): i is FoodPlanItem => Boolean(i && typeof i === 'object' && typeof i.id === 'number' && typeof i.foodPlanId === 'number' && validMealSet.has(i.mealCategory)))
    .map((i, idx) => ({
      id: i.id,
      foodPlanId: i.foodPlanId,
      mealCategory: i.mealCategory,
      recipeId: typeof i.recipeId === 'number' ? i.recipeId : null,
      recipeNameSnapshot: typeof i.recipeNameSnapshot === 'string' ? i.recipeNameSnapshot : '',
      displayOrder: typeof i.displayOrder === 'number' ? i.displayOrder : idx + 1,
    }));

  if (recipeCategories.length === 0) return null;

  return { recipeCategories, recipes, foodPlans, foodPlanItems };
}
