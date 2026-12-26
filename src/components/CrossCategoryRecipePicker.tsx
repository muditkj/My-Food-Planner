import React, { useEffect, useMemo, useState } from 'react';
import { Check, Search, X, Plus } from 'lucide-react';
import type { MealCategory, Recipe, RecipeCategory } from '../db/types';
import type { AppStore } from '../store/useAppStore';

interface CrossCategoryRecipePickerProps {
  open: boolean;
  store: AppStore;
  mealCategory: MealCategory;
  categories: RecipeCategory[];
  recipes: Recipe[];
  categoriesById: Map<number, RecipeCategory>;
  existingRecipeIds: Set<number>;
  onClose: () => void;
  onAddSelected: (selected: Recipe[]) => void;
  onQuickCreateRecipe: (name: string, categoryId: number) => Promise<Recipe | null>;
}

export const CrossCategoryRecipePicker: React.FC<CrossCategoryRecipePickerProps> = ({
  open,
  store,
  mealCategory,
  categories,
  recipes,
  categoriesById,
  existingRecipeIds,
  onClose,
  onAddSelected,
  onQuickCreateRecipe,
}) => {
  const { t, getRecipeLabel, getCategoryLabel, matchesRecipe } = store;
  const [query, setQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [quickCatId, setQuickCatId] = useState<number>(categories[0]?.id ?? 1);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedCategoryId('all');
      setSelectedIds(new Set());
      setQuickCatId(categories[0]?.id ?? 1);
    }
  }, [open, categories]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filteredRecipes = useMemo(() => {
    return recipes.filter((r) => {
      if (selectedCategoryId !== 'all' && r.categoryId !== selectedCategoryId) {
        return false;
      }
      return matchesRecipe(r.name, query);
    });
  }, [recipes, query, selectedCategoryId, matchesRecipe]);

  const toggleId = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConfirm = () => {
    const chosen = recipes.filter((r) => selectedIds.has(r.id));
    if (chosen.length > 0) {
      onAddSelected(chosen);
    }
    onClose();
  };

  const handleQuickCreate = async () => {
    const clean = query.trim();
    if (!clean || creating) return;
    setCreating(true);
    const created = await onQuickCreateRecipe(clean, quickCatId);
    setCreating(false);
    if (created) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.add(created.id);
        return next;
      });
      setQuery('');
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="picker-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full flex-col rounded-t-3xl bg-surface shadow-2xl sm:max-w-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line-strong sm:hidden" />

        <div className="flex items-start justify-between gap-3 border-b border-line px-5 pb-3.5 pt-4">
          <div>
            <h3 id="picker-title" className="text-lg font-semibold text-ink">
              {t.pickerTitle(t.meals[mealCategory])}
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">{t.pickerSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 border-b border-line px-5 py-3.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.pickerSearchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-line-strong bg-canvas pl-10 pr-9 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.clearSearch}
                className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`min-h-[34px] whitespace-nowrap shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                selectedCategoryId === 'all'
                  ? 'bg-accent text-white'
                  : 'bg-surface-muted text-ink-muted hover:text-ink'
              }`}
            >
              {t.pickerAll(recipes.length)}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`min-h-[34px] whitespace-nowrap shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  selectedCategoryId === cat.id
                    ? 'bg-accent text-white'
                    : 'bg-surface-muted text-ink-muted hover:text-ink'
                }`}
              >
                {getCategoryLabel(cat.name)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2">
          {filteredRecipes.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-ink-muted">
                {query.trim() ? t.pickerNoMatch(query.trim()) : t.pickerEmptyCategory}
              </p>
              {query.trim() && (
                <div className="mx-auto mt-4 flex max-w-md flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                  <select
                    aria-label={t.pickerOriginalCatAria}
                    value={quickCatId}
                    onChange={(e) => setQuickCatId(Number(e.target.value))}
                    className="min-h-[42px] flex-1 rounded-xl border border-line-strong bg-surface px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {t.pickerOriginalCatPrefix}
                        {getCategoryLabel(c.name)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleQuickCreate}
                    disabled={creating}
                    className="inline-flex min-h-[42px] whitespace-nowrap shrink-0 items-center justify-center gap-1.5 rounded-xl bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {t.pickerQuickCreateBtn}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-line/70">
              {filteredRecipes.map((recipe) => {
                const isSelected = selectedIds.has(recipe.id);
                const alreadyInMeal = existingRecipeIds.has(recipe.id);
                const rawCatName = categoriesById.get(recipe.categoryId)?.name ?? '';
                const categoryName = getCategoryLabel(rawCatName);

                return (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => toggleId(recipe.id)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      isSelected ? 'bg-accent-soft' : 'hover:bg-surface-muted'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[15px] font-medium text-ink">
                        {getRecipeLabel(recipe.name)}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-subtle">
                        <span>{categoryName}</span>
                        {alreadyInMeal && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-accent">{t.pickerAlreadyAdded}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isSelected
                          ? 'border-accent bg-accent text-white'
                          : 'border-line-strong bg-surface'
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check className="h-4 w-4" strokeWidth={2.5} />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="pb-safe flex items-center justify-between gap-3 border-t border-line bg-surface px-5 py-3.5 sm:rounded-b-2xl">
          <span className="tabular-nums text-sm text-ink-muted">
            {selectedIds.size > 0
              ? t.pickerSelectedCount(selectedIds.size)
              : t.pickerNoneSelected}
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] whitespace-nowrap shrink-0 rounded-xl border border-line-strong px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              disabled={selectedIds.size === 0}
              onClick={handleConfirm}
              className="min-h-[44px] whitespace-nowrap shrink-0 rounded-xl bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45"
            >
              {t.pickerAddBtn(selectedIds.size)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
