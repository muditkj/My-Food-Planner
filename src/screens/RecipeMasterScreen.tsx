import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  FolderPlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { RecipeFormModal } from '../components/RecipeFormModal';
import type { AppScreen, Recipe, RecipeCategory } from '../db/types';
import type { AppStore } from '../store/useAppStore';

interface RecipeMasterScreenProps {
  store: AppStore;
  initialCategoryId?: number | null;
  onSelectCategory: (categoryId: number | null) => void;
  onNavigate: (screen: AppScreen) => void;
}

export const RecipeMasterScreen: React.FC<RecipeMasterScreenProps> = ({
  store,
  initialCategoryId = null,
  onSelectCategory,
  onNavigate,
}) => {
  const { t, getCategoryLabel, getRecipeLabel, matchesRecipe } = store;
  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Recipe | null>(null);

  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [renamingCategory, setRenamingCategory] = useState<RecipeCategory | null>(null);
  const [renameText, setRenameText] = useState('');
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<RecipeCategory | null>(null);

  const selectedCategory =
    initialCategoryId !== null ? store.categoriesById.get(initialCategoryId) ?? null : null;

  const globalMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return store.activeRecipes.filter((r) => matchesRecipe(r.name, searchQuery));
  }, [searchQuery, store.activeRecipes, matchesRecipe]);

  const categoryRecipes = useMemo(() => {
    if (!selectedCategory) return [];
    const list = store.recipesByCategoryId.get(selectedCategory.id) ?? [];
    if (!searchQuery.trim()) return list;
    return list.filter((r) => matchesRecipe(r.name, searchQuery));
  }, [selectedCategory, store.recipesByCategoryId, searchQuery, matchesRecipe]);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCategoryError(null);
    const res = await store.addCategory(newCategoryName);
    if (res.ok) {
      setNewCategoryName('');
      setAddingCategory(false);
    } else {
      setCategoryError(res.error ?? t.msgCatSaveError);
    }
  };

  const handleRenameCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingCategory) return;
    setCategoryError(null);
    const res = await store.renameCategory(renamingCategory.id, renameText);
    if (res.ok) {
      setRenamingCategory(null);
      setRenameText('');
    } else {
      setCategoryError(res.error ?? t.msgCatUpdateError);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteCategoryTarget) return;
    const res = await store.deleteCategory(deleteCategoryTarget.id);
    if (!res.ok) {
      store.showToast(res.error ?? t.msgCatDeleteError, 'error');
    } else if (selectedCategory?.id === deleteCategoryTarget.id) {
      onSelectCategory(null);
    }
    setDeleteCategoryTarget(null);
  };

  const selectedCatLabel = selectedCategory ? getCategoryLabel(selectedCategory.name) : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {selectedCategory && (
            <button
              type="button"
              onClick={() => {
                onSelectCategory(null);
                setSearchQuery('');
              }}
              aria-label={t.masterBackAria}
              className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-muted"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div>
            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              {selectedCategory ? selectedCatLabel : t.masterTitle}
            </h1>
            <p className="tabular-nums mt-1 text-sm text-ink-muted">
              {selectedCategory
                ? t.masterCatSummary((store.recipesByCategoryId.get(selectedCategory.id) ?? []).length)
                : t.masterAllSummary(store.categories.length, store.activeRecipes.length)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!selectedCategory && (
            <button
              type="button"
              onClick={() => {
                setAddingCategory(true);
                setCategoryError(null);
              }}
              className="inline-flex min-h-[44px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
            >
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              {t.addCategoryBtn}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingRecipe(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[44px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t.addRecipeBtnMaster}
          </button>
        </div>
      </div>

      {addingCategory && (
        <form
          onSubmit={handleAddCategory}
          className="rounded-2xl border border-line-strong bg-surface p-4 sm:p-5"
        >
          <label htmlFor="new-cat-name" className="mb-2 block text-sm font-semibold text-ink">
            {t.newCategoryLabel}
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              id="new-cat-name"
              type="text"
              autoFocus
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder={t.newCategoryPlaceholder}
              className="min-h-[44px] flex-1 rounded-xl border border-line-strong bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="min-h-[44px] whitespace-nowrap shrink-0 rounded-xl bg-accent px-5 text-sm font-medium text-white hover:bg-accent-hover"
              >
                {t.addCategoryBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingCategory(false);
                  setNewCategoryName('');
                  setCategoryError(null);
                }}
                className="min-h-[44px] whitespace-nowrap shrink-0 rounded-xl border border-line-strong px-4 text-sm font-medium text-ink hover:bg-surface-muted"
              >
                {t.cancel}
              </button>
            </div>
          </div>
          {categoryError && <p className="mt-2 text-xs font-medium text-danger">{categoryError}</p>}
        </form>
      )}

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            selectedCategory
              ? t.searchInCategoryPlaceholder(selectedCatLabel)
              : t.searchAllCategoriesPlaceholder
          }
          className="min-h-[46px] w-full rounded-xl border border-line-strong bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label={t.clearSearch}
            className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {!selectedCategory && searchQuery.trim() ? (
        <div className="rounded-2xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-3 text-xs font-medium text-ink-muted">
            {t.searchResultsTitle(globalMatches.length)}
          </div>
          {globalMatches.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-ink-muted">
              {t.homeSearchEmpty(searchQuery.trim())}
            </div>
          ) : (
            <div className="divide-y divide-line">
              {globalMatches.map((recipe) => {
                const rawCat = store.categoriesById.get(recipe.categoryId)?.name ?? '';
                return (
                  <RecipeRow
                    key={recipe.id}
                    store={store}
                    recipe={recipe}
                    categoryName={getCategoryLabel(rawCat)}
                    showCategory
                    categories={store.categories}
                    onOpen={() => onNavigate({ name: 'recipeDetail', recipeId: recipe.id })}
                    onEdit={() => {
                      setEditingRecipe(recipe);
                      setFormOpen(true);
                    }}
                    onMove={(newCatId) => store.moveRecipeCategory(recipe.id, newCatId)}
                    onDelete={() => setDeleteTarget(recipe)}
                  />
                );
              })}
            </div>
          )}
        </div>
      ) : !selectedCategory ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {store.categories.map((cat, idx) => {
            const count = (store.recipesByCategoryId.get(cat.id) ?? []).length;
            const catLabel = getCategoryLabel(cat.name);
            const isRenaming = renamingCategory?.id === cat.id;

            return (
              <div
                key={cat.id}
                className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line-strong"
              >
                {isRenaming ? (
                  <form onSubmit={handleRenameCategory} className="space-y-3">
                    <input
                      type="text"
                      autoFocus
                      value={renameText}
                      onChange={(e) => setRenameText(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-line-strong bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                    {categoryError && (
                      <p className="text-xs font-medium text-danger">{categoryError}</p>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="min-h-[38px] rounded-lg bg-accent px-3.5 text-xs font-medium text-white hover:bg-accent-hover"
                      >
                        {t.save}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingCategory(null);
                          setCategoryError(null);
                        }}
                        className="min-h-[38px] rounded-lg border border-line-strong px-3 text-xs font-medium text-ink"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.id)}
                      className="flex w-full items-start justify-between gap-3 text-left"
                    >
                      <div className="min-w-0">
                        <div className="tabular-nums text-xs text-ink-subtle">
                          {t.categoryIndexLabel(idx + 1)}
                        </div>
                        <h2 className="mt-1 text-lg font-semibold text-ink">{catLabel}</h2>
                        <p className="tabular-nums mt-1 text-xs text-ink-muted">
                          {count === 0 ? t.emptyCategoryLabel : t.recipesCount(count)}
                        </p>
                      </div>
                      <ChevronRight
                        className="mt-1 h-4 w-4 shrink-0 text-ink-subtle"
                        aria-hidden="true"
                      />
                    </button>

                    <div className="mt-4 flex items-center justify-end gap-1 border-t border-line pt-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingCategory(cat);
                          setRenameText(catLabel);
                          setCategoryError(null);
                        }}
                        aria-label={t.renameAria(catLabel)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-ink-muted hover:bg-surface-muted hover:text-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.renameLabel}
                      </button>
                      {count === 0 && (
                        <button
                          type="button"
                          onClick={() => setDeleteCategoryTarget(cat)}
                          aria-label={t.deleteCatAria(catLabel)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-danger hover:bg-danger-soft"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.delete}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface">
          {categoryRecipes.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm text-ink-muted">
                {searchQuery.trim()
                  ? t.noRecipeMatchInCategory(searchQuery.trim())
                  : t.noRecipesInCategory(selectedCatLabel)}
              </p>
              {!searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingRecipe(null);
                    setFormOpen(true);
                  }}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-5 text-sm font-medium text-white hover:bg-accent-hover"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t.addFirstRecipeBtn}
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-line">
              {categoryRecipes.map((recipe) => (
                <RecipeRow
                  key={recipe.id}
                  store={store}
                  recipe={recipe}
                  categoryName={selectedCatLabel}
                  showCategory={false}
                  categories={store.categories}
                  onOpen={() => onNavigate({ name: 'recipeDetail', recipeId: recipe.id })}
                  onEdit={() => {
                    setEditingRecipe(recipe);
                    setFormOpen(true);
                  }}
                  onMove={(newCatId) => store.moveRecipeCategory(recipe.id, newCatId)}
                  onDelete={() => setDeleteTarget(recipe)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <RecipeFormModal
        open={formOpen}
        store={store}
        categories={store.categories}
        defaultCategoryId={selectedCategory?.id ?? store.categories[0]?.id}
        editingRecipe={editingRecipe}
        onClose={() => {
          setFormOpen(false);
          setEditingRecipe(null);
        }}
        onSubmit={store.saveRecipe}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.deleteRecipeTitle}
        description={deleteTarget ? t.deleteRecipeDesc(getRecipeLabel(deleteTarget.name)) : ''}
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await store.deleteRecipe(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteCategoryTarget)}
        title={t.deleteCatTitle}
        description={
          deleteCategoryTarget ? t.deleteCatDesc(getCategoryLabel(deleteCategoryTarget.name)) : ''
        }
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        danger
        onCancel={() => setDeleteCategoryTarget(null)}
        onConfirm={handleDeleteCategory}
      />
    </div>
  );
};

interface RecipeRowProps {
  store: AppStore;
  recipe: Recipe;
  categoryName: string;
  showCategory: boolean;
  categories: RecipeCategory[];
  onOpen: () => void;
  onEdit: () => void;
  onMove: (newCategoryId: number) => void;
  onDelete: () => void;
}

const RecipeRow: React.FC<RecipeRowProps> = ({
  store,
  recipe,
  categoryName,
  showCategory,
  categories,
  onOpen,
  onEdit,
  onMove,
  onDelete,
}) => {
  const { t, getRecipeLabel, getCategoryLabel } = store;
  const displayName = getRecipeLabel(recipe.name);
  const hasDetails = Boolean(
    recipe.preparationMethod.trim() ||
      recipe.ingredients.trim() ||
      recipe.youtubeUrl.trim() ||
      recipe.remarks.trim()
  );

  return (
    <div className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-canvas/60 sm:flex-row sm:items-center sm:px-5">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
      >
        <div className="min-w-0">
          <div className="truncate text-[15px] font-semibold text-ink hover:text-accent">
            {displayName}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-subtle">
            {showCategory && <span>{categoryName}</span>}
            {showCategory && <span aria-hidden="true">·</span>}
            <span>{hasDetails ? t.detailsAvailable : t.addDetailsHint}</span>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-ink-subtle sm:hidden" aria-hidden="true" />
      </button>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label={t.changeCategoryAria(displayName)}
          value={recipe.categoryId}
          onChange={(e) => onMove(Number(e.target.value))}
          className="min-h-[36px] rounded-lg border border-line-strong bg-surface px-2.5 text-xs font-medium text-ink focus:border-accent focus:outline-none"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {getCategoryLabel(cat.name)}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onEdit}
          aria-label={t.editRecipeAria(displayName)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onDelete}
          aria-label={t.deleteRecipeAria(displayName)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-danger hover:bg-danger-soft"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
