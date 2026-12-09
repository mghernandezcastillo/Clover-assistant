import { useMemo, useRef, useState } from 'react';
import { Calendar, Check, Clock, Mail, Phone, Sparkles, X } from 'lucide-react';
import {
  Lang,
  LinkMethod,
  LiveCallState,
  SlotSelectionMeta,
  TimeBlockId,
} from '../../types';
import {
  applyEmailDomain,
  buildSlotScriptString,
  EMAIL_DOMAIN_PRESETS,
  formatIsoToScriptDate,
  generateUpcomingDays,
  getBlockWindowText,
  OFFICIAL_TIME_BLOCKS,
} from '../../utils/dateBlocks';

type ScheduleTarget = 'slot1' | 'slot2' | 'confirmed';

interface FastSchedulePickerProps {
  lang: Lang;
  scriptLang: Lang;
  nodeId: string;
  call: LiveCallState;
  isMobileSheet: boolean;
  onUpdateCall: (patch: Partial<LiveCallState>) => void;
  onCloseSheet?: () => void;
}

export function FastSchedulePicker({
  lang,
  scriptLang,
  nodeId,
  call,
  isMobileSheet,
  onUpdateCall,
  onCloseSheet,
}: FastSchedulePickerProps) {
  const [target, setTarget] = useState<ScheduleTarget>('slot1');
  const contactInputRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);

  const isVirtual =
    nodeId === 'n7-schedule-virtual' ||
    (nodeId === 'n7-slot-taken' && call.visitType === 'Virtual (Video)');

  const upcomingDays = useMemo(
    () => generateUpcomingDays(14, call.includeWeekends, scriptLang),
    [call.includeWeekends, scriptLang]
  );

  const activeMeta: SlotSelectionMeta =
    target === 'slot1'
      ? call.slot1Meta
      : target === 'slot2'
        ? call.slot2Meta
        : call.confirmedMeta;

  const commitMetaUpdate = (
    which: ScheduleTarget,
    nextMeta: SlotSelectionMeta
  ) => {
    const formattedDate = nextMeta.dateIso
      ? formatIsoToScriptDate(nextMeta.dateIso, scriptLang)
      : '';
    const formattedWindow = getBlockWindowText(
      nextMeta.block,
      nextMeta.customTime,
      scriptLang
    );
    const combinedSlot = buildSlotScriptString(
      nextMeta.dateIso,
      nextMeta.block,
      nextMeta.customTime,
      scriptLang
    );

    if (which === 'slot1') {
      onUpdateCall({
        slot1Meta: nextMeta,
        slotOption1: combinedSlot,
      });
    } else if (which === 'slot2') {
      onUpdateCall({
        slot2Meta: nextMeta,
        slotOption2: combinedSlot,
      });
    } else {
      onUpdateCall({
        confirmedMeta: nextMeta,
        confirmedDate: formattedDate,
        confirmedTime: formattedWindow,
      });
    }
  };

  const handleSelectDateIso = (iso: string) => {
    commitMetaUpdate(target, { ...activeMeta, dateIso: iso });
  };

  const handleSelectBlock = (blockId: TimeBlockId) => {
    commitMetaUpdate(target, { ...activeMeta, block: blockId });
  };

  const handleCustomTimeChange = (text: string) => {
    commitMetaUpdate(target, {
      ...activeMeta,
      block: 'custom',
      customTime: text,
    });
  };

  const handleClearActiveTarget = () => {
    commitMetaUpdate(target, { dateIso: '', block: '', customTime: '' });
  };

  const handlePromoteSlotToConfirmed = (which: 'slot1' | 'slot2') => {
    const sourceMeta = which === 'slot1' ? call.slot1Meta : call.slot2Meta;
    const sourceText = which === 'slot1' ? call.slotOption1 : call.slotOption2;

    if (sourceMeta.dateIso || sourceMeta.block) {
      onUpdateCall({
        confirmedMeta: { ...sourceMeta },
        confirmedDate: sourceMeta.dateIso
          ? formatIsoToScriptDate(sourceMeta.dateIso, scriptLang)
          : '',
        confirmedTime: getBlockWindowText(
          sourceMeta.block,
          sourceMeta.customTime,
          scriptLang
        ),
      });
    } else if (sourceText.trim()) {
      onUpdateCall({ confirmedDate: sourceText.trim() });
    }
    setTarget('confirmed');
  };

  const handlePickDomain = (domain: string) => {
    const nextEmail = applyEmailDomain(call.confirmedContact, domain);
    const patch: Partial<LiveCallState> = { confirmedContact: nextEmail };
    if (isVirtual && call.linkMethod !== 'Email') {
      patch.linkMethod = 'Email';
    }
    onUpdateCall(patch);
    window.setTimeout(() => {
      contactInputRef.current?.focus();
    }, 15);
  };

  const activePreviewText =
    target === 'slot1'
      ? call.slotOption1
      : target === 'slot2'
        ? call.slotOption2
        : [call.confirmedDate, call.confirmedTime].filter(Boolean).join(', ');

  const slot1HasData = Boolean(call.slotOption1.trim());
  const slot2HasData = Boolean(call.slotOption2.trim());
  const confirmedHasData = Boolean(
    call.confirmedDate.trim() || call.confirmedTime.trim()
  );

  const showEmailDomains =
    (isVirtual && call.linkMethod !== 'Text') ||
    call.confirmedContact.includes('@');

  const isTelMode = isVirtual && call.linkMethod === 'Text';
  const isEmailMode = isVirtual && call.linkMethod === 'Email';

  return (
    <div
      className={
        isMobileSheet
          ? 'w-full min-w-0 space-y-3 text-xs'
          : 'w-full min-w-0 rounded-xl border border-[#212E29] bg-[#0F1513] p-4 space-y-3.5 text-xs'
      }
    >
      {/* Header + 3-Tab Target Switcher */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-[#E2ECE7]">
            {scriptLang === 'es'
              ? lang === 'es'
                ? 'Agendador rápido (rellena guion en español)'
                : 'Fast Scheduler (fills script in Spanish)'
              : lang === 'es'
                ? 'Agendador rápido (rellena guion en inglés)'
                : 'Fast Scheduler (fills script in English)'}
          </span>
          {call.visitType && (
            <span className="truncate font-mono text-[11px] text-[#34D399]">
              {call.visitType}
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#212E29] bg-[#0B0F0E] p-1">
          {(
            [
              ['slot1', lang === 'es' ? 'Opción 1' : 'Slot 1', slot1HasData],
              ['slot2', lang === 'es' ? 'Opción 2' : 'Slot 2', slot2HasData],
              [
                'confirmed',
                lang === 'es' ? 'Confirmada' : 'Confirmed',
                confirmedHasData,
              ],
            ] as const
          ).map(([id, label, filled]) => {
            const isActive = target === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTarget(id)}
                className={`flex min-h-[36px] items-center justify-center gap-1 rounded-md px-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#162822] text-[#34D399]'
                    : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                }`}
              >
                {filled && <Check className="h-3 w-3 shrink-0 text-[#34D399]" />}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Target Live Script Preview + 1-Tap Confirm */}
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#212E29] bg-[#0B0F0E] px-2.5 py-2">
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] text-[#6E857C]">
              {target === 'slot1'
                ? lang === 'es'
                  ? 'En guion (<Slot 1>):'
                  : 'In script (<Slot 1>):'
                : target === 'slot2'
                  ? lang === 'es'
                    ? 'En guion (<Slot 2>):'
                    : 'In script (<Slot 2>):'
                  : lang === 'es'
                    ? 'Cita confirmada (Paso 8 y CRM):'
                    : 'Confirmed appointment (Step 8 & CRM):'}
            </span>
            <p
              className={`truncate font-mono text-xs tabular-nums ${
                activePreviewText ? 'font-semibold text-[#34D399]' : 'text-[#5B7068]'
              }`}
            >
              {activePreviewText ||
                (lang === 'es'
                  ? 'Toca un día + bloque abajo...'
                  : 'Tap a day + block below...')}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {target !== 'confirmed' && activePreviewText && (
              <button
                type="button"
                onClick={() => handlePromoteSlotToConfirmed(target)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md bg-[#10B981] px-2.5 text-[11px] font-semibold text-[#051B14] whitespace-nowrap transition-colors hover:bg-[#34D399]"
              >
                <Check className="h-3 w-3" />
                <span>{lang === 'es' ? 'Confirmar' : 'Confirm'}</span>
              </button>
            )}
            {activePreviewText && (
              <button
                type="button"
                onClick={handleClearActiveTarget}
                aria-label={lang === 'es' ? 'Limpiar espacio' : 'Clear slot'}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#24332D] text-[#8FA49C] hover:text-[#F3F7F5]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* STEP A: 14-Day Touch Carousel + Weekend Toggle + Native Calendar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#8FA49C]">
            {lang === 'es' ? '1. Día y fecha' : '1. Day & date'}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onUpdateCall({ includeWeekends: !call.includeWeekends })
              }
              className={`inline-flex min-h-[28px] items-center gap-1 rounded-md border px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
                call.includeWeekends
                  ? 'border-amber-500/50 bg-[#21190B] text-[#FBBF24]'
                  : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
              }`}
            >
              <span>{lang === 'es' ? 'Sáb/Dom' : 'Weekends'}</span>
              <span>{call.includeWeekends ? 'ON' : 'OFF'}</span>
            </button>

            <label className="relative inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-md border border-[#24332D] bg-[#0B0F0E] px-2 text-[11px] font-medium text-[#D1DDD8] whitespace-nowrap hover:border-[#10B981]/50">
              <Calendar className="h-3 w-3 text-[#34D399]" />
              <span>{lang === 'es' ? 'Calendario' : 'Calendar'}</span>
              <input
                ref={dateInputRef}
                type="date"
                value={activeMeta.dateIso}
                onChange={(e) => {
                  if (e.target.value) {
                    handleSelectDateIso(e.target.value);
                  }
                }}
                aria-label={lang === 'es' ? 'Elegir fecha en calendario' : 'Pick date from calendar'}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </label>
          </div>
        </div>

        {/* Horizontal 14-day carousel */}
        <div className="no-scrollbar flex w-full max-w-full min-w-0 gap-1.5 overflow-x-auto pb-0.5">
          {upcomingDays.map((d) => {
            const isSelected = activeMeta.dateIso === d.iso;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => handleSelectDateIso(d.iso)}
                className={`flex min-h-[50px] min-w-[60px] shrink-0 flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition-colors ${
                  isSelected
                    ? 'border-[#10B981] bg-[#132921] text-[#ECFDF5]'
                    : d.isWeekend
                      ? 'border-amber-500/30 bg-[#19150D] text-[#E5C98E] hover:border-amber-500/60'
                      : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/50'
                }`}
              >
                <span
                  className={`text-[10px] font-semibold leading-none ${
                    isSelected
                      ? 'text-[#34D399]'
                      : d.isWeekend
                        ? 'text-[#FBBF24]'
                        : 'text-[#8FA49C]'
                  }`}
                >
                  {d.isToday ? (lang === 'es' ? 'Hoy' : 'Today') : d.weekdayShort}
                </span>
                <span className="mt-1 font-mono text-[11px] font-semibold leading-none tabular-nums whitespace-nowrap">
                  {d.monthDayShort}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP B: Official Time Blocks (Morning 8-12, Afternoon 12-4, Evening 4-8) + Custom Time */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#8FA49C]">
            {lang === 'es'
              ? '2. Bloque de horario (Lun–Vie)'
              : '2. Time block (Mon–Fri)'}
          </span>
          <button
            type="button"
            onClick={() =>
              handleSelectBlock(activeMeta.block === 'custom' ? '' : 'custom')
            }
            className={`inline-flex min-h-[26px] items-center gap-1 rounded-md border px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
              activeMeta.block === 'custom'
                ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
            }`}
          >
            <Clock className="h-3 w-3" />
            <span>{lang === 'es' ? 'Hora manual' : 'Custom time'}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {OFFICIAL_TIME_BLOCKS.map((blk) => {
            const isSelected = activeMeta.block === blk.id;
            return (
              <button
                key={blk.id}
                type="button"
                onClick={() => handleSelectBlock(blk.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-1.5 py-1.5 text-center transition-colors ${
                  isSelected
                    ? 'border-[#10B981] bg-[#132921] text-[#ECFDF5]'
                    : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/50'
                }`}
              >
                <span className="text-xs font-semibold leading-tight">
                  {lang === 'es' ? blk.nameEs : blk.nameEn}
                </span>
                <span
                  className={`mt-0.5 font-mono text-[10px] tabular-nums whitespace-nowrap ${
                    isSelected ? 'text-[#34D399]' : 'text-[#8FA49C]'
                  }`}
                >
                  {blk.shortRange}
                </span>
              </button>
            );
          })}
        </div>

        {activeMeta.block === 'custom' && (
          <input
            type="text"
            value={activeMeta.customTime}
            onChange={(e) => handleCustomTimeChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.currentTarget.blur();
            }}
            placeholder={
              lang === 'es'
                ? 'Ej. 10:00 AM – 11:00 AM (o horario fin de semana)'
                : 'e.g. 10:00 AM – 11:00 AM (or weekend window)'
            }
            className="h-9 w-full rounded-lg border border-[#10B981]/50 bg-[#0B0F0E] px-2.5 font-mono text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
          />
        )}
      </div>

      {/* STEP C: Contact Info (Link Method + Smart Mobile Input + 1-Tap Email Domains) */}
      <div className="space-y-2 border-t border-[#1D2823] pt-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="fast-schedule-contact"
            className="text-[11px] font-semibold text-[#8FA49C]"
          >
            {isVirtual
              ? lang === 'es'
                ? '3. Contacto para el enlace'
                : '3. Contact for video link'
              : lang === 'es'
                ? '3. Dirección o teléfono confirmado'
                : '3. Confirmed address or phone'}
          </label>

          {isVirtual && (
            <div className="flex rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5">
              {(['Text', 'Email'] as LinkMethod[]).map((method) => {
                const active = call.linkMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() =>
                      onUpdateCall({
                        linkMethod: active ? '' : method,
                      })
                    }
                    className={`inline-flex min-h-[28px] items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#10B981] text-[#051B14]'
                        : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    {method === 'Text' ? (
                      <Phone className="h-3 w-3" />
                    ) : (
                      <Mail className="h-3 w-3" />
                    )}
                    <span>{method}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative">
          <input
            ref={contactInputRef}
            id="fast-schedule-contact"
            type={isTelMode ? 'tel' : isEmailMode ? 'email' : 'text'}
            inputMode={isTelMode ? 'tel' : isEmailMode ? 'email' : 'text'}
            autoCapitalize={isEmailMode || showEmailDomains ? 'none' : 'sentences'}
            autoCorrect={isEmailMode || showEmailDomains ? 'off' : 'on'}
            spellCheck={!(isEmailMode || showEmailDomains)}
            value={call.confirmedContact}
            onChange={(e) => onUpdateCall({ confirmedContact: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.currentTarget.blur();
            }}
            placeholder={
              isTelMode
                ? '(201) 555-0192'
                : isVirtual
                  ? 'usuario@gmail.com / (201) 555-0192'
                  : '412 Oakwood Ave, Newark NJ'
            }
            className="h-10 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] pl-3 pr-8 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
          />
          {call.confirmedContact && (
            <button
              type="button"
              onClick={() => onUpdateCall({ confirmedContact: '' })}
              aria-label={lang === 'es' ? 'Borrar contacto' : 'Clear contact'}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#6E857C] hover:text-[#F3F7F5]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* 1-Tap Email Domain Quick-Fill Strip */}
        {showEmailDomains && (
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[10px] text-[#7CC7A8]">
              <Sparkles className="h-3 w-3" />
              <span>
                {lang === 'es'
                  ? 'Toca para completar el dominio al instante:'
                  : 'Tap to complete email domain instantly:'}
              </span>
            </span>
            <div className="no-scrollbar flex w-full max-w-full min-w-0 gap-1.5 overflow-x-auto pb-0.5">
              {EMAIL_DOMAIN_PRESETS.map((domain) => {
                const isCurrent = call.confirmedContact
                  .toLowerCase()
                  .endsWith(domain);
                return (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => handlePickDomain(domain)}
                    className={`min-h-[34px] shrink-0 rounded-lg border px-2.5 font-mono text-[11px] font-medium whitespace-nowrap transition-colors ${
                      isCurrent
                        ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                        : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/50 hover:text-[#34D399]'
                    }`}
                  >
                    {domain}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {isMobileSheet && onCloseSheet && (
        <button
          type="button"
          onClick={onCloseSheet}
          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#10B981] text-xs font-semibold text-[#051B14] transition-colors active:bg-[#34D399]"
        >
          <Check className="h-4 w-4" />
          <span>
            {lang === 'es' ? 'Guardar y volver al guion' : 'Save & Return to Script'}
          </span>
        </button>
      )}
    </div>
  );
}
