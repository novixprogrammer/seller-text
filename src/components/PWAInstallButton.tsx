import { useState } from 'react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 active:scale-[0.98]"
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>Установить</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 active:scale-[0.98]"
        >
          <Download className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
          <span>Установить</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-4 backdrop-blur-xs sm:items-center"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="animate-fade-in w-full max-w-sm rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/apple-touch-icon.png"
                    alt="СеллерТекст"
                    className="h-11 w-11 rounded-xl border border-[#E2E8F0]"
                  />
                  <div>
                    <h2
                      id="ios-install-title"
                      className="font-display text-base font-bold tracking-tight text-slate-900"
                    >
                      Установить на iPhone
                    </h2>
                    <p className="text-xs text-slate-500">Работает как отдельное приложение</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Закрыть инструкцию"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ol className="mt-5 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-indigo-600">
                    <Share className="h-4 w-4" />
                  </span>
                  <span className="pt-1 leading-snug">
                    Нажмите кнопку <strong className="font-semibold text-slate-900">«Поделиться»</strong> в нижней панели Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-indigo-600">
                    <PlusSquare className="h-4 w-4" />
                  </span>
                  <span className="pt-1 leading-snug">
                    Прокрутите меню и выберите <strong className="font-semibold text-slate-900">«На экран «Домой»»</strong>.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[46px] w-full rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Понятно
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
