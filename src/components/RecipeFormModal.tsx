import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Recipe, RecipeCategory } from '../db/types';
import type { AppStore, SaveRecipeInput } from '../store/useAppStore';

interface RecipeFormModalProps {
  open: boolean;
  store: AppStore;
  categories: RecipeCategory[];
  defaultCategoryId?: number;
  editingRecipe?: Recipe | null;
  onClose: () => void;
  onSubmit: (input: SaveRecipeInput) => Promise<{ ok: boolean; error?: string }>;
}

export const RecipeFormModal: React.FC<RecipeFormModalProps> = ({
  open,
  store,
  categories,
  defaultCategoryId,
  editingRecipe,
  onClose,
  onSubmit,
}) => {
  const { t, getRecipeLabel, getCategoryLabel } = store;
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(defaultCategoryId ?? categories[0]?.id ?? 1);
  const [preparationMethod, setPreparationMethod] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingRecipe) {
      setName(getRecipeLabel(editingRecipe.name));
      setCategoryId(editingRecipe.categoryId);
      setPreparationMethod(editingRecipe.preparationMethod);
      setYoutubeUrl(editingRecipe.youtubeUrl);
      setIngredients(editingRecipe.ingredients);
      setRemarks(editingRecipe.remarks);
    } else {
      setName('');
      setCategoryId(defaultCategoryId ?? categories[0]?.id ?? 1);
      setPreparationMethod('');
      setYoutubeUrl('');
      setIngredients('');
      setRemarks('');
    }
    setError(null);
    setSaving(false);
  }, [open, editingRecipe, defaultCategoryId, categories, getRecipeLabel]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError(t.msgRecipeNameRequired);
      return;
    }
    setSaving(true);
    const res = await onSubmit({
      id: editingRecipe?.id,
      name,
      categoryId,
      preparationMethod,
      youtubeUrl,
      ingredients,
      remarks,
    });
    setSaving(false);
    if (res.ok) {
      onClose();
    } else {
      setError(res.error ?? t.msgRecipeSaveError);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-form-title"
      onClick={onClose}
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full flex-col rounded-t-3xl bg-surface shadow-2xl sm:max-w-xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 id="recipe-form-title" className="text-lg font-semibold text-ink">
            {editingRecipe ? t.formEditTitle : t.formAddTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {error && (
            <div className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="rf-name" className="mb-1.5 block text-sm font-medium text-ink">
              {t.fieldName} <span className="text-danger">*</span>
            </label>
            <input
              id="rf-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.fieldNamePlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-line-strong bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label htmlFor="rf-cat" className="mb-1.5 block text-sm font-medium text-ink">
              {t.fieldCategory}
            </label>
            <select
              id="rf-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="min-h-[44px] w-full rounded-xl border border-line-strong bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {getCategoryLabel(cat.name)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rf-ing" className="mb-1.5 block text-sm font-medium text-ink">
              {t.fieldIngredients}{' '}
              <span className="text-xs font-normal text-ink-subtle">({t.optional})</span>
            </label>
            <textarea
              id="rf-ing"
              rows={2}
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              placeholder={t.fieldIngredientsPlaceholder}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label htmlFor="rf-method" className="mb-1.5 block text-sm font-medium text-ink">
              {t.fieldMethod}{' '}
              <span className="text-xs font-normal text-ink-subtle">({t.optional})</span>
            </label>
            <textarea
              id="rf-method"
              rows={3}
              value={preparationMethod}
              onChange={(e) => setPreparationMethod(e.target.value)}
              placeholder={t.fieldMethodPlaceholder}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label htmlFor="rf-yt" className="mb-1.5 block text-sm font-medium text-ink">
              {t.fieldYoutube}{' '}
              <span className="text-xs font-normal text-ink-subtle">({t.optional})</span>
            </label>
            <input
              id="rf-yt"
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="min-h-[44px] w-full rounded-xl border border-line-strong bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label htmlFor="rf-remarks" className="mb-1.5 block text-sm font-medium text-ink">
              {t.fieldRemarks}{' '}
              <span className="text-xs font-normal text-ink-subtle">({t.optional})</span>
            </label>
            <textarea
              id="rf-remarks"
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={t.fieldRemarksPlaceholder}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
        </div>

        <div className="pb-safe flex items-center justify-end gap-3 border-t border-line px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] whitespace-nowrap shrink-0 rounded-xl border border-line-strong px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] whitespace-nowrap shrink-0 rounded-xl bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60"
          >
            {t.save}
          </button>
        </div>
      </form>
    </div>
  );
};
