import type { GeneratedCard } from '../types';

export function formatTitlesBlock(titles: string[]): string {
  return titles.map((title, index) => `${index + 1}. ${title}`).join('\n');
}

export function formatBenefitsBlock(benefits: string[]): string {
  return benefits.map((item) => `• ${item}`).join('\n');
}

export function formatSpecsBlock(specs: GeneratedCard['specs']): string {
  return [
    `Цвет: ${specs.color}`,
    `Материал: ${specs.material}`,
    `Стиль: ${specs.style}`,
    `Кому подойдёт: ${specs.audience}`,
  ].join('\n');
}

export function formatTagsBlock(tags: string[]): string {
  return tags.join(', ');
}

export function formatFullCard(card: GeneratedCard): string {
  return [
    'Заголовки:',
    formatTitlesBlock(card.titles),
    '',
    'Описание:',
    card.description,
    '',
    'Ключевые преимущества:',
    formatBenefitsBlock(card.benefits),
    '',
    'Характеристики:',
    formatSpecsBlock(card.specs),
    '',
    'Поисковые теги:',
    formatTagsBlock(card.tags),
  ].join('\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
    .format(date)
    .replace('.', '');
}
