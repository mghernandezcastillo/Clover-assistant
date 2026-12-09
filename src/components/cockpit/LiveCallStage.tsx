import { RefObject, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Lock,
  Pencil,
  PhoneForwarded,
  RotateCcw,
  Type,
  Unlock,
  X,
} from 'lucide-react';
import { DecisionChoice, DecisionNode } from '../../data/decisionGraph';
import {
  AgentPrefs,
  CallOutcome,
  Lang,
  LiveCallState,
  ScriptSegment,
} from '../../types';
import {
  buildCrmSummary,
  copyTextToClipboard,
  getOutcomeLabel,
  VERIFY_POINT_LABELS,
} from '../../utils/crmSummary';
import {
  applyCustomPhonesToText,
  resolveNodeSegments,
  serializeSegmentsToEditableText,
} from '../../utils/scriptCustomization';
import { FastSchedulePicker } from './FastSchedulePicker';
import { PriorCcvPickerModal } from './PriorCcvPickerModal';
import { ScriptEditorModal } from './ScriptEditorModal';

interface LiveCallStageProps {
  prefs: AgentPrefs;
  call: LiveCallState;
  node: DecisionNode;
  canGoBack: boolean;
  memberInputRef: RefObject<HTMLInputElement | null>;
  onCycleMobileTextScale: () => void;
  onSaveCustomScript: (nodeId: string, text: string) => void;
  onResetCustomScript: (nodeId: string) => void;
  onUpdateCall: (patch: Partial<LiveCallState>) => void;
  onToggleVerifyPoint: (point: string) => void;
  onChoose: (choice: DecisionChoice) => void;
  onGoBack: () => void;
  onJumpNode: (nodeId: string) => void;
  onNewCall: () => void;
}

const OUTCOME_OPTIONS: CallOutcome[] = [
  'scheduled',
  'callback',
  'declined',
  'voicemail_left',
  'ended_unverified',
  'not_available',
  'in_progress',
];

const SHORT_VERIFY_LABELS: Record<string, { es: string; en: string }> = {
  'CPID (Last 4 / Full)': { es: 'CPID', en: 'CPID' },
  Address: { es: 'Dir.', en: 'Addr' },
  'Full Name': { es: 'Nombre', en: 'Name' },
  'Date of Birth': { es: 'DOB', en: 'DOB' },
  'Phone Number': { es: 'Tel.', en: 'Phone' },
};

export function LiveCallStage({
  prefs,
  call,
  node,
  canGoBack,
  memberInputRef,
  onCycleMobileTextScale,
  onSaveCustomScript,
  onResetCustomScript,
  onUpdateCall,
  onToggleVerifyPoint,
  onChoose,
  onGoBack,
  onJumpNode,
  onNewCall,
}: LiveCallStageProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [ruleExpandedMobile, setRuleExpandedMobile] = useState(false);
  const [scheduleDrawerOpen, setScheduleDrawerOpen] = useState(false);
  const [priorCcvPickerOpen, setPriorCcvPickerOpen] = useState(false);
  const [scriptEditorOpen, setScriptEditorOpen] = useState(false);
  const [mobileStep9Tab, setMobileStep9Tab] = useState<'summary' | 'edit'>('summary');

  const lang: Lang = prefs.lang;
  const agentName = prefs.agentName;
  const mobileTextScale = prefs.mobileTextScale;

  // Reset transient mobile panels when navigating between steps
  useEffect(() => {
    setRuleExpandedMobile(false);
    setScheduleDrawerOpen(false);
    setPriorCcvPickerOpen(false);
    setScriptEditorOpen(false);
    if (node.id === 'n9-acw') {
      setMobileStep9Tab('summary');
    }
  }, [node.id]);

  const isScriptCustomized = Boolean(prefs.customScripts[node.id]?.trim());

  const resolvedSegments = useMemo(
    () => resolveNodeSegments(node.id, node.segments, prefs),
    [node.id, node.segments, prefs]
  );

  const editableInitialText = useMemo(() => {
    if (prefs.customScripts[node.id]?.trim()) {
      return prefs.customScripts[node.id];
    }
    return serializeSegmentsToEditableText(node.segments, prefs);
  }, [node.id, node.segments, prefs]);

  const complianceText = useMemo(
    () =>
      applyCustomPhonesToText(
        lang === 'es' ? node.complianceEs : node.complianceEn,
        prefs
      ),
    [lang, node.complianceEs, node.complianceEn, prefs]
  );

  const crmSummaryText = useMemo(
    () => buildCrmSummary(call, agentName),
    [call, agentName]
  );

  const scriptCharCount = useMemo(
    () => resolvedSegments.reduce((acc, seg) => acc + seg.text.length, 0),
    [resolvedSegments]
  );

  const mobileTeleprompterClass = useMemo(() => {
    const isLong = scriptCharCount > 460;
    const isMedium = scriptCharCount > 240;

    if (mobileTextScale === 'large') {
      return isLong
        ? 'text-[15.5px] leading-[1.5]'
        : isMedium
          ? 'text-[16.5px] leading-[1.54]'
          : 'text-[18px] leading-[1.58]';
    }
    if (mobileTextScale === 'normal') {
      return isLong
        ? 'text-[13.5px] leading-[1.44]'
        : isMedium
          ? 'text-[14.5px] leading-[1.48]'
          : 'text-[16.5px] leading-[1.55]';
    }
    // compact (default zero-scroll mobile optimization)
    return isLong
      ? 'text-[12.5px] leading-[1.38]'
      : isMedium
        ? 'text-[13.5px] leading-[1.44]'
        : 'text-[15.5px] leading-[1.52]';
  }, [mobileTextScale, scriptCharCount]);

  const mobileInstructionClass = useMemo(() => {
    if (mobileTextScale === 'large') return 'text-[13.5px] leading-snug';
    if (mobileTextScale === 'normal') return 'text-[12.5px] leading-snug';
    return 'text-[11.5px] leading-snug';
  }, [mobileTextScale]);

  const textScaleShortLabel =
    mobileTextScale === 'compact' ? 'S' : mobileTextScale === 'normal' ? 'M' : 'L';

  const handleCopySummary = async () => {
    const ok = await copyTextToClipboard(crmSummaryText);
    if (ok) {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    }
  };

  const resolveVariable = (seg: ScriptSegment): { text: string; isFilled: boolean } => {
    const key = seg.varKey ?? seg.text;

    if (key === '<Preferred Name>') {
      return call.memberName.trim()
        ? { text: call.memberName.trim(), isFilled: true }
        : { text: seg.text, isFilled: false };
    }
    if (key === '<Agent Name>') {
      return agentName.trim()
        ? { text: agentName.trim(), isFilled: true }
        : { text: seg.text, isFilled: false };
    }
    if (key === '<Year>') {
      return call.memberSinceYear.trim()
        ? { text: call.memberSinceYear.trim(), isFilled: true }
        : { text: seg.text, isFilled: false };
    }
    if (key === '<Month/Year>') {
      return call.priorCcvDate.trim()
        ? { text: call.priorCcvDate.trim(), isFilled: true }
        : { text: seg.text, isFilled: false };
    }
    if (key === '<Slot 1>') {
      return call.slotOption1.trim()
        ? { text: call.slotOption1.trim(), isFilled: true }
        : { text: seg.text, isFilled: false };
    }
    if (key === '<Slot 2>') {
      return call.slotOption2.trim()
        ? { text: call.slotOption2.trim(), isFilled: true }
        : { text: seg.text, isFilled: false };
    }
    if (key === '<Day of week, Date>') {
      return call.confirmedDate.trim()
        ? { text: call.confirmedDate.trim(), isFilled: true }
        : { text: seg.text, isFilled: false };
    }
    if (key === '<Time or Time Window>') {
      return call.confirmedTime.trim()
        ? { text: call.confirmedTime.trim(), isFilled: true }
        : { text: seg.text, isFilled: false };
    }
    if (key === '<Video / In-home / Video on Wheels / Virtual>') {
      return call.visitType
        ? { text: call.visitType, isFilled: true }
        : { text: seg.text, isFilled: false };
    }
    if (key === '<Confirmed Address / Phone / Email>') {
      const contact = call.confirmedContact.trim();
      if (contact && call.linkMethod) {
        return { text: `${contact} (${call.linkMethod})`, isFilled: true };
      }
      if (contact) {
        return { text: contact, isFilled: true };
      }
      if (call.linkMethod) {
        return { text: `${call.linkMethod} link`, isFilled: true };
      }
      return { text: seg.text, isFilled: false };
    }

    return { text: seg.text, isFilled: false };
  };

  const isSchedulingStep =
    node.id === 'n7-schedule-virtual' ||
    node.id === 'n7-schedule-delivery' ||
    node.id === 'n7-schedule-vow' ||
    node.id === 'n7-schedule-inhome';

  const isRecapStep =
    node.id === 'n8-recap-virtual' || node.id === 'n8-recap-inhome';

  const isPhiUnlocked = call.verifiedPoints.length >= 3;

  const filledScheduleSummary = useMemo(() => {
    const confirmedParts = [
      call.confirmedDate.trim(),
      call.confirmedTime.trim(),
      call.confirmedContact.trim(),
    ].filter(Boolean);
    if (confirmedParts.length > 0) {
      return confirmedParts.join(' · ');
    }
    const offeredParts = [call.slotOption1.trim(), call.slotOption2.trim()].filter(
      Boolean
    );
    if (offeredParts.length > 0) {
      return offeredParts.join(' / ');
    }
    return '';
  }, [
    call.confirmedDate,
    call.confirmedTime,
    call.confirmedContact,
    call.slotOption1,
    call.slotOption2,
  ]);

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden px-3 py-2 lg:cockpit-scroll lg:block lg:overflow-y-auto lg:px-8 lg:py-6">
      <div className="flex h-full min-h-0 flex-1 flex-col gap-2 lg:mx-auto lg:block lg:h-auto lg:max-w-3xl lg:space-y-5">
        {/* Persistent Live Member Strip (Compact 1-row on mobile, full strip on desktop) */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#212E29] pb-2 lg:flex-wrap lg:gap-3 lg:pb-4">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 lg:gap-2.5">
            {canGoBack && (
              <button
                type="button"
                onClick={onGoBack}
                aria-label={lang === 'es' ? 'Paso anterior' : 'Previous step'}
                title="Alt + ←"
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#24332D] bg-[#111816] px-2.5 text-xs font-medium text-[#D1DDD8] whitespace-nowrap transition-colors hover:bg-[#1C2925] active:bg-[#1C2925] lg:hidden"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            )}

            <label
              htmlFor="live-member-name"
              className="hidden shrink-0 text-xs font-medium text-[#8FA49C] sm:inline"
            >
              {lang === 'es' ? 'Miembro:' : 'Member:'}
            </label>
            <div className="relative flex-1 lg:max-w-[260px]">
              <input
                ref={memberInputRef}
                id="live-member-name"
                type="text"
                value={call.memberName}
                onChange={(e) => onUpdateCall({ memberName: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' || e.key === 'Enter') {
                    e.currentTarget.blur();
                  }
                }}
                placeholder={
                  lang === 'es'
                    ? 'Nombre del miembro (opcional)'
                    : 'Member name (optional)'
                }
                className="h-9 w-full rounded-lg border border-[#24332D] bg-[#111816] pl-2.5 pr-7 text-xs font-medium text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:h-auto lg:py-1.5 lg:pl-3 lg:pr-8 lg:text-sm"
              />
              {call.memberName && (
                <button
                  type="button"
                  onClick={() => onUpdateCall({ memberName: '' })}
                  aria-label={lang === 'es' ? 'Borrar nombre' : 'Clear name'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6E857C] hover:text-[#F3F7F5]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Mobile Compact Text-Scale Toggle */}
          <button
            type="button"
            onClick={onCycleMobileTextScale}
            title={lang === 'es' ? 'Cambiar tamaño de letra' : 'Cycle script text size'}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#24332D] bg-[#111816] px-2.5 font-mono text-[11px] font-semibold text-[#D1DDD8] whitespace-nowrap transition-colors active:bg-[#1C2925] lg:hidden"
          >
            <Type className="h-3.5 w-3.5 text-[#34D399]" />
            <span>{textScaleShortLabel}</span>
          </button>

          {/* Desktop Right Meta & Back Button */}
          <div className="hidden items-center gap-3 text-xs text-[#8FA49C] lg:flex">
            {canGoBack && (
              <button
                type="button"
                onClick={onGoBack}
                title="Alt + ←"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#24332D] bg-[#111816] px-2.5 py-1.5 text-xs font-medium text-[#D1DDD8] whitespace-nowrap transition-colors hover:bg-[#1C2925]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{lang === 'es' ? 'Atrás' : 'Back'}</span>
              </button>
            )}
            <span className="font-mono text-[#34D399] whitespace-nowrap">
              {lang === 'es' ? node.shortLabelEs : node.shortLabelEn}
            </span>
            <span className="text-[#5B7068]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[11px] text-[#6E857C]">
              {lang === 'es' ? 'Teclas 1–4 · / Obj' : 'Keys 1–4 · / Obj'}
            </span>
          </div>
        </div>

        {/* Animated Active Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={node.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-h-0 flex-1 flex-col gap-2 lg:block lg:space-y-5"
          >
            {/* Step Heading + Edit Script Action */}
            <div className="flex shrink-0 items-center justify-between gap-2">
              <div className="min-w-0">
                <h1 className="truncate text-[14px] font-bold tracking-tight text-[#F3F7F5] lg:whitespace-normal lg:text-2xl">
                  <span className="lg:hidden">
                    {lang === 'es' ? node.titleEs : node.titleEn}
                  </span>
                  <span className="hidden lg:inline">{node.titleEn}</span>
                </h1>
                {lang === 'es' && (
                  <p className="mt-1 hidden text-sm text-[#8FA49C] lg:block">
                    {node.titleEs}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {node.isVerbatim && (
                  <span className="shrink-0 font-mono text-[10px] font-semibold text-[#FBBF24] whitespace-nowrap lg:text-xs">
                    <span className="lg:hidden">VERBATIM</span>
                    <span className="hidden lg:inline">
                      {lang === 'es'
                        ? 'LECTURA LITERAL (VERBATIM)'
                        : 'READ VERBATIM — WORD FOR WORD'}
                    </span>
                  </span>
                )}

                {node.id !== 'n9-acw' && (
                  <button
                    type="button"
                    onClick={() => setScriptEditorOpen(true)}
                    title={lang === 'es' ? 'Editar texto de este guion' : 'Edit this script'}
                    className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border px-2 text-[11px] font-medium whitespace-nowrap transition-colors lg:h-8 lg:px-2.5 ${
                      isScriptCustomized
                        ? 'border-[#10B981]/50 bg-[#12261F] text-[#34D399]'
                        : 'border-[#24332D] bg-[#111816] text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    <Pencil className="h-3 w-3" />
                    <span>
                      {isScriptCustomized
                        ? lang === 'es'
                          ? 'Editado'
                          : 'Edited'
                        : lang === 'es'
                          ? 'Editar'
                          : 'Edit'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {node.isHighlightedReview && (
              <p className="shrink-0 rounded-lg border border-sky-500/35 bg-sky-950/30 px-2.5 py-1 text-[11px] leading-snug text-sky-200 lg:px-4 lg:py-2.5 lg:text-xs">
                {lang === 'es' ? node.reviewNoteEs : node.reviewNoteEn}
              </p>
            )}

            {/* STEP 9 SPECIALIZED CRM SUMMARY & HANDOFF STAGE */}
            {node.id === 'n9-acw' ? (
              <div className="flex min-h-0 flex-1 flex-col gap-2 lg:block lg:space-y-5">
                {/* Mobile 2-Tab Switcher so Step 9 fits with zero scroll */}
                <div className="grid shrink-0 grid-cols-2 gap-1 rounded-lg border border-[#212E29] bg-[#111816] p-1 text-xs lg:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileStep9Tab('summary')}
                    className={`min-h-[36px] rounded-md font-semibold transition-colors ${
                      mobileStep9Tab === 'summary'
                        ? 'bg-[#162822] text-[#34D399]'
                        : 'text-[#8FA49C]'
                    }`}
                  >
                    {lang === 'es' ? 'Resumen CRM' : 'CRM Summary'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileStep9Tab('edit')}
                    className={`min-h-[36px] rounded-md font-semibold transition-colors ${
                      mobileStep9Tab === 'edit'
                        ? 'bg-[#162822] text-[#34D399]'
                        : 'text-[#8FA49C]'
                    }`}
                  >
                    {lang === 'es' ? 'Ajustes ACW' : 'ACW Fields'}
                  </button>
                </div>

                {/* Auto-generated CRM Summary Box */}
                <div
                  className={`${
                    mobileStep9Tab === 'summary'
                      ? 'flex min-h-0 flex-1 flex-col'
                      : 'hidden'
                  } rounded-xl border border-[#212E29] bg-[#111816] p-3 lg:block lg:p-5`}
                >
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#212E29] pb-2.5 lg:gap-3 lg:pb-3.5">
                    <div className="hidden lg:block">
                      <h2 className="text-sm font-semibold text-[#F3F7F5]">
                        {lang === 'es'
                          ? 'Resumen automático listo para CRM'
                          : 'Auto-Generated CRM Summary'}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#8FA49C]">
                        {lang === 'es'
                          ? 'Generado con las decisiones que marcaste en esta llamada.'
                          : 'Built automatically from the branches you clicked on this call.'}
                      </p>
                    </div>
                    <div className="flex w-full items-center gap-2 lg:w-auto">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-2 text-xs font-semibold text-[#051B14] whitespace-nowrap transition-colors hover:bg-[#34D399] lg:min-h-0 lg:flex-none lg:px-4"
                      >
                        {copiedSummary ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {copiedSummary
                            ? lang === 'es'
                              ? 'Copiado'
                              : 'Copied'
                            : lang === 'es'
                              ? 'Copiar CRM'
                              : 'Copy CRM'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={onNewCall}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#2A3B34] bg-[#16201D] px-3 py-2 text-xs font-semibold text-[#E2ECE7] whitespace-nowrap transition-colors hover:bg-[#1E2E28] lg:min-h-0 lg:px-3.5"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{lang === 'es' ? 'Nueva' : 'New Call'}</span>
                      </button>
                    </div>
                  </div>

                  <pre className="cockpit-scroll mt-2.5 min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-[1.45] text-[#D8E5DF] lg:mt-4 lg:overflow-x-auto lg:text-xs lg:leading-relaxed">
                    {crmSummaryText}
                  </pre>
                </div>

                {/* Quick Optional Final ACW Adjustments */}
                <div
                  className={`${
                    mobileStep9Tab === 'edit'
                      ? 'cockpit-scroll flex-1 overflow-y-auto'
                      : 'hidden'
                  } rounded-xl border border-[#212E29] bg-[#111816] p-3 space-y-2.5 lg:block lg:p-5 lg:space-y-4`}
                >
                  <h3 className="hidden text-xs font-semibold text-[#E2ECE7] lg:block">
                    {lang === 'es'
                      ? 'Ajustes finales opcionales (se actualizan arriba al instante)'
                      : 'Quick optional final notes (live-updates summary above)'}
                  </h3>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:gap-3">
                    <div>
                      <label className="block text-[11px] text-[#8FA49C]">
                        {lang === 'es' ? 'Resultado / Disposición' : 'Disposition / Outcome'}
                      </label>
                      <select
                        value={call.outcome}
                        onChange={(e) =>
                          onUpdateCall({ outcome: e.target.value as CallOutcome })
                        }
                        className="mt-1 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1.5 text-xs text-[#F3F7F5] focus:border-[#10B981] focus:outline-none lg:px-3 lg:py-2"
                      >
                        {OUTCOME_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {getOutcomeLabel(opt, lang)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#8FA49C]">
                        {lang === 'es'
                          ? 'Idioma o accesibilidad'
                          : 'Language / Accessibility'}
                      </label>
                      <input
                        type="text"
                        value={call.languageNeeds}
                        onChange={(e) => onUpdateCall({ languageNeeds: e.target.value })}
                        placeholder={lang === 'es' ? 'Ej. Español, audición...' : 'e.g. Spanish, hard of hearing...'}
                        className="mt-1 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:px-3 lg:py-2"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#8FA49C]">
                        {lang === 'es' ? 'Cuidador / Familiar' : 'Caregiver involvement'}
                      </label>
                      <input
                        type="text"
                        value={call.caregiverNotes}
                        onChange={(e) => onUpdateCall({ caregiverNotes: e.target.value })}
                        placeholder={lang === 'es' ? 'Ej. Hija ayudará con iPad...' : 'e.g. Daughter helps with device...'}
                        className="mt-1 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:px-3 lg:py-2"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#8FA49C]">
                        {lang === 'es' ? 'Motivo / Callback' : 'Decline / Callback window'}
                      </label>
                      <input
                        type="text"
                        value={call.outcome === 'callback' ? call.callbackTime : call.declineReason}
                        onChange={(e) =>
                          call.outcome === 'callback'
                            ? onUpdateCall({ callbackTime: e.target.value })
                            : onUpdateCall({ declineReason: e.target.value })
                        }
                        placeholder={
                          call.outcome === 'callback'
                            ? lang === 'es'
                              ? 'Ej. Mañana 2 PM ET'
                              : 'e.g. Tomorrow 2 PM ET'
                            : lang === 'es'
                              ? 'Ej. Ya ve a su médico...'
                              : 'e.g. Already sees PCP...'
                        }
                        className="mt-1 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:px-3 lg:py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#8FA49C]">
                      {lang === 'es' ? 'Notas adicionales / Transferencia' : 'Additional member need / notes'}
                    </label>
                    <input
                      type="text"
                      value={call.additionalNotes}
                      onChange={(e) => onUpdateCall({ additionalNotes: e.target.value })}
                      placeholder={
                        lang === 'es'
                          ? 'Ej. Preguntó por LiveHealthy, warm transfer...'
                          : 'e.g. Asked about LiveHealthy card, warm transfer...'
                      }
                      className="mt-1 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:px-3 lg:py-2"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs">
                    <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-2 text-[#FCA5A5]">
                      <input
                        type="checkbox"
                        checked={call.doNotCall}
                        onChange={(e) => onUpdateCall({ doNotCall: e.target.checked })}
                        className="h-4 w-4 accent-[#DC2626]"
                      />
                      <span>{lang === 'es' ? 'Do-Not-Call (DNC)' : 'Do-Not-Call (DNC)'}</span>
                    </label>

                    <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-2 text-[#D1DDD8]">
                      <input
                        type="checkbox"
                        checked={call.medicinesReadyProvided}
                        onChange={(e) =>
                          onUpdateCall({ medicinesReadyProvided: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#10B981]"
                      />
                      <span>{lang === 'es' ? 'Medicinas listas' : 'Medicines-ready'}</span>
                    </label>

                    <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-2 text-[#D1DDD8]">
                      <input
                        type="checkbox"
                        checked={call.reminderExplained}
                        onChange={(e) =>
                          onUpdateCall({ reminderExplained: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#10B981]"
                      />
                      <span>{lang === 'es' ? 'Recordatorio' : 'Reminder explained'}</span>
                    </label>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* PRIMARY LIVE TELEPROMPTER SURFACE */}
                <div
                  className={`cockpit-scroll min-h-0 flex-1 overflow-y-auto rounded-xl border px-3.5 py-3 whitespace-pre-line lg:flex-none lg:overflow-visible lg:px-7 lg:py-7 ${mobileTeleprompterClass} lg:text-[21px] lg:leading-[1.72] ${
                    node.isVerbatim
                      ? 'border-[#D97706]/70 bg-[#21190B] text-[#FEF3C7]'
                      : 'border-[#212E29] bg-[#111816] text-[#F3F7F5]'
                  }`}
                >
                  {resolvedSegments.map((seg, idx) => {
                    if (seg.kind === 'spoken') {
                      return <span key={idx}>{seg.text}</span>;
                    }
                    if (seg.kind === 'variable') {
                      const resolved = resolveVariable(seg);
                      return (
                        <span
                          key={idx}
                          title={seg.varKey}
                          className={
                            resolved.isFilled
                              ? 'font-semibold text-[#34D399] underline decoration-[#10B981]/50 underline-offset-4'
                              : 'font-semibold text-[#E879F9]'
                          }
                        >
                          {resolved.text}
                        </span>
                      );
                    }
                    if (seg.kind === 'instruction') {
                      return (
                        <span
                          key={idx}
                          className={`my-1.5 block italic text-[#7CC7A8] lg:my-2 lg:text-[15px] lg:leading-relaxed ${mobileInstructionClass}`}
                        >
                          {seg.text.trim()}
                        </span>
                      );
                    }
                    if (seg.kind === 'branch') {
                      return (
                        <span
                          key={idx}
                          className="font-semibold text-[#FCA5A5]"
                        >
                          {seg.text}
                        </span>
                      );
                    }
                    if (seg.kind === 'note') {
                      return (
                        <span
                          key={idx}
                          className="text-xs font-semibold text-[#34D399] lg:text-sm"
                        >
                          {seg.text}
                        </span>
                      );
                    }
                    return <span key={idx}>{seg.text}</span>;
                  })}
                </div>

                {/* CONTEXTUAL INLINE LIVE INPUTS */}
                {node.id === 'n1-member' && (
                  <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-1.5 text-xs lg:flex-wrap lg:gap-3 lg:px-4 lg:py-3">
                    <label
                      htmlFor="step1-join-year"
                      className="shrink-0 text-[11px] font-medium text-[#8FA49C] lg:text-xs"
                    >
                      {lang === 'es' ? 'Miembro desde:' : 'Member since:'}
                    </label>
                    <input
                      id="step1-join-year"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={4}
                      value={call.memberSinceYear}
                      onChange={(e) =>
                        onUpdateCall({
                          memberSinceYear: e.target.value.replace(/\D/g, '').slice(0, 4),
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') e.currentTarget.blur();
                      }}
                      placeholder="2021"
                      className="w-20 rounded-md border border-[#24332D] bg-[#0B0F0E] px-2 py-1 font-mono text-xs text-[#F3F7F5] tabular-nums placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:w-28 lg:px-2.5 lg:py-1.5"
                    />
                    <span className="truncate text-[11px] text-[#6E857C] lg:text-xs">
                      {lang === 'es'
                        ? 'Opcional (teclado numérico).'
                        : 'Optional (numeric keypad).'}
                    </span>
                  </div>
                )}

                {node.id === 'n1-callback' && (
                  <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-1.5 text-xs lg:flex-wrap lg:gap-3 lg:px-4 lg:py-3">
                    <label
                      htmlFor="step1-callback-time"
                      className="shrink-0 text-[11px] font-medium text-[#8FA49C] lg:text-xs"
                    >
                      {lang === 'es' ? 'Callback:' : 'Callback:'}
                    </label>
                    <input
                      id="step1-callback-time"
                      type="text"
                      value={call.callbackTime}
                      onChange={(e) =>
                        onUpdateCall({ callbackTime: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') e.currentTarget.blur();
                      }}
                      placeholder={
                        lang === 'es'
                          ? 'Ej. Mañana 2:00 PM ET'
                          : 'e.g. Tomorrow 2:00 PM ET'
                      }
                      className="min-w-0 flex-1 rounded-md border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:py-1.5 lg:px-3"
                    />
                  </div>
                )}

                {node.id === 'n4-concern' && (
                  <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-1.5 text-xs lg:flex-wrap lg:gap-3 lg:px-4 lg:py-3">
                    <label
                      htmlFor="step4-concern"
                      className="shrink-0 text-[11px] font-medium text-[#8FA49C] lg:text-xs"
                    >
                      {lang === 'es' ? 'Objeción:' : 'Concern:'}
                    </label>
                    <input
                      id="step4-concern"
                      type="text"
                      value={call.memberConcern}
                      onChange={(e) =>
                        onUpdateCall({ memberConcern: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') e.currentTarget.blur();
                      }}
                      placeholder={
                        lang === 'es'
                          ? 'Ej. Ya ve a su doctor, mascotas...'
                          : 'e.g. Already sees doctor, privacy...'
                      }
                      className="min-w-0 flex-1 rounded-md border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:py-1.5 lg:px-3"
                    />
                  </div>
                )}

                {node.id === 'n4-decline' && (
                  <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-1.5 text-xs lg:flex-wrap lg:gap-3 lg:px-4 lg:py-3">
                    <input
                      id="step4-decline-reason"
                      type="text"
                      value={call.declineReason}
                      onChange={(e) =>
                        onUpdateCall({ declineReason: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') e.currentTarget.blur();
                      }}
                      placeholder={
                        lang === 'es'
                          ? 'Motivo de rechazo (CRM)...'
                          : 'Decline reason (CRM)...'
                      }
                      className="min-w-0 flex-1 rounded-md border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:py-1.5 lg:px-3"
                    />
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#FCA5A5] lg:text-xs">
                      <input
                        type="checkbox"
                        checked={call.doNotCall}
                        onChange={(e) =>
                          onUpdateCall({ doNotCall: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#DC2626]"
                      />
                      <span>DNC</span>
                    </label>
                  </div>
                )}

                {/* STEP 5 INLINE 3-POINT VERIFICATION CHECKER */}
                {node.id === 'n5-verify' && (
                  <div className="shrink-0 rounded-xl border border-[#212E29] bg-[#0F1513] px-2.5 py-2 space-y-1.5 lg:p-4 lg:space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold lg:text-xs">
                        {isPhiUnlocked ? (
                          <Unlock className="h-3.5 w-3.5 shrink-0 text-[#34D399] lg:h-4 lg:w-4" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 shrink-0 text-[#FBBF24] lg:h-4 lg:w-4" />
                        )}
                        <span
                          className={`truncate ${
                            isPhiUnlocked ? 'text-[#34D399]' : 'text-[#FBBF24]'
                          }`}
                        >
                          {isPhiUnlocked
                            ? lang === 'es'
                              ? 'PHI Desbloqueado (3+ puntos)'
                              : 'PHI Unlocked (3+ points)'
                            : lang === 'es'
                              ? 'Marca 3 puntos que diga el miembro'
                              : 'Check 3 member-stated points'}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 font-mono text-xs font-bold tabular-nums ${
                          isPhiUnlocked ? 'text-[#34D399]' : 'text-[#FBBF24]'
                        }`}
                      >
                        {call.verifiedPoints.length}/3
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-1 lg:gap-2">
                      {VERIFY_POINT_LABELS.map((pt) => {
                        const checked = call.verifiedPoints.includes(pt);
                        const shortLabel = SHORT_VERIFY_LABELS[pt]?.[lang] ?? pt;
                        return (
                          <button
                            key={pt}
                            type="button"
                            onClick={() => onToggleVerifyPoint(pt)}
                            className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-1 py-1.5 text-[11px] font-semibold transition-colors lg:min-h-0 lg:px-2.5 lg:py-2 lg:text-xs ${
                              checked
                                ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                                : 'border-[#24332D] bg-[#111816] text-[#8FA49C] hover:text-[#F3F7F5]'
                            }`}
                          >
                            {checked && (
                              <Check className="h-3 w-3 shrink-0 text-[#34D399] lg:h-3.5 lg:w-3.5" />
                            )}
                            <span className="truncate lg:hidden">{shortLabel}</span>
                            <span className="hidden truncate lg:inline">{pt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 5 VERIFIED: Numeric Year + Fast 2-Tap Prior CCV Picker */}
                {node.id === 'n5-verified' && (
                  <div className="grid shrink-0 grid-cols-2 gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-2 text-xs lg:gap-3 lg:p-4">
                    <div>
                      <label
                        htmlFor="step5-join-year"
                        className="block text-[10px] text-[#8FA49C] lg:text-[11px]"
                      >
                        {lang === 'es' ? 'Miembro desde (<Year>)' : 'Since (<Year>)'}
                      </label>
                      <input
                        id="step5-join-year"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={4}
                        value={call.memberSinceYear}
                        onChange={(e) =>
                          onUpdateCall({
                            memberSinceYear: e.target.value
                              .replace(/\D/g, '')
                              .slice(0, 4),
                          })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') e.currentTarget.blur();
                        }}
                        placeholder="2021"
                        className="mt-0.5 h-8 w-full rounded-md border border-[#24332D] bg-[#0B0F0E] px-2 font-mono text-xs text-[#F3F7F5] tabular-nums placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:mt-1 lg:h-9 lg:px-2.5"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-[#8FA49C] lg:text-[11px]">
                        {lang === 'es' ? 'CCV previa (Mes/Año)' : 'Prior CCV (Month/Year)'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPriorCcvPickerOpen(true)}
                        className="mt-0.5 flex h-8 w-full items-center justify-between gap-1.5 rounded-md border border-[#24332D] bg-[#0B0F0E] px-2 text-left text-xs transition-colors hover:border-[#10B981]/60 lg:mt-1 lg:h-9 lg:px-2.5"
                      >
                        <span
                          className={`truncate ${
                            call.priorCcvDate
                              ? 'font-medium text-[#34D399]'
                              : 'text-[#5B7068]'
                          }`}
                        >
                          {call.priorCcvDate ||
                            (lang === 'es' ? 'Elegir mes/año...' : 'Pick month/year...')}
                        </span>
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 7 FAST TOUCH SCHEDULER (Bottom Sheet trigger on mobile, Inline on desktop) */}
                {isSchedulingStep && (
                  <>
                    <button
                      type="button"
                      onClick={() => setScheduleDrawerOpen(true)}
                      className="flex min-h-[42px] shrink-0 items-center justify-between gap-2 rounded-xl border border-[#10B981]/50 bg-[#10201A] px-3 py-2 text-left text-xs transition-colors active:bg-[#162C24] lg:hidden"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <CalendarClock className="h-4 w-4 shrink-0 text-[#34D399]" />
                        <span className="truncate font-medium text-[#ECFDF5]">
                          {filledScheduleSummary
                            ? filledScheduleSummary
                            : lang === 'es'
                              ? 'Elegir día, bloque (8–12 / 12–4 / 4–8) y contacto'
                              : 'Pick day, block (8–12 / 12–4 / 4–8) & contact'}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold text-[#34D399] whitespace-nowrap">
                        {lang === 'es' ? 'Agendar' : 'Schedule'}
                      </span>
                    </button>

                    <div className="hidden lg:block">
                      <FastSchedulePicker
                        lang={lang}
                        nodeId={node.id}
                        call={call}
                        isMobileSheet={false}
                        onUpdateCall={onUpdateCall}
                      />
                    </div>
                  </>
                )}

                {/* STEP 8 RECAP QUICK PREP CHECK & MODE SWITCHER */}
                {isRecapStep && (
                  <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-1.5 text-[11px] lg:flex-wrap lg:gap-3 lg:px-4 lg:py-3 lg:text-xs">
                    <label className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 text-[#D1DDD8]">
                      <input
                        type="checkbox"
                        checked={call.medicinesReadyProvided}
                        onChange={(e) =>
                          onUpdateCall({ medicinesReadyProvided: e.target.checked })
                        }
                        className="h-3.5 w-3.5 shrink-0 accent-[#10B981]"
                      />
                      <span className="truncate">
                        {lang === 'es' ? 'Medicinas y preguntas' : 'Medicines & questions'}
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        onJumpNode(
                          node.id === 'n8-recap-virtual'
                            ? 'n8-recap-inhome'
                            : 'n8-recap-virtual'
                        )
                      }
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#34D399] whitespace-nowrap hover:underline"
                    >
                      <PhoneForwarded className="h-3.5 w-3.5" />
                      <span>
                        {node.id === 'n8-recap-virtual'
                          ? 'In-Home / VoW'
                          : lang === 'es'
                            ? 'Guion Video'
                            : 'Video prep'}
                      </span>
                    </button>
                  </div>
                )}

                {/* STEP 8 CLOSE QUICK CHECKBOXES */}
                {node.id === 'n8-close' && (
                  <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-1.5 text-[11px] lg:flex-wrap lg:justify-start lg:gap-5 lg:px-4 lg:py-3 lg:text-xs">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[#D1DDD8]">
                      <input
                        type="checkbox"
                        checked={call.reminderExplained}
                        onChange={(e) =>
                          onUpdateCall({ reminderExplained: e.target.checked })
                        }
                        className="h-3.5 w-3.5 shrink-0 accent-[#10B981]"
                      />
                      <span className="truncate">
                        {lang === 'es'
                          ? `Recordatorio ${prefs.cloverReminderPhone}`
                          : `Reminder ${prefs.cloverReminderPhone}`}
                      </span>
                    </label>

                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[#D1DDD8]">
                      <input
                        type="checkbox"
                        checked={call.teachBackConfirmed}
                        onChange={(e) =>
                          onUpdateCall({ teachBackConfirmed: e.target.checked })
                        }
                        className="h-3.5 w-3.5 shrink-0 accent-[#10B981]"
                      />
                      <span>Teach-back OK</span>
                    </label>
                  </div>
                )}

                {/* COMPLIANCE GUARDRAIL LINE */}
                <button
                  type="button"
                  onClick={() => setRuleExpandedMobile((prev) => !prev)}
                  className="flex w-full shrink-0 items-start justify-between gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-1.5 text-left text-[11px] leading-snug text-[#B7C7C0] lg:pointer-events-none lg:px-5 lg:py-3 lg:text-xs lg:leading-relaxed"
                >
                  <p className={ruleExpandedMobile ? '' : 'line-clamp-1 lg:line-clamp-none'}>
                    <span className="font-semibold text-[#34D399]">
                      {lang === 'es' ? 'Regla: ' : 'Rule: '}
                    </span>
                    {complianceText}
                  </p>
                  <span className="mt-0.5 shrink-0 text-[#6E857C] lg:hidden">
                    {ruleExpandedMobile ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </span>
                </button>

                {/* PINNED THUMB-ZONE DECISION BRANCHING BUTTONS */}
                <div className="shrink-0 lg:pt-1">
                  <div className="hidden items-center justify-between lg:flex">
                    <h2 className="text-xs font-semibold text-[#8FA49C]">
                      {lang === 'es'
                        ? '¿Qué ocurre ahora en la llamada? Elige o presiona 1–4'
                        : 'What happened on the call? Click or press 1–4'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 lg:mt-3 lg:grid-cols-2 lg:gap-3">
                    {node.choices.map((choice, idx) => {
                      const toneStyles =
                        choice.tone === 'primary'
                          ? 'border-[#10B981]/50 bg-[#12261F] hover:bg-[#173329] active:bg-[#1A3B2F] text-[#ECFDF5]'
                          : choice.tone === 'caution'
                            ? 'border-amber-500/45 bg-[#1F1A10] hover:bg-[#2A2315] active:bg-[#332B19] text-[#FEF3C7]'
                            : choice.tone === 'danger'
                              ? 'border-red-500/45 bg-[#231416] hover:bg-[#2F191C] active:bg-[#3A1F23] text-[#FEE2E2]'
                              : 'border-[#24332D] bg-[#141D1A] hover:bg-[#1B2823] active:bg-[#20302A] text-[#E2ECE7]';

                      const badgeStyles =
                        choice.tone === 'primary'
                          ? 'border-[#10B981]/50 bg-[#0B1914] text-[#34D399]'
                          : choice.tone === 'caution'
                            ? 'border-amber-500/40 bg-[#141009] text-[#FBBF24]'
                            : choice.tone === 'danger'
                              ? 'border-red-500/40 bg-[#180C0E] text-[#FCA5A5]'
                              : 'border-[#2D3E37] bg-[#0B0F0E] text-[#9CAFA7]';

                      const showMobileHint =
                        node.choices.length <= 2 && Boolean(choice.hintEs || choice.hintEn);

                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => onChoose(choice)}
                          className={`group flex min-h-[44px] items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors lg:min-h-[64px] lg:gap-3 lg:px-4 lg:py-3.5 ${toneStyles}`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5 lg:items-start lg:gap-3">
                            <span
                              aria-hidden="true"
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-semibold tabular-nums lg:mt-0.5 lg:h-6 lg:w-6 lg:text-xs ${badgeStyles}`}
                            >
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold leading-tight lg:text-[15px] lg:leading-snug">
                                {lang === 'es' ? choice.labelEs : choice.labelEn}
                              </p>
                              {(choice.hintEs || choice.hintEn) && (
                                <p
                                  className={`${
                                    showMobileHint ? 'mt-0.5 truncate text-[11px]' : 'hidden'
                                  } opacity-75 lg:mt-1 lg:block lg:whitespace-normal lg:text-xs`}
                                >
                                  {applyCustomPhonesToText(
                                    (lang === 'es' ? choice.hintEs : choice.hintEn) ?? '',
                                    prefs
                                  )}
                                </p>
                              )}
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mobile Modular Sheet Overlay for Step 7 Fast Scheduler */}
      {isSchedulingStep && scheduleDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setScheduleDrawerOpen(false)}
        >
          <div
            className="max-h-[88dvh] overflow-y-auto rounded-t-2xl border-t border-[#24332D] bg-[#111816] px-4 pb-5 pt-3 shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#2B3E37]" />
            <FastSchedulePicker
              lang={lang}
              nodeId={node.id}
              call={call}
              isMobileSheet={true}
              onUpdateCall={onUpdateCall}
              onCloseSheet={() => setScheduleDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Fast 2-Tap Prior CCV Picker Modal */}
      <PriorCcvPickerModal
        open={priorCcvPickerOpen}
        lang={lang}
        value={call.priorCcvDate}
        onChange={(nextVal) => onUpdateCall({ priorCcvDate: nextVal })}
        onClose={() => setPriorCcvPickerOpen(false)}
      />

      {/* Manual Per-Step Script Editor Modal */}
      <ScriptEditorModal
        open={scriptEditorOpen}
        lang={lang}
        nodeTitle={lang === 'es' ? node.titleEs : node.titleEn}
        initialText={editableInitialText}
        isCustomized={isScriptCustomized}
        onSave={(nextText) => onSaveCustomScript(node.id, nextText)}
        onResetDefault={() => onResetCustomScript(node.id)}
        onClose={() => setScriptEditorOpen(false)}
      />
    </div>
  );
}
