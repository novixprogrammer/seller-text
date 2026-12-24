import {
  Type,
  AlignLeft,
  ListChecks,
  SlidersHorizontal,
  Tags,
} from 'lucide-react';
import { MARKETPLACE_META, TONE_META, type Marketplace, type Tone } from '../types';

interface EmptyPreviewPanelProps {
  marketplace: Marketplace;
  tone: Tone;
  hasPhoto: boolean;
}

const OUTPUT_BLOCKS = [
  {
    icon: Type,
    title: '3 варианта SEO-заголовка',
    detail: 'Разные формулировки под поиск площадки — копируйте каждый отдельно.',
  },
  {
    icon: AlignLeft,
    title: 'Продающее описание',
    detail: 'Структурированные абзацы с уместными эмодзи и акцентом на пользу.',
  },
  {
    icon: ListChecks,
    title: '5 преимуществ для инфографики',
    detail: 'Короткие тезисы, которые легко разместить прямо на слайдах с фото.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Характеристики товара',
    detail: 'Цвет, материал, стиль и кому подойдёт — по снимку и вашим заметкам.',
  },
  {
    icon: Tags,
    title: '10 поисковых тегов',
    detail: 'Популярные ключевые запросы, чтобы товар чаще находили покупатели.',
  },
];

export function EmptyPreviewPanel({
  marketplace,
  tone,
  hasPhoto,
}: EmptyPreviewPanelProps) {
  return (
    <aside className="flex h-full flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-card">
      <div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span>{MARKETPLACE_META[marketplace].label}</span>
          <span aria-hidden="true">·</span>
          <span>{TONE_META[tone].shortLabel}</span>
        </div>

        <h2 className="font-display mt-2 text-xl font-bold leading-snug tracking-tight text-slate-900">
          Что будет в готовой карточке
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {hasPhoto
            ? 'Фото загружено — нажмите «Сгенерировать карточку», и здесь появятся все готовые блоки текста.'
            : 'Добавьте фото товара слева и выберите тон текста. Каждый блок результата можно скопировать в один клик.'}
        </p>

        <ol className="mt-6 divide-y divide-slate-100">
          {OUTPUT_BLOCKS.map((block) => {
            const Icon = block.icon;
            return (
              <li
                key={block.title}
                className="flex items-start gap-3.5 py-4 first:pt-2 last:pb-0"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50/70 text-indigo-600">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{block.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                    {block.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
}
