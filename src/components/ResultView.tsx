import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Plus,
  Type,
  AlignLeft,
  ListChecks,
  SlidersHorizontal,
  Tags,
} from 'lucide-react';
import {
  MARKETPLACE_META,
  TONE_META,
  type CurrentResult,
} from '../types';
import {
  copyToClipboard,
  formatBenefitsBlock,
  formatFullCard,
  formatShortDate,
  formatSpecsBlock,
  formatTagsBlock,
  formatTitlesBlock,
} from '../utils/formatCard';
import { CopyButton } from './CopyButton';
import { ProductThumbnail } from './ProductThumbnail';

interface ResultViewProps {
  result: CurrentResult;
  onSaveToHistory: () => void;
  onBack: () => void;
  onStartNew: () => void;
  onNotify: (message: string) => void;
  backLabel?: string;
}

export function ResultView({
  result,
  onSaveToHistory,
  onBack,
  onStartNew,
  onNotify,
  backLabel = 'К настройкам',
}: ResultViewProps) {
  const { card } = result;
  const fullText = formatFullCard(card);
  const specRows = [
    { label: 'Цвет', value: card.specs.color },
    { label: 'Материал', value: card.specs.material },
    { label: 'Стиль', value: card.specs.style },
    { label: 'Кому подойдёт', value: card.specs.audience },
  ];

  const handleCopyTag = async (tag: string) => {
    const ok = await copyToClipboard(tag);
    if (ok) {
      onNotify(`Тег «${tag}» скопирован`);
    }
  };

  return (
    <div className="animate-fade-in space-y-4">
      {/* Top return row */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>{backLabel}</span>
        </button>

        <span className="truncate text-xs text-slate-500">
          {formatShortDate(result.createdAt)}
        </span>
      </div>

      {/* Overview Header Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-start gap-4">
          <ProductThumbnail
            src={result.imageDataUrl || result.thumbnailDataUrl}
            alt={card.titles[0] ?? 'Товар'}
            className="h-18 w-18 shrink-0 rounded-xl border border-[#E2E8F0] sm:h-20 sm:w-20"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span>{MARKETPLACE_META[result.marketplace].label}</span>
              <span aria-hidden="true">·</span>
              <span>{TONE_META[result.tone].shortLabel}</span>
            </div>
            <h2 className="font-display mt-1 line-clamp-2 text-base font-bold leading-snug tracking-tight text-slate-900 sm:text-lg">
              {card.titles[0]}
            </h2>
            {result.notes && (
              <p className="mt-1 truncate text-xs text-slate-500">
                Заметки: {result.notes}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onSaveToHistory}
            disabled={result.savedToHistory}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-all duration-150 ${
              result.savedToHistory
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'bg-indigo-600 text-white shadow-cta hover:bg-indigo-700 active:scale-[0.985]'
            }`}
          >
            {result.savedToHistory ? (
              <>
                <BookmarkCheck className="h-4 w-4 shrink-0" />
                <span>Сохранено в историю</span>
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4 shrink-0" />
                <span>Сохранить в историю</span>
              </>
            )}
          </button>

          <CopyButton
            text={fullText}
            label="Скопировать всю карточку"
            copiedLabel="Вся карточка скопирована"
            variant="solid"
            className="min-h-[48px]"
            onCopied={() => onNotify('Вся карточка скопирована')}
          />
        </div>
      </section>

      {/* Block 1: 3 SEO Titles */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50/70 text-indigo-600">
              <Type className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
                3 варианта SEO-заголовка
              </h3>
              <p className="text-xs text-slate-500">Нажмите на иконку, чтобы скопировать один</p>
            </div>
          </div>
          <CopyButton
            text={formatTitlesBlock(card.titles)}
            label="Скопировать"
            onCopied={() => onNotify('Все 3 заголовка скопированы')}
          />
        </div>

        <ul className="divide-y divide-slate-100">
          {card.titles.map((title, index) => (
            <li
              key={`${index}-${title.slice(0, 12)}`}
              className="flex items-start gap-3 py-3 first:pt-1 last:pb-0"
            >
              <span className="mt-1 font-mono text-xs font-medium text-indigo-600 tabular-nums">
                0{index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium leading-snug text-slate-900">{title}</p>
                <p className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
                  {title.length} симв.
                </p>
              </div>
              <CopyButton
                text={title}
                variant="icon"
                ariaLabel={`Скопировать заголовок ${index + 1}`}
                onCopied={() => onNotify(`Заголовок ${index + 1} скопирован`)}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Block 2: Description */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50/70 text-indigo-600">
              <AlignLeft className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
                Продающее описание
              </h3>
              <p className="font-mono text-xs text-slate-500 tabular-nums">
                {card.description.length} симв.
              </p>
            </div>
          </div>
          <CopyButton
            text={card.description}
            onCopied={() => onNotify('Описание скопировано')}
          />
        </div>

        <div className="whitespace-pre-line text-[15px] leading-relaxed text-slate-700">
          {card.description}
        </div>
      </section>

      {/* Block 3: 5 Benefits for Infographics */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50/70 text-indigo-600">
              <ListChecks className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
                5 преимуществ для инфографики
              </h3>
              <p className="text-xs text-slate-500">Короткие тезисы для слайдов на фото</p>
            </div>
          </div>
          <CopyButton
            text={formatBenefitsBlock(card.benefits)}
            onCopied={() => onNotify('Преимущества скопированы')}
          />
        </div>

        <ul className="divide-y divide-slate-100">
          {card.benefits.map((benefit, index) => (
            <li
              key={`${index}-${benefit.slice(0, 12)}`}
              className="flex items-start gap-3 py-3 first:pt-1 last:pb-0"
            >
              <span className="mt-0.5 font-mono text-xs font-medium text-indigo-600 tabular-nums">
                0{index + 1}
              </span>
              <span className="flex-1 text-[15px] leading-snug text-slate-800">{benefit}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Block 4: Specs */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50/70 text-indigo-600">
              <SlidersHorizontal className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
                Характеристики
              </h3>
              <p className="text-xs text-slate-500">Определены на основе фото и заметок</p>
            </div>
          </div>
          <CopyButton
            text={formatSpecsBlock(card.specs)}
            onCopied={() => onNotify('Характеристики скопированы')}
          />
        </div>

        <dl className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0">
          {specRows.map((row, index) => (
            <div
              key={row.label}
              className={`py-3 first:pt-1 sm:py-3.5 ${
                index < 2 ? 'sm:border-b sm:border-slate-100' : 'sm:pb-0'
              }`}
            >
              <dt className="text-xs font-medium text-slate-500">{row.label}</dt>
              <dd className="mt-1 text-[15px] font-medium text-slate-900">{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Block 5: 10 Search Tags */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50/70 text-indigo-600">
              <Tags className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
                10 поисковых тегов
              </h3>
              <p className="text-xs text-slate-500">Нажмите на любой ключ, чтобы скопировать</p>
            </div>
          </div>
          <CopyButton
            text={formatTagsBlock(card.tags)}
            onCopied={() => onNotify('Все теги скопированы')}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {card.tags.map((tag, index) => (
            <button
              key={`${index}-${tag}`}
              type="button"
              onClick={() => void handleCopyTag(tag)}
              className="min-h-[38px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[0.97]"
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* Bottom Action Footer */}
      <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
        {!result.savedToHistory && (
          <button
            type="button"
            onClick={onSaveToHistory}
            className="btn-gradient-primary inline-flex h-14 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-5 text-[15px] font-semibold text-white"
          >
            <Bookmark className="h-5 w-5 shrink-0" />
            <span>Сохранить в историю</span>
          </button>
        )}
        <button
          type="button"
          onClick={onStartNew}
          className={`inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-[#E2E8F0] bg-white px-5 text-[15px] font-semibold text-slate-900 shadow-card transition-colors hover:bg-slate-50 active:scale-[0.99] ${
            result.savedToHistory ? 'w-full' : 'flex-1'
          }`}
        >
          <Plus className="h-5 w-5 shrink-0" />
          <span>Создать новую карточку</span>
        </button>
      </div>
    </div>
  );
}
