export interface PreparedImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  thumbnailDataUrl: string;
  width: number;
  height: number;
  sizeKb: number;
}

const MAX_AI_SIDE = 800;
const AI_QUALITY = 0.7;
const MAX_THUMB_SIDE = 360;
const THUMB_QUALITY = 0.7;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Не удалось прочитать изображение.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Не удалось загрузить файл.'));
      }
    };
    reader.onerror = () => reject(new Error('Ошибка чтения файла.'));
    reader.readAsDataURL(file);
  });
}

function renderResizedJpeg(
  img: HTMLImageElement,
  maxSide: number,
  quality: number,
): { dataUrl: string; width: number; height: number } {
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  const scale = Math.min(1, maxSide / Math.max(srcWidth, srcHeight));
  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Не удалось подготовить изображение.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  return {
    dataUrl: canvas.toDataURL('image/jpeg', quality),
    width,
    height,
  };
}

export async function prepareProductImage(file: File): Promise<PreparedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Выберите файл изображения (JPEG, PNG или WebP).');
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Файл слишком большой. Выберите фото размером до 20 МБ.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const compressed = renderResizedJpeg(img, MAX_AI_SIDE, AI_QUALITY);
  const thumbnail = renderResizedJpeg(img, MAX_THUMB_SIDE, THUMB_QUALITY);
  const base64 = compressed.dataUrl.split(',')[1] ?? '';
  const sizeKb = Math.max(1, Math.round((base64.length * 0.75) / 1024));

  return {
    dataUrl: compressed.dataUrl,
    base64,
    mimeType: 'image/jpeg',
    thumbnailDataUrl: thumbnail.dataUrl,
    width: compressed.width,
    height: compressed.height,
    sizeKb,
  };
}
