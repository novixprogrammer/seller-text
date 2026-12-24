import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

type Marketplace = 'wb_ozon' | 'avito';
type Tone = 'selling' | 'business' | 'friendly';

interface GenerateCardBody {
  marketplace?: unknown;
  tone?: unknown;
  notes?: unknown;
  imageBase64?: unknown;
  mimeType?: unknown;
}

interface GeneratedCardResponse {
  titles: string[];
  description: string;
  benefits: string[];
  specs: {
    color: string;
    material: string;
    style: string;
    audience: string;
  };
  tags: string[];
}

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const REQUEST_TIMEOUT_MS = 45_000;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MARKETPLACE_LABELS: Record<Marketplace, string> = {
  wb_ozon: 'Wildberries и Ozon',
  avito: 'Авито',
};

const TONE_INSTRUCTIONS: Record<Tone, string> = {
  selling:
    'Продающий тон: энергично, с акцентом на выгоды и эмоции покупателя, сильный призыв к действию, без навязчивых штампов и капслока.',
  business:
    'Деловой тон: сдержанно, профессионально, чёткая структура, акцент на качестве, функциональности и фактах, минимум эмодзи.',
  friendly:
    'Дружелюбный тон (для Авито): тепло, живо и доверительно, как от реального человека, можно упомянуть удобную встречу/доставку, честная подача.',
};

const CARD_SCHEMA = {
  type: 'object',
  properties: {
    titles: {
      type: 'array',
      description: 'Ровно 3 разных цепляющих SEO-заголовка для карточки товара.',
      items: { type: 'string' },
    },
    description: {
      type: 'string',
      description:
        'Продающее описание с разбивкой на короткие читаемые абзацы (через \\n\\n) и уместными эмодзи.',
    },
    benefits: {
      type: 'array',
      description:
        'Ровно 5 коротких ёмких преимуществ (буллитов) для слайдов инфографики. Без номеров в начале строки.',
      items: { type: 'string' },
    },
    specs: {
      type: 'object',
      description: 'Характеристики товара, определённые по фото и заметкам.',
      properties: {
        color: { type: 'string', description: 'Основной цвет и оттенки товара.' },
        material: { type: 'string', description: 'Предполагаемый или указанный материал.' },
        style: { type: 'string', description: 'Стиль или назначение товара.' },
        audience: { type: 'string', description: 'Кому подойдёт этот товар.' },
      },
      required: ['color', 'material', 'style', 'audience'],
    },
    tags: {
      type: 'array',
      description:
        'Ровно 10 популярных поисковых тегов и ключевых запросов (без решётки #), по которым ищут этот товар.',
      items: { type: 'string' },
    },
  },
  required: ['titles', 'description', 'benefits', 'specs', 'tags'],
} as const;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: REQUEST_TIMEOUT_MS,
    },
  });
}

function isMarketplace(value: unknown): value is Marketplace {
  return value === 'wb_ozon' || value === 'avito';
}

function isTone(value: unknown): value is Tone {
  return value === 'selling' || value === 'business' || value === 'friendly';
}

function buildSystemInstruction(marketplace: Marketplace, tone: Tone): string {
  const platformRules =
    marketplace === 'wb_ozon'
      ? [
          'Площадка: Wildberries и Ozon.',
          'Заголовки: до 60–80 символов, сначала тип товара и ключевые признаки (цвет, материал, фасон/назначение), плотное естественное SEO без воды.',
          'Описание: 3–5 коротких абзацев, удобных для чтения с телефона, с уместными эмодзи, акцентом на сценарии использования и уход/детали.',
          'Буллиты для инфографики: лаконичные формулировки (до 6–8 слов каждая), чтобы отлично читались на карточках с фото.',
          'Теги: реальные средне- и высокочастотные поисковые запросы маркетплейсов в именительном падеже.',
        ].join('\n')
      : [
          'Площадка: Авито.',
          'Заголовки: до 50 символов, конкретные и живые — то, что реально вбивают в поиск Авито (название, бренд/тип, состояние/размер, если указаны).',
          'Описание: 3–5 коротких абзацев с аккуратными эмодзи, открытая и честная подача, упоминание состояния (если есть в заметках) и лёгкий призыв написать в чат.',
          'Буллиты для инфографики: 5 коротких аргументов, почему стоит выбрать именно это объявление (состояние, удобство, детали с фото).',
          'Теги: популярные разговорные и точные поисковые запросы пользователей Авито.',
        ].join('\n');

  return [
    'Ты — опытный контент-маркетолог и SEO-специалист по российским маркетплейсам и доскам объявлений.',
    'Твоя задача — внимательно проанализировать фотографию товара и заметки продавца (если они переданы), а затем подготовить готовую к публикации карточку товара на русском языке.',
    '',
    platformRules,
    '',
    TONE_INSTRUCTIONS[tone],
    '',
    'Строгие правила:',
    '- Опирайся только на то, что действительно видно на фотографии и указано в заметках. Не выдумывай несуществующие бренды, артикулы, сертификаты или размеры.',
    '- Если по фото материал нельзя определить со 100% точностью, напиши аккуратно (например: «визуально напоминает натуральную кожу / плотный хлопок»).',
    '- В массиве titles должно быть ровно 3 разных варианта заголовка.',
    '- В массиве benefits должно быть ровно 5 коротких преимуществ без нумерации и маркеров в начале строки.',
    '- В массиве tags должно быть ровно 10 поисковых ключей без символа #.',
    '- Отвечай строго в заданном JSON-формате без markdown-обёрток и лишних комментариев.',
  ].join('\n');
}

function normalizeCard(raw: unknown): GeneratedCardResponse {
  const obj = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const specsObj =
    typeof obj.specs === 'object' && obj.specs !== null
      ? (obj.specs as Record<string, unknown>)
      : {};

  const toStringArray = (value: unknown, max: number): string[] => {
    if (!Array.isArray(value)) return [];
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((item) => item.length > 0)
      .slice(0, max);
  };

  const toCleanString = (value: unknown, fallback: string): string => {
    return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;
  };

  const titles = toStringArray(obj.titles, 3);
  const benefits = toStringArray(obj.benefits, 5).map((item) =>
    item.replace(/^[\d]+[.)]\s*/, '').replace(/^[-•*]\s*/, '').trim(),
  );
  const tags = toStringArray(obj.tags, 10).map((item) => item.replace(/^#+/, '').trim());
  const description = toCleanString(obj.description, '');

  if (titles.length === 0 || !description || benefits.length === 0) {
    throw new Error('EMPTY_CARD_STRUCTURE');
  }

  return {
    titles,
    description,
    benefits,
    specs: {
      color: toCleanString(specsObj.color, 'Не определён'),
      material: toCleanString(specsObj.material, 'Не указан'),
      style: toCleanString(specsObj.style, 'Повседневный'),
      audience: toCleanString(specsObj.audience, 'Универсальный'),
    },
    tags,
  };
}

function extractStatusCode(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null;
  const err = error as Record<string, unknown>;
  if (typeof err.status === 'number') return err.status;
  if (typeof err.statusCode === 'number') return err.statusCode;
  if (typeof err.code === 'number') return err.code;
  return null;
}

function extractErrorDetails(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`REQUEST_TIMEOUT after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callWithRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await withTimeout(fn(), REQUEST_TIMEOUT_MS);
    } catch (error) {
      lastError = error;
      const status = extractStatusCode(error);
      const rawMessage = extractErrorDetails(error).toUpperCase();
      const isTimeout = rawMessage.includes('REQUEST_TIMEOUT') || rawMessage.includes('ABORT');
      const isRetryable = !isTimeout && (status === null || status >= 500);
      if (!isRetryable || attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

function mapGeminiError(error: unknown): { status: number; message: string; details: string } {
  const status = extractStatusCode(error);
  const details = extractErrorDetails(error);
  const upper = details.toUpperCase();

  if (upper.includes('REQUEST_TIMEOUT') || upper.includes('ABORTED') || upper.includes('TIMEOUT')) {
    return {
      status: 504,
      message: `Превышено время ожидания ответа от Gemini API (${Math.round(REQUEST_TIMEOUT_MS / 1000)} сек). Попробуйте ещё раз.`,
      details: `Модель: ${GEMINI_MODEL} · ${details}`,
    };
  }

  if (
    status === 403 ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID')
  ) {
    return {
      status: 403,
      message: 'Не удалось подтвердить ключ Gemini API. Проверьте его в панели Settings > Secrets.',
      details: `HTTP ${status ?? 403} · ${details}`,
    };
  }

  if (status === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: `Модель ${GEMINI_MODEL} недоступна для текущего API-ключа.`,
      details: `HTTP ${status ?? 404} · ${details}`,
    };
  }

  if (status === 429 || upper.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Превышен лимит запросов к Gemini API. Подождите немного или проверьте тариф ключа в Settings > Secrets.',
      details: `HTTP ${status ?? 429} · ${details}`,
    };
  }

  if (status === 503 || upper.includes('UNAVAILABLE') || upper.includes('HIGH DEMAND')) {
    return {
      status: 503,
      message: 'Сервер Gemini временно перегружен. Повторите попытку через несколько секунд.',
      details: `HTTP ${status ?? 503} · Модель: ${GEMINI_MODEL} · ${details}`,
    };
  }

  if (status === 400 || upper.includes('INVALID_ARGUMENT')) {
    return {
      status: 400,
      message: 'Не удалось обработать изображение. Попробуйте загрузить другое фото (JPEG, PNG или WebP).',
      details: `HTTP ${status ?? 400} · ${details}`,
    };
  }

  if (details === 'EMPTY_CARD_STRUCTURE' || error instanceof SyntaxError) {
    return {
      status: 502,
      message: 'Ответ от модели получился неполным или некорректным. Нажмите «Сгенерировать» ещё раз.',
      details: details,
    };
  }

  return {
    status: status ?? 500,
    message: 'Произошла ошибка при запросе к Gemini API.',
    details: `${status ? `HTTP ${status} · ` : ''}Модель: ${GEMINI_MODEL} · ${details}`,
  };
}

const app = express();
app.use(express.json({ limit: '10mb' }));

app.post('/api/generate-card', async (req, res) => {
  const startedAt = Date.now();
  const body = (req.body ?? {}) as GenerateCardBody;

  if (!isMarketplace(body.marketplace)) {
    res.status(400).json({ error: 'Выберите площадку: Wildberries / Ozon или Авито.' });
    return;
  }

  if (!isTone(body.tone)) {
    res.status(400).json({ error: 'Выберите тон текста.' });
    return;
  }

  if (typeof body.imageBase64 !== 'string' || body.imageBase64.trim().length < 50) {
    res.status(400).json({ error: 'Загрузите фотографию товара, чтобы создать карточку.' });
    return;
  }

  const rawMime =
    typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : 'image/jpeg';
  if (!ALLOWED_MIME_TYPES.has(rawMime)) {
    res.status(400).json({
      error: 'Поддерживаются изображения JPEG, PNG, WebP и GIF.',
      details: `Получен MIME-тип: ${rawMime}`,
    });
    return;
  }
  const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;

  const cleanBase64 = body.imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
  const approxKb = Math.round((cleanBase64.length * 0.75) / 1024);
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 600) : '';

  const ai = getAiClient();
  if (!ai) {
    res.status(500).json({
      error: 'API-ключ Gemini не настроен. Укажите его в панели Settings > Secrets.',
      details: 'Переменная окружения GEMINI_API_KEY отсутствует или содержит значение по умолчанию.',
    });
    return;
  }

  const userPrompt = [
    `Создай готовую карточку товара для площадки «${MARKETPLACE_LABELS[body.marketplace]}».`,
    notes
      ? `Дополнительные заметки от продавца (обязательно учти их): ${notes}`
      : 'Дополнительных заметок нет — проанализируй всё максимально внимательно по фотографии.',
  ].join('\n');

  try {
    console.log(
      `[generate-card] Start model=${GEMINI_MODEL} marketplace=${body.marketplace} tone=${body.tone} image~${approxKb}KB`,
    );

    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: buildSystemInstruction(
          body.marketplace as Marketplace,
          body.tone as Tone,
        ),
        input: [
          {
            type: 'image',
            mime_type: normalizedMime,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: userPrompt,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: CARD_SCHEMA,
        },
        store: false,
      }),
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('EMPTY_CARD_STRUCTURE');
    }

    const parsedJson = JSON.parse(rawText);
    const card = normalizeCard(parsedJson);

    console.log(`[generate-card] Done in ${Date.now() - startedAt}ms`);
    res.json({ card });
  } catch (error) {
    console.error(`[generate-card] Failed after ${Date.now() - startedAt}ms:`, error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({
      error: mapped.message,
      details: mapped.details,
    });
  }
});

// Return JSON errors for oversized bodies or malformed JSON instead of HTML stack traces
app.use(
  (
    err: unknown,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    if (req.path.startsWith('/api/') && err && typeof err === 'object') {
      const e = err as Record<string, unknown>;
      const status = typeof e.status === 'number' ? e.status : 400;
      const message = typeof e.message === 'string' ? e.message : 'Ошибка обработки запроса';
      if (status === 413) {
        res.status(413).json({
          error: 'Изображение оказалось слишком большим для отправки.',
          details: `HTTP 413 · ${message}`,
        });
        return;
      }
      res.status(status).json({
        error: 'Ошибка чтения запроса на сервере.',
        details: `HTTP ${status} · ${message}`,
      });
      return;
    }
    next(err);
  },
);

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    model: GEMINI_MODEL,
    apiKeyConfigured: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
    ),
  });
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });

    // Vite 8 injects /@vite/client even when hmr/ws are disabled and opens a
    // vite-hmr WebSocket on port 24678. Serve a minimal WS-free shim instead
    // so CSS injection works with zero browser WebSocket errors.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('App build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT} (model: ${GEMINI_MODEL})`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
