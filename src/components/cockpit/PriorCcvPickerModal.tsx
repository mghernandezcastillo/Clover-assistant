import { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, RotateCcw, X } from 'lucide-react';
import { Lang } from '../../types';
import { ENGLISH_MONTHS, SPANISH_MONTHS } from '../../utils/dateBlocks';

interface PriorCcvPickerModalProps {
  open: boolean;
  lang: Lang;
  scriptLang: Lang;
  value: string;
  onChange: (nextVal: string) => void;
  onClose: () => void;
}

export function PriorCcvPickerModal({
  open,
  lang,
  scriptLang,
  value,
  onChange,
  onClose,
}: PriorCcvPickerModalProps) {
  const currentYear = new Date().getFullYear();

  const recentYears = useMemo(
    () => [currentYear, currentYear - 1, currentYear - 2, currentYear - 3, currentYear - 4],
    [currentYear]
  );

  const months = scriptLang === 'es' ? SPANISH_MONTHS : ENGLISH_MONTHS;

  const [selectedYear, setSelectedYear] = useState<string>(String(currentYear - 1));
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    const trimmed = value.trim();
    const yearMatch = trimmed.match(/\b(19|20)\d{2}\b/);
    if (yearMatch) {
      setSelectedYear(yearMatch[0]);
    } else {
      setSelectedYear(String(currentYear - 1));
    }
    const lower = trimmed.toLowerCase();
    const foundMonth = months.find(
      (m) =>
        lower.includes(m.full.toLowerCase()) ||
        lower.startsWith(m.short.toLowerCase())
    );
    setSelectedMonth(foundMonth ? foundMonth.full : '');
  }, [open, value, currentYear, months]);

  if (!open) return null;

  const formatOutput = (monthFull: string, cleanYear: string) => {
    if (monthFull && cleanYear.length === 4) {
      return scriptLang === 'es'
        ? `${monthFull} de ${cleanYear}`
        : `${monthFull} ${cleanYear}`;
    }
    if (monthFull) return monthFull;
    if (cleanYear) return cleanYear;
    return '';
  };

  const commitSelection = (monthFull: string, yearStr: string, closeAfter = false) => {
    const cleanYear = yearStr.replace(/\D/g, '').slice(0, 4);
    onChange(formatOutput(monthFull, cleanYear));
    if (closeAfter) {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prior-ccv-picker-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm lg:items-center lg:p-4"
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-2xl border-t border-[#24332D] bg-[#111816] px-4 pb-5 pt-3 shadow-2xl pb-safe lg:max-w-sm lg:rounded-2xl lg:border lg:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#2B3E37] lg:hidden" />

        <div className="flex items-center justify-between gap-2 border-b border-[#212E29] pb-2.5">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#34D399]" />
            <h3
              id="prior-ccv-picker-title"
              className="font-display text-sm font-bold text-[#F3F7F5]"
            >
              {lang === 'es' ? 'Fecha CCV previa (Mes y Año)' : 'Prior CCV Date (Month & Year)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'es' ? 'Cerrar' : 'Close'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8FA49C] hover:bg-[#1C2925] hover:text-[#F3F7F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step 1: Year Selector + Numeric Fallback */}
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#8FA49C]">
              {lang === 'es' ? '1. Elige el año' : '1. Pick year'}
            </span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              value={selectedYear}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                setSelectedYear(digits);
                if (selectedMonth && digits.length === 4) {
                  commitSelection(selectedMonth, digits, false);
                }
              }}
              placeholder="2025"
              aria-label={lang === 'es' ? 'Otro año' : 'Custom year'}
              className="h-8 w-20 rounded-md border border-[#24332D] bg-[#0B0F0E] px-2 text-center font-mono text-xs text-[#F3F7F5] tabular-nums focus:border-[#10B981] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {recentYears.map((yr) => {
              const yrStr = String(yr);
              const isSelected = selectedYear === yrStr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setSelectedYear(yrStr);
                    if (selectedMonth) {
                      commitSelection(selectedMonth, yrStr, false);
                    }
                  }}
                  className={`min-h-[40px] rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${
                    isSelected
                      ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                      : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: 12-Month Touch Grid */}
        <div className="mt-3.5 space-y-2">
          <span className="block text-[11px] font-semibold text-[#8FA49C]">
            {scriptLang === 'es'
              ? lang === 'es'
                ? '2. Toca el mes (se inserta en español)'
                : '2. Tap month (fills script in Spanish)'
              : lang === 'es'
                ? '2. Toca el mes (se inserta en inglés)'
                : '2. Tap month (auto-fills script)'}
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {months.map((m) => {
              const isSelected = selectedMonth === m.full;
              return (
                <button
                  key={m.full}
                  type="button"
                  onClick={() => {
                    setSelectedMonth(m.full);
                    commitSelection(m.full, selectedYear || String(currentYear - 1), true);
                  }}
                  className={`min-h-[42px] rounded-lg border text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                      : 'border-[#24332D] bg-[#0B0F0E] text-[#E2ECE7] hover:border-[#10B981]/50 hover:bg-[#16201D]'
                  }`}
                >
                  {m.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedMonth('');
              onChange('');
              onClose();
            }}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#24332D] bg-[#0B0F0E] px-3.5 text-xs font-semibold text-[#8FA49C] hover:text-[#F3F7F5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === 'es' ? 'Limpiar' : 'Clear'}</span>
          </button>
          <button
            type="button"
            onClick={() => commitSelection(selectedMonth, selectedYear, true)}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#10B981] text-xs font-semibold text-[#051B14] transition-colors hover:bg-[#34D399]"
          >
            <Check className="h-4 w-4" />
            <span>
              {selectedMonth && selectedYear
                ? formatOutput(selectedMonth, selectedYear)
                : lang === 'es'
                  ? 'Listo'
                  : 'Done'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
