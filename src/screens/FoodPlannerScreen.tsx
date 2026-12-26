import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Save,
  Trash2,
  X,
  Eye,
  Pencil,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CrossCategoryRecipePicker } from '../components/CrossCategoryRecipePicker';
import { HindiCalendar } from '../components/HindiCalendar';
import {
  MEAL_CATEGORIES,
  type AppScreen,
  type MealCategory,
  type Recipe,
} from '../db/types';
import type { AppStore } from '../store/useAppStore';
import {
  formatDateLocalized,
  formatFullDateLocalized,
  formatRelativeLabelLocalized,
  getTodayISO,
} from '../utils/dateUtils';

interface MealDraftItem {
  localKey: string;
  recipeId: number | null;
  recipeNameSnapshot: string;
}

type DraftMeals = Record<MealCategory, MealDraftItem[]>;

function emptyDraft(): DraftMeals {
  return { breakfast: [], lunch: [], dinner: [], snacks: [] };
}

let localKeyCounter = 1;
function nextLocalKey(): string {
  return `draft-${localKeyCounter++}`;
}

interface FoodPlannerScreenProps {
  store: AppStore;
  selectedDate: string;
  onChangeDate: (iso: string) => void;
  onNavigate: (screen: AppScreen) => void;
}

export const FoodPlannerScreen: React.FC<FoodPlannerScreenProps> = ({
  store,
  selectedDate,
  onChangeDate,
  onNavigate,
}) => {
  const { t, lang, getRecipeLabel, getCategoryLabel } = store;
  const todayIso = useMemo(() => getTodayISO(), []);
  const savedPlan = store.plansByDate.get(selectedDate) ?? null;

  const savedDraft = useMemo<DraftMeals>(() => {
    const draft = emptyDraft();
    if (!savedPlan) return draft;
    const items = store.itemsByPlanId.get(savedPlan.id) ?? [];
    for (const item of items) {
      draft[item.mealCategory].push({
        localKey: `saved-${item.id}`,
        recipeId: item.recipeId,
        recipeNameSnapshot: item.recipeNameSnapshot,
      });
    }
    return draft;
  }, [savedPlan, store.itemsByPlanId]);

  const [draft, setDraft] = useState<DraftMeals>(savedDraft);
  const [isDirty, setIsDirty] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'formatted'>('edit');
  const [pickerMeal, setPickerMeal] = useState<MealCategory | null>(null);
  const [confirmDeletePlan, setConfirmDeletePlan] = useState(false);
  const [pendingDateSwitch, setPendingDateSwitch] = useState<string | null>(null);

  useEffect(() => {
    setDraft(savedDraft);
    setIsDirty(false);
  }, [selectedDate, savedDraft]);

  const requestDateChange = (nextDate: string) => {
    if (nextDate === selectedDate) return;
    if (isDirty) {
      setPendingDateSwitch(nextDate);
    } else {
      onChangeDate(nextDate);
    }
  };

  const getDraftItemLabel = (item: MealDraftItem): string => {
    if (item.recipeId !== null) {
      const rec = store.allRecipesById.get(item.recipeId);
      if (rec && rec.isActive) return getRecipeLabel(rec.name);
    }
    return getRecipeLabel(item.recipeNameSnapshot);
  };

  const totalItems =
    draft.breakfast.length +
    draft.lunch.length +
    draft.dinner.length +
    draft.snacks.length;

  const pickerExistingIds = useMemo(() => {
    if (!pickerMeal) return new Set<number>();
    const ids = new Set<number>();
    for (const item of draft[pickerMeal]) {
      if (item.recipeId !== null) ids.add(item.recipeId);
    }
    return ids;
  }, [pickerMeal, draft]);

  const handleAddRecipes = (meal: MealCategory, chosen: Recipe[]) => {
    setDraft((prev) => {
      const existingIds = new Set(
        prev[meal].map((i) => i.recipeId).filter((id): id is number => id !== null)
      );
      const additions: MealDraftItem[] = [];
      for (const rec of chosen) {
        if (!existingIds.has(rec.id)) {
          additions.push({
            localKey: nextLocalKey(),
            recipeId: rec.id,
            recipeNameSnapshot: rec.name,
          });
        }
      }
      if (additions.length === 0) return prev;
      setIsDirty(true);
      return { ...prev, [meal]: [...prev[meal], ...additions] };
    });
  };

  const handleRemoveItem = (meal: MealCategory, localKey: string) => {
    setDraft((prev) => ({
      ...prev,
      [meal]: prev[meal].filter((i) => i.localKey !== localKey),
    }));
    setIsDirty(true);
  };

  const handleMoveItem = (meal: MealCategory, index: number, delta: -1 | 1) => {
    setDraft((prev) => {
      const next = [...prev[meal]];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, [meal]: next };
    });
    setIsDirty(true);
  };

  const handleSave = async () => {
    const res = await store.saveFoodPlan(selectedDate, {
      breakfast: draft.breakfast.map((i) => ({
        recipeId: i.recipeId,
        recipeNameSnapshot: i.recipeNameSnapshot,
      })),
      lunch: draft.lunch.map((i) => ({
        recipeId: i.recipeId,
        recipeNameSnapshot: i.recipeNameSnapshot,
      })),
      dinner: draft.dinner.map((i) => ({
        recipeId: i.recipeId,
        recipeNameSnapshot: i.recipeNameSnapshot,
      })),
      snacks: draft.snacks.map((i) => ({
        recipeId: i.recipeId,
        recipeNameSnapshot: i.recipeNameSnapshot,
      })),
    });
    if (res.ok) {
      setIsDirty(false);
    }
  };

  const handleQuickCreateRecipe = async (
    name: string,
    categoryId: number
  ): Promise<Recipe | null> => {
    const res = await store.saveRecipe({
      name,
      categoryId,
      preparationMethod: '',
      youtubeUrl: '',
      ingredients: '',
      remarks: '',
    });
    if (res.ok && res.data) return res.data;
    store.showToast(res.error ?? t.msgRecipeSaveError, 'error');
    return null;
  };

  const relativeLabel = formatRelativeLabelLocalized(selectedDate, todayIso, lang);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            {t.plannerTitle}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{t.plannerSubtitle}</p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => setViewMode('edit')}
            className={`inline-flex min-h-[36px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
              viewMode === 'edit' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            {t.editPlanMode}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('formatted')}
            className={`inline-flex min-h-[36px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
              viewMode === 'formatted'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {t.formattedViewMode}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:sticky lg:top-20 lg:col-span-5">
          <HindiCalendar
            lang={lang}
            t={t}
            selectedDate={selectedDate}
            plannedDatesSet={store.plannedDatesSet}
            onSelectDate={requestDateChange}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4">
            <div>
              <div className="tabular-nums text-lg font-bold text-ink">
                {t.dateLabel}: {formatFullDateLocalized(selectedDate, lang)}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                {relativeLabel && (
                  <>
                    <span className="font-semibold text-accent">{relativeLabel}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>{savedPlan ? t.planSaved : t.noPlanSaved}</span>
                {isDirty && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-warn">{t.unsavedChanges}</span>
                  </>
                )}
              </div>
            </div>

            {savedPlan && (
              <button
                type="button"
                onClick={() => setConfirmDeletePlan(true)}
                className="inline-flex min-h-[40px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 text-xs font-medium text-danger hover:bg-danger-soft"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.deletePlanBtn}
              </button>
            )}
          </div>

          {viewMode === 'formatted' ? (
            <div className="rounded-2xl border border-line bg-surface p-6">
              <div className="tabular-nums border-b border-line pb-3 text-lg font-bold text-ink">
                {t.dateLabel}: {formatDateLocalized(selectedDate, lang)}
              </div>
              {totalItems === 0 ? (
                <p className="py-8 text-center text-sm text-ink-muted">{t.noRecipesForDate}</p>
              ) : (
                <div className="mt-5 space-y-5">
                  {MEAL_CATEGORIES.map((meal) => {
                    const list = draft[meal.id];
                    return (
                      <div key={meal.id}>
                        <h3 className="text-sm font-bold text-ink">{t.meals[meal.id]}:</h3>
                        {list.length === 0 ? (
                          <p className="mt-1 pl-3 text-sm text-ink-subtle">{t.nothingSelected}</p>
                        ) : (
                          <ul className="mt-1.5 space-y-1.5 pl-1">
                            {list.map((item) => {
                              const label = getDraftItemLabel(item);
                              return (
                                <li key={item.localKey} className="flex items-start gap-2 text-[15px]">
                                  <span aria-hidden="true" className="text-ink-subtle">
                                    -
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onNavigate({
                                        name: 'recipeDetail',
                                        recipeId: item.recipeId,
                                        fallbackName: label,
                                      })
                                    }
                                    className="text-left font-medium text-accent hover:underline"
                                  >
                                    {label}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              {MEAL_CATEGORIES.map((meal) => {
                const items = draft[meal.id];
                return (
                  <section
                    key={meal.id}
                    className="rounded-2xl border border-line bg-surface p-4 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-ink">{t.meals[meal.id]}</h2>
                        <p className="tabular-nums text-xs text-ink-subtle">
                          {items.length === 0 ? t.emptyMeal : t.recipesCount(items.length)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPickerMeal(meal.id)}
                        className="inline-flex min-h-[40px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t.addRecipeBtn}
                      </button>
                    </div>

                    {items.length > 0 && (
                      <ul className="mt-3.5 divide-y divide-line border-t border-line">
                        {items.map((item, idx) => {
                          const masterRec =
                            item.recipeId !== null
                              ? store.allRecipesById.get(item.recipeId)
                              : null;
                          const originalCatRaw = masterRec
                            ? store.categoriesById.get(masterRec.categoryId)?.name
                            : null;
                          const originalCatName = originalCatRaw
                            ? getCategoryLabel(originalCatRaw)
                            : null;
                          const isArchived = Boolean(masterRec && !masterRec.isActive);
                          const label = getDraftItemLabel(item);

                          return (
                            <li
                              key={item.localKey}
                              className="flex min-h-[48px] items-center justify-between gap-2 py-2.5"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate({
                                    name: 'recipeDetail',
                                    recipeId: item.recipeId,
                                    fallbackName: label,
                                  })
                                }
                                className="min-w-0 flex-1 text-left"
                              >
                                <div className="truncate text-[15px] font-medium text-accent hover:underline">
                                  {label}
                                </div>
                                {(originalCatName || isArchived) && (
                                  <div className="text-xs text-ink-subtle">
                                    {isArchived
                                      ? t.archivedRecordHint
                                      : `${t.originalCategory}: ${originalCatName}`}
                                  </div>
                                )}
                              </button>

                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMoveItem(meal.id, idx, -1)}
                                  aria-label={t.moveUp}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-muted hover:text-ink disabled:opacity-30"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === items.length - 1}
                                  onClick={() => handleMoveItem(meal.id, idx, 1)}
                                  aria-label={t.moveDown}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-muted hover:text-ink disabled:opacity-30"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(meal.id, item.localKey)}
                                  aria-label={t.removeItemAria(label)}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-danger hover:bg-danger-soft"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4">
            <div className="tabular-nums text-sm text-ink-muted">
              {t.totalItemsLabel}: <strong className="text-ink">{totalItems}</strong>
            </div>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:flex-none"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {t.savePlanBtn}
            </button>
          </div>
        </div>
      </div>

      {pickerMeal && (
        <CrossCategoryRecipePicker
          open={Boolean(pickerMeal)}
          store={store}
          mealCategory={pickerMeal}
          categories={store.categories}
          recipes={store.activeRecipes}
          categoriesById={store.categoriesById}
          existingRecipeIds={pickerExistingIds}
          onClose={() => setPickerMeal(null)}
          onAddSelected={(chosen) => handleAddRecipes(pickerMeal, chosen)}
          onQuickCreateRecipe={handleQuickCreateRecipe}
        />
      )}

      <ConfirmDialog
        open={confirmDeletePlan}
        title={t.deletePlanTitle}
        description={t.deletePlanDesc(formatDateLocalized(selectedDate, lang))}
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        danger
        onCancel={() => setConfirmDeletePlan(false)}
        onConfirm={async () => {
          await store.deleteFoodPlanByDate(selectedDate);
          setConfirmDeletePlan(false);
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDateSwitch)}
        title={t.unsavedTitle}
        description={t.unsavedDesc}
        confirmLabel={t.unsavedConfirm}
        cancelLabel={t.unsavedStay}
        onCancel={() => setPendingDateSwitch(null)}
        onConfirm={() => {
          const next = pendingDateSwitch;
          setPendingDateSwitch(null);
          if (next) onChangeDate(next);
        }}
      />
    </div>
  );
};
