import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  Pause,
  Phone,
  Play,
  RotateCcw,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import {
  Lang,
  LiveCallState,
  PreferredTimeOfDay,
  SlotSelectionMeta,
  TimeBlockId,
} from '../../types';
import {
  buildSlotScriptString,
  ENGLISH_MONTHS,
  formatIsoToScriptDate,
  generateUpcomingDays,
  getBlockWindowText,
  OFFICIAL_TIME_BLOCKS,
  parseLocalIsoDate,
  SPANISH_MONTHS,
  toLocalIsoDate,
} from '../../utils/dateBlocks';
import { resolveModalityFromContext } from '../../data/carelinkParams';
import { CareLinkStep7Card } from './CareLinkGuideComponents';
import { QaProbingBar } from './QaProbingBar';
import { StepCheckId } from '../../utils/stepCheckGuard';

export interface HoldTimerState {
  active: boolean;
  elapsedSec: number;
  justResumed: boolean;
}

type MicroStepId = 1 | 2 | 3 | 4;

interface FastSchedulePickerProps {
  lang: Lang;
  scriptLang: Lang;
  nodeId: string;
  call: LiveCallState;
  members: LiveCallState[];
  mobileTeleprompterClass: string;
  mobileInstructionClass: string;
  isScriptCustomized: boolean;
  holdState: HoldTimerState;
  onStartHold: () => void;
  onResumeHold: () => void;
  onResetHold: () => void;
  onDismissHoldResume: () => void;
  onSelectPreferredTimeOfDay: (pref: PreferredTimeOfDay) => void;
  onUpdateCall: (patch: Partial<LiveCallState>) => void;
  onJumpNode: (nodeId: string) => void;
  onAddHouseholdMember: () => void;
  onOpenCareLinkGuide: () => void;
  missingCheckIds?: Set<StepCheckId>;
  guardPromptTick?: number;
}

export function formatHoldDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getPreferredTimeLabel(
  pref: PreferredTimeOfDay,
  lang: Lang
): string {
  if (pref === 'morning') {
    return lang === 'es' ? 'Mañana (8–12)' : 'Morning (8–12)';
  }
  if (pref === 'afternoon') {
    return lang === 'es' ? 'Tarde (12–4)' : 'Afternoon (12–4)';
  }
  if (pref === 'evening') {
    return lang === 'es' ? 'Noche (4–8)' : 'Evening (4–8)';
  }
  if (pref === 'any') {
    return lang === 'es' ? 'Cualquiera' : 'Either / Any';
  }
  return '';
}

function getInitialMicroStep(nodeId: string, call: LiveCallState): MicroStepId {
  if (nodeId === 'n7-slot-taken') return 2;
  if (call.confirmedDate.trim() || call.confirmedTime.trim()) return 4;
  if (
    call.preferredTimeOfDay !== '' ||
    call.slotOption1.trim() ||
    call.slotOption2.trim()
  ) {
    return 2;
  }
  return 1;
}

export function FastSchedulePicker({
  lang,
  scriptLang,
  nodeId,
  call,
  members,
  mobileTeleprompterClass,
  mobileInstructionClass,
  isScriptCustomized,
  holdState,
  onStartHold,
  onResumeHold,
  onResetHold,
  onDismissHoldResume,
  onSelectPreferredTimeOfDay,
  onUpdateCall,
  onJumpNode,
  onAddHouseholdMember,
  onOpenCareLinkGuide,
  missingCheckIds,
  guardPromptTick = 0,
}: FastSchedulePickerProps) {
  const [microStep, setMicroStep] = useState<MicroStepId>(() =>
    getInitialMicroStep(nodeId, call)
  );
  const [activeSlot, setActiveSlot] = useState<'slot1' | 'slot2'>(() =>
    call.slotOption1.trim() && !call.slotOption2.trim() ? 'slot2' : 'slot1'
  );
  const [neitherWorksOpen, setNeitherWorksOpen] = useState(false);
  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<{
    year: number;
    month: number;
  }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [autoAdvanceMsg, setAutoAdvanceMsg] = useState(false);

  const isVirtual =
    nodeId === 'n7-schedule-virtual' ||
    (nodeId === 'n7-slot-taken' && call.visitType === 'Virtual (Video)');
  const isDelivery = nodeId === 'n7-schedule-delivery';
  const isInHome = nodeId === 'n7-schedule-inhome';
  const isSlotTaken = nodeId === 'n7-slot-taken';

  // Re-initialize micro-step cleanly when switching calls or entering a different Step 7 variant
  useEffect(() => {
    setMicroStep(getInitialMicroStep(nodeId, call));
    setNeitherWorksOpen(false);
    setSlotModalOpen(false);
    setCalendarOpen(false);
    setAutoAdvanceMsg(false);
    setActiveSlot(
      call.slotOption1.trim() && !call.slotOption2.trim() ? 'slot2' : 'slot1'
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [call.id, nodeId]);

  // If the agent tries to leave Step 7 while Micro-Step 4 checks are still unmarked, reveal Micro-Step 4 immediately
  useEffect(() => {
    if (!guardPromptTick || !missingCheckIds) return;
    if (
      missingCheckIds.has('contact-email') ||
      missingCheckIds.has('contact-phone') ||
      missingCheckIds.has('pets') ||
      missingCheckIds.has('parking')
    ) {
      setMicroStep(4);
    }
  }, [guardPromptTick, missingCheckIds]);

  const primaryMethod: 'Text' | 'Email' =
    call.linkMethod === 'Email' ? 'Email' : 'Text';

  const upcomingDays = useMemo(
    () => generateUpcomingDays(14, call.includeWeekends, scriptLang),
    [call.includeWeekends, scriptLang]
  );

  const slot1HasData = Boolean(call.slotOption1.trim());
  const slot2HasData = Boolean(call.slotOption2.trim());
  const anySlotHasData = slot1HasData || slot2HasData;
  const bothSlotsFilled = slot1HasData && slot2HasData;
  const confirmedHasData = Boolean(
    call.confirmedDate.trim() || call.confirmedTime.trim()
  );
  const contactHasData = isVirtual
    ? Boolean(
        call.linkMethod &&
          (call.linkMethod === 'Email'
            ? call.contactEmailConfirmed && call.contactPhoneConfirmed
            : call.contactPhoneConfirmed)
      )
    : Boolean(call.contactPhoneConfirmed);

  const activeMeta: SlotSelectionMeta =
    activeSlot === 'slot1' ? call.slot1Meta : call.slot2Meta;
  const otherSlotDateIso =
    activeSlot === 'slot1' ? call.slot2Meta.dateIso : call.slot1Meta.dateIso;
  const activeSlotText =
    activeSlot === 'slot1' ? call.slotOption1 : call.slotOption2;

  const todayIso = toLocalIsoDate(new Date());

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(
      calendarMonth.year,
      calendarMonth.month,
      1
    ).getDay();
    const daysInMonth = new Date(
      calendarMonth.year,
      calendarMonth.month + 1,
      0
    ).getDate();

    const cells: Array<
      | null
      | {
          day: number;
          iso: string;
          isPast: boolean;
          isToday: boolean;
          isWeekend: boolean;
        }
    > = [];

    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dt = new Date(calendarMonth.year, calendarMonth.month, day);
      const iso = toLocalIsoDate(dt);
      const dow = dt.getDay();
      cells.push({
        day,
        iso,
        isPast: iso < todayIso,
        isToday: iso === todayIso,
        isWeekend: dow === 0 || dow === 6,
      });
    }
    return cells;
  }, [calendarMonth.year, calendarMonth.month, todayIso]);

  const calendarMonthLabel =
    lang === 'es'
      ? `${SPANISH_MONTHS[calendarMonth.month].full} ${calendarMonth.year}`
      : `${ENGLISH_MONTHS[calendarMonth.month].full} ${calendarMonth.year}`;

  const handleToggleCalendar = () => {
    setCalendarOpen((prev) => {
      const next = !prev;
      if (next) {
        const parsed = activeMeta.dateIso
          ? parseLocalIsoDate(activeMeta.dateIso)
          : null;
        const base = parsed ?? new Date();
        setCalendarMonth({ year: base.getFullYear(), month: base.getMonth() });
      }
      return next;
    });
  };

  const handleShiftCalendarMonth = (delta: number) => {
    setCalendarMonth((prev) => {
      const shifted = new Date(prev.year, prev.month + delta, 1);
      return { year: shifted.getFullYear(), month: shifted.getMonth() };
    });
  };

  const handleJumpCalendarToday = () => {
    const now = new Date();
    setCalendarMonth({ year: now.getFullYear(), month: now.getMonth() });
  };

  const preferredLabel = getPreferredTimeLabel(call.preferredTimeOfDay, lang);

  const commitSlotMeta = (
    which: 'slot1' | 'slot2',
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

    const patch: Partial<LiveCallState> =
      which === 'slot1'
        ? { slot1Meta: nextMeta, slotOption1: combinedSlot }
        : { slot2Meta: nextMeta, slotOption2: combinedSlot };

    if (call.confirmedSlotChoice === which) {
      patch.confirmedMeta = { ...nextMeta };
      patch.confirmedDate = formattedDate;
      patch.confirmedTime = formattedWindow;
      if (!combinedSlot) {
        patch.confirmedSlotChoice = '';
      }
    }

    onUpdateCall(patch);
  };

  const handleManualSlotInput = (which: 'slot1' | 'slot2', value: string) => {
    const patch: Partial<LiveCallState> =
      which === 'slot1'
        ? {
            slotOption1: value,
            slot1Meta: { dateIso: '', block: '', customTime: '' },
          }
        : {
            slotOption2: value,
            slot2Meta: { dateIso: '', block: '', customTime: '' },
          };

    if (call.confirmedSlotChoice === which) {
      patch.confirmedDate = value.trim();
      patch.confirmedTime = '';
      patch.confirmedMeta = { dateIso: '', block: '', customTime: '' };
      if (!value.trim()) {
        patch.confirmedSlotChoice = '';
      }
    }

    onUpdateCall(patch);
  };

  const maybeAutoAdvanceToSlot2 = (nextMeta: SlotSelectionMeta) => {
    if (
      slotModalOpen &&
      activeSlot === 'slot1' &&
      !slot2HasData &&
      Boolean(nextMeta.dateIso) &&
      Boolean(nextMeta.block && nextMeta.block !== 'custom')
    ) {
      setActiveSlot('slot2');
      setAutoAdvanceMsg(true);
    }
  };

  const handleSelectDateIso = (iso: string) => {
    const defaultBlock: TimeBlockId =
      activeMeta.block ||
      (call.preferredTimeOfDay === 'morning' ||
      call.preferredTimeOfDay === 'afternoon' ||
      call.preferredTimeOfDay === 'evening'
        ? call.preferredTimeOfDay
        : '');
    const nextMeta: SlotSelectionMeta = {
      ...activeMeta,
      dateIso: iso,
      block: defaultBlock,
    };
    commitSlotMeta(activeSlot, nextMeta);
    maybeAutoAdvanceToSlot2(nextMeta);
  };

  const handleSelectBlock = (blockId: TimeBlockId) => {
    const nextMeta: SlotSelectionMeta = { ...activeMeta, block: blockId };
    commitSlotMeta(activeSlot, nextMeta);
    maybeAutoAdvanceToSlot2(nextMeta);
  };

  const handleCustomTimeChange = (text: string) => {
    commitSlotMeta(activeSlot, {
      ...activeMeta,
      block: 'custom',
      customTime: text,
    });
  };

  const handleClearActiveSlot = () => {
    commitSlotMeta(activeSlot, { dateIso: '', block: '', customTime: '' });
  };

  const handlePickPreferenceAndAdvance = (pref: PreferredTimeOfDay) => {
    onSelectPreferredTimeOfDay(pref);
    setActiveSlot(slot1HasData && !slot2HasData ? 'slot2' : 'slot1');
    setMicroStep(2);
  };

  const handleOpenSlotModal = (which: 'slot1' | 'slot2') => {
    setActiveSlot(which);
    setAutoAdvanceMsg(false);
    setSlotModalOpen(true);
  };

  const handleResumeAndOffer = () => {
    setSlotModalOpen(false);
    setAutoAdvanceMsg(false);
    if (holdState.active) {
      onResumeHold();
    }
    setNeitherWorksOpen(false);
    setMicroStep(3);
  };

  const handleConfirmSlotAndAdvance = (which: 'slot1' | 'slot2') => {
    const sourceMeta = which === 'slot1' ? call.slot1Meta : call.slot2Meta;
    const sourceText = (
      which === 'slot1' ? call.slotOption1 : call.slotOption2
    ).trim();

    if (!sourceText) {
      setActiveSlot(which);
      setMicroStep(2);
      setSlotModalOpen(true);
      return;
    }

    if (sourceMeta.dateIso || sourceMeta.block) {
      onUpdateCall({
        confirmedSlotChoice: which,
        confirmedMeta: { ...sourceMeta },
        confirmedDate: sourceMeta.dateIso
          ? formatIsoToScriptDate(sourceMeta.dateIso, scriptLang)
          : sourceText,
        confirmedTime: getBlockWindowText(
          sourceMeta.block,
          sourceMeta.customTime,
          scriptLang
        ),
      });
    } else {
      onUpdateCall({
        confirmedSlotChoice: which,
        confirmedMeta: { dateIso: '', block: '', customTime: '' },
        confirmedDate: sourceText,
        confirmedTime: '',
      });
    }

    if (holdState.justResumed) {
      onDismissHoldResume();
    }
    setNeitherWorksOpen(false);
    setMicroStep(4);
  };

  const handleResetOptionsAndSearchAgain = () => {
    const prefillBlock: TimeBlockId =
      call.preferredTimeOfDay === 'morning' ||
      call.preferredTimeOfDay === 'afternoon' ||
      call.preferredTimeOfDay === 'evening'
        ? call.preferredTimeOfDay
        : '';

    const patch: Partial<LiveCallState> = {
      slotOption1: '',
      slotOption2: '',
      slot1Meta: { dateIso: '', block: prefillBlock, customTime: '' },
      slot2Meta: { dateIso: '', block: prefillBlock, customTime: '' },
    };
    if (
      call.confirmedSlotChoice === 'slot1' ||
      call.confirmedSlotChoice === 'slot2'
    ) {
      patch.confirmedSlotChoice = '';
      patch.confirmedDate = '';
      patch.confirmedTime = '';
      patch.confirmedMeta = { dateIso: '', block: '', customTime: '' };
    }
    onUpdateCall(patch);
    setNeitherWorksOpen(false);
    setActiveSlot('slot1');
    setMicroStep(2);
  };

  const handleSelectLinkMethod = (method: 'Text' | 'Email') => {
    onUpdateCall({
      linkMethod: method,
    });
  };

  const holdTone =
    holdState.elapsedSec >= 120
      ? 'danger'
      : holdState.elapsedSec >= 90
        ? 'warn'
        : 'calm';

  const holdAskCue =
    scriptLang === 'es'
      ? '“¿Me permite ponerle un momento en espera mientras reviso los próximos horarios disponibles?”'
      : '“May I place you on a brief hold for a moment while I check the next available times?”';

  const holdReturnCue =
    scriptLang === 'es'
      ? '“¡Gracias por esperar!”'
      : '“Thank you for holding!”';

  const confirmedSummaryText = [call.confirmedDate, call.confirmedTime]
    .filter(Boolean)
    .join(', ');

  const tabs: Array<{
    id: MicroStepId;
    shortEs: string;
    shortEn: string;
    done: boolean;
  }> = [
    {
      id: 1,
      shortEs: '1. Horario',
      shortEn: '1. Pref',
      done: call.preferredTimeOfDay !== '',
    },
    {
      id: 2,
      shortEs: '2. Hold y citas',
      shortEn: '2. Hold & Slots',
      done: bothSlotsFilled || confirmedHasData,
    },
    {
      id: 3,
      shortEs: '3. Ofrecer',
      shortEn: '3. Offer',
      done: confirmedHasData,
    },
    {
      id: 4,
      shortEs: isVirtual ? '4. Enlace' : '4. Contacto',
      shortEn: isVirtual ? '4. Link' : '4. Contact',
      done: contactHasData,
    },
  ];

  const memberDisplay = call.memberName.trim();

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-2.5 lg:block lg:space-y-4">
      {/* 4-STEP CLICKABLE GUIDED TAB BAR */}
      <div className="grid w-full min-w-0 shrink-0 grid-cols-4 gap-1 rounded-xl border border-[#212E29] bg-[#0B0F0E] p-1">
        {tabs.map((tab) => {
          const isActive = microStep === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMicroStep(tab.id)}
              className={`flex min-h-[38px] min-w-0 items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors lg:min-h-[40px] lg:text-xs ${
                isActive
                  ? 'bg-[#152B23] text-[#34D399]'
                  : tab.done
                    ? 'text-[#D1DDD8] hover:bg-[#111816]'
                    : 'text-[#7D928A] hover:text-[#D1DDD8]'
              }`}
            >
              {tab.done && (
                <Check className="h-3 w-3 shrink-0 text-[#34D399]" />
              )}
              <span className="truncate">
                {lang === 'es' ? tab.shortEs : tab.shortEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* STICKY TOP FLOATING HOLD BAR (Always visible above scrollable content whenever Hold is active) */}
      {holdState.active && (
        <div
          className={`flex min-h-[46px] w-full min-w-0 shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs shadow-lg backdrop-blur-md lg:sticky lg:top-2 lg:z-30 ${
            holdTone === 'danger'
              ? 'border-red-500/70 bg-[#231214]/95 text-[#FCA5A5]'
              : holdTone === 'warn'
                ? 'border-amber-500/70 bg-[#21190B]/95 text-[#FBBF24]'
                : 'border-[#10B981]/65 bg-[#0D2119]/95 text-[#ECFDF5]'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" />
            <span className="truncate font-semibold">
              {holdTone === 'danger'
                ? lang === 'es'
                  ? 'HOLD · Retoma ya'
                  : 'HOLD · Return now'
                : holdTone === 'warn'
                  ? lang === 'es'
                    ? 'HOLD · Avisa'
                    : 'HOLD · Check in'
                  : lang === 'es'
                    ? 'HOLD activo'
                    : 'On Hold'}
            </span>
            <span className="font-mono text-sm font-bold tabular-nums">
              {formatHoldDuration(holdState.elapsedSec)}
            </span>
            <span
              className={`hidden font-mono text-[11px] font-semibold tabular-nums sm:inline ${
                bothSlotsFilled ? 'text-[#34D399]' : 'text-[#8FA49C]'
              }`}
            >
              · {(slot1HasData ? 1 : 0) + (slot2HasData ? 1 : 0)}/2
            </span>
          </div>

          <button
            type="button"
            onClick={handleResumeAndOffer}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-[#10B981] px-3 text-xs font-semibold text-[#051B14] whitespace-nowrap transition-colors hover:bg-[#34D399]"
          >
            <Play className="h-3.5 w-3.5 shrink-0" />
            <span>
              {lang === 'es' ? 'Retomar y leer →' : 'Resume & read →'}
            </span>
          </button>
        </div>
      )}

      {/* ACTIVE MICRO-STEP CONTENT (Scrollable on mobile, natural flow on desktop) */}
      <div className="cockpit-scroll min-h-0 w-full min-w-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden pr-0.5 lg:overflow-visible lg:space-y-4">
        {/* ================= MICRO-STEP 1: MORNING / AFTERNOON / EITHER ================= */}
        {microStep === 1 && (
          <div className="space-y-3">
            {!isScriptCustomized && (
              <div
                className={`w-full min-w-0 rounded-xl border border-[#212E29] bg-[#111816] px-4 py-4 text-[#F3F7F5] lg:px-7 lg:py-6 ${mobileTeleprompterClass} lg:text-[21px] lg:leading-[1.68]`}
              >
                <p>
                  {scriptLang === 'es'
                    ? 'Puedo consultar los próximos horarios disponibles para usted. ¿Cuándo suele ser más fácil para usted: por la mañana o por la tarde?'
                    : 'I can check the next available times for you. Which is usually easier for you: morning or afternoon?'}
                </p>
                <p
                  className={`mt-2 italic text-[#7CC7A8] lg:text-[15px] ${mobileInstructionClass}`}
                >
                  {scriptLang === 'es'
                    ? 'Marca la respuesta del miembro abajo para pasar al Hold y buscar 2 citas específicas.'
                    : 'Select the member’s answer below to go to Brief Hold and pick 2 specific appointments.'}
                </p>
              </div>
            )}

            <div className="rounded-xl border border-[#212E29] bg-[#0F1513] p-3.5 space-y-2.5 lg:p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#E2ECE7]">
                  {lang === 'es'
                    ? '¿Qué respondió el miembro?'
                    : 'What did the member answer?'}
                </span>
                <button
                  type="button"
                  onClick={() => handlePickPreferenceAndAdvance('evening')}
                  className={`inline-flex min-h-[30px] items-center rounded-md border px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    call.preferredTimeOfDay === 'evening'
                      ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                      : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  {lang === 'es' ? 'Noche (4–8)' : 'Evening (4–8)'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => handlePickPreferenceAndAdvance('morning')}
                  className={`flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    call.preferredTimeOfDay === 'morning'
                      ? 'border-[#10B981] bg-[#132921] text-[#ECFDF5]'
                      : 'border-[#24332D] bg-[#0B0F0E] text-[#E2ECE7] hover:border-[#10B981]/60'
                  }`}
                >
                  <Sun className="h-4 w-4 shrink-0 text-[#34D399]" />
                  <div>
                    <span className="block text-sm font-semibold leading-tight">
                      {lang === 'es' ? 'Mañana' : 'Morning'}
                    </span>
                    <span className="block font-mono text-[11px] text-[#8FA49C] tabular-nums">
                      8 AM – 12 PM
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePickPreferenceAndAdvance('afternoon')}
                  className={`flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    call.preferredTimeOfDay === 'afternoon'
                      ? 'border-[#10B981] bg-[#132921] text-[#ECFDF5]'
                      : 'border-[#24332D] bg-[#0B0F0E] text-[#E2ECE7] hover:border-[#10B981]/60'
                  }`}
                >
                  <Sunset className="h-4 w-4 shrink-0 text-[#34D399]" />
                  <div>
                    <span className="block text-sm font-semibold leading-tight">
                      {lang === 'es' ? 'Tarde' : 'Afternoon'}
                    </span>
                    <span className="block font-mono text-[11px] text-[#8FA49C] tabular-nums">
                      12 – 4 PM
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePickPreferenceAndAdvance('any')}
                  className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    call.preferredTimeOfDay === 'any'
                      ? 'border-[#10B981] bg-[#132921] text-[#ECFDF5]'
                      : 'border-[#24332D] bg-[#0B0F0E] text-[#E2ECE7] hover:border-[#10B981]/60'
                  }`}
                >
                  <Clock className="h-4 w-4 shrink-0 text-[#7CC7A8]" />
                  <div>
                    <span className="block text-sm font-semibold leading-tight">
                      {lang === 'es' ? 'Cualquiera' : 'Either / Any'}
                    </span>
                    <span className="block text-[11px] text-[#8FA49C]">
                      {lang === 'es' ? 'Sin preferencia' : 'No preference'}
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= MICRO-STEP 2: MANUAL HOLD + ENTER 2 OPTIONS ("I HAVE" HIDDEN) ================= */}
        {microStep === 2 && (
          <div className="space-y-3 text-xs">
            {/* If Slot Taken emergency flow, show official apology line right here */}
            {isSlotTaken && !isScriptCustomized && (
              <div
                className={`w-full min-w-0 rounded-xl border border-amber-500/45 bg-[#21190B] px-3.5 py-3 text-[#FEF3C7] lg:px-5 lg:py-4 ${mobileTeleprompterClass} lg:text-[17px] lg:leading-relaxed`}
              >
                {scriptLang === 'es' ? (
                  <>
                    Le pido mil disculpas,{' '}
                    <span
                      className={
                        memberDisplay
                          ? 'font-semibold text-[#34D399]'
                          : 'font-semibold text-[#E879F9]'
                      }
                    >
                      {memberDisplay || '<Preferred Name>'}
                    </span>
                    . Como nuestro calendario se actualiza en tiempo real para
                    todo el equipo, otro representante acaba de tomar ese
                    horario exacto hace unos segundos.
                  </>
                ) : (
                  <>
                    I am so sorry,{' '}
                    <span
                      className={
                        memberDisplay
                          ? 'font-semibold text-[#34D399]'
                          : 'font-semibold text-[#E879F9]'
                      }
                    >
                      {memberDisplay || '<Preferred Name>'}
                    </span>
                    . Because our calendar updates live across the team, another
                    representative just claimed that exact slot a moment ago.
                  </>
                )}
              </div>
            )}

            {/* Quiet preference summary line */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8FA49C]">
              <span>
                {preferredLabel ? (
                  <>
                    {lang === 'es' ? 'Preferencia: ' : 'Preference: '}
                    <strong className="font-semibold text-[#34D399]">
                      {preferredLabel}
                    </strong>
                    {' · '}
                  </>
                ) : null}
                {lang === 'es'
                  ? 'Busca e ingresa 2 horarios; la frase para leer aparecerá al retomar.'
                  : 'Find & enter 2 slots; the offer line will appear when you resume.'}
              </span>
              <button
                type="button"
                onClick={() => setMicroStep(1)}
                className="shrink-0 font-semibold text-[#7CC7A8] hover:text-[#34D399] hover:underline"
              >
                {lang === 'es' ? 'Cambiar preferencia' : 'Change preference'}
              </button>
            </div>

            {/* PRE-HOLD PERMISSION CARD (Collapses automatically once Hold is active because sticky top Hold bar takes over) */}
            {!holdState.active && (
              <div className="w-full min-w-0 space-y-2 rounded-xl border border-[#212E29] bg-[#111816] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#F3F7F5]">
                        {lang === 'es'
                          ? 'Pide permiso para poner en espera'
                          : 'Ask permission for a brief hold'}
                      </span>
                      {holdState.elapsedSec > 0 && (
                        <span className="font-mono text-xs font-bold text-[#9CAFA7] tabular-nums">
                          {formatHoldDuration(holdState.elapsedSec)}
                        </span>
                      )}
                    </div>
                    <p className="break-words text-[12px] italic leading-snug text-[#9FD6BF]">
                      {holdAskCue}
                    </p>
                  </div>

                  {holdState.elapsedSec > 0 && (
                    <button
                      type="button"
                      onClick={onResetHold}
                      aria-label={
                        lang === 'es' ? 'Reiniciar cronómetro' : 'Reset timer'
                      }
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2 text-[11px] font-medium text-[#8FA49C] hover:text-[#F3F7F5]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{lang === 'es' ? 'Reiniciar' : 'Reset'}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onStartHold}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#10B981]/60 bg-[#132921] px-4 text-sm font-semibold text-[#34D399] transition-colors hover:bg-[#19352B]"
                >
                  <Pause className="h-4 w-4" />
                  <span>
                    {holdState.elapsedSec > 0
                      ? lang === 'es'
                        ? 'Continuar Hold (barra flotante)'
                        : 'Continue Hold Timer'
                      : lang === 'es'
                        ? 'Iniciar Hold (cronómetro flotante)'
                        : 'Start Brief Hold Timer'}
                  </span>
                </button>
              </div>
            )}

            {/* IMMEDIATE ZERO-SCROLL OPTION 1 & OPTION 2 TILES (Tap opens floating modal with auto-advance 1 -> 2) */}
            <div className="rounded-xl border border-[#212E29] bg-[#0F1513] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#D1DDD8]">
                  {lang === 'es'
                    ? 'Toca para elegir Opción 1 y Opción 2'
                    : 'Tap to pick Option 1 & Option 2'}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#34D399] tabular-nums">
                  {(slot1HasData ? 1 : 0) + (slot2HasData ? 1 : 0)}/2
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    {
                      id: 'slot1' as const,
                      title: lang === 'es' ? 'Opción 1' : 'Option 1',
                      value: call.slotOption1.trim(),
                    },
                    {
                      id: 'slot2' as const,
                      title: lang === 'es' ? 'Opción 2' : 'Option 2',
                      value: call.slotOption2.trim(),
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleOpenSlotModal(opt.id)}
                    className={`flex min-h-[68px] min-w-0 flex-col justify-between rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      opt.value
                        ? 'border-[#10B981]/65 bg-[#12261F] hover:border-[#10B981]'
                        : 'border-[#24332D] bg-[#0B0F0E] hover:border-[#10B981]/50'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1.5">
                      <span className="text-[11px] font-semibold text-[#E2ECE7]">
                        {opt.title}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold ${
                          opt.value ? 'text-[#34D399]' : 'text-[#7CC7A8]'
                        }`}
                      >
                        {opt.value ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Calendar className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </div>
                    <span
                      className={`mt-1 line-clamp-2 w-full font-mono text-[11px] leading-snug tabular-nums ${
                        opt.value
                          ? 'font-semibold text-[#ECFDF5]'
                          : 'text-[#6E857C]'
                      }`}
                    >
                      {opt.value ||
                        (lang === 'es'
                          ? 'Tocar para elegir...'
                          : 'Tap to pick...')}
                    </span>
                  </button>
                ))}
              </div>

              {!holdState.active && (
                <button
                  type="button"
                  onClick={handleResumeAndOffer}
                  className={`flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors ${
                    anySlotHasData
                      ? 'bg-[#10B981] text-[#051B14] hover:bg-[#34D399]'
                      : 'border border-[#24332D] bg-[#141D1A] text-[#D1DDD8] hover:border-[#10B981]/50'
                  }`}
                >
                  <span>
                    {bothSlotsFilled
                      ? lang === 'es'
                        ? 'Listo, leer las 2 opciones'
                        : 'Ready, read both options'
                      : lang === 'es'
                        ? 'Pasar a leer opciones'
                        : 'Go to offer script'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* AUTOMATIC CONTEXTUAL CARELINK / MATRIX / HEALTHTAP SEARCH CARD */}
            <CareLinkStep7Card
              lang={lang}
              memberState={call.memberState}
              visitType={call.visitType}
              nodeId={nodeId}
              onSelectState={(memberState) => onUpdateCall({ memberState })}
              onOpenFullGuide={onOpenCareLinkGuide}
            />
          </div>
        )}

        {/* ================= MICRO-STEP 3: OFFER 2 SLOTS VERBATIM + CONFIRM ================= */}
        {microStep === 3 && (
          <div className="space-y-3">
            {!isScriptCustomized && (
              <div
                className={`w-full min-w-0 rounded-xl border border-[#212E29] bg-[#111816] px-4 py-4 text-[#F3F7F5] lg:px-7 lg:py-6 ${mobileTeleprompterClass} lg:text-[21px] lg:leading-[1.68]`}
              >
                {holdState.justResumed && (
                  <p className="mb-2 border-b border-[#212E29] pb-2 font-sans text-xs italic text-[#7CC7A8] lg:mb-3 lg:text-sm">
                    {holdReturnCue}
                  </p>
                )}

                <p className="break-words">
                  {isSlotTaken && (
                    <span>
                      {scriptLang === 'es'
                        ? 'Apartemos de inmediato el espacio más cercano para no perderlo. '
                        : 'Let’s grab the next closest spot right away so we lock it in for you. '}
                    </span>
                  )}
                  <span>{scriptLang === 'es' ? 'Tengo ' : 'I have '}</span>
                  <span
                    className={
                      slot1HasData
                        ? 'font-semibold text-[#34D399] underline decoration-[#10B981]/50 underline-offset-4'
                        : 'font-semibold text-[#E879F9]'
                    }
                  >
                    {call.slotOption1.trim() || '<Day, Date, Time Window>'}
                  </span>
                  <span>{scriptLang === 'es' ? ' o ' : ' or '}</span>
                  <span
                    className={
                      slot2HasData
                        ? 'font-semibold text-[#34D399] underline decoration-[#10B981]/50 underline-offset-4'
                        : 'font-semibold text-[#E879F9]'
                    }
                  >
                    {call.slotOption2.trim() || '<Day, Date, Time Window>'}
                  </span>
                  <span>
                    {scriptLang === 'es'
                      ? '. ¿Cuál funciona mejor para usted?'
                      : '. Which works better for you?'}
                  </span>
                </p>

                {isDelivery && (
                  <p className="mt-3 border-t border-[#212E29] pt-3 text-[15px] leading-relaxed text-[#D8E5DF] lg:text-[18px]">
                    {scriptLang === 'es'
                      ? 'Un miembro de nuestro equipo le llevará una tableta y le ayudará a conectarse. El proveedor de atención se unirá a la visita por video.'
                      : 'A member of our team will bring a tablet and help you connect. The care provider will join the visit by video.'}
                  </p>
                )}
              </div>
            )}

            {/* DIRECT CONFIRM BUTTONS FOR OPTION 1 & OPTION 2 */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(
                [
                  {
                    id: 'slot1' as const,
                    label: lang === 'es' ? 'Confirmar Opción 1' : 'Confirm Option 1',
                    value: call.slotOption1.trim(),
                  },
                  {
                    id: 'slot2' as const,
                    label: lang === 'es' ? 'Confirmar Opción 2' : 'Confirm Option 2',
                    value: call.slotOption2.trim(),
                  },
                ] as const
              ).map((opt) => {
                const isConfirmed =
                  call.confirmedSlotChoice === opt.id && Boolean(opt.value);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleConfirmSlotAndAdvance(opt.id)}
                    className={`flex min-h-[60px] w-full min-w-0 flex-col justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      isConfirmed
                        ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                        : opt.value
                          ? 'border-[#10B981]/55 bg-[#12261F] text-[#ECFDF5] hover:bg-[#173329]'
                          : 'border-[#24332D] bg-[#0F1513] text-[#8FA49C] hover:border-[#10B981]/40'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {isConfirmed
                          ? lang === 'es'
                            ? `${opt.label} ✓`
                            : `${opt.label} ✓`
                          : opt.value
                            ? opt.label
                            : lang === 'es'
                              ? `Ingresar ${opt.id === 'slot1' ? 'Opción 1' : 'Opción 2'}`
                              : `Set ${opt.id === 'slot1' ? 'Option 1' : 'Option 2'}`}
                      </span>
                    </span>
                    <span
                      className={`mt-1 block w-full truncate font-mono text-xs tabular-nums ${
                        isConfirmed
                          ? 'font-semibold text-[#051B14]/90'
                          : opt.value
                            ? 'text-[#34D399]'
                            : 'text-[#5B7068]'
                      }`}
                    >
                      {opt.value ||
                        (lang === 'es'
                          ? 'Toca para llenar este horario'
                          : 'Tap to fill this slot')}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* SECONDARY ROW: NEITHER WORKS + BACK TO EDIT */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => setMicroStep(2)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#24332D] bg-[#0F1513] px-3 font-medium text-[#D1DDD8] hover:border-[#10B981]/40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>
                  {lang === 'es' ? 'Editar horarios / Hold' : 'Edit slots / Hold'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setNeitherWorksOpen((prev) => !prev)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 font-semibold transition-colors ${
                  neitherWorksOpen
                    ? 'border-amber-500/50 bg-[#21190B] text-[#FBBF24]'
                    : 'border-[#24332D] bg-[#0F1513] text-[#FCA5A5] hover:border-red-500/40'
                }`}
              >
                <span>
                  {lang === 'es' ? 'Ninguna funciona' : 'Neither works'}
                </span>
              </button>
            </div>

            {/* OFFICIAL [NEITHER WORKS] RECOVERY LINE + 1-TAP RESET */}
            {neitherWorksOpen && (
              <div className="space-y-2.5 rounded-xl border border-amber-500/45 bg-[#21190B] p-3.5 text-xs">
                <p className="text-sm leading-relaxed text-[#FEF3C7]">
                  <span className="font-semibold text-[#FCA5A5]">
                    {scriptLang === 'es'
                      ? '[Ninguna funciona.] '
                      : '[Neither works] '}
                  </span>
                  {scriptLang === 'es'
                    ? 'Ningún problema. ¿Qué día de la semana suele funcionar mejor?'
                    : 'No problem. What day of the week usually works best?'}
                </p>
                <button
                  type="button"
                  onClick={handleResetOptionsAndSearchAgain}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#FBBF24] px-3.5 text-xs font-semibold text-[#1A1305] hover:bg-[#FCD34D]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'es'
                      ? 'Limpiar y buscar 2 nuevas opciones'
                      : 'Clear & pick 2 new options'}
                  </span>
                </button>
              </div>
            )}
            {/* Time Blocks Rule Only (while offering the 2 slots) */}
            <QaProbingBar
              lang={lang}
              scriptLang={scriptLang}
              nodeId={nodeId}
              call={call}
              members={members}
              mode="blocks-only"
              onUpdateCall={onUpdateCall}
              onJumpNode={onJumpNode}
              onAddHouseholdMember={onAddHouseholdMember}
            />
          </div>
        )}

        {/* ================= MICRO-STEP 4: LINK METHOD & CONTACT CONFIRMATION ================= */}
        {microStep === 4 && (
          <div className="space-y-3 text-xs">
            {/* Compact Confirmed Appointment Summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#10B981]/45 bg-[#10201A] px-3.5 py-2.5">
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold text-[#7CC7A8]">
                  {lang === 'es' ? 'Cita confirmada' : 'Confirmed appointment'}
                </span>
                <p className="truncate font-mono text-xs font-semibold text-[#ECFDF5] tabular-nums">
                  {confirmedSummaryText ||
                    (lang === 'es'
                      ? 'Sin horario confirmado aún'
                      : 'No slot confirmed yet')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMicroStep(3)}
                className="shrink-0 font-semibold text-[#34D399] hover:underline"
              >
                {lang === 'es' ? 'Cambiar cita' : 'Change slot'}
              </button>
            </div>

            {/* Virtual Official Verbatim Link Script */}
            {isVirtual && !isScriptCustomized && (
              <div
                className={`w-full min-w-0 rounded-xl border border-[#212E29] bg-[#111816] px-4 py-3.5 text-[#F3F7F5] lg:px-6 lg:py-5 ${mobileTeleprompterClass} lg:text-[19px] lg:leading-[1.65]`}
              >
                <p>
                  {scriptLang === 'es'
                    ? 'Le enviaremos un enlace por mensaje de texto o correo electrónico. ¿Cuál preferiría?'
                    : 'We will send you a link by text or email. Which would you prefer?'}
                </p>
                <p className="mt-1.5">
                  {scriptLang === 'es'
                    ? '¿Qué número de teléfono o dirección de correo electrónico debemos utilizar?'
                    : 'What phone number or email address should we use?'}
                </p>
                <p
                  className={`mt-2 italic text-[#7CC7A8] lg:text-[14px] ${mobileInstructionClass}`}
                >
                  {scriptLang === 'es'
                    ? 'Informe al miembro que el equipo de atención puede ayudarlo con los problemas de conexión.'
                    : 'Let the member know the care team can help with connection problems.'}
                </p>
              </div>
            )}

            {/* Non-Virtual Official Context Note (Delivery / In-Home; spoken pets/parking/GA/B2B scripts live directly with their check buttons below) */}
            {!isVirtual && !isScriptCustomized && (isDelivery || isInHome) && (
              <div className="rounded-xl border border-[#212E29] bg-[#111816] px-4 py-3 text-sm leading-relaxed text-[#E2ECE7]">
                {isDelivery ? (
                  <p>
                    {scriptLang === 'es'
                      ? 'Un miembro de nuestro equipo le llevará una tableta y le ayudará a conectarse. El proveedor de atención se unirá a la visita por video.'
                      : 'A member of our team will bring a tablet and help you connect. The care provider will join the visit by video.'}
                  </p>
                ) : (
                  <p className="italic text-[#7CC7A8]">
                    {scriptLang === 'es'
                      ? 'Declaración de consentimiento: solo para visitas virtuales y con Video on Wheels — confirma la dirección, realiza las preguntas QA abajo y pasa directo al Paso 8.'
                      : 'Telehealth Consent applies to Virtual and Video on Wheels ONLY — confirm the address, complete the guided QA questions below, and proceed to Step 8.'}
                  </p>
                )}
              </div>
            )}

            {/* 1-TAP CONTACT / LINK CHECKLIST (NO KEYBOARD TYPING NEEDED) */}
            <div className="rounded-xl border border-[#212E29] bg-[#0F1513] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#E2ECE7]">
                    {isVirtual
                      ? lang === 'es'
                        ? 'Checklist de enlace y contacto'
                        : 'Video link & contact checklist'
                      : lang === 'es'
                        ? 'Checklist de teléfono (llamada previa)'
                        : 'Phone checklist (pre-arrival call)'}
                  </span>
                </div>

                {isVirtual && (
                  <div className="flex rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5">
                    {(['Text', 'Email'] as const).map((method) => {
                      const active = call.linkMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => handleSelectLinkMethod(method)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[#10B981] text-[#051B14]'
                              : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                          }`}
                        >
                          {method === 'Text' ? (
                            <Phone className="h-3.5 w-3.5" />
                          ) : (
                            <Mail className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {method === 'Text'
                              ? lang === 'es'
                                ? 'Texto'
                                : 'Text'
                              : 'Email'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {isVirtual ? (
                <div className="space-y-2">
                  {primaryMethod === 'Email' ? (
                    <>
                      <button
                        type="button"
                        data-step-check-missing={
                          missingCheckIds?.has('contact-email')
                            ? 'true'
                            : undefined
                        }
                        onClick={() =>
                          onUpdateCall({
                            linkMethod: 'Email',
                            contactEmailConfirmed: !call.contactEmailConfirmed,
                          })
                        }
                        className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                          call.contactEmailConfirmed
                            ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                            : missingCheckIds?.has('contact-email')
                              ? 'border-amber-400 bg-[#2A1F0B] text-[#FEF3C7] ring-2 ring-amber-400/80'
                              : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/40'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            call.contactEmailConfirmed
                              ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                              : 'border-[#334840] bg-[#111816] text-transparent'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                        <span className="min-w-0 flex-1 leading-snug">
                          {lang === 'es'
                            ? 'Correo electrónico confirmado en el sistema (para el enlace)'
                            : 'Email address confirmed in computer system (for video link)'}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-step-check-missing={
                          missingCheckIds?.has('contact-phone')
                            ? 'true'
                            : undefined
                        }
                        onClick={() =>
                          onUpdateCall({
                            contactPhoneConfirmed: !call.contactPhoneConfirmed,
                          })
                        }
                        className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                          call.contactPhoneConfirmed
                            ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                            : missingCheckIds?.has('contact-phone')
                              ? 'border-amber-400 bg-[#2A1F0B] text-[#FEF3C7] ring-2 ring-amber-400/80'
                              : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/40'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            call.contactPhoneConfirmed
                              ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                              : 'border-[#334840] bg-[#111816] text-transparent'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                        <span className="min-w-0 flex-1 leading-snug">
                          {lang === 'es'
                            ? 'Teléfono confirmado en el sistema (llamada 15 min antes)'
                            : 'Phone number confirmed in computer system (15-min call)'}
                        </span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      data-step-check-missing={
                        missingCheckIds?.has('contact-phone')
                          ? 'true'
                          : undefined
                      }
                      onClick={() =>
                        onUpdateCall({
                          linkMethod: call.linkMethod || 'Text',
                          contactPhoneConfirmed: !call.contactPhoneConfirmed,
                        })
                      }
                      className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        call.contactPhoneConfirmed
                          ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                          : missingCheckIds?.has('contact-phone')
                            ? 'border-amber-400 bg-[#2A1F0B] text-[#FEF3C7] ring-2 ring-amber-400/80'
                            : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/40'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          call.contactPhoneConfirmed
                            ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                            : 'border-[#334840] bg-[#111816] text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                      <span className="min-w-0 flex-1 leading-snug">
                        {lang === 'es'
                          ? 'Teléfono confirmado en el sistema (enlace por Texto + llamada 15 min antes)'
                          : 'Phone number confirmed in computer system (Text link + 15-min call)'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCall({
                        virtualConnectionHelpMentioned:
                          !call.virtualConnectionHelpMentioned,
                      })
                    }
                    className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      call.virtualConnectionHelpMentioned
                        ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                        : 'border-[#24332D] bg-[#0B0F0E] text-[#B7C7C0] hover:border-[#10B981]/40'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        call.virtualConnectionHelpMentioned
                          ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                          : 'border-[#334840] bg-[#111816] text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1 leading-snug">
                      {lang === 'es'
                        ? 'Avisé que el equipo ayuda si hay problemas de conexión'
                        : 'Mentioned care team can help with connection problems'}
                    </span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  data-step-check-missing={
                    missingCheckIds?.has('contact-phone') ? 'true' : undefined
                  }
                  onClick={() =>
                    onUpdateCall({
                      contactPhoneConfirmed: !call.contactPhoneConfirmed,
                    })
                  }
                  className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    call.contactPhoneConfirmed
                      ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                      : missingCheckIds?.has('contact-phone')
                        ? 'border-amber-400 bg-[#2A1F0B] text-[#FEF3C7] ring-2 ring-amber-400/80'
                        : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/40'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      call.contactPhoneConfirmed
                        ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                        : 'border-[#334840] bg-[#111816] text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                  <span className="min-w-0 flex-1 leading-snug">
                    {lang === 'es'
                      ? 'Teléfono confirmado en el sistema (llamada antes de llegar)'
                      : 'Phone number confirmed in computer system (pre-arrival call)'}
                  </span>
                </button>
              )}
            </div>
            {/* Unified Spoken Nurse-Safety, Parking, GA Weapons, B2B & Virtual Tech Probing Checklist */}
            <QaProbingBar
              lang={lang}
              scriptLang={scriptLang}
              nodeId={nodeId}
              missingCheckIds={missingCheckIds}
              call={call}
              members={members}
              mode="full"
              onUpdateCall={onUpdateCall}
              onJumpNode={onJumpNode}
              onAddHouseholdMember={onAddHouseholdMember}
            />
          </div>
        )}
      </div>

      {/* FLOATING SLOT PICKER MODAL (Option 1 -> Auto-Advance to Option 2) */}
      {slotModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === 'es'
              ? 'Elegir fecha y bloque horario'
              : 'Pick appointment date and time block'
          }
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm lg:items-center lg:p-4"
          onClick={() => setSlotModalOpen(false)}
        >
          <div
            className="w-full max-h-[88dvh] overflow-y-auto rounded-t-2xl border-t border-[#24332D] bg-[#111816] px-4 pb-5 pt-3 shadow-2xl pb-safe lg:max-w-md lg:rounded-2xl lg:border lg:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#2B3E37] lg:hidden" />

            {/* Modal Header: Option 1 / Option 2 Tabs + Close */}
            <div className="flex items-center justify-between gap-2 border-b border-[#212E29] pb-3">
              <div className="grid flex-1 grid-cols-2 gap-1.5 rounded-xl border border-[#212E29] bg-[#0B0F0E] p-1">
                {(
                  [
                    {
                      id: 'slot1' as const,
                      label: lang === 'es' ? 'Opción 1' : 'Option 1',
                      done: slot1HasData,
                    },
                    {
                      id: 'slot2' as const,
                      label: lang === 'es' ? 'Opción 2' : 'Option 2',
                      done: slot2HasData,
                    },
                  ] as const
                ).map((tab) => {
                  const active = activeSlot === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveSlot(tab.id);
                        setAutoAdvanceMsg(false);
                      }}
                      className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#152B23] text-[#34D399]'
                          : tab.done
                            ? 'text-[#D1DDD8] hover:text-[#F3F7F5]'
                            : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                      }`}
                    >
                      {tab.done && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                      )}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSlotModalOpen(false);
                  setCalendarOpen(false);
                }}
                aria-label={lang === 'es' ? 'Cerrar' : 'Close'}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Auto-advance visual cue when Option 1 completes */}
            {autoAdvanceMsg && activeSlot === 'slot2' && (
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[#10B981]/45 bg-[#10221B] px-3 py-1.5 text-[11px] font-medium text-[#34D399]">
                <span className="truncate">
                  {lang === 'es'
                    ? 'Opción 1 guardada ✓ · Ahora elige Opción 2'
                    : 'Option 1 saved ✓ · Now pick Option 2'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSlot('slot1');
                    setAutoAdvanceMsg(false);
                  }}
                  className="shrink-0 font-semibold underline"
                >
                  {lang === 'es' ? 'Editar 1' : 'Edit 1'}
                </button>
              </div>
            )}

            {/* Modal Body: Controls + 14-Day Strip + Blocks + Manual Field */}
            <div className="mt-3 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#D1DDD8]">
                  {activeSlot === 'slot1'
                    ? lang === 'es'
                      ? 'Elige día y bloque para Opción 1'
                      : 'Pick day & block for Option 1'
                    : lang === 'es'
                      ? 'Elige día y bloque para Opción 2'
                      : 'Pick day & block for Option 2'}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCall({ includeWeekends: !call.includeWeekends })
                    }
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                      call.includeWeekends
                        ? 'border-amber-500/50 bg-[#21190B] text-[#FBBF24]'
                        : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    <span>{lang === 'es' ? 'Sáb/Dom' : 'Weekends'}</span>
                    <span>{call.includeWeekends ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleCalendar}
                    aria-expanded={calendarOpen}
                    aria-label={
                      lang === 'es'
                        ? 'Abrir calendario mensual'
                        : 'Open monthly calendar'
                    }
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                      calendarOpen
                        ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                        : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/50'
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#34D399]" />
                    <span>{lang === 'es' ? 'Calendario' : 'Calendar'}</span>
                  </button>

                  {activeSlotText.trim() && (
                    <button
                      type="button"
                      onClick={handleClearActiveSlot}
                      aria-label={
                        lang === 'es' ? 'Limpiar opción' : 'Clear option'
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* In-Person Mon-Fri General Scheduling Rule Warning if Weekends toggled ON */}
              {call.includeWeekends &&
                (() => {
                  const m = resolveModalityFromContext(call.visitType, nodeId);
                  return m === 'in_person' || m === 'vow';
                })() && (
                  <p className="rounded-lg border border-amber-500/45 bg-[#21190B] px-2.5 py-1.5 text-[11px] leading-snug text-[#FEF3C7]">
                    {lang === 'es'
                      ? 'Regla CareLink: citas In-Person son solo Lunes–Viernes (desactiva Sáb/Dom salvo excepción).'
                      : 'CareLink Rule: In-Person appts are Monday–Friday only (turn Weekends OFF unless approved exception).'}
                  </p>
                )}

              {/* Integrated Monthly Visual Calendar OR 14-Day Horizontal Carousel */}
              {calendarOpen ? (
                <div className="rounded-xl border border-[#24332D] bg-[#0B0F0E] p-2.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleShiftCalendarMonth(-1)}
                        aria-label={
                          lang === 'es' ? 'Mes anterior' : 'Previous month'
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#24332D] bg-[#111816] text-[#D1DDD8] transition-colors hover:border-[#10B981]/50 hover:text-[#34D399]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShiftCalendarMonth(1)}
                        aria-label={
                          lang === 'es' ? 'Mes siguiente' : 'Next month'
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#24332D] bg-[#111816] text-[#D1DDD8] transition-colors hover:border-[#10B981]/50 hover:text-[#34D399]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    <span className="text-xs font-bold capitalize tracking-tight text-[#F3F7F5]">
                      {calendarMonthLabel}
                    </span>

                    <button
                      type="button"
                      onClick={handleJumpCalendarToday}
                      className="rounded-md border border-[#24332D] bg-[#111816] px-2 py-1 text-[11px] font-semibold text-[#34D399] transition-colors hover:border-[#10B981]/50 hover:bg-[#132921]"
                    >
                      {lang === 'es' ? 'Hoy' : 'Today'}
                    </button>
                  </div>

                  <div className="mb-1 grid grid-cols-7 gap-1 text-center font-mono text-[10px] font-semibold text-[#6E857C]">
                    {(lang === 'es'
                      ? ['D', 'L', 'M', 'M', 'J', 'V', 'S']
                      : ['S', 'M', 'T', 'W', 'T', 'F', 'S']
                    ).map((wd, idx) => (
                      <div key={idx} className="py-0.5">
                        {wd}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {calendarCells.map((cell, idx) => {
                      if (!cell) {
                        return <div key={`empty-${idx}`} className="h-8" />;
                      }

                      const isSelected = activeMeta.dateIso === cell.iso;
                      const isOtherSlot =
                        !isSelected && otherSlotDateIso === cell.iso;

                      return (
                        <button
                          key={cell.iso}
                          type="button"
                          disabled={cell.isPast}
                          onClick={() => {
                            handleSelectDateIso(cell.iso);
                            setCalendarOpen(false);
                          }}
                          className={`relative flex h-8 w-full items-center justify-center rounded-lg border font-mono text-xs tabular-nums transition-colors ${
                            cell.isPast
                              ? 'cursor-not-allowed border-transparent bg-transparent text-[#3D4E47] opacity-45'
                              : isSelected
                                ? 'border-[#10B981] bg-[#10B981] font-bold text-[#051B14]'
                                : isOtherSlot
                                  ? 'border-[#10B981]/50 bg-[#12261F] font-semibold text-[#34D399] hover:bg-[#173329]'
                                  : cell.isToday
                                    ? 'border-[#10B981]/50 bg-[#111816] font-semibold text-[#34D399] hover:border-[#10B981] hover:bg-[#132921]'
                                    : cell.isWeekend
                                      ? call.includeWeekends
                                        ? 'border-amber-500/30 bg-[#19150D] text-[#E5C98E] hover:border-amber-500/60'
                                        : 'border-transparent bg-[#0E1412] text-[#6E857C] hover:border-[#24332D] hover:text-[#D1DDD8]'
                                      : 'border-transparent bg-[#111816] text-[#E2ECE7] hover:border-[#10B981]/50 hover:bg-[#162822]'
                          }`}
                        >
                          <span>{cell.day}</span>
                          {isOtherSlot && (
                            <span
                              aria-hidden="true"
                              className="absolute bottom-0.5 h-1 w-1 rounded-full bg-[#34D399]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="no-scrollbar flex w-full max-w-full min-w-0 gap-1.5 overflow-x-auto pb-1">
                  {upcomingDays.map((d) => {
                    const isSelected = activeMeta.dateIso === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => handleSelectDateIso(d.iso)}
                        className={`flex min-h-[54px] min-w-[62px] shrink-0 flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition-colors ${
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
                          {d.isToday
                            ? lang === 'es'
                              ? 'Hoy'
                              : 'Today'
                            : d.weekdayShort}
                        </span>
                        <span className="mt-1 font-mono text-xs font-semibold leading-none tabular-nums whitespace-nowrap">
                          {d.monthDayShort}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Time Blocks + Custom Time */}
              <div className="grid grid-cols-4 gap-1.5">
                {OFFICIAL_TIME_BLOCKS.map((blk) => {
                  const isSelected = activeMeta.block === blk.id;
                  return (
                    <button
                      key={blk.id}
                      type="button"
                      onClick={() => handleSelectBlock(blk.id)}
                      className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-1 py-1 text-center transition-colors ${
                        isSelected
                          ? 'border-[#10B981] bg-[#132921] text-[#ECFDF5]'
                          : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/50'
                      }`}
                    >
                      <span className="text-[11px] font-semibold leading-tight">
                        {lang === 'es' ? blk.nameEs : blk.nameEn}
                      </span>
                      <span
                        className={`mt-0.5 font-mono text-[9.5px] tabular-nums whitespace-nowrap ${
                          isSelected ? 'text-[#34D399]' : 'text-[#8FA49C]'
                        }`}
                      >
                        {blk.shortRange}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() =>
                    handleSelectBlock(
                      activeMeta.block === 'custom' ? '' : 'custom'
                    )
                  }
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-1 py-1 text-center transition-colors ${
                    activeMeta.block === 'custom'
                      ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                      : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span className="mt-0.5 text-[10px] font-semibold leading-tight">
                    {lang === 'es' ? 'Hora' : 'Custom'}
                  </span>
                </button>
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
                      ? 'Ej. 10:00 AM – 11:00 AM'
                      : 'e.g. 10:00 AM – 11:00 AM'
                  }
                  className="h-10 w-full rounded-lg border border-[#10B981]/50 bg-[#0B0F0E] px-3 font-mono text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                />
              )}

              {/* Direct Manual Text Input */}
              <input
                type="text"
                value={activeSlotText}
                onChange={(e) =>
                  handleManualSlotInput(activeSlot, e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Escape') e.currentTarget.blur();
                }}
                placeholder={
                  scriptLang === 'es'
                    ? 'O escribe manualmente: jueves, 14 de mayo, de 8:00 AM a 12:00 PM'
                    : 'Or type manually: Thursday, May 14, 8:00 AM – 12:00 PM'
                }
                className="h-10 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-3 font-mono text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
              />
            </div>

            {/* Modal Footer Actions */}
            <div className="mt-4 flex items-center gap-2 border-t border-[#212E29] pt-3">
              {holdState.active && anySlotHasData ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSlotModalOpen(false)}
                    className="min-h-[44px] rounded-xl border border-[#24332D] bg-[#0B0F0E] px-4 text-xs font-semibold text-[#D1DDD8] hover:text-[#F3F7F5]"
                  >
                    {lang === 'es' ? 'Cerrar' : 'Close'}
                  </button>
                  <button
                    type="button"
                    onClick={handleResumeAndOffer}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#10B981] px-4 text-xs font-semibold text-[#051B14] transition-colors hover:bg-[#34D399]"
                  >
                    <Play className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {lang === 'es'
                        ? `Retomar y leer (${formatHoldDuration(holdState.elapsedSec)}) →`
                        : `Resume & read (${formatHoldDuration(holdState.elapsedSec)}) →`}
                    </span>
                  </button>
                </>
              ) : bothSlotsFilled ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSlotModalOpen(false)}
                    className="min-h-[44px] rounded-xl border border-[#24332D] bg-[#0B0F0E] px-4 text-xs font-semibold text-[#D1DDD8] hover:text-[#F3F7F5]"
                  >
                    {lang === 'es' ? 'Listo' : 'Done'}
                  </button>
                  <button
                    type="button"
                    onClick={handleResumeAndOffer}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#10B981] px-4 text-xs font-semibold text-[#051B14] transition-colors hover:bg-[#34D399]"
                  >
                    <span>
                      {lang === 'es'
                        ? 'Leer las 2 opciones'
                        : 'Read both options'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setSlotModalOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#10B981] px-4 text-xs font-semibold text-[#051B14] transition-colors hover:bg-[#34D399]"
                >
                  {lang === 'es' ? 'Listo' : 'Done'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
