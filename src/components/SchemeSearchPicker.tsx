import React, { useEffect, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translateValue } from '../i18n/translations';
import { Scheme } from '../types';

interface SchemeSearchPickerProps {
  id: string;
  label: string;
  selectedScheme: Scheme;
  onSelect: (scheme: Scheme) => void;
}

export function SchemeSearchPicker({
  id,
  label,
  selectedScheme,
  onSelect,
}: SchemeSearchPickerProps) {
  const { schemes, datasetMeta, language, t } = useApp();
  const [searchText, setSearchText] = useState('');
  const [options, setOptions] = useState<Scheme[]>(schemes);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchText.trim()) {
      const merged = schemes.some((s) => s.id === selectedScheme.id)
        ? schemes
        : [selectedScheme, ...schemes];
      setOptions(merged);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/schemes?search=${encodeURIComponent(searchText.trim())}&limit=25&lang=${encodeURIComponent(language)}`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const data = (await res.json()) as { schemes?: Scheme[] };
        const list = Array.isArray(data.schemes) ? data.schemes : [];
        const merged = list.some((s) => s.id === selectedScheme.id)
          ? list
          : [selectedScheme, ...list];
        setOptions(merged);
      } catch {
        // Ignore aborted or transient errors
      } finally {
        setLoading(false);
      }
    }, 240);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchText, schemes, selectedScheme, language]);

  const totalCatalogCount = datasetMeta?.importedCount ?? schemes.length;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wider text-on-surface-muted dark:text-dark-on-surface-muted"
        >
          {label}
        </label>
        <span className="text-[11px] text-on-surface-muted dark:text-dark-on-surface-muted tabular-nums">
          {totalCatalogCount.toLocaleString()} {t.home.schemePlural}
        </span>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-on-surface-muted dark:text-dark-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder={`${t.picker.searchPrefix} ${totalCatalogCount.toLocaleString()} ${t.picker.searchSuffix}`}
          className="w-full pl-9 pr-14 py-2 rounded-lg border border-outline dark:border-dark-outline bg-white dark:bg-dark-surface text-xs text-on-surface dark:text-dark-on-surface placeholder:text-on-surface-muted/70 focus:outline-none focus:border-secondary"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-secondary" />}
          {searchText && (
            <button
              type="button"
              onClick={() => setSearchText('')}
              aria-label={t.picker.clearAria}
              className="p-0.5 rounded hover:bg-surface-container text-on-surface-muted"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <select
        id={id}
        value={selectedScheme.id}
        onChange={(e) => {
          const found = options.find((s) => s.id === e.target.value);
          if (found) onSelect(found);
        }}
        className="w-full px-3.5 py-2.5 rounded-lg border border-outline-strong dark:border-dark-outline-strong bg-surface-container dark:bg-dark-surface-container text-sm font-medium text-on-surface dark:text-dark-on-surface focus:outline-none focus:border-secondary"
      >
        {options.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} ({translateValue(t.enums.states, s.state)})
          </option>
        ))}
      </select>
    </div>
  );
}
