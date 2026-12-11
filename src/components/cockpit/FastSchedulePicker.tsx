import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Mail,
  Pause,
  Phone,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import {
  Lang,
  LinkMethod,
  LiveCallState,
  PreferredTimeOfDay,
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
import { resolveModalityFromContext } from '../../data/carelinkParams';
import { CareLinkStep7Card } from './CareLinkGuideComponents';
import { QaProbingBar } from './QaProbingBar';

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
}: FastSchedulePickerProps) {
  const [microStep, setMicroStep] = useState<MicroStepId>(() =>
    getInitialMicroStep(nodeId, call)
  );
  const [activeSlot, setActiveSlot] = useState<'slot1' | 'slot2'>(() =>
    call.slotOption1.trim() && !call.slotOption2.trim() ? 'slot2' : 'slot1'
  );
  const [neitherWorksOpen, setNeitherWorksOpen] = useState(false);
  const [showSecondaryContact, setShowSecondaryContact] = useState(false);

  const primaryPhoneRef = useRef<HTMLInputElement | null>(null);
  const primaryEmailRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);

  const isVirtual =
    nodeId === 'n7-schedule-virtual' ||
    (nodeId === 'n7-slot-taken' && call.visitType === 'Virtual (Video)');
  const isDelivery = nodeId === 'n7-schedule-delivery';
  const isInHome = nodeId === 'n7-schedule-inhome';
  const isVow =
    nodeId === 'n7-schedule-vow' ||
    (nodeId === 'n7-slot-taken' && call.visitType === 'Video on Wheels');
  const isHomeArrival =
    !isVirtual &&
    (isInHome ||
      isVow ||
      isDelivery ||
      call.visitType === 'In-Home' ||
      call.visitType === 'Video on Wheels' ||
      call.visitType === 'Virtual (iPad Delivery - NJ/GA)');
  const isSlotTaken = nodeId === 'n7-slot-taken';
  const showGaWeaponsPrompt = call.memberState === 'GA';
  const showB2bPrompt = members.length === 1;

  // Re-initialize micro-step cleanly when switching calls or entering a different Step 7 variant
  useEffect(() => {
    setMicroStep(getInitialMicroStep(nodeId, call));
    setNeitherWorksOpen(false);
    setShowSecondaryContact(false);
    setActiveSlot(
      call.slotOption1.trim() && !call.slotOption2.trim() ? 'slot2' : 'slot1'
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [call.id, nodeId]);

  const resolvedPhone =
    call.virtualPhone ||
    (!call.virtualEmail &&
    call.confirmedContact &&
    !call.confirmedContact.includes('@')
      ? call.confirmedContact
      : '');
  const resolvedEmail =
    call.virtualEmail ||
    (!call.virtualPhone &&
    call.confirmedContact &&
    call.confirmedContact.includes('@')
      ? call.confirmedContact
      : '');

  const primaryMethod: 'Text' | 'Email' =
    call.linkMethod === 'Email' ? 'Email' : 'Text';

  const hasSecondaryValue =
    primaryMethod === 'Text'
      ? Boolean(resolvedEmail.trim())
      : Boolean(resolvedPhone.trim());

  const secondaryFieldVisible = showSecondaryContact || hasSecondaryValue;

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
  const contactHasData = Boolean(
    call.confirmedContact.trim() ||
      resolvedPhone.trim() ||
      resolvedEmail.trim()
  );

  const activeMeta: SlotSelectionMeta =
    activeSlot === 'slot1' ? call.slot1Meta : call.slot2Meta;
  const activeSlotText =
    activeSlot === 'slot1' ? call.slotOption1 : call.slotOption2;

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

  const handleSelectDateIso = (iso: string) => {
    const defaultBlock: TimeBlockId =
      activeMeta.block ||
      (call.preferredTimeOfDay === 'morning' ||
      call.preferredTimeOfDay === 'afternoon' ||
      call.preferredTimeOfDay === 'evening'
        ? call.preferredTimeOfDay
        : '');
    commitSlotMeta(activeSlot, {
      ...activeMeta,
      dateIso: iso,
      block: defaultBlock,
    });
  };

  const handleSelectBlock = (blockId: TimeBlockId) => {
    commitSlotMeta(activeSlot, { ...activeMeta, block: blockId });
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

  const handleResumeAndOffer = () => {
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

  const computeConfirmedContact = (
    method: LinkMethod,
    phoneVal: string,
    emailVal: string
  ): string => {
    const cleanPhone = phoneVal.trim();
    const cleanEmail = emailVal.trim();
    if (method === 'Email') return cleanEmail || cleanPhone;
    if (method === 'Text') return cleanPhone || cleanEmail;
    return cleanPhone || cleanEmail;
  };

  const handleSelectLinkMethod = (method: 'Text' | 'Email') => {
    onUpdateCall({
      linkMethod: method,
      virtualPhone: resolvedPhone,
      virtualEmail: resolvedEmail,
      confirmedContact: computeConfirmedContact(
        method,
        resolvedPhone,
        resolvedEmail
      ),
    });
    window.setTimeout(() => {
      if (method === 'Email') {
        primaryEmailRef.current?.focus();
      } else {
        primaryPhoneRef.current?.focus();
      }
    }, 20);
  };

  const handleUpdateVirtualPhone = (val: string) => {
    const effectiveMethod: LinkMethod = call.linkMethod || 'Text';
    onUpdateCall({
      linkMethod: effectiveMethod,
      virtualPhone: val,
      confirmedContact: computeConfirmedContact(
        effectiveMethod,
        val,
        resolvedEmail
      ),
    });
  };

  const handleUpdateVirtualEmail = (val: string) => {
    const effectiveMethod: LinkMethod =
      call.linkMethod || (resolvedPhone.trim() ? 'Text' : 'Email');
    onUpdateCall({
      linkMethod: effectiveMethod,
      virtualEmail: val,
      confirmedContact: computeConfirmedContact(
        effectiveMethod,
        resolvedPhone,
        val
      ),
    });
  };

  const handlePickDomain = (domain: string) => {
    const nextEmail = applyEmailDomain(resolvedEmail, domain);
    const effectiveMethod: LinkMethod =
      call.linkMethod === 'Text' && resolvedPhone.trim() ? 'Text' : 'Email';
    onUpdateCall({
      linkMethod: effectiveMethod,
      virtualEmail: nextEmail,
      confirmedContact: computeConfirmedContact(
        effectiveMethod,
        resolvedPhone,
        nextEmail
      ),
    });
    window.setTimeout(() => {
      primaryEmailRef.current?.focus();
    }, 15);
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

      {/* PERSISTENT LIVE HOLD ALERT BAR (visible on tabs 1, 3, or 4 if Hold is still running) */}
      {holdState.active && microStep !== 2 && (
        <div
          className={`flex w-full min-w-0 shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
            holdTone === 'danger'
              ? 'border-red-500/60 bg-[#231214] text-[#FCA5A5]'
              : holdTone === 'warn'
                ? 'border-amber-500/60 bg-[#21190B] text-[#FBBF24]'
                : 'border-[#10B981]/55 bg-[#10221B] text-[#ECFDF5]'
          }`}
        >
          <span className="inline-flex min-w-0 items-center gap-2 font-semibold">
            <Clock className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {lang === 'es' ? 'Miembro en espera' : 'Member on hold'}
            </span>
            <span className="font-mono text-sm font-bold tabular-nums">
              {formatHoldDuration(holdState.elapsedSec)}
            </span>
          </span>
          <button
            type="button"
            onClick={handleResumeAndOffer}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg bg-[#10B981] px-2.5 text-[11px] font-semibold text-[#051B14] whitespace-nowrap hover:bg-[#34D399]"
          >
            <Play className="h-3 w-3" />
            <span>{lang === 'es' ? 'Retomar ahora' : 'Resume now'}</span>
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

            {/* PROMINENT MANUAL HOLD CARD + LIVE STOPWATCH */}
            <div
              className={`w-full min-w-0 rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                holdState.active
                  ? holdTone === 'danger'
                    ? 'border-red-500/60 bg-[#231214]'
                    : holdTone === 'warn'
                      ? 'border-amber-500/60 bg-[#21190B]'
                      : 'border-[#10B981]/60 bg-[#10221B]'
                  : 'border-[#212E29] bg-[#111816]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#F3F7F5]">
                      {holdState.active
                        ? lang === 'es'
                          ? 'Miembro en espera (Hold activo)'
                          : 'Member on Brief Hold'
                        : lang === 'es'
                          ? 'Espera breve mientras buscas las 2 opciones'
                          : 'Brief hold while checking 2 options'}
                    </span>
                    {(holdState.active || holdState.elapsedSec > 0) && (
                      <span
                        className={`font-mono text-base font-bold tabular-nums ${
                          holdState.active
                            ? holdTone === 'danger'
                              ? 'text-[#FCA5A5]'
                              : holdTone === 'warn'
                                ? 'text-[#FBBF24]'
                                : 'text-[#34D399]'
                            : 'text-[#9CAFA7]'
                        }`}
                      >
                        {formatHoldDuration(holdState.elapsedSec)}
                      </span>
                    )}
                  </div>

                  <p className="break-words text-[12px] italic leading-snug text-[#9FD6BF]">
                    {holdAskCue}
                  </p>

                  {holdState.active && (
                    <p
                      className={`pt-0.5 text-[11px] font-medium ${
                        holdTone === 'danger'
                          ? 'text-[#FCA5A5]'
                          : holdTone === 'warn'
                            ? 'text-[#FBBF24]'
                            : bothSlotsFilled
                              ? 'text-[#34D399]'
                              : 'text-[#9CAFA7]'
                      }`}
                    >
                      {holdTone === 'danger'
                        ? lang === 'es'
                          ? '2:00+ en espera · retoma la llamada ahora.'
                          : '2:00+ on hold · return to the caller now.'
                        : holdTone === 'warn'
                          ? lang === 'es'
                            ? '1:30+ · avisa al miembro o retoma pronto.'
                            : '1:30+ · check in or resume soon.'
                          : bothSlotsFilled
                            ? lang === 'es'
                              ? '¡Opción 1 y Opción 2 listas! Pulsa "Retomar y leer opciones".'
                              : 'Both options ready! Tap "Resume & Read Options".'
                            : lang === 'es'
                              ? 'Selecciona Opción 1 y Opción 2 abajo mientras corre el tiempo.'
                              : 'Enter Option 1 & Option 2 below while the timer runs.'}
                    </p>
                  )}
                </div>

                {holdState.elapsedSec > 0 && !holdState.active && (
                  <button
                    type="button"
                    onClick={onResetHold}
                    aria-label={
                      lang === 'es' ? 'Reiniciar cronómetro' : 'Reset timer'
                    }
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 text-[11px] font-medium text-[#8FA49C] hover:text-[#F3F7F5]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{lang === 'es' ? 'Reiniciar' : 'Reset'}</span>
                  </button>
                )}
              </div>

              {/* BIG MANUAL HOLD START / RESUME BUTTON */}
              {!holdState.active ? (
                <button
                  type="button"
                  onClick={onStartHold}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#10B981]/60 bg-[#132921] px-4 text-sm font-semibold text-[#34D399] transition-colors hover:bg-[#19352B]"
                >
                  <Pause className="h-4 w-4" />
                  <span>
                    {holdState.elapsedSec > 0
                      ? lang === 'es'
                        ? 'Continuar Hold (cronómetro)'
                        : 'Continue Hold Timer'
                      : lang === 'es'
                        ? 'Iniciar Hold (cronómetro de espera)'
                        : 'Start Brief Hold Timer'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResumeAndOffer}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-semibold text-[#051B14] transition-colors hover:bg-[#34D399]"
                >
                  <Play className="h-4 w-4" />
                  <span>
                    {lang === 'es'
                      ? 'Retomar llamada y leer opciones →'
                      : 'Resume Call & Read Options →'}
                  </span>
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

            {/* OPTION 1 & OPTION 2 SELECTOR CARDS */}
            <div className="rounded-xl border border-[#212E29] bg-[#0F1513] p-3.5 space-y-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                ).map((opt) => {
                  const isEditing = activeSlot === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setActiveSlot(opt.id)}
                      className={`flex min-h-[58px] min-w-0 flex-col justify-center rounded-xl border px-3 py-2 text-left transition-colors ${
                        isEditing
                          ? 'border-[#10B981] bg-[#132921]'
                          : opt.value
                            ? 'border-[#24332D] bg-[#0B0F0E] hover:border-[#10B981]/50'
                            : 'border-[#212E29] bg-[#0B0F0E] hover:border-[#10B981]/40'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#E2ECE7]">
                          {opt.title}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-semibold ${
                            isEditing
                              ? 'text-[#34D399]'
                              : opt.value
                                ? 'text-[#7CC7A8]'
                                : 'text-[#5B7068]'
                          }`}
                        >
                          {isEditing
                            ? lang === 'es'
                              ? 'Editando'
                              : 'Editing'
                            : opt.value
                              ? '✓'
                              : lang === 'es'
                                ? 'Pendiente'
                                : 'Empty'}
                        </span>
                      </div>
                      <span
                        className={`mt-1 block w-full truncate font-mono text-xs tabular-nums ${
                          opt.value
                            ? 'font-semibold text-[#ECFDF5]'
                            : 'text-[#5B7068]'
                        }`}
                      >
                        {opt.value ||
                          (lang === 'es'
                            ? 'Elige día y hora abajo...'
                            : 'Pick day & time below...')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* HYBRID QUICK DAY + TIME BLOCK + MANUAL INPUT EDITOR */}
              <div className="space-y-2.5 border-t border-[#1D2823] pt-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#34D399]">
                    {activeSlot === 'slot1'
                      ? lang === 'es'
                        ? 'Editando Opción 1'
                        : 'Editing Option 1'
                      : lang === 'es'
                        ? 'Editando Opción 2'
                        : 'Editing Option 2'}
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
                        aria-label={
                          lang === 'es'
                            ? 'Elegir fecha en calendario'
                            : 'Pick date from calendar'
                        }
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      />
                    </label>

                    {activeSlotText.trim() && (
                      <button
                        type="button"
                        onClick={handleClearActiveSlot}
                        aria-label={
                          lang === 'es' ? 'Limpiar opción' : 'Clear option'
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-[#24332D] text-[#8FA49C] hover:text-[#F3F7F5]"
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

                {/* 14-Day Horizontal Carousel */}
                <div className="no-scrollbar flex w-full max-w-full min-w-0 gap-1.5 overflow-x-auto pb-0.5">
                  {upcomingDays.map((d) => {
                    const isSelected = activeMeta.dateIso === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => handleSelectDateIso(d.iso)}
                        className={`flex min-h-[48px] min-w-[58px] shrink-0 flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition-colors ${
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
                        <span className="mt-1 font-mono text-[11px] font-semibold leading-none tabular-nums whitespace-nowrap">
                          {d.monthDayShort}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Time Blocks + Custom Time */}
                <div className="grid grid-cols-4 gap-1.5">
                  {OFFICIAL_TIME_BLOCKS.map((blk) => {
                    const isSelected = activeMeta.block === blk.id;
                    return (
                      <button
                        key={blk.id}
                        type="button"
                        onClick={() => handleSelectBlock(blk.id)}
                        className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-1 py-1 text-center transition-colors ${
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
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-1 py-1 text-center transition-colors ${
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
                    className="h-9 w-full rounded-lg border border-[#10B981]/50 bg-[#0B0F0E] px-2.5 font-mono text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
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
                  className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 font-mono text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                />

                {/* Smart Next Action Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {activeSlot === 'slot1' && slot1HasData && !slot2HasData && (
                    <button
                      type="button"
                      onClick={() => setActiveSlot('slot2')}
                      className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#10B981]/50 bg-[#12261F] px-3 text-xs font-semibold text-[#34D399] hover:bg-[#173329]"
                    >
                      <span>
                        {lang === 'es'
                          ? 'Ahora elegir Opción 2 →'
                          : 'Now pick Option 2 →'}
                      </span>
                    </button>
                  )}

                  {!holdState.active && (
                    <button
                      type="button"
                      onClick={handleResumeAndOffer}
                      className={`flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors ${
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
              </div>
            </div>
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
                {showB2bPrompt && (
                  <div className="mt-3 border-t border-[#1F2D27] pt-3">
                    <span className="mb-1 block text-[11px] font-semibold text-[#7CC7A8]">
                      {scriptLang === 'es'
                        ? 'Otro miembro en casa (B2B)'
                        : 'Another household member (B2B)'}
                    </span>
                    <p>
                      {scriptLang === 'es'
                        ? 'Por cierto, ¿vive algún otro miembro de Clover Health en su casa que también desee programar una visita?'
                        : 'By the way, does any other Clover Health member live in your home who would also like to schedule a visit?'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Home-Arrival Spoken Teleprompter (In-Home / Video on Wheels / iPad Delivery) */}
            {!isVirtual && !isScriptCustomized && isHomeArrival && (
              <div
                className={`w-full min-w-0 rounded-xl border border-[#212E29] bg-[#111816] px-4 py-3.5 text-[#F3F7F5] lg:px-6 lg:py-5 ${mobileTeleprompterClass} lg:text-[19px] lg:leading-[1.65]`}
              >
                {isDelivery && (
                  <p className="mb-3 border-b border-[#1F2D27] pb-3">
                    {scriptLang === 'es'
                      ? 'Un miembro de nuestro equipo le llevará una tableta y le ayudará a conectarse. El proveedor de atención se unirá a la visita por video.'
                      : 'A member of our team will bring a tablet and help you connect. The care provider will join the visit by video.'}
                  </p>
                )}

                <span className="mb-1.5 block text-[11px] font-semibold text-[#34D399]">
                  {scriptLang === 'es'
                    ? 'Seguridad de la enfermera y acceso al hogar'
                    : 'Nurse safety & home access'}
                </span>

                <p>
                  {scriptLang === 'es'
                    ? 'Para la seguridad de nuestras enfermeras, ¿tiene mascotas en casa? Si es así, le pedimos amablemente mantenerlas en otra habitación o en un área segura durante la visita.'
                    : 'For the safety of our nurses, do you have any pets in the home? If so, we kindly ask that they be kept in another room or a secure area during the visit.'}
                </p>

                <p className="mt-2">
                  {scriptLang === 'es'
                    ? 'Además, para facilitar la llegada de la enfermera, ¿hay estacionamiento disponible o algún código de portón, timbre o indicación especial para entrar a su casa?'
                    : 'Also, to help our nurse arrive smoothly, is there easy parking available or any gate code, buzzer, or special instructions to access your home?'}
                </p>

                {showGaWeaponsPrompt && (
                  <div className="mt-3 border-t border-[#1F2D27] pt-3">
                    <span className="mb-1 block text-[11px] font-semibold text-[#FBBF24]">
                      {scriptLang === 'es'
                        ? 'Georgia — Seguridad de nuestras enfermeras'
                        : 'Georgia — Nurse safety check'}
                    </span>
                    <p>
                      {scriptLang === 'es'
                        ? 'Y como verificación estándar de seguridad en Georgia para nuestras enfermeras, ¿hay armas de fuego o armas en el hogar? Si es así, le pedimos amablemente mantenerlas guardadas en un lugar seguro durante la visita.'
                        : 'And as a standard safety check in Georgia for our nurses, are there any firearms or weapons in the home? If so, we kindly ask that they remain safely secured and put away during the visit.'}
                    </p>
                  </div>
                )}

                {showB2bPrompt && (
                  <div className="mt-3 border-t border-[#1F2D27] pt-3">
                    <span className="mb-1 block text-[11px] font-semibold text-[#7CC7A8]">
                      {scriptLang === 'es'
                        ? 'Otro miembro en casa (B2B)'
                        : 'Another household member (B2B)'}
                    </span>
                    <p>
                      {scriptLang === 'es'
                        ? 'Por cierto, ¿vive algún otro miembro de Clover Health en su casa que también desee programar una visita?'
                        : 'By the way, does any other Clover Health member live in your home who would also like to schedule a visit?'}
                    </p>
                  </div>
                )}

                {isInHome && (
                  <p
                    className={`mt-3 italic text-[#7CC7A8] lg:text-[14px] ${mobileInstructionClass}`}
                  >
                    {scriptLang === 'es'
                      ? 'Declaración de consentimiento: solo para visitas virtuales y con Video on Wheels — confirma la dirección abajo y pasa directo al Paso 8.'
                      : 'Telehealth Consent applies to Virtual and Video on Wheels ONLY — confirm the address below and proceed to Step 8.'}
                  </p>
                )}
              </div>
            )}

            {/* INLINE CONTACT / LINK CAPTURE */}
            <div className="rounded-xl border border-[#212E29] bg-[#0F1513] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#E2ECE7]">
                  {isVirtual
                    ? lang === 'es'
                      ? 'Método para el enlace y contacto'
                      : 'Video link method & contact'
                    : lang === 'es'
                      ? 'Dirección o teléfono confirmado'
                      : 'Confirmed address or phone'}
                </span>

                {isVirtual && (
                  <div className="flex rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5">
                    {(['Text', 'Email'] as const).map((method) => {
                      const active = call.linkMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => handleSelectLinkMethod(method)}
                          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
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
                <div className="space-y-2.5">
                  {primaryMethod === 'Text' ? (
                    <div className="relative">
                      <input
                        ref={primaryPhoneRef}
                        type="tel"
                        inputMode="tel"
                        value={resolvedPhone}
                        onChange={(e) =>
                          handleUpdateVirtualPhone(e.target.value)
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') e.currentTarget.blur();
                        }}
                        placeholder="(201) 555-0192"
                        className="h-11 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] pl-3 pr-9 text-sm text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                      />
                      {resolvedPhone && (
                        <button
                          type="button"
                          onClick={() => handleUpdateVirtualPhone('')}
                          aria-label={
                            lang === 'es' ? 'Borrar teléfono' : 'Clear phone'
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6E857C] hover:text-[#F3F7F5]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="relative">
                        <input
                          ref={primaryEmailRef}
                          type="email"
                          inputMode="email"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          value={resolvedEmail}
                          onChange={(e) =>
                            handleUpdateVirtualEmail(e.target.value)
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') e.currentTarget.blur();
                          }}
                          placeholder="usuario@gmail.com"
                          className="h-11 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] pl-3 pr-9 text-sm text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                        />
                        {resolvedEmail && (
                          <button
                            type="button"
                            onClick={() => handleUpdateVirtualEmail('')}
                            aria-label={
                              lang === 'es' ? 'Borrar correo' : 'Clear email'
                            }
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6E857C] hover:text-[#F3F7F5]"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#7CC7A8]">
                          <Sparkles className="h-3 w-3" />
                          <span>
                            {lang === 'es'
                              ? 'Dominio rápido:'
                              : 'Quick email domain:'}
                          </span>
                        </span>
                        <div className="no-scrollbar flex w-full max-w-full min-w-0 gap-1.5 overflow-x-auto pb-0.5">
                          {EMAIL_DOMAIN_PRESETS.map((domain) => {
                            const isCurrent = resolvedEmail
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
                    </div>
                  )}

                  {!secondaryFieldVisible ? (
                    <button
                      type="button"
                      onClick={() => setShowSecondaryContact(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7CC7A8] hover:text-[#34D399]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>
                        {primaryMethod === 'Text'
                          ? lang === 'es'
                            ? 'Agregar correo también (opcional)'
                            : 'Also add email (optional)'
                          : lang === 'es'
                            ? 'Agregar teléfono también (opcional)'
                            : 'Also add phone (optional)'}
                      </span>
                    </button>
                  ) : primaryMethod === 'Text' ? (
                    <div className="space-y-1.5 rounded-lg border border-[#1E2B26] bg-[#0B0F0E] p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#8FA49C]">
                          {lang === 'es'
                            ? 'Correo adicional (respaldo):'
                            : 'Additional email (backup):'}
                        </span>
                        {!resolvedEmail.trim() && (
                          <button
                            type="button"
                            onClick={() => setShowSecondaryContact(false)}
                            className="text-[10px] text-[#6E857C] hover:text-[#F3F7F5]"
                          >
                            {lang === 'es' ? 'Ocultar' : 'Hide'}
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          ref={primaryEmailRef}
                          type="email"
                          inputMode="email"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          value={resolvedEmail}
                          onChange={(e) =>
                            handleUpdateVirtualEmail(e.target.value)
                          }
                          placeholder="usuario@gmail.com"
                          className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0F1513] pl-2.5 pr-8 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                        />
                        {resolvedEmail && (
                          <button
                            type="button"
                            onClick={() => handleUpdateVirtualEmail('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#6E857C] hover:text-[#F3F7F5]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="no-scrollbar flex w-full max-w-full min-w-0 gap-1.5 overflow-x-auto pb-0.5">
                        {EMAIL_DOMAIN_PRESETS.map((domain) => (
                          <button
                            key={domain}
                            type="button"
                            onClick={() => handlePickDomain(domain)}
                            className="min-h-[28px] shrink-0 rounded-md border border-[#24332D] bg-[#0F1513] px-2 font-mono text-[10px] text-[#D1DDD8] whitespace-nowrap hover:border-[#10B981]/50 hover:text-[#34D399]"
                          >
                            {domain}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 rounded-lg border border-[#1E2B26] bg-[#0B0F0E] p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#8FA49C]">
                          {lang === 'es'
                            ? 'Teléfono adicional (llamada 15 min antes):'
                            : 'Additional phone (15-min call):'}
                        </span>
                        {!resolvedPhone.trim() && (
                          <button
                            type="button"
                            onClick={() => setShowSecondaryContact(false)}
                            className="text-[10px] text-[#6E857C] hover:text-[#F3F7F5]"
                          >
                            {lang === 'es' ? 'Ocultar' : 'Hide'}
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          ref={primaryPhoneRef}
                          type="tel"
                          inputMode="tel"
                          value={resolvedPhone}
                          onChange={(e) =>
                            handleUpdateVirtualPhone(e.target.value)
                          }
                          placeholder="(201) 555-0192"
                          className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0F1513] pl-2.5 pr-8 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                        />
                        {resolvedPhone && (
                          <button
                            type="button"
                            onClick={() => handleUpdateVirtualPhone('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#6E857C] hover:text-[#F3F7F5]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <input
                    type="text"
                    value={call.confirmedContact}
                    onChange={(e) =>
                      onUpdateCall({ confirmedContact: e.target.value })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') e.currentTarget.blur();
                    }}
                    placeholder="412 Oakwood Ave, Newark NJ"
                    className="h-11 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] pl-3 pr-9 text-sm text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                  />
                  {call.confirmedContact && (
                    <button
                      type="button"
                      onClick={() => onUpdateCall({ confirmedContact: '' })}
                      aria-label={
                        lang === 'es' ? 'Borrar contacto' : 'Clear contact'
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6E857C] hover:text-[#F3F7F5]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Always-Visible Contextual QA Probing Chips, Time Blocks Rule, Tech Check & B2B Rules */}
        <QaProbingBar
          lang={lang}
          scriptLang={scriptLang}
          nodeId={nodeId}
          call={call}
          members={members}
          onUpdateCall={onUpdateCall}
          onJumpNode={onJumpNode}
          onAddHouseholdMember={onAddHouseholdMember}
        />
      </div>
    </div>
  );
}
