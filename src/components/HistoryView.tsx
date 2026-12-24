import { useMemo, useState } from 'react';
import { Clock, Plus, Search, Trash2, Copy, Check, X } from 'lucide-react';
import {
  MARKETPLACE_META,
  TONE_META,
  type HistoryEntry,
  type Marketplace,
} from '../types';
import { copyToClipboard, formatFullCard, formatShortDate } from '../utils/formatCard';
import { ProductThumbnail } from './ProductThumbnail';

interface HistoryViewProps {
  entries: HistoryEntry[];
  onOpen: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onGoCreate: () => void;
  onNotify: (message: string) => void;
}

type FilterValue = 'all' | Marketplace;

function pluralizeCards(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} карточка`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} карточки`;
  return `${count} карточек`;
}

export function HistoryView({
  entries,
  onOpen,
  onDelete,
  onGoCreate,
  onNotify,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterValue>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== 'all' && entry.marketplace !== filter) return false;
      if (!normalized) return true;
      const haystack = [
        ...entry.card.titles,
        entry.notes,
        entry.card.description,
        ...entry.card.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [entries, filter, query]);

  const handleCopy = async (entry: HistoryEntry) => {
    const ok = await copyToClipboard(formatFullCard(entry.card));
    if (!ok) return;
    setCopiedId(entry.id);
    onNotify('Текст карточки скопирован');
    window.setTimeout(() => {
      setCopiedId((current) => (current === entry.id ? null : current));
    }, 1800);
  };

  if (entries.length === 0) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white px-6 py-14 text-center shadow-card">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-slate-50 text-indigo-500">
          <Clock className="h-7 w-7" />
        </div>
        <h2 className="font-display text-lg font-bold tracking-tight text-slate-900">
          История пока пуста
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          Здесь появятся все сохранённые карточки товаров с фотографиями и готовыми текстами для быстрого копирования.
        </p>
        <button
          type="button"
          onClick={onGoCreate}
          className="btn-gradient-primary mt-6 inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Создать первую карточку</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header + Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-slate-900">
            История
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 tabular-nums">
            {pluralizeCards(entries.length)}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Фильтр по площадке"
          className="grid grid-cols-3 gap-1 rounded-xl border border-[#E2E8F0] bg-slate-100/80 p-1 sm:w-auto"
        >
          {(
            [
              { key: 'all', label: 'Все' },
              { key: 'wb_ozon', label: 'WB / Ozon' },
              { key: 'avito', label: 'Авито' },
            ] as const
          ).map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.key)}
                className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Поиск по заголовку, заметкам или тегам…"
          aria-label="Поиск по истории"
          className="h-12 w-full rounded-xl border border-[#E2E8F0] bg-white pl-11 pr-11 text-sm text-slate-900 placeholder:text-slate-400 shadow-card transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Очистить поиск"
            className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-6 py-12 text-center shadow-card">
          <p className="text-sm font-semibold text-slate-900">Ничего не найдено</p>
          <p className="mt-1 text-sm text-slate-500">
            Попробуйте изменить запрос или сбросить фильтр площадки.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-slate-100 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-200/80"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filtered.map((entry) => {
            const isCopied = copiedId === entry.id;
            const isConfirming = confirmDeleteId === entry.id;
            const title = entry.card.titles[0] ?? 'Карточка товара';

            return (
              <article
                key={entry.id}
                className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-card transition-all duration-150 hover:border-slate-300 hover:shadow-md sm:p-5"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpen(entry)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onOpen(entry);
                    }
                  }}
                  className="flex flex-1 items-start gap-3.5 text-left"
                >
                  <ProductThumbnail
                    src={entry.thumbnailDataUrl}
                    alt={title}
                    className="h-20 w-20 shrink-0 rounded-2xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
                      <span>{MARKETPLACE_META[entry.marketplace].shortLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{TONE_META[entry.tone].shortLabel}</span>
                    </div>
                    <h2 className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900">
                      {title}
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
                      {formatShortDate(entry.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  {isConfirming ? (
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-medium text-rose-700">Удалить карточку?</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] rounded-xl bg-slate-100 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-200/80"
                        >
                          Отмена
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDelete(entry.id);
                          }}
                          className="min-h-[38px] rounded-xl bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpen(entry)}
                          className="min-h-[40px] whitespace-nowrap rounded-xl bg-slate-100 px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200/80 sm:text-sm"
                        >
                          Открыть
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopy(entry)}
                          className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                            isCopied
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
                          }`}
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>{isCopied ? 'Скопировано' : 'Копировать'}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        aria-label="Удалить карточку"
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
