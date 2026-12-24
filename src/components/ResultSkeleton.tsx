export function ResultSkeleton() {
  return (
    <div className="animate-fade-in space-y-4" aria-busy="true" aria-label="Генерация карточки">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 shrink-0 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="h-3.5 w-32 animate-pulse rounded bg-slate-200/70" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200/90" />
          </div>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="h-12 animate-pulse rounded-xl bg-indigo-100/70" />
          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 animate-pulse rounded-xl bg-indigo-50" />
            <div className="h-5 w-40 animate-pulse rounded bg-slate-200/80" />
          </div>
          <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-100" />
        </div>
        <div className="space-y-3">
          <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 animate-pulse rounded-xl bg-indigo-50" />
            <div className="h-5 w-36 animate-pulse rounded bg-slate-200/80" />
          </div>
          <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-100" />
        </div>
        <div className="space-y-2.5">
          <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-9/12 animate-pulse rounded bg-slate-100" />
        </div>
      </div>

      <p className="pt-1 text-center text-sm text-slate-500">
        Анализируем фото и подбираем SEO-формулировки…
      </p>
    </div>
  );
}
