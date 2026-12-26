import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteCategoryRecord,
  deleteFoodPlanTransaction,
  initializeAndLoadDatabase,
  normalizeName,
  restoreSnapshotTransaction,
  saveCategoryRecord,
  saveFoodPlanTransaction,
  saveRecipeRecord,
} from '../db/database';
import type {
  BackupPayload,
  DatabaseSnapshot,
  FoodPlan,
  FoodPlanItem,
  MealCategory,
  Recipe,
  RecipeCategory,
} from '../db/types';
import { STRINGS } from '../i18n/strings';
import {
  getDisplayCategoryName,
  getDisplayRecipeName,
  matchesRecipeQuery,
  type AppLanguage,
} from '../i18n/transliteration';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

export interface SaveRecipeInput {
  id?: number;
  name: string;
  categoryId: number;
  preparationMethod: string;
  youtubeUrl: string;
  ingredients: string;
  remarks: string;
}

export interface OperationResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

export function useAppStore(lang: AppLanguage) {
  const t = STRINGS[lang];
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const [snapshot, setSnapshot] = useState<DatabaseSnapshot>({
    recipeCategories: [],
    recipes: [],
    foodPlans: [],
    foodPlanItems: [],
  });
  const [isReady, setIsReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const snapshotRef = useRef<DatabaseSnapshot>(snapshot);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    setToast({ id, text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3000);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  useEffect(() => {
    let mounted = true;
    initializeAndLoadDatabase()
      .then((loaded) => {
        if (!mounted) return;
        setSnapshot(loaded);
        setIsReady(true);
      })
      .catch((err) => {
        if (!mounted) return;
        setDbError(err instanceof Error ? err.message : tRef.current.dbOpenError);
        setIsReady(true);
      });
    return () => {
      mounted = false;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const getCategoryLabel = useCallback(
    (rawName: string) => getDisplayCategoryName(rawName, lang),
    [lang]
  );

  const getRecipeLabel = useCallback(
    (rawName: string) => getDisplayRecipeName(rawName, lang),
    [lang]
  );

  const matchesRecipe = useCallback(
    (rawName: string, query: string) => matchesRecipeQuery(rawName, query),
    []
  );

  const categories = snapshot.recipeCategories;

  const categoriesById = useMemo(() => {
    const map = new Map<number, RecipeCategory>();
    for (const c of snapshot.recipeCategories) map.set(c.id, c);
    return map;
  }, [snapshot.recipeCategories]);

  const allRecipesById = useMemo(() => {
    const map = new Map<number, Recipe>();
    for (const r of snapshot.recipes) map.set(r.id, r);
    return map;
  }, [snapshot.recipes]);

  const activeRecipes = useMemo(() => {
    return snapshot.recipes
      .filter((r) => r.isActive)
      .sort((a, b) =>
        getDisplayRecipeName(a.name, lang).localeCompare(
          getDisplayRecipeName(b.name, lang),
          lang === 'hi' ? 'hi' : 'en'
        )
      );
  }, [snapshot.recipes, lang]);

  const recipesByCategoryId = useMemo(() => {
    const map = new Map<number, Recipe[]>();
    for (const c of snapshot.recipeCategories) map.set(c.id, []);
    for (const r of activeRecipes) {
      const list = map.get(r.categoryId);
      if (list) list.push(r);
      else map.set(r.categoryId, [r]);
    }
    return map;
  }, [snapshot.recipeCategories, activeRecipes]);

  const plansByDate = useMemo(() => {
    const map = new Map<string, FoodPlan>();
    for (const p of snapshot.foodPlans) map.set(p.planningDate, p);
    return map;
  }, [snapshot.foodPlans]);

  const itemsByPlanId = useMemo(() => {
    const map = new Map<number, FoodPlanItem[]>();
    for (const item of snapshot.foodPlanItems) {
      const list = map.get(item.foodPlanId);
      if (list) list.push(item);
      else map.set(item.foodPlanId, [item]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.displayOrder - b.displayOrder || a.id - b.id);
    }
    return map;
  }, [snapshot.foodPlanItems]);

  const plannedDatesSet = useMemo(() => {
    return new Set(snapshot.foodPlans.map((p) => p.planningDate));
  }, [snapshot.foodPlans]);

  const addCategory = useCallback(
    async (rawName: string): Promise<OperationResult<RecipeCategory>> => {
      const name = rawName.trim().replace(/\s+/g, ' ');
      if (!name) return { ok: false, error: tRef.current.msgCatNameRequired };

      const prev = snapshotRef.current;
      const targetNorm = normalizeName(name);
      const duplicate = prev.recipeCategories.find(
        (c) =>
          normalizeName(c.name) === targetNorm ||
          normalizeName(getDisplayCategoryName(c.name, 'en')) === targetNorm ||
          normalizeName(getDisplayCategoryName(c.name, 'hi')) === targetNorm
      );
      if (duplicate) {
        return { ok: false, error: tRef.current.msgCatExists };
      }

      const nextId = prev.recipeCategories.reduce((m, c) => Math.max(m, c.id), 0) + 1;
      const nextOrder = prev.recipeCategories.reduce((m, c) => Math.max(m, c.displayOrder), 0) + 1;
      const newCat: RecipeCategory = {
        id: nextId,
        name,
        displayOrder: nextOrder,
        createdAt: Date.now(),
      };

      setSnapshot((curr) => ({
        ...curr,
        recipeCategories: [...curr.recipeCategories, newCat].sort(
          (a, b) => a.displayOrder - b.displayOrder || a.id - b.id
        ),
      }));

      try {
        await saveCategoryRecord(newCat);
        showToast(tRef.current.msgCatAdded);
        return { ok: true, data: newCat };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgCatSaveError, 'error');
        return { ok: false, error: tRef.current.msgCatSaveError };
      }
    },
    [showToast]
  );

  const renameCategory = useCallback(
    async (categoryId: number, rawName: string): Promise<OperationResult> => {
      const name = rawName.trim().replace(/\s+/g, ' ');
      if (!name) return { ok: false, error: tRef.current.msgCatNameRequired };

      const prev = snapshotRef.current;
      const existing = prev.recipeCategories.find((c) => c.id === categoryId);
      if (!existing) return { ok: false, error: tRef.current.msgCatNotFound };

      const targetNorm = normalizeName(name);
      const duplicate = prev.recipeCategories.find(
        (c) =>
          c.id !== categoryId &&
          (normalizeName(c.name) === targetNorm ||
            normalizeName(getDisplayCategoryName(c.name, 'en')) === targetNorm ||
            normalizeName(getDisplayCategoryName(c.name, 'hi')) === targetNorm)
      );
      if (duplicate) return { ok: false, error: tRef.current.msgCatExists };

      const updated: RecipeCategory = { ...existing, name };
      setSnapshot((curr) => ({
        ...curr,
        recipeCategories: curr.recipeCategories.map((c) => (c.id === categoryId ? updated : c)),
      }));

      try {
        await saveCategoryRecord(updated);
        showToast(tRef.current.msgCatUpdated);
        return { ok: true };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgCatUpdateError, 'error');
        return { ok: false, error: tRef.current.msgCatUpdateError };
      }
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    async (categoryId: number): Promise<OperationResult> => {
      const prev = snapshotRef.current;
      const hasActive = prev.recipes.some((r) => r.isActive && r.categoryId === categoryId);
      if (hasActive) {
        return { ok: false, error: tRef.current.msgCatNotEmpty };
      }

      setSnapshot((curr) => ({
        ...curr,
        recipeCategories: curr.recipeCategories.filter((c) => c.id !== categoryId),
      }));

      try {
        await deleteCategoryRecord(categoryId);
        showToast(tRef.current.msgCatDeleted);
        return { ok: true };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgCatDeleteError, 'error');
        return { ok: false, error: tRef.current.msgCatDeleteError };
      }
    },
    [showToast]
  );

  const saveRecipe = useCallback(
    async (input: SaveRecipeInput): Promise<OperationResult<Recipe>> => {
      const name = input.name.trim().replace(/\s+/g, ' ');
      if (!name) return { ok: false, error: tRef.current.msgRecipeNameRequired };

      const prev = snapshotRef.current;
      const targetNorm = normalizeName(name);
      const duplicate = prev.recipes.find(
        (r) =>
          r.isActive &&
          r.id !== input.id &&
          (normalizeName(r.name) === targetNorm ||
            normalizeName(getDisplayRecipeName(r.name, 'en')) === targetNorm ||
            normalizeName(getDisplayRecipeName(r.name, 'hi')) === targetNorm)
      );
      if (duplicate) {
        return { ok: false, error: tRef.current.msgRecipeExists(name) };
      }

      const now = Date.now();
      let record: Recipe;
      if (input.id) {
        const existing = prev.recipes.find((r) => r.id === input.id);
        if (!existing) return { ok: false, error: tRef.current.msgRecipeNotFound };
        record = {
          ...existing,
          name,
          categoryId: input.categoryId,
          preparationMethod: input.preparationMethod,
          youtubeUrl: input.youtubeUrl.trim(),
          ingredients: input.ingredients,
          remarks: input.remarks,
          modifiedAt: now,
          isActive: true,
        };
      } else {
        const nextId = prev.recipes.reduce((m, r) => Math.max(m, r.id), 0) + 1;
        record = {
          id: nextId,
          name,
          categoryId: input.categoryId,
          preparationMethod: input.preparationMethod,
          youtubeUrl: input.youtubeUrl.trim(),
          ingredients: input.ingredients,
          remarks: input.remarks,
          createdAt: now,
          modifiedAt: now,
          isActive: true,
        };
      }

      setSnapshot((curr) => {
        const nextRecipes = input.id
          ? curr.recipes.map((r) => (r.id === record.id ? record : r))
          : [...curr.recipes, record];
        nextRecipes.sort((a, b) => a.name.localeCompare(b.name, 'hi'));
        return { ...curr, recipes: nextRecipes };
      });

      try {
        await saveRecipeRecord(record);
        showToast(input.id ? tRef.current.msgRecipeSaved : tRef.current.msgRecipeAdded);
        return { ok: true, data: record };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgRecipeSaveError, 'error');
        return { ok: false, error: tRef.current.msgRecipeSaveError };
      }
    },
    [showToast]
  );

  const deleteRecipe = useCallback(
    async (recipeId: number): Promise<OperationResult> => {
      const prev = snapshotRef.current;
      const existing = prev.recipes.find((r) => r.id === recipeId);
      if (!existing) return { ok: false, error: tRef.current.msgRecipeNotFound };

      const updated: Recipe = {
        ...existing,
        isActive: false,
        modifiedAt: Date.now(),
      };

      setSnapshot((curr) => ({
        ...curr,
        recipes: curr.recipes.map((r) => (r.id === recipeId ? updated : r)),
      }));

      try {
        await saveRecipeRecord(updated);
        showToast(tRef.current.msgRecipeDeleted);
        return { ok: true };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgRecipeDeleteError, 'error');
        return { ok: false, error: tRef.current.msgRecipeDeleteError };
      }
    },
    [showToast]
  );

  const restoreRecipe = useCallback(
    async (recipeId: number): Promise<OperationResult> => {
      const prev = snapshotRef.current;
      const existing = prev.recipes.find((r) => r.id === recipeId);
      if (!existing) return { ok: false, error: tRef.current.msgRecipeNotFound };

      const updated: Recipe = {
        ...existing,
        isActive: true,
        modifiedAt: Date.now(),
      };

      setSnapshot((curr) => ({
        ...curr,
        recipes: curr.recipes
          .map((r) => (r.id === recipeId ? updated : r))
          .sort((a, b) => a.name.localeCompare(b.name, 'hi')),
      }));

      try {
        await saveRecipeRecord(updated);
        showToast(tRef.current.msgRecipeRestored);
        return { ok: true };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgRecipeRestoreError, 'error');
        return { ok: false, error: tRef.current.msgRecipeRestoreError };
      }
    },
    [showToast]
  );

  const moveRecipeCategory = useCallback(
    async (recipeId: number, newCategoryId: number): Promise<OperationResult> => {
      const prev = snapshotRef.current;
      const existing = prev.recipes.find((r) => r.id === recipeId);
      if (!existing) return { ok: false, error: tRef.current.msgRecipeNotFound };
      if (existing.categoryId === newCategoryId) return { ok: true };

      const updated: Recipe = {
        ...existing,
        categoryId: newCategoryId,
        modifiedAt: Date.now(),
      };

      setSnapshot((curr) => ({
        ...curr,
        recipes: curr.recipes.map((r) => (r.id === recipeId ? updated : r)),
      }));

      try {
        await saveRecipeRecord(updated);
        showToast(tRef.current.msgCategoryMoved);
        return { ok: true };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgCategoryMoveError, 'error');
        return { ok: false, error: tRef.current.msgCategoryMoveError };
      }
    },
    [showToast]
  );

  const saveFoodPlan = useCallback(
    async (
      planningDate: string,
      meals: Record<MealCategory, Array<{ recipeId: number | null; recipeNameSnapshot: string }>>
    ): Promise<OperationResult> => {
      const prev = snapshotRef.current;
      const now = Date.now();
      const existingPlan = prev.foodPlans.find((p) => p.planningDate === planningDate);
      const planId =
        existingPlan?.id ?? prev.foodPlans.reduce((m, p) => Math.max(m, p.id), 0) + 1;

      const planRecord: FoodPlan = existingPlan
        ? { ...existingPlan, modifiedAt: now }
        : { id: planId, planningDate, createdAt: now, modifiedAt: now };

      let nextItemId = prev.foodPlanItems.reduce((m, i) => Math.max(m, i.id), 0) + 1;
      const newItems: FoodPlanItem[] = [];
      const orderKeys: MealCategory[] = ['breakfast', 'lunch', 'dinner', 'snacks'];

      for (const mealCategory of orderKeys) {
        const list = meals[mealCategory] ?? [];
        list.forEach((entry, idx) => {
          const cleanName = entry.recipeNameSnapshot.trim();
          if (!cleanName) return;
          newItems.push({
            id: nextItemId++,
            foodPlanId: planId,
            mealCategory,
            recipeId: entry.recipeId,
            recipeNameSnapshot: cleanName,
            displayOrder: idx + 1,
          });
        });
      }

      setSnapshot((curr) => {
        const remainingItems = curr.foodPlanItems.filter((i) => i.foodPlanId !== planId);
        let nextPlans: FoodPlan[];
        let nextItems: FoodPlanItem[];

        if (newItems.length === 0) {
          nextPlans = curr.foodPlans.filter((p) => p.id !== planId);
          nextItems = remainingItems;
        } else {
          const exists = curr.foodPlans.some((p) => p.id === planId);
          nextPlans = exists
            ? curr.foodPlans.map((p) => (p.id === planId ? planRecord : p))
            : [...curr.foodPlans, planRecord];
          nextPlans.sort((a, b) => a.planningDate.localeCompare(b.planningDate));
          nextItems = [...remainingItems, ...newItems].sort(
            (a, b) => a.displayOrder - b.displayOrder || a.id - b.id
          );
        }

        return { ...curr, foodPlans: nextPlans, foodPlanItems: nextItems };
      });

      try {
        await saveFoodPlanTransaction(planRecord, newItems);
        showToast(newItems.length === 0 ? tRef.current.msgPlanCleared : tRef.current.msgPlanSaved);
        return { ok: true };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgPlanSaveError, 'error');
        return { ok: false, error: tRef.current.msgPlanSaveError };
      }
    },
    [showToast]
  );

  const deleteFoodPlanByDate = useCallback(
    async (planningDate: string): Promise<OperationResult> => {
      const prev = snapshotRef.current;
      const existing = prev.foodPlans.find((p) => p.planningDate === planningDate);
      if (!existing) return { ok: true };

      setSnapshot((curr) => ({
        ...curr,
        foodPlans: curr.foodPlans.filter((p) => p.id !== existing.id),
        foodPlanItems: curr.foodPlanItems.filter((i) => i.foodPlanId !== existing.id),
      }));

      try {
        await deleteFoodPlanTransaction(existing.id);
        showToast(tRef.current.msgPlanDeleted);
        return { ok: true };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgPlanDeleteError, 'error');
        return { ok: false, error: tRef.current.msgPlanDeleteError };
      }
    },
    [showToast]
  );

  const buildBackupPayload = useCallback((): BackupPayload => {
    return {
      appName: 'Mera Bhojan Planner',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: snapshotRef.current,
    };
  }, []);

  const restoreBackup = useCallback(
    async (data: DatabaseSnapshot): Promise<OperationResult> => {
      const prev = snapshotRef.current;
      const sortedSnapshot: DatabaseSnapshot = {
        recipeCategories: [...data.recipeCategories].sort(
          (a, b) => a.displayOrder - b.displayOrder || a.id - b.id
        ),
        recipes: [...data.recipes].sort((a, b) => a.name.localeCompare(b.name, 'hi')),
        foodPlans: [...data.foodPlans].sort((a, b) =>
          a.planningDate.localeCompare(b.planningDate)
        ),
        foodPlanItems: [...data.foodPlanItems].sort(
          (a, b) => a.displayOrder - b.displayOrder || a.id - b.id
        ),
      };

      setSnapshot(sortedSnapshot);
      try {
        await restoreSnapshotTransaction(sortedSnapshot);
        showToast(tRef.current.msgRestoreSuccess);
        return { ok: true };
      } catch {
        setSnapshot(prev);
        showToast(tRef.current.msgRestoreError, 'error');
        return { ok: false, error: tRef.current.msgRestoreError };
      }
    },
    [showToast]
  );

  const getItemDisplayName = useCallback(
    (item: FoodPlanItem): string => {
      if (item.recipeId !== null) {
        const rec = allRecipesById.get(item.recipeId);
        if (rec && rec.isActive) return getDisplayRecipeName(rec.name, lang);
      }
      return getDisplayRecipeName(item.recipeNameSnapshot, lang);
    },
    [allRecipesById, lang]
  );

  return {
    lang,
    t,
    getCategoryLabel,
    getRecipeLabel,
    matchesRecipe,
    isReady,
    dbError,
    toast,
    showToast,
    dismissToast,
    snapshot,
    categories,
    categoriesById,
    allRecipesById,
    activeRecipes,
    recipesByCategoryId,
    foodPlans: snapshot.foodPlans,
    foodPlanItems: snapshot.foodPlanItems,
    plansByDate,
    itemsByPlanId,
    plannedDatesSet,
    addCategory,
    renameCategory,
    deleteCategory,
    saveRecipe,
    deleteRecipe,
    restoreRecipe,
    moveRecipeCategory,
    saveFoodPlan,
    deleteFoodPlanByDate,
    buildBackupPayload,
    restoreBackup,
    getItemDisplayName,
  };
}

export type AppStore = ReturnType<typeof useAppStore>;
