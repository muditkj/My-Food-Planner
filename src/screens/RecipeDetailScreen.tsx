import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Pencil,
  RotateCcw,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { AppStore } from '../store/useAppStore';
import { formatTimestampLocalized, normalizeSafeUrl } from '../utils/dateUtils';

interface RecipeDetailScreenProps {
  store: AppStore;
  recipeId: number | null;
  fallbackName?: string;
  startEditing?: boolean;
  onBack: () => void;
}

export const RecipeDetailScreen: React.FC<RecipeDetailScreenProps> = ({
  store,
  recipeId,
  fallbackName,
  startEditing = false,
  onBack,
}) => {
  const { t, lang, getRecipeLabel, getCategoryLabel } = store;
  const recipe = recipeId !== null ? store.allRecipesById.get(recipeId) ?? null : null;
  const isDeletedSnapshot = Boolean(recipe && !recipe.isActive);

  const [isEditing, setIsEditing] = useState(startEditing);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(store.categories[0]?.id ?? 1);
  const [preparationMethod, setPreparationMethod] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (recipe) {
      setName(getRecipeLabel(recipe.name));
      setCategoryId(recipe.categoryId);
      setPreparationMethod(recipe.preparationMethod);
      setYoutubeUrl(recipe.youtubeUrl);
      setIngredients(recipe.ingredients);
      setRemarks(recipe.remarks);
    }
    setIsEditing(startEditing && Boolean(recipe?.isActive));
    setError(null);
  }, [recipe, startEditing, getRecipeLabel]);

  if (!recipe) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-muted"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.back}
        </button>

        <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-ink">
            {fallbackName ? getRecipeLabel(fallbackName) : t.detailUnavailableTitle}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">{t.detailUnavailableDesc}</p>
        </div>
      </div>
    );
  }

  const displayName = getRecipeLabel(recipe.name);
  const rawCat = store.categoriesById.get(recipe.categoryId)?.name ?? '';
  const categoryName = getCategoryLabel(rawCat);
  const safeYoutubeUrl = normalizeSafeUrl(recipe.youtubeUrl);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await store.saveRecipe({
      id: recipe.id,
      name,
      categoryId,
      preparationMethod,
      youtubeUrl,
      ingredients,
      remarks,
    });
    if (res.ok) {
      setIsEditing(false);
    } else {
      setError(res.error ?? t.msgRecipeSaveError);
    }
  };

  const handleCancelEdit = () => {
    setName(getRecipeLabel(recipe.name));
    setCategoryId(recipe.categoryId);
    setPreparationMethod(recipe.preparationMethod);
    setYoutubeUrl(recipe.youtubeUrl);
    setIngredients(recipe.ingredients);
    setRemarks(recipe.remarks);
    setError(null);
    setIsEditing(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[42px] whitespace-nowrap shrink-0 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.back}
        </button>

        {!isDeletedSnapshot && !isEditing && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex min-h-[42px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              {t.edit}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex min-h-[42px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-4 text-sm font-medium text-danger hover:bg-danger-soft"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t.delete}
            </button>
          </div>
        )}
      </div>

      {isDeletedSnapshot && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warn/30 bg-warn-soft px-5 py-4">
          <p className="text-sm font-medium text-warn">{t.detailDeletedBanner}</p>
          <button
            type="button"
            onClick={() => store.restoreRecipe(recipe.id)}
            className="inline-flex min-h-[40px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {t.detailRestoreBtn}
          </button>
        </div>
      )}

      {isEditing ? (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-line bg-surface p-5 sm:p-7"
        >
          <div className="border-b border-line pb-3">
            <h1 className="font-display text-2xl font-bold text-ink">{t.detailEditHeading}</h1>
            <p className="mt-0.5 text-xs text-ink-muted">{t.detailEditSub}</p>
          </div>

          {error && (
            <div className="rounded-xl bg-danger-soft px-4 py-2.5 text-sm font-medium text-danger">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="rd-name" className="mb-1.5 block text-sm font-semibold text-ink">
              {t.detailField1}
            </label>
            <input
              id="rd-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-line-strong bg-canvas px-4 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label htmlFor="rd-cat" className="mb-1.5 block text-sm font-semibold text-ink">
              {t.detailField2}
            </label>
            <select
              id="rd-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="min-h-[46px] w-full rounded-xl border border-line-strong bg-canvas px-4 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            >
              {store.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {getCategoryLabel(cat.name)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rd-method" className="mb-1.5 block text-sm font-semibold text-ink">
              {t.detailField3}
            </label>
            <textarea
              id="rd-method"
              rows={5}
              value={preparationMethod}
              onChange={(e) => setPreparationMethod(e.target.value)}
              placeholder={t.fieldMethodPlaceholder}
              className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-sm leading-relaxed text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label htmlFor="rd-yt" className="mb-1.5 block text-sm font-semibold text-ink">
              {t.detailField4}
            </label>
            <input
              id="rd-yt"
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="min-h-[46px] w-full rounded-xl border border-line-strong bg-canvas px-4 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label htmlFor="rd-ing" className="mb-1.5 block text-sm font-semibold text-ink">
              {t.detailField5}
            </label>
            <textarea
              id="rd-ing"
              rows={4}
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              placeholder={t.fieldIngredientsPlaceholder}
              className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-sm leading-relaxed text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label htmlFor="rd-remarks" className="mb-1.5 block text-sm font-semibold text-ink">
              {t.detailField6}
            </label>
            <textarea
              id="rd-remarks"
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={t.fieldRemarksPlaceholder}
              className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-sm leading-relaxed text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-line-strong px-4 text-sm font-medium text-ink hover:bg-surface-muted"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              {t.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-6 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {t.save}
            </button>
          </div>
        </form>
      ) : (
        <article className="divide-y divide-line rounded-2xl border border-line bg-surface">
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span>
                {t.originalCategory}: {categoryName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {t.detailLastModified(formatTimestampLocalized(recipe.modifiedAt, lang))}
              </span>
            </div>
            <h1 className="font-display mt-2 text-3xl font-bold text-ink">{displayName}</h1>
          </div>

          <DetailSection
            label={t.fieldMethod}
            value={recipe.preparationMethod}
            emptyText={t.notAvailable}
          />

          <div className="p-5 sm:px-7 sm:py-5">
            <h2 className="text-sm font-semibold text-ink">{t.fieldYoutube}</h2>
            {safeYoutubeUrl ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <a
                  href={safeYoutubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-accent-soft px-4 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t.watchOnYoutube}
                </a>
                <span className="max-w-full truncate text-xs text-ink-subtle sm:max-w-md">
                  {recipe.youtubeUrl}
                </span>
              </div>
            ) : recipe.youtubeUrl.trim() ? (
              <p className="mt-2 text-sm text-warn">{t.invalidYoutubeLink(recipe.youtubeUrl)}</p>
            ) : (
              <p className="mt-2 text-sm text-ink-subtle">{t.notAvailable}</p>
            )}
          </div>

          <DetailSection
            label={t.fieldIngredients}
            value={recipe.ingredients}
            emptyText={t.notAvailable}
          />

          <DetailSection
            label={t.fieldRemarks}
            value={recipe.remarks}
            emptyText={t.notAvailable}
          />
        </article>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title={t.deleteRecipeTitle}
        description={t.deleteRecipeDesc(displayName)}
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await store.deleteRecipe(recipe.id);
          setConfirmDelete(false);
          onBack();
        }}
      />
    </div>
  );
};

const DetailSection: React.FC<{ label: string; value: string; emptyText: string }> = ({
  label,
  value,
  emptyText,
}) => {
  const hasContent = Boolean(value.trim());
  return (
    <div className="p-5 sm:px-7 sm:py-5">
      <h2 className="text-sm font-semibold text-ink">{label}</h2>
      {hasContent ? (
        <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-ink-muted">
          {value}
        </p>
      ) : (
        <p className="mt-2 text-sm text-ink-subtle">{emptyText}</p>
      )}
    </div>
  );
};
