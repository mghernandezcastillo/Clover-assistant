import { useEffect, useState } from 'react';
import { Check, Pencil, RotateCcw, X } from 'lucide-react';
import { Lang } from '../../types';

interface ScriptEditorModalProps {
  open: boolean;
  lang: Lang;
  scriptLang: Lang;
  nodeTitle: string;
  initialText: string;
  isCustomized: boolean;
  onSave: (nextText: string) => void;
  onResetDefault: () => void;
  onClose: () => void;
}

const QUICK_VARIABLES = [
  '<Preferred Name>',
  '<Agent Name>',
  '<Authorized Rep>',
  '<Slot 1>',
  '<Slot 2>',
  '<Day of week, Date>',
  '<Time or Time Window>',
  '<Confirmed Address / Phone / Email>',
] as const;

export function ScriptEditorModal({
  open,
  lang,
  scriptLang,
  nodeTitle,
  initialText,
  isCustomized,
  onSave,
  onResetDefault,
  onClose,
}: ScriptEditorModalProps) {
  const [draft, setDraft] = useState(initialText);

  useEffect(() => {
    if (open) {
      setDraft(initialText);
    }
  }, [open, initialText]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const insertToken = (token: string) => {
    setDraft((prev) => (prev.endsWith(' ') || prev.length === 0 ? `${prev}${token}` : `${prev} ${token}`));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="script-editor-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm lg:items-center lg:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88dvh] w-full flex-col rounded-t-2xl border-t border-[#24332D] bg-[#111816] px-4 pb-5 pt-3 shadow-2xl pb-safe lg:max-w-2xl lg:rounded-2xl lg:border lg:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-2.5 h-1 w-10 shrink-0 rounded-full bg-[#2B3E37] lg:hidden" />

        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#212E29] pb-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Pencil className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
              <h2
                id="script-editor-title"
                className="truncate font-display text-sm font-bold text-[#F3F7F5]"
              >
                {lang === 'es' ? 'Editar guion manualmente' : 'Edit Script Manually'}
              </h2>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-[#8FA49C]">
              {nodeTitle} · {scriptLang === 'es' ? 'ES Español' : 'EN Oficial'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'es' ? 'Cerrar' : 'Close'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#8FA49C] hover:bg-[#1C2925] hover:text-[#F3F7F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={9}
            className="cockpit-scroll min-h-[180px] flex-1 w-full resize-none rounded-xl border border-[#24332D] bg-[#0B0F0E] p-3 text-sm leading-relaxed text-[#F3F7F5] focus:border-[#10B981] focus:outline-none"
          />

          {/* Quick Variable Chips */}
          <div className="shrink-0 space-y-1">
            <span className="block text-[10px] text-[#8FA49C]">
              {lang === 'es'
                ? 'Variables automáticas (se rellenan solas al hablar):'
                : 'Auto-filled variables (tap to append):'}
            </span>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
              {QUICK_VARIABLES.map((tok) => (
                <button
                  key={tok}
                  type="button"
                  onClick={() => insertToken(tok)}
                  className="shrink-0 rounded-md border border-[#24332D] bg-[#0B0F0E] px-2 py-1 font-mono text-[10px] text-[#E879F9] whitespace-nowrap hover:border-[#10B981]/50"
                >
                  {tok}
                </button>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 pt-1">
            {isCustomized && (
              <button
                type="button"
                onClick={() => {
                  onResetDefault();
                  onClose();
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#24332D] bg-[#0B0F0E] px-3 text-xs font-semibold text-[#D1DDD8] whitespace-nowrap hover:bg-[#16201D]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{lang === 'es' ? 'Original' : 'Reset'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onClose();
              }}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#10B981] text-xs font-semibold text-[#051B14] transition-colors hover:bg-[#34D399]"
            >
              <Check className="h-4 w-4" />
              <span>{lang === 'es' ? 'Guardar guion' : 'Save Script'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
