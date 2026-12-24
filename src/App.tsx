/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Clock, FilePlus2, ArrowRight, Check, Plus } from 'lucide-react';
import {
  type ActiveTab,
  type CurrentResult,
  type GeneratedCard,
  type HistoryEntry,
  type Marketplace,
  type Tone,
} from './types';
import { type PreparedImage } from './utils/imageUtils';
import { loadHistory, saveHistory } from './utils/storage';
import { BrandLogo } from './components/BrandLogo';
import { CreateCardView } from './components/CreateCardView';
import { ResultView } from './components/ResultView';
import { ResultSkeleton } from './components/ResultSkeleton';
import { HistoryView } from './components/HistoryView';
import { EmptyPreviewPanel } from './components/EmptyPreviewPanel';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('create');

  // Create form state
  const [marketplace, setMarketplace] = useState<Marketplace>('wb_ozon');
  const [tone, setTone] = useState<Tone>('selling');
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState<PreparedImage | null>(null);

  // Generation & view state
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<CurrentResult | null>(null);
  const [mobileShowResult, setMobileShowResult] = useState(false);

  // History state
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [openedHistoryItem, setOpenedHistoryItem] = useState<CurrentResult | null>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const notify = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === 'history') {
      setOpenedHistoryItem(null);
    }
    scrollToTop();
  };

  const handleStartNew = () => {
    setImage(null);
    setNotes('');
    setError(null);
    setErrorDetails(null);
    setCurrentResult(null);
    setOpenedHistoryItem(null);
    setMobileShowResult(false);
    setActiveTab('create');
    scrollToTop();
  };

  const handleGenerate = async () => {
    if (!image) {
      setError('Загрузите фотографию товара, чтобы сгенерировать карточку.');
      setErrorDetails(null);
      return;
    }

    setError(null);
    setErrorDetails(null);
    setIsGenerating(true);
    setMobileShowResult(true);
    scrollToTop();

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 60_000);

    try {
      const response = await fetch('/api/generate-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          marketplace,
          tone,
          notes: notes.trim(),
          imageBase64: image.base64,
          mimeType: image.mimeType,
        }),
        signal: controller.signal,
      });

      const rawBody = await response.text();
      let payload: { card?: GeneratedCard; error?: string; details?: string } = {};
      if (rawBody) {
        try {
          payload = JSON.parse(rawBody) as {
            card?: GeneratedCard;
            error?: string;
            details?: string;
          };
        } catch {
          payload = {
            error: `Сервер вернул неожиданный ответ (HTTP ${response.status}).`,
            details: rawBody.slice(0, 320),
          };
        }
      }

      if (!response.ok || !payload.card) {
        const message =
          payload.error ||
          `Не удалось сгенерировать карточку (HTTP ${response.status}). Попробуйте ещё раз.`;
        const details =
          payload.details ||
          `HTTP ${response.status} ${response.statusText || ''} · Размер фото: ${image.sizeKb} КБ`.trim();
        setError(message);
        setErrorDetails(details);
        setMobileShowResult(false);
        return;
      }

      const nextResult: CurrentResult = {
        id: createId(),
        createdAt: new Date().toISOString(),
        marketplace,
        tone,
        notes: notes.trim(),
        imageDataUrl: image.dataUrl,
        thumbnailDataUrl: image.thumbnailDataUrl,
        card: payload.card,
        savedToHistory: false,
      };

      setCurrentResult(nextResult);
      setMobileShowResult(true);
      notify('Карточка готова');
    } catch (err) {
      setMobileShowResult(false);
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('Превышено время ожидания ответа (60 сек).');
        setErrorDetails(
          `Запрос отменён по таймауту. Размер фото: ${image.sizeKb} КБ (${image.width}×${image.height} px).`,
        );
      } else if (err instanceof TypeError) {
        setError('Не удалось связаться с сервером.');
        setErrorDetails(
          `${err.name}: ${err.message}. Проверьте соединение с интернетом и повторите попытку (размер фото: ${image.sizeKb} КБ).`,
        );
      } else {
        setError('Ошибка при генерации карточки.');
        setErrorDetails(
          err instanceof Error ? `${err.name}: ${err.message}` : String(err),
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsGenerating(false);
    }
  };

  const handleSaveCurrentToHistory = () => {
    if (!currentResult || currentResult.savedToHistory) return;

    const entry: HistoryEntry = {
      id: currentResult.id,
      createdAt: currentResult.createdAt,
      marketplace: currentResult.marketplace,
      tone: currentResult.tone,
      notes: currentResult.notes,
      thumbnailDataUrl: currentResult.thumbnailDataUrl,
      card: currentResult.card,
    };

    const nextHistory = [entry, ...history.filter((item) => item.id !== entry.id)];
    const persisted = saveHistory(nextHistory);
    if (!persisted.ok) {
      notify(persisted.error ?? 'Не удалось сохранить в историю');
      return;
    }

    setHistory(nextHistory);
    setCurrentResult((prev) => (prev ? { ...prev, savedToHistory: true } : prev));
    notify('Сохранено в историю');
  };

  const handleOpenHistoryEntry = (entry: HistoryEntry) => {
    setOpenedHistoryItem({
      id: entry.id,
      createdAt: entry.createdAt,
      marketplace: entry.marketplace,
      tone: entry.tone,
      notes: entry.notes,
      imageDataUrl: entry.thumbnailDataUrl,
      thumbnailDataUrl: entry.thumbnailDataUrl,
      card: entry.card,
      savedToHistory: true,
    });
    scrollToTop();
  };

  const handleDeleteHistoryEntry = (id: string) => {
    const nextHistory = history.filter((item) => item.id !== id);
    saveHistory(nextHistory);
    setHistory(nextHistory);

    if (currentResult?.id === id) {
      setCurrentResult((prev) => (prev ? { ...prev, savedToHistory: false } : prev));
    }
    if (openedHistoryItem?.id === id) {
      setOpenedHistoryItem(null);
    }
    notify('Карточка удалена');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Top Bar (3-zone SaaS contract, compact 60px height) */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0]/90 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:h-[60px] sm:px-6 lg:px-8">
          <BrandLogo onClick={() => handleTabChange('create')} />

          <nav
            aria-label="Основная навигация"
            className="hidden items-center gap-1 rounded-xl border border-[#E2E8F0]/80 bg-slate-100/75 p-1 md:flex"
          >
            <button
              type="button"
              onClick={() => handleTabChange('create')}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150 ${
                activeTab === 'create'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Создать карточку
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('history')}
              className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150 ${
                activeTab === 'history'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>История</span>
              {history.length > 0 && (
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {history.length}
                </span>
              )}
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallButton />
            <button
              type="button"
              onClick={handleStartNew}
              className="hidden min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-slate-900 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] md:inline-flex"
            >
              <Plus className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
              <span>Новая карточка</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pt-7 md:pb-12 lg:px-8 lg:pt-8">
        {activeTab === 'create' ? (
          <div key="tab-create" className="animate-tab-enter">
            {/* Screen Heading */}
            {!(mobileShowResult && (isGenerating || currentResult)) && (
              <div className="mb-5 sm:mb-6">
                <h1 className="font-display text-balance text-2xl font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[28px]">
                  Создать карточку товара
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Загрузите фото — подготовим SEO-заголовки, описание, преимущества, характеристики и теги.
                </p>
              </div>
            )}

            {/* Mobile link back to generated result when user returned to edit */}
            {!mobileShowResult && !isGenerating && currentResult && (
              <button
                type="button"
                onClick={() => {
                  setMobileShowResult(true);
                  scrollToTop();
                }}
                className="mb-4 flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-indigo-200/80 bg-indigo-50/70 px-4 text-left text-sm font-semibold text-indigo-800 transition-colors hover:bg-indigo-100/70 lg:hidden"
              >
                <span className="truncate pr-2">
                  Открыть готовую карточку
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            )}

            {/* Responsive Layout: stacked on mobile/tablet, 2-col SaaS workspace on desktop */}
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start">
              {/* Left column: Form (hidden on mobile when viewing result/loading) */}
              <div
                className={
                  mobileShowResult && (isGenerating || currentResult)
                    ? 'hidden lg:block'
                    : 'block'
                }
              >
                <CreateCardView
                  marketplace={marketplace}
                  onMarketplaceChange={(next) => {
                    setMarketplace(next);
                    if (next === 'avito' && tone === 'business') {
                      setTone('friendly');
                    }
                  }}
                  tone={tone}
                  onToneChange={setTone}
                  notes={notes}
                  onNotesChange={setNotes}
                  image={image}
                  onImageChange={(nextImage) => {
                    setImage(nextImage);
                    setError(null);
                    setErrorDetails(null);
                  }}
                  isGenerating={isGenerating}
                  error={error}
                  errorDetails={errorDetails}
                  onErrorClear={() => {
                    setError(null);
                    setErrorDetails(null);
                  }}
                  onGenerate={() => void handleGenerate()}
                />
              </div>

              {/* Right column: Loading / Result / Desktop Empty Preview */}
              <div
                className={
                  mobileShowResult && (isGenerating || currentResult)
                    ? 'block'
                    : 'hidden lg:block'
                }
              >
                {isGenerating ? (
                  <ResultSkeleton />
                ) : currentResult ? (
                  <ResultView
                    result={currentResult}
                    onSaveToHistory={handleSaveCurrentToHistory}
                    onBack={() => {
                      setMobileShowResult(false);
                      scrollToTop();
                    }}
                    onStartNew={handleStartNew}
                    onNotify={notify}
                    backLabel="К форме"
                  />
                ) : (
                  <EmptyPreviewPanel
                    marketplace={marketplace}
                    tone={tone}
                    hasPhoto={Boolean(image)}
                  />
                )}
              </div>
            </div>
          </div>
        ) : openedHistoryItem ? (
          <div key={`history-detail-${openedHistoryItem.id}`} className="animate-tab-enter mx-auto max-w-3xl">
            <ResultView
              result={openedHistoryItem}
              onSaveToHistory={() => {}}
              onBack={() => {
                setOpenedHistoryItem(null);
                scrollToTop();
              }}
              onStartNew={handleStartNew}
              onNotify={notify}
              backLabel="К истории"
            />
          </div>
        ) : (
          <div key="tab-history" className="animate-tab-enter mx-auto max-w-4xl">
            <HistoryView
              entries={history}
              onOpen={handleOpenHistoryEntry}
              onDelete={handleDeleteHistoryEntry}
              onGoCreate={() => handleTabChange('create')}
              onNotify={notify}
            />
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (64px + safe area) */}
      <nav
        aria-label="Нижняя навигация"
        className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-[#E2E8F0] bg-white/95 backdrop-blur-xl md:hidden"
      >
        <div className="grid h-16 grid-cols-2 items-center px-2">
          <button
            type="button"
            onClick={() => handleTabChange('create')}
            className={`relative flex h-full flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'create' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            {activeTab === 'create' && (
              <span className="absolute top-0 h-0.5 w-10 rounded-b-full bg-indigo-600" />
            )}
            <FilePlus2
              className="h-[22px] w-[22px]"
              strokeWidth={activeTab === 'create' ? 2.25 : 1.75}
            />
            <span className="text-[11px] font-semibold tracking-tight">Создать</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('history')}
            className={`relative flex h-full flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'history' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            {activeTab === 'history' && (
              <span className="absolute top-0 h-0.5 w-10 rounded-b-full bg-indigo-600" />
            )}
            <Clock
              className="h-[22px] w-[22px]"
              strokeWidth={activeTab === 'history' ? 2.25 : 1.75}
            />
            <span className="text-[11px] font-semibold tracking-tight tabular-nums">
              {history.length > 0 ? `История · ${history.length}` : 'История'}
            </span>
          </button>
        </div>
      </nav>

      {/* Offline Connectivity Banner */}
      <OfflineIndicator />

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-in pointer-events-none fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg md:bottom-6"
        >
          <Check className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
