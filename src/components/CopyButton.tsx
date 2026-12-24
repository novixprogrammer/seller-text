import { useState, useEffect, useRef } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../utils/formatCard';

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: 'subtle' | 'solid' | 'icon';
  ariaLabel?: string;
  className?: string;
  onCopied?: () => void;
}

export function CopyButton({
  text,
  label = 'Скопировать',
  copiedLabel = 'Скопировано',
  variant = 'subtle',
  ariaLabel,
  className = '',
  onCopied,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const ok = await copyToClipboard(text);
    if (!ok) return;

    setCopied(true);
    onCopied?.();

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={ariaLabel ?? label}
        title={copied ? copiedLabel : label}
        className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl transition-colors active:scale-[0.97] ${
          copied
            ? 'bg-emerald-50 text-emerald-700'
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
        } ${className}`}
      >
        {copied ? <Check className="h-[18px] w-[18px]" /> : <Copy className="h-[18px] w-[18px]" />}
      </button>
    );
  }

  if (variant === 'solid') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors active:scale-[0.98] ${
          copied
            ? 'bg-emerald-600 text-white'
            : 'bg-slate-900 text-white hover:bg-slate-800'
        } ${className}`}
      >
        {copied ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
        <span>{copied ? copiedLabel : label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 text-xs font-semibold transition-colors active:scale-[0.98] sm:text-sm ${
        copied
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900'
      } ${className}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
      ) : (
        <Copy className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
