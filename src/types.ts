export type Marketplace = 'wb_ozon' | 'avito';

export type Tone = 'selling' | 'business' | 'friendly';

export type ActiveTab = 'create' | 'history';

export interface CardSpecs {
  color: string;
  material: string;
  style: string;
  audience: string;
}

export interface GeneratedCard {
  titles: string[];
  description: string;
  benefits: string[];
  specs: CardSpecs;
  tags: string[];
}

export interface HistoryEntry {
  id: string;
  createdAt: string;
  marketplace: Marketplace;
  tone: Tone;
  notes: string;
  thumbnailDataUrl: string;
  card: GeneratedCard;
}

export interface CurrentResult {
  id: string;
  createdAt: string;
  marketplace: Marketplace;
  tone: Tone;
  notes: string;
  imageDataUrl: string;
  thumbnailDataUrl: string;
  card: GeneratedCard;
  savedToHistory: boolean;
}

export const MARKETPLACE_META: Record<
  Marketplace,
  { label: string; shortLabel: string; hint: string }
> = {
  wb_ozon: {
    label: 'Wildberries / Ozon',
    shortLabel: 'WB / Ozon',
    hint: 'SEO-заголовки, буллиты для инфографики и ключи',
  },
  avito: {
    label: 'Авито',
    shortLabel: 'Авито',
    hint: 'Живой текст объявления и точные поисковые запросы',
  },
};

export const TONE_META: Record<Tone, { label: string; shortLabel: string; hint: string }> = {
  selling: {
    label: 'Продающий',
    shortLabel: 'Продающий',
    hint: 'Фокус на выгоде и желании купить',
  },
  business: {
    label: 'Деловой',
    shortLabel: 'Деловой',
    hint: 'Чётко, сдержанно и по делу',
  },
  friendly: {
    label: 'Дружелюбный (для Авито)',
    shortLabel: 'Дружелюбный',
    hint: 'Тёплое и доверительное общение',
  },
};
