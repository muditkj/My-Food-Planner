import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Upload,
  Database,
  Info,
  Copy,
  Check,
  Smartphone,
  Languages,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { validateBackupData } from '../db/database';
import type { DatabaseSnapshot } from '../db/types';
import { usePWAInstall } from '../hooks/usePWA';
import type { AppLanguage } from '../i18n/transliteration';
import type { AppStore } from '../store/useAppStore';
import { formatDateLocalized, getTodayISO } from '../utils/dateUtils';

interface SettingsScreenProps {
  store: AppStore;
  onChangeLang: (lang: AppLanguage) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ store, onChangeLang }) => {
  const { t, lang } = store;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const [pendingRestore, setPendingRestore] = useState<DatabaseSnapshot | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const activeCount = store.activeRecipes.length;
    const archivedCount = store.snapshot.recipes.length - activeCount;
    const withDetailsCount = store.activeRecipes.filter(
      (r) =>
        r.preparationMethod.trim() ||
        r.ingredients.trim() ||
        r.youtubeUrl.trim() ||
        r.remarks.trim()
    ).length;

    const sortedDates = store.foodPlans.map((p) => p.planningDate).sort();
    return {
      categories: store.categories.length,
      activeRecipes: activeCount,
      archivedRecipes: archivedCount,
      recipesWithDetails: withDetailsCount,
      foodPlans: store.foodPlans.length,
      foodPlanItems: store.foodPlanItems.length,
      earliestDate: sortedDates[0] ?? null,
      latestDate: sortedDates[sortedDates.length - 1] ?? null,
    };
  }, [
    store.activeRecipes,
    store.snapshot.recipes,
    store.categories,
    store.foodPlans,
    store.foodPlanItems,
  ]);

  const handleDownloadBackup = () => {
    const payload = store.buildBackupPayload();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mera-bhojan-backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    store.showToast(t.msgBackupDownloaded);
  };

  const handleCopyBackup = async () => {
    try {
      const payload = store.buildBackupPayload();
      await navigator.clipboard.writeText(JSON.stringify(payload));
      setCopied(true);
      store.showToast(t.msgBackupCopied);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      store.showToast(t.msgCopyFailed, 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRestoreError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? ''));
        const validated = validateBackupData(parsed);
        if (!validated) {
          setRestoreError(t.restoreInvalidFile);
          return;
        }
        setPendingRestore(validated);
      } catch {
        setRestoreError(t.restoreReadError);
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      setRestoreError(t.restoreReadError);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          {t.settingsTitle}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">{t.settingsSubtitle}</p>
      </div>

      {/* Language Selector */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Languages className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-ink">{t.languageSectionTitle}</h2>
            <p className="mt-1 text-sm text-ink-muted">{t.languageSectionDesc}</p>
            <div className="mt-4 inline-flex items-center gap-1 rounded-xl bg-surface-muted p-1">
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                aria-pressed={lang === 'en'}
                className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-lg px-5 text-sm font-semibold transition-colors ${
                  lang === 'en'
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('hi')}
                aria-pressed={lang === 'hi'}
                className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-lg px-5 text-sm font-semibold transition-colors ${
                  lang === 'hi'
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Database Backup */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Download className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-ink">{t.backupTitle}</h2>
            <p className="mt-1 text-sm text-ink-muted">{t.backupDesc}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex min-h-[44px] whitespace-nowrap shrink-0 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {t.backupDownloadBtn}
              </button>
              <button
                type="button"
                onClick={handleCopyBackup}
                className="inline-flex min-h-[44px] whitespace-nowrap shrink-0 items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-muted"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                {copied ? t.backupCopiedBtn : t.backupCopyBtn}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Database Restore */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-ink">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-ink">{t.restoreTitle}</h2>
            <p className="mt-1 text-sm text-ink-muted">{t.restoreDesc}</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex min-h-[44px] whitespace-nowrap shrink-0 items-center gap-2 rounded-xl border border-line-strong bg-surface px-5 text-sm font-semibold text-ink hover:bg-surface-muted"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {t.restoreSelectFileBtn}
            </button>
            {restoreError && (
              <p className="mt-3 rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
                {restoreError}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Data Information */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b border-line pb-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-ink">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-ink">{t.dataInfoTitle}</h2>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatItem label={t.dataCategories} value={String(stats.categories)} />
          <StatItem label={t.dataActiveRecipes} value={String(stats.activeRecipes)} />
          <StatItem label={t.dataWithDetails} value={String(stats.recipesWithDetails)} />
          <StatItem label={t.dataFoodPlans} value={String(stats.foodPlans)} />
          <StatItem label={t.dataPlannedItems} value={String(stats.foodPlanItems)} />
          <StatItem label={t.dataArchivedRecipes} value={String(stats.archivedRecipes)} />
        </dl>

        <div className="mt-4 border-t border-line pt-3 text-xs text-ink-muted">
          {stats.earliestDate && stats.latestDate ? (
            <span className="tabular-nums">
              {t.dataPlanRange(
                formatDateLocalized(stats.earliestDate, lang),
                formatDateLocalized(stats.latestDate, lang)
              )}
            </span>
          ) : (
            <span>{t.dataNoPlans}</span>
          )}
        </div>
      </section>

      {/* About App */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-ink">
            <Info className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="text-base font-semibold text-ink">{t.aboutTitle}</h2>
            <p className="text-sm font-medium text-ink">{t.appName}</p>
            <p className="text-sm leading-relaxed text-ink-muted">{t.aboutDesc}</p>
            <div className="pt-1 text-xs text-ink-subtle">{t.aboutVersion}</div>

            {!isInstalled && (isInstallable || isIOS) && (
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => {
                    if (isInstallable) {
                      install();
                    } else {
                      setShowIOSGuide(true);
                    }
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-accent bg-accent-soft px-4 text-sm font-semibold text-accent hover:bg-accent hover:text-white"
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  {t.installHomeBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingRestore)}
        title={t.restoreConfirmTitle}
        description={
          pendingRestore
            ? t.restoreConfirmDesc(
                pendingRestore.recipeCategories.length,
                pendingRestore.recipes.filter((r) => r.isActive).length,
                pendingRestore.foodPlans.length
              )
            : ''
        }
        confirmLabel={t.restoreConfirmBtn}
        cancelLabel={t.cancel}
        onCancel={() => setPendingRestore(null)}
        onConfirm={async () => {
          if (pendingRestore) {
            await store.restoreBackup(pendingRestore);
          }
          setPendingRestore(null);
        }}
      />

      <ConfirmDialog
        open={showIOSGuide}
        title={t.iosGuideTitle}
        description={t.iosGuideDesc}
        confirmLabel={t.iosGuideConfirm}
        cancelLabel={t.close}
        onCancel={() => setShowIOSGuide(false)}
        onConfirm={() => setShowIOSGuide(false)}
      />
    </div>
  );
};

const StatItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-xl bg-canvas px-3.5 py-3">
    <div className="tabular-nums text-xl font-bold text-ink">{value}</div>
    <div className="mt-0.5 text-xs text-ink-muted">{label}</div>
  </div>
);
