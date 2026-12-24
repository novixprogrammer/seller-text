import { useRef, useState } from 'react';
import {
  Camera,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  AlertCircle,
  Check,
  LayoutGrid,
  StickyNote,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  MARKETPLACE_META,
  TONE_META,
  type Marketplace,
  type Tone,
} from '../types';
import { prepareProductImage, type PreparedImage } from '../utils/imageUtils';

interface CreateCardViewProps {
  marketplace: Marketplace;
  onMarketplaceChange: (value: Marketplace) => void;
  tone: Tone;
  onToneChange: (value: Tone) => void;
  notes: string;
  onNotesChange: (value: string) => void;
  image: PreparedImage | null;
  onImageChange: (image: PreparedImage | null) => void;
  isGenerating: boolean;
  error: string | null;
  errorDetails?: string | null;
  onErrorClear: () => void;
  onGenerate: () => void;
}

const MARKETPLACE_ORDER: Marketplace[] = ['wb_ozon', 'avito'];
const TONE_ORDER: Tone[] = ['selling', 'business', 'friendly'];

const NOTE_SUGGESTIONS: string[] = [
  'Натуральная кожа, размер 42, состояние нового',
  'Новое, с биркой, подарочная упаковка',
  'Б/у аккуратно, без дефектов, полный комплект',
];

export function CreateCardView({
  marketplace,
  onMarketplaceChange,
  tone,
  onToneChange,
  notes,
  onNotesChange,
  image,
  onImageChange,
  isGenerating,
  error,
  errorDetails,
  onErrorClear,
  onGenerate,
}: CreateCardViewProps) {
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    onErrorClear();
    setIsPreparing(true);
    try {
      const prepared = await prepareProductImage(file);
      onImageChange(prepared);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Не удалось обработать изображение.',
      );
    } finally {
      setIsPreparing(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    void handleFileSelected(file);
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (!notes.trim()) {
      onNotesChange(suggestion);
      return;
    }
    if (!notes.includes(suggestion)) {
      const next = `${notes.trim()}, ${suggestion.toLowerCase()}`;
      onNotesChange(next.slice(0, 600));
    }
  };

  const activeError = uploadError ?? error;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onGenerate();
      }}
      className="space-y-5"
      noValidate
    >
      {/* Hidden file inputs */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => void handleFileSelected(event.target.files?.[0])}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(event) => void handleFileSelected(event.target.files?.[0])}
      />

      {/* Platform Switcher */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-slate-50 text-indigo-600">
              <LayoutGrid className="h-4 w-4" />
            </span>
            <h2 className="text-[15px] font-semibold tracking-tight text-slate-900">Площадка</h2>
          </div>
          <span className="text-xs text-slate-500">Формат текста и SEO</span>
        </div>

        <div
          role="radiogroup"
          aria-label="Выбор площадки"
          className="grid grid-cols-2 gap-1 rounded-xl border border-[#E2E8F0]/80 bg-slate-100/80 p-1"
        >
          {MARKETPLACE_ORDER.map((key) => {
            const active = marketplace === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onMarketplaceChange(key)}
                className={`min-h-[48px] whitespace-nowrap rounded-xl px-3 text-sm font-semibold transition-all duration-150 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {MARKETPLACE_META[key].label}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          {MARKETPLACE_META[marketplace].hint}
        </p>
      </section>

      {/* Photo Upload */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-slate-50 text-indigo-600">
              <ImagePlus className="h-4 w-4" />
            </span>
            <h2 className="text-[15px] font-semibold tracking-tight text-slate-900">Фото товара</h2>
          </div>
          <span className="text-xs text-slate-500">Обязательно</span>
        </div>

        {image ? (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-2xl bg-slate-100">
              <img
                src={image.dataUrl}
                alt="Предпросмотр загруженного товара"
                referrerPolicy="no-referrer"
                className="mx-auto aspect-[4/3] w-full object-contain"
              />
            </div>

            <p className="font-mono text-xs text-slate-500 tabular-nums">
              Сжато для отправки: JPEG · {image.width}×{image.height} px · {image.sizeKb} КБ
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={isGenerating}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200/80 hover:text-slate-900 disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4 shrink-0" />
                <span>Заменить</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onImageChange(null);
                  setUploadError(null);
                }}
                disabled={isGenerating}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                <span>Удалить</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => galleryInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                galleryInputRef.current?.click();
              }
            }}
            className={`flex min-h-[208px] flex-col items-center justify-center rounded-xl border border-dashed px-5 py-7 text-center transition-colors ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50/50'
                : 'border-slate-300/90 bg-[#F8FAFC] hover:border-slate-400 hover:bg-slate-50'
            }`}
          >
            {isPreparing ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                <p className="text-sm font-medium text-slate-700">Подготавливаем фото…</p>
              </div>
            ) : (
              <>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-indigo-600 shadow-xs">
                  <ImagePlus className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  Загрузите фотографию товара
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Перетащите сюда или выберите файл · JPG, PNG, WebP
                </p>

                <div
                  className="mt-5 flex w-full max-w-xs flex-col gap-2.5 sm:flex-row sm:justify-center"
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98]"
                  >
                    <ImagePlus className="h-4 w-4 shrink-0" />
                    <span>Выбрать фото</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200 transition-colors hover:bg-slate-50 active:scale-[0.98] sm:hidden"
                  >
                    <Camera className="h-4 w-4 shrink-0" />
                    <span>Камера</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* Notes */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-slate-50 text-indigo-600">
              <StickyNote className="h-4 w-4" />
            </span>
            <label
              htmlFor="product-notes"
              className="text-[15px] font-semibold tracking-tight text-slate-900"
            >
              Краткие заметки
            </label>
          </div>
          <span className="text-xs text-slate-500">Необязательно</span>
        </div>

        <textarea
          id="product-notes"
          value={notes}
          onChange={(event) => onNotesChange(event.target.value.slice(0, 600))}
          placeholder="Например: кожа, размер 42, состояние нового, носили один раз"
          rows={3}
          disabled={isGenerating}
          className="w-full resize-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 disabled:opacity-60"
        />

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {NOTE_SUGGESTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleSuggestionClick(item)}
                disabled={isGenerating}
                className="min-h-[34px] rounded-lg bg-slate-100 px-2.5 py-1 text-left text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 disabled:opacity-50"
              >
                + {item}
              </button>
            ))}
          </div>
          <span className="ml-auto font-mono text-xs text-slate-400 tabular-nums">
            {notes.length}/600
          </span>
        </div>
      </section>

      {/* Tone Selector */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-slate-50 text-indigo-600">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <h2 className="text-[15px] font-semibold tracking-tight text-slate-900">Тон текста</h2>
          </div>
          <span className="text-xs text-slate-500">Стиль подачи</span>
        </div>

        <div role="radiogroup" aria-label="Выбор тона текста" className="space-y-2">
          {TONE_ORDER.map((key) => {
            const active = tone === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onToneChange(key)}
                disabled={isGenerating}
                className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150 ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-500/20'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]/80 hover:border-slate-300 hover:bg-slate-50'
                } disabled:opacity-60`}
              >
                <div className="min-w-0">
                  <div
                    className={`text-sm font-semibold ${
                      active ? 'text-indigo-950' : 'text-slate-900'
                    }`}
                  >
                    {TONE_META[key].label}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">{TONE_META[key].hint}</div>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-300 bg-white text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="h-3 w-3" strokeWidth={2.75} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Inline error */}
      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl bg-rose-50 px-4 py-3.5 text-sm text-rose-900 ring-1 ring-rose-200"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="font-medium leading-relaxed">{activeError}</p>
            {!uploadError && errorDetails && (
              <p className="break-words rounded-xl bg-white/80 px-3 py-2 font-mono text-xs leading-relaxed text-rose-800 ring-1 ring-rose-200/70 select-all">
                {errorDetails}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Primary Action */}
      <button
        type="submit"
        disabled={isGenerating || isPreparing}
        className="btn-gradient-primary group flex h-14 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl px-6 text-[15px] font-semibold tracking-tight text-white disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-none"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Создаём карточку…</span>
          </>
        ) : (
          <>
            <Sparkles className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110" />
            <span>Сгенерировать карточку</span>
          </>
        )}
      </button>
    </form>
  );
}
