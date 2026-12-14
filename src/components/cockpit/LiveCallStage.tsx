import { RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarCheck,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Flag,
  Gift,
  Lock,
  MapPin,
  Pencil,
  PhoneForwarded,
  PhoneIncoming,
  PhoneOutgoing,
  RotateCcw,
  Type,
  Unlock,
  UserCheck,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import {
  CallComplianceSummary,
  ComplianceReportTab,
} from '../../data/complianceReports';
import {
  DecisionChoice,
  DecisionNode,
  getInboundIntentMeta,
  INBOUND_MOCK_INTENTS,
} from '../../data/decisionGraph';
import {
  AgentPrefs,
  CallDirection,
  CallOutcome,
  InboundIntent,
  Lang,
  LiveCallState,
  MobileTextScale,
  PreferredTimeOfDay,
  ScriptSegment,
} from '../../types';
import {
  buildCrmSummary,
  buildHouseholdCrmSummary,
  copyTextToClipboard,
  getOutcomeLabel,
  VERIFY_POINT_LABELS,
} from '../../utils/crmSummary';
import { buildSlotScriptString } from '../../utils/dateBlocks';
import {
  MissingStepCheckItem,
  StepCheckId,
} from '../../utils/stepCheckGuard';
import {
  applyCustomPhonesToText,
  getCustomScriptForLang,
  getDefaultSegmentsForLang,
  getNodePhoneContext,
  resolveNodeSegments,
  serializeSegmentsToEditableText,
} from '../../utils/scriptCustomization';
import {
  FastSchedulePicker,
  HoldTimerState,
} from './FastSchedulePicker';
import { PriorCcvPickerModal } from './PriorCcvPickerModal';
import {
  NpNotesPanel,
  QaSystemsChecklist,
  StateVendorSelector,
} from './QaClosePanels';
import { ScriptEditorModal } from './ScriptEditorModal';

interface LiveCallStageProps {
  prefs: AgentPrefs;
  call: LiveCallState;
  members: LiveCallState[];
  activeMemberIndex: number;
  compliance: CallComplianceSummary;
  node: DecisionNode;
  canGoBack: boolean;
  memberInputRef: RefObject<HTMLInputElement | null>;
  onCycleMobileTextScale: () => void;
  onChangeCallDirection: (direction: CallDirection) => void;
  onSelectInboundIntent: (intent: InboundIntent, jumpDirectIfVerified?: boolean) => void;
  onSaveCustomScript: (nodeId: string, text: string) => void;
  onResetCustomScript: (nodeId: string) => void;
  onAddHouseholdMember: () => void;
  onSelectHouseholdMember: (idx: number) => void;
  onRemoveHouseholdMember: (idx: number) => void;
  onUpdateCall: (patch: Partial<LiveCallState>) => void;
  onSetKahunaCompleted: (done: boolean) => void;
  onSetEnrollmentEmailSent: (sent: boolean) => void;
  onSetGrievanceFlagged: (flagged: boolean) => void;
  onSetGrievanceEmailSent: (sent: boolean) => void;
  onOpenReports: (tab?: ComplianceReportTab) => void;
  onToggleVerifyPoint: (point: string) => void;
  onChoose: (choice: DecisionChoice) => void;
  onGoBack: () => void;
  onJumpNode: (nodeId: string) => void;
  onOpenSettings: () => void;
  onOpenCareLinkGuide: () => void;
  onNewCall: () => void;
  laptopMode?: boolean;
  laptopTextScale?: MobileTextScale;
  onCycleLaptopTextScale?: () => void;
  missingStepChecks?: MissingStepCheckItem[];
  guardPromptTick?: number;
  onBypassStepGuard?: () => void;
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
  'CPID (Last 4)': { es: 'CPID', en: 'CPID' },
  Address: { es: 'Dir.', en: 'Addr' },
  'Full Name': { es: 'Nombre', en: 'Name' },
  DOB: { es: 'DOB', en: 'DOB' },
  'Phone Number': { es: 'Tel.', en: 'Phone' },
};

const RELATION_PRESETS = [
  { value: 'Spouse', labelEs: 'Esposo/a', labelEn: 'Spouse' },
  { value: 'Son/Daughter', labelEs: 'Hijo/a', labelEn: 'Child' },
  { value: 'Caregiver', labelEs: 'Cuidador', labelEn: 'Caregiver' },
  { value: 'Other', labelEs: 'Otro', labelEn: 'Other' },
] as const;

export function LiveCallStage({
  prefs,
  call,
  members,
  activeMemberIndex,
  compliance,
  node,
  canGoBack,
  memberInputRef,
  onCycleMobileTextScale,
  onChangeCallDirection,
  onSelectInboundIntent,
  onSaveCustomScript,
  onResetCustomScript,
  onAddHouseholdMember,
  onSelectHouseholdMember,
  onRemoveHouseholdMember,
  onUpdateCall,
  onSetKahunaCompleted,
  onSetEnrollmentEmailSent,
  onSetGrievanceFlagged,
  onSetGrievanceEmailSent,
  onOpenReports,
  onToggleVerifyPoint,
  onChoose,
  onGoBack,
  onJumpNode,
  onOpenSettings,
  onOpenCareLinkGuide,
  onNewCall,
  laptopMode = false,
  laptopTextScale = 'normal',
  onCycleLaptopTextScale,
  missingStepChecks = [],
  guardPromptTick = 0,
  onBypassStepGuard,
}: LiveCallStageProps) {
  const stageRootRef = useRef<HTMLDivElement | null>(null);
  const missingCheckIds = useMemo<Set<StepCheckId>>(
    () => new Set(missingStepChecks.map((item) => item.id)),
    [missingStepChecks]
  );

  useEffect(() => {
    if (!guardPromptTick || missingStepChecks.length === 0) return;
    const timer = window.setTimeout(() => {
      const target = stageRootRef.current?.querySelector<HTMLElement>(
        '[data-step-check-missing="true"]'
      );
      target?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
    return () => window.clearTimeout(timer);
  }, [guardPromptTick, missingStepChecks.length]);
  const [copiedSingle, setCopiedSingle] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [ruleExpandedMobile, setRuleExpandedMobile] = useState(false);
  const [priorCcvPickerOpen, setPriorCcvPickerOpen] = useState(false);
  const [scriptEditorOpen, setScriptEditorOpen] = useState(false);
  const [intentChangerOpen, setIntentChangerOpen] = useState(false);
  const [mobileStep9Tab, setMobileStep9Tab] = useState<'summary' | 'npNotes' | 'edit'>('summary');
  const [desktopStep9DocTab, setDesktopStep9DocTab] = useState<'summary' | 'npNotes'>('summary');

  // Lifted brief-hold stopwatch state (persists seamlessly across Step 6 -> Step 7)
  const [holdActive, setHoldActive] = useState(false);
  const [holdElapsedSec, setHoldElapsedSec] = useState(0);
  const [holdJustResumed, setHoldJustResumed] = useState(false);
  const holdStartedAtRef = useRef<number | null>(null);
  const holdAccumulatedRef = useRef<number>(0);

  const lang: Lang = prefs.lang;
  const scriptLang: Lang = prefs.scriptLang;
  const agentName = prefs.agentName;
  const mobileTextScale = prefs.mobileTextScale;

  // Reset transient mobile panels when navigating between steps or household members
  useEffect(() => {
    setRuleExpandedMobile(false);
    setPriorCcvPickerOpen(false);
    setScriptEditorOpen(false);
    setIntentChangerOpen(false);
    if (node.id === 'n9-acw') {
      setMobileStep9Tab('summary');
    }
  }, [node.id, call.id]);

  // Reset hold stopwatch when starting a new call or switching household member
  useEffect(() => {
    setHoldActive(false);
    setHoldElapsedSec(0);
    setHoldJustResumed(false);
    holdStartedAtRef.current = null;
    holdAccumulatedRef.current = 0;
  }, [call.id]);

  // Drift-free 500ms tick while hold timer is active
  useEffect(() => {
    if (!holdActive) return;
    if (holdStartedAtRef.current === null) {
      holdStartedAtRef.current = Date.now();
    }
    const tick = () => {
      if (holdStartedAtRef.current === null) return;
      const deltaSec = Math.floor((Date.now() - holdStartedAtRef.current) / 1000);
      setHoldElapsedSec(holdAccumulatedRef.current + deltaSec);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [holdActive]);

  const handleStartHold = useCallback(() => {
    if (holdActive) return;
    holdStartedAtRef.current = Date.now();
    setHoldActive(true);
    setHoldJustResumed(false);
  }, [holdActive]);

  const handleResumeHold = useCallback(() => {
    if (!holdActive) return;
    if (holdStartedAtRef.current !== null) {
      const deltaSec = Math.floor((Date.now() - holdStartedAtRef.current) / 1000);
      holdAccumulatedRef.current += deltaSec;
      setHoldElapsedSec(holdAccumulatedRef.current);
    }
    holdStartedAtRef.current = null;
    setHoldActive(false);
    setHoldJustResumed(true);
  }, [holdActive]);

  const handleResetHold = useCallback(() => {
    setHoldActive(false);
    setHoldElapsedSec(0);
    setHoldJustResumed(false);
    holdStartedAtRef.current = null;
    holdAccumulatedRef.current = 0;
  }, []);

  const handleDismissHoldResume = useCallback(() => {
    setHoldJustResumed(false);
  }, []);

  const holdState: HoldTimerState = useMemo(
    () => ({
      active: holdActive,
      elapsedSec: holdElapsedSec,
      justResumed: holdJustResumed,
    }),
    [holdActive, holdElapsedSec, holdJustResumed]
  );

  const handleSelectPreferredTimeOfDay = useCallback(
    (pref: PreferredTimeOfDay) => {
      const patch: Partial<LiveCallState> = { preferredTimeOfDay: pref };
      const concreteBlock =
        pref === 'morning' || pref === 'afternoon' || pref === 'evening'
          ? pref
          : '';
      if (concreteBlock) {
        if (!call.slot1Meta.block && !call.slotOption1.trim()) {
          const nextSlot1Meta = { ...call.slot1Meta, block: concreteBlock };
          patch.slot1Meta = nextSlot1Meta;
          if (nextSlot1Meta.dateIso) {
            patch.slotOption1 = buildSlotScriptString(
              nextSlot1Meta.dateIso,
              concreteBlock,
              '',
              scriptLang
            );
          }
        }
        if (!call.slot2Meta.block && !call.slotOption2.trim()) {
          const nextSlot2Meta = { ...call.slot2Meta, block: concreteBlock };
          patch.slot2Meta = nextSlot2Meta;
          if (nextSlot2Meta.dateIso) {
            patch.slotOption2 = buildSlotScriptString(
              nextSlot2Meta.dateIso,
              concreteBlock,
              '',
              scriptLang
            );
          }
        }
      }
      onUpdateCall(patch);
    },
    [
      call.slot1Meta,
      call.slot2Meta,
      call.slotOption1,
      call.slotOption2,
      onUpdateCall,
      scriptLang,
    ]
  );

  const customScriptRaw = getCustomScriptForLang(
    prefs.customScripts,
    node.id,
    scriptLang
  );
  const isScriptCustomized = Boolean(customScriptRaw);

  const resolvedSegments = useMemo(
    () => resolveNodeSegments(node.id, node.segments, prefs),
    [node.id, node.segments, prefs]
  );

  const recentMemberYears = useMemo(() => {
    const yr = new Date().getFullYear();
    return [yr, yr - 1, yr - 2, yr - 3, yr - 4, yr - 5].map(String);
  }, []);

  const trimmedMemberSince = call.memberSinceYear.trim();
  const hasMemberSince = trimmedMemberSince.length > 0;
  const isCustomMemberYear =
    hasMemberSince && !recentMemberYears.includes(trimmedMemberSince);
  const hasPriorCcvActive = Boolean(call.hasPriorCcv || call.priorCcvDate.trim());

  const isOutboundCall = prefs.callDirection !== 'inbound';
  const showMemberSinceLine = isOutboundCall && hasMemberSince;
  const isVerbatimDisplay = Boolean(
    node.isVerbatim || (node.id === 'n5-verified' && !isOutboundCall)
  );
  const activeInboundIntentMeta = !isOutboundCall
    ? getInboundIntentMeta(call.inboundIntent)
    : undefined;
  const visibleChoices = node.choices;

  const renderInboundIntentIcon = (id: Exclude<InboundIntent, ''>) => {
    switch (id) {
      case 'cancel':
        return <XCircle className="h-3.5 w-3.5 shrink-0" />;
      case 'reschedule':
        return <CalendarClock className="h-3.5 w-3.5 shrink-0" />;
      case 'confirm':
        return <CalendarCheck className="h-3.5 w-3.5 shrink-0" />;
      case 'temp_address':
        return <MapPin className="h-3.5 w-3.5 shrink-0" />;
      case 'missed_visit':
        return <AlertTriangle className="h-3.5 w-3.5 shrink-0" />;
      case 'rewards_benefits':
        return <Gift className="h-3.5 w-3.5 shrink-0" />;
    }
  };

  const displayedSegments = useMemo<ScriptSegment[]>(() => {
    if (node.id !== 'n5-verified' || isScriptCustomized) {
      return resolvedSegments;
    }

    const segments: ScriptSegment[] = [];
    if (scriptLang === 'es') {
      if (!isOutboundCall) {
        segments.push({
          kind: 'spoken',
          text: 'Muchas gracias por verificar su información.\n\n',
        });

        if (hasPriorCcvActive) {
          segments.push(
            { kind: 'spoken', text: 'Veo que tuvo una Clover Care Visit en ' },
            { kind: 'variable', text: '<Month/Year>', varKey: '<Month/Year>' },
            { kind: 'spoken', text: '. Esta visita será similar.\n\n' }
          );
        }

        segments.push({
          kind: 'spoken',
          text: 'Para explicarle brevemente, esta es una visita de bienestar sin costo de unos 30 minutos incluida en sus beneficios de Clover. Un proveedor de atención de Clover revisará sus medicamentos, responderá sus preguntas y revisará su salud general, sin necesidad de viajar. Además, los miembros que completen una visita elegible pueden obtener una recompensa de $150.\n\nVeamos ahora cuál es la mejor opción de visita para usted.',
        });

        segments.push({
          kind: 'instruction',
          text: 'No nombre a los médicos del miembro a menos que exista un motivo claro relacionado con la atención para hacerlo.',
        });
        return segments;
      }

      if (showMemberSinceLine) {
        segments.push(
          { kind: 'spoken', text: 'Gracias. Y gracias por ser miembro de Clover desde ' },
          { kind: 'variable', text: '<Year>', varKey: '<Year>' },
          { kind: 'spoken', text: hasPriorCcvActive ? '.\n' : '.' }
        );
      } else {
        segments.push({
          kind: 'spoken',
          text: hasPriorCcvActive ? 'Gracias.\n' : 'Gracias.',
        });
      }

      if (hasPriorCcvActive) {
        segments.push(
          { kind: 'spoken', text: 'Veo que tuvo una Clover Care Visit en ' },
          { kind: 'variable', text: '<Month/Year>', varKey: '<Month/Year>' },
          { kind: 'spoken', text: '. Esta visita será similar.' }
        );
      }

      segments.push({
        kind: 'instruction',
        text: 'No nombre a los médicos del miembro a menos que exista un motivo claro relacionado con la atención para hacerlo.',
      });
      return segments;
    }

    if (!isOutboundCall) {
      segments.push({
        kind: 'spoken',
        text: 'Thank you so much for verifying your information.\n\n',
      });

      if (hasPriorCcvActive) {
        segments.push(
          { kind: 'spoken', text: 'I see that you had a Clover Care Visit in ' },
          { kind: 'variable', text: '<Month/Year>', varKey: '<Month/Year>' },
          { kind: 'spoken', text: '. This visit will be similar.\n\n' }
        );
      }

      segments.push({
        kind: 'spoken',
        text: 'Just to share a quick overview, this is a no-charge, 30-minute wellness visit included with your Clover benefits. A Clover care provider will review your medicines, answer your questions, and check in on your overall health—with no need to travel. Plus, members who complete an eligible visit can earn a $150 reward.\n\nLet’s go ahead and look at the best visit option for you.',
      });

      segments.push({
        kind: 'instruction',
        text: 'Do not name the member’s doctors unless there is a clear care-related reason to do so.',
      });
      return segments;
    }

    if (showMemberSinceLine) {
      segments.push(
        {
          kind: 'spoken',
          text: 'Thank you. And thank you for being a Clover member since ',
        },
        { kind: 'variable', text: '<Year>', varKey: '<Year>' },
        { kind: 'spoken', text: hasPriorCcvActive ? '.\n' : '.' }
      );
    } else {
      segments.push({
        kind: 'spoken',
        text: hasPriorCcvActive ? 'Thank you.\n' : 'Thank you.',
      });
    }

    if (hasPriorCcvActive) {
      segments.push(
        { kind: 'spoken', text: 'I see that you had a Clover Care Visit in ' },
        { kind: 'variable', text: '<Month/Year>', varKey: '<Month/Year>' },
        { kind: 'spoken', text: '. This visit will be similar.' }
      );
    }

    segments.push({
      kind: 'instruction',
      text: 'Do not name the member’s doctors unless there is a clear care-related reason to do so.',
    });
    return segments;
  }, [
    node.id,
    isScriptCustomized,
    resolvedSegments,
    scriptLang,
    isOutboundCall,
    showMemberSinceLine,
    hasPriorCcvActive,
  ]);

  const nodePhoneContext = getNodePhoneContext(node.id);

  const editableInitialText = useMemo(() => {
    if (customScriptRaw) {
      return customScriptRaw;
    }
    const baseSegments =
      node.id === 'n5-verified'
        ? displayedSegments
        : getDefaultSegmentsForLang(node.id, node.segments, scriptLang);
    return serializeSegmentsToEditableText(baseSegments, prefs, nodePhoneContext);
  }, [
    customScriptRaw,
    node.id,
    node.segments,
    scriptLang,
    prefs,
    nodePhoneContext,
    displayedSegments,
  ]);

  const complianceText = useMemo(
    () =>
      applyCustomPhonesToText(
        lang === 'es' ? node.complianceEs : node.complianceEn,
        prefs,
        nodePhoneContext
      ),
    [lang, node.complianceEs, node.complianceEn, prefs, nodePhoneContext]
  );

  const crmSummaryText = useMemo(
    () => buildCrmSummary(call, agentName, prefs.cloverReminderPhone),
    [call, agentName, prefs.cloverReminderPhone]
  );

  const householdCrmSummaryText = useMemo(
    () => buildHouseholdCrmSummary(members, agentName, prefs.cloverReminderPhone),
    [members, agentName, prefs.cloverReminderPhone]
  );

  const scriptCharCount = useMemo(
    () => displayedSegments.reduce((acc, seg) => acc + seg.text.length, 0),
    [displayedSegments]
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

  const laptopTeleprompterClass = useMemo(() => {
    if (laptopTextScale === 'large') {
      return 'lg:text-[19.5px] lg:leading-[1.62]';
    }
    if (laptopTextScale === 'compact') {
      return 'lg:text-[15.5px] lg:leading-[1.52]';
    }
    return 'lg:text-[17.5px] lg:leading-[1.58]';
  }, [laptopTextScale]);

  const laptopInstructionClass = useMemo(() => {
    if (laptopTextScale === 'large') return 'lg:text-[14.5px] lg:leading-relaxed';
    if (laptopTextScale === 'compact') return 'lg:text-[12.5px] lg:leading-snug';
    return 'lg:text-[13.5px] lg:leading-snug';
  }, [laptopTextScale]);

  const laptopTextScaleShortLabel =
    laptopTextScale === 'compact' ? 'S' : laptopTextScale === 'normal' ? 'M' : 'L';

  const handleCopySingleSummary = async () => {
    const ok = await copyTextToClipboard(crmSummaryText);
    if (ok) {
      setCopiedSingle(true);
      window.setTimeout(() => setCopiedSingle(false), 2200);
    }
  };

  const handleCopyAllSummary = async () => {
    const ok = await copyTextToClipboard(householdCrmSummaryText);
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2200);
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
    if (key === '<Authorized Rep>') {
      const repName = call.authorizedRepName.trim();
      const repRel = call.authorizedRepRelation.trim();
      if (repName) {
        return { text: repName, isFilled: true };
      }
      if (repRel) {
        return { text: repRel, isFilled: true };
      }
      return { text: seg.text, isFilled: false };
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
      const contact =
        call.confirmedContact.trim() ||
        (call.linkMethod === 'Email'
          ? call.virtualEmail.trim() || call.virtualPhone.trim()
          : call.virtualPhone.trim() || call.virtualEmail.trim());
      if (contact && call.linkMethod) {
        return { text: `${contact} (${call.linkMethod})`, isFilled: true };
      }
      if (contact) {
        return { text: contact, isFilled: true };
      }
      if (call.linkMethod === 'Email') {
        return {
          text: call.contactEmailConfirmed
            ? scriptLang === 'es'
              ? 'Enlace por Correo (confirmado en sistema)'
              : 'Email link (confirmed in system)'
            : scriptLang === 'es'
              ? 'Enlace por Correo'
              : 'Email link',
          isFilled: true,
        };
      }
      if (call.linkMethod === 'Text') {
        return {
          text: call.contactPhoneConfirmed
            ? scriptLang === 'es'
              ? 'Enlace por Texto (teléfono confirmado)'
              : 'Text link (phone confirmed)'
            : scriptLang === 'es'
              ? 'Enlace por Texto'
              : 'Text link',
          isFilled: true,
        };
      }
      if (call.contactAddressConfirmed && call.contactPhoneConfirmed) {
        return {
          text:
            scriptLang === 'es'
              ? 'Dirección y teléfono confirmados en sistema'
              : 'Address & phone confirmed in system',
          isFilled: true,
        };
      }
      if (call.contactAddressConfirmed) {
        return {
          text:
            scriptLang === 'es'
              ? 'Dirección confirmada en sistema'
              : 'Address confirmed in system',
          isFilled: true,
        };
      }
      if (call.contactPhoneConfirmed) {
        return {
          text:
            scriptLang === 'es'
              ? 'Teléfono confirmado en sistema'
              : 'Phone confirmed in system',
          isFilled: true,
        };
      }
      return { text: seg.text, isFilled: false };
    }

    return { text: seg.text, isFilled: false };
  };

  const isSchedulingStep =
    node.id === 'n7-schedule-virtual' ||
    node.id === 'n7-schedule-delivery' ||
    node.id === 'n7-schedule-vow' ||
    node.id === 'n7-schedule-inhome' ||
    node.id === 'n7-slot-taken';

  const isRecapStep =
    node.id === 'n8-recap-virtual' || node.id === 'n8-recap-inhome';

  const showSlotTakenTrigger =
    (isSchedulingStep && node.id !== 'n7-slot-taken') ||
    node.id === 'n7-consent-verbatim' ||
    isRecapStep;

  const isPhiUnlocked = call.verifiedPoints.length >= 3;

  const hasThirdPartyAuthorized =
    call.thirdPartyVerbalConsent || Boolean(call.authorizedRepName.trim());

  const thirdPartySummaryLabel = [
    call.authorizedRepName.trim() ||
      (lang === 'es' ? 'Tercero autorizado' : 'Authorized rep'),
    call.authorizedRepRelation.trim()
      ? `(${call.authorizedRepRelation.trim()})`
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={stageRootRef}
      className={`relative flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden px-3 py-2 ${
        laptopMode
          ? 'lg:px-4 lg:py-2.5'
          : 'lg:cockpit-scroll lg:block lg:overflow-y-auto lg:overflow-x-hidden lg:px-8 lg:py-6'
      }`}
    >
      <div
        className={`flex h-full min-h-0 w-full min-w-0 flex-1 flex-col gap-2 ${
          laptopMode
            ? 'lg:mx-auto lg:max-w-4xl lg:gap-2'
            : 'lg:mx-auto lg:block lg:h-auto lg:max-w-3xl lg:space-y-5'
        }`}
      >
        {/* Persistent Live Member Strip (+ Household Member Trigger) */}
        <div
          className={`w-full min-w-0 shrink-0 space-y-1.5 border-b border-[#212E29] pb-2 ${
            laptopMode ? 'lg:space-y-1.5 lg:pb-2' : 'lg:space-y-2.5 lg:pb-4'
          }`}
        >
          <div className="flex w-full min-w-0 items-center justify-between gap-1.5 lg:flex-wrap lg:gap-3">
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
              <div className="relative min-w-0 flex-1 lg:max-w-[230px]">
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
                    members.length > 1
                      ? lang === 'es'
                        ? `Nombre familiar #${activeMemberIndex + 1}`
                        : `Member #${activeMemberIndex + 1} name`
                      : lang === 'es'
                        ? 'Nombre del miembro'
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

              {/* + Household Member Quick Button */}
              <button
                type="button"
                onClick={onAddHouseholdMember}
                title={
                  lang === 'es'
                    ? 'Agendar esposa o familiar elegible en esta misma llamada'
                    : 'Schedule spouse or eligible family member on this same call'
                }
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#24332D] bg-[#111816] px-2 text-[11px] font-semibold text-[#34D399] whitespace-nowrap transition-colors hover:border-[#10B981]/60 hover:bg-[#162822] lg:h-auto lg:px-2.5 lg:py-1.5 lg:text-xs"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" />
                <span>{lang === 'es' ? '+ Familiar' : '+ Member'}</span>
              </button>
            </div>

            {/* Mobile Compact Text-Scale Toggle */}
            <button
              type="button"
              onClick={onCycleMobileTextScale}
              title={
                lang === 'es' ? 'Cambiar tamaño de letra' : 'Cycle script text size'
              }
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#24332D] bg-[#111816] px-2 font-mono text-[11px] font-semibold text-[#D1DDD8] whitespace-nowrap transition-colors active:bg-[#1C2925] lg:hidden"
            >
              <Type className="h-3.5 w-3.5 text-[#34D399]" />
              <span>{textScaleShortLabel}</span>
            </button>

            {/* Desktop Right Meta & Back Button */}
            <div
              className={`hidden items-center text-xs text-[#8FA49C] lg:flex ${
                laptopMode ? 'gap-2' : 'gap-3'
              }`}
            >
              {laptopMode && onCycleLaptopTextScale && (
                <button
                  type="button"
                  onClick={onCycleLaptopTextScale}
                  title={
                    lang === 'es'
                      ? 'Cambiar tamaño de letra en Modo Portátil (S / M / L)'
                      : 'Cycle Laptop Mode script font size (S / M / L)'
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#24332D] bg-[#111816] px-2 py-1 font-mono text-[11px] font-semibold text-[#D1DDD8] whitespace-nowrap transition-colors hover:border-[#10B981]/50 hover:bg-[#1C2925]"
                >
                  <Type className="h-3.5 w-3.5 text-[#34D399]" />
                  <span>{laptopTextScaleShortLabel}</span>
                </button>
              )}
              {canGoBack && (
                <button
                  type="button"
                  onClick={onGoBack}
                  title="Alt + ←"
                  className={`inline-flex items-center gap-1.5 rounded-lg border border-[#24332D] bg-[#111816] text-xs font-medium text-[#D1DDD8] whitespace-nowrap transition-colors hover:bg-[#1C2925] ${
                    laptopMode ? 'px-2 py-1' : 'px-2.5 py-1.5'
                  }`}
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
                {scriptLang === 'es' ? 'Guion ES' : 'EN Official'} · 1–4
              </span>
            </div>
          </div>

          {/* Household Multi-Member Tab Bar (ONLY rendered when 2+ members are active on the call) */}
          {members.length > 1 && (
            <div className="no-scrollbar flex w-full max-w-full min-w-0 items-center gap-1.5 overflow-x-auto pt-0.5">
              {members.map((m, idx) => {
                const isActive = idx === activeMemberIndex;
                const isDone = m.outcome === 'scheduled';
                const label =
                  m.memberName.trim() ||
                  (idx === 0
                    ? lang === 'es'
                      ? 'Miembro 1'
                      : 'Member 1'
                    : lang === 'es'
                      ? `Familiar ${idx + 1}`
                      : `Member ${idx + 1}`);
                return (
                  <div
                    key={m.id}
                    className={`inline-flex h-8 shrink-0 items-center rounded-lg border transition-colors ${
                      isActive
                        ? 'border-[#10B981]/60 bg-[#13261F] text-[#ECFDF5]'
                        : 'border-[#24332D] bg-[#0F1513] text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectHouseholdMember(idx)}
                      className="inline-flex h-full items-center gap-1.5 px-2.5 text-[11px] font-semibold whitespace-nowrap"
                    >
                      <span className="font-mono text-[10px] opacity-75">
                        {idx + 1}.
                      </span>
                      <span className="max-w-[96px] truncate">{label}</span>
                      {isDone && (
                        <Check className="h-3 w-3 shrink-0 text-[#34D399]" />
                      )}
                    </button>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => onRemoveHouseholdMember(idx)}
                        aria-label={
                          lang === 'es' ? 'Quitar familiar' : 'Remove member'
                        }
                        className="flex h-full items-center border-l border-[#24332D] px-1.5 text-[#6E857C] hover:text-[#FCA5A5]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Animated Active Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${call.id}-${node.id}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
            className={`flex min-h-0 w-full min-w-0 flex-1 flex-col gap-2 ${
              laptopMode ? 'lg:gap-2' : 'lg:block lg:space-y-5'
            }`}
          >
            {/* Step 1 Only: Compact 1-Tap Outbound / Inbound Call Opening Switcher */}
            {node.stepNumber === 1 && (
              <div
                role="group"
                aria-label={
                  lang === 'es'
                    ? 'Tipo de inicio de llamada'
                    : 'Call opening mode'
                }
                className={`grid w-full shrink-0 grid-cols-2 gap-1 rounded-xl border border-[#24332D] bg-[#111816] p-1 lg:inline-grid lg:w-auto lg:min-w-[290px] ${
                  laptopMode ? 'lg:self-start' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onChangeCallDirection('outbound')}
                  aria-pressed={prefs.callDirection === 'outbound'}
                  className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    prefs.callDirection === 'outbound'
                      ? 'bg-[#10B981] text-[#051B14]'
                      : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  <PhoneOutgoing className="h-3.5 w-3.5 shrink-0" />
                  <span>Outbound</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeCallDirection('inbound')}
                  aria-pressed={prefs.callDirection === 'inbound'}
                  className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    prefs.callDirection === 'inbound'
                      ? 'bg-[#10B981] text-[#051B14]'
                      : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  <PhoneIncoming className="h-3.5 w-3.5 shrink-0" />
                  <span>Inbound</span>
                </button>
              </div>
            )}

            {/* Step Heading + Discreet Recovery & Edit Actions */}
            <div className="flex w-full min-w-0 shrink-0 items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h1
                  className={`truncate text-[14px] font-bold tracking-tight text-[#F3F7F5] ${
                    laptopMode
                      ? 'lg:truncate lg:text-lg lg:leading-tight'
                      : 'lg:whitespace-normal lg:text-2xl'
                  }`}
                >
                  <span className="lg:hidden">
                    {lang === 'es' ? node.titleEs : node.titleEn}
                  </span>
                  <span className="hidden lg:inline">
                    {scriptLang === 'es' ? node.titleEs : node.titleEn}
                  </span>
                </h1>
                {lang === 'es' && scriptLang === 'en' && (
                  <p
                    className={`hidden text-[#8FA49C] lg:block ${
                      laptopMode ? 'mt-0.5 text-xs' : 'mt-1 text-sm'
                    }`}
                  >
                    {node.titleEs}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
                {isVerbatimDisplay && (
                  <span className="shrink-0 font-mono text-[10px] font-semibold text-[#FBBF24] whitespace-nowrap lg:text-xs">
                    <span className="lg:hidden">VERBATIM</span>
                    <span className="hidden lg:inline">
                      {lang === 'es'
                        ? 'LECTURA LITERAL (VERBATIM)'
                        : 'READ VERBATIM — WORD FOR WORD'}
                    </span>
                  </span>
                )}

                {showSlotTakenTrigger && (
                  <button
                    type="button"
                    onClick={() => onJumpNode('n7-slot-taken')}
                    title={
                      lang === 'es'
                        ? 'Si otro agente tomó esta cita justo antes de guardarla'
                        : 'If another rep took this slot right before locking it'
                    }
                    className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-amber-500/45 bg-[#21190B] px-2 text-[11px] font-semibold text-[#FBBF24] whitespace-nowrap transition-colors hover:bg-[#2C210F] lg:h-8 lg:px-2.5"
                  >
                    <AlertTriangle className="h-3 w-3 shrink-0" />
                    <span>
                      {lang === 'es' ? '¿Cita tomada?' : 'Slot taken?'}
                    </span>
                  </button>
                )}

                {node.id !== 'n9-acw' && (
                  <button
                    type="button"
                    onClick={() => setScriptEditorOpen(true)}
                    title={
                      lang === 'es'
                        ? 'Editar texto de este guion'
                        : 'Edit this script'
                    }
                    className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border px-2 text-[11px] font-medium whitespace-nowrap transition-colors lg:h-8 lg:px-2.5 ${
                      isScriptCustomized
                        ? 'border-[#10B981]/50 bg-[#12261F] text-[#34D399]'
                        : 'border-[#24332D] bg-[#111816] text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    <Pencil className="h-3 w-3" />
                    <span className="hidden sm:inline">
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

            {/* STEP 9 SPECIALIZED CRM SUMMARY, NP NOTES (//) & HANDOFF STAGE */}
            {node.id === 'n9-acw' ? (
              <div
                className={`flex min-h-0 flex-1 flex-col gap-2 lg:block ${
                  laptopMode
                    ? 'lg:cockpit-scroll lg:overflow-y-auto lg:pr-1 lg:space-y-3.5'
                    : 'lg:space-y-5'
                }`}
              >
                {/* Mobile 3-Tab Switcher: 15-Item CRM | NP Notes (//) | ACW & QA */}
                <div className="grid shrink-0 grid-cols-3 gap-1 rounded-lg border border-[#212E29] bg-[#111816] p-1 text-xs lg:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileStep9Tab('summary')}
                    className={`min-h-[36px] rounded-md px-1 font-semibold whitespace-nowrap transition-colors ${
                      mobileStep9Tab === 'summary'
                        ? 'bg-[#162822] text-[#34D399]'
                        : 'text-[#8FA49C]'
                    }`}
                  >
                    {lang === 'es' ? 'Resumen 15' : '15-Item'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileStep9Tab('npNotes')}
                    className={`min-h-[36px] rounded-md px-1 font-semibold whitespace-nowrap transition-colors ${
                      mobileStep9Tab === 'npNotes'
                        ? 'bg-[#162822] text-[#34D399]'
                        : 'text-[#8FA49C]'
                    }`}
                  >
                    NP Notes //
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileStep9Tab('edit')}
                    className={`min-h-[36px] rounded-md px-1 font-semibold whitespace-nowrap transition-colors ${
                      mobileStep9Tab === 'edit'
                        ? 'bg-[#162822] text-[#34D399]'
                        : 'text-[#8FA49C]'
                    }`}
                  >
                    {lang === 'es' ? 'ACW / QA' : 'ACW / QA'}
                  </button>
                </div>

                {/* Desktop 2-Tab Switcher alongside intact 15-item summary */}
                <div className="hidden items-center justify-between gap-3 lg:flex">
                  <div className="inline-grid grid-cols-2 gap-1 rounded-lg border border-[#212E29] bg-[#111816] p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setDesktopStep9DocTab('summary')}
                      className={`rounded-md px-3.5 py-1.5 font-semibold whitespace-nowrap transition-colors ${
                        desktopStep9DocTab === 'summary'
                          ? 'bg-[#162822] text-[#34D399]'
                          : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                      }`}
                    >
                      {lang === 'es' ? 'Resumen 15 ítems' : '15-Item CRM Summary'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDesktopStep9DocTab('npNotes')}
                      className={`rounded-md px-3.5 py-1.5 font-semibold whitespace-nowrap transition-colors ${
                        desktopStep9DocTab === 'npNotes'
                          ? 'bg-[#162822] text-[#34D399]'
                          : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                      }`}
                    >
                      NP Notes (//)
                    </button>
                  </div>
                  <span className="text-[11px] text-[#8FA49C]">
                    {lang === 'es'
                      ? 'Alterna entre tu resumen CRM completo y la plantilla exacta NP Notes con //'
                      : 'Switch between full 15-item CRM summary and official // NP Notes template'}
                  </span>
                </div>

                {/* Auto-generated 15-Item CRM Summary Box (Intact) */}
                <div
                  className={`${
                    mobileStep9Tab === 'summary'
                      ? 'flex min-h-0 flex-1 flex-col'
                      : 'hidden'
                  } ${
                    desktopStep9DocTab === 'summary' ? 'lg:block' : 'lg:hidden'
                  } rounded-xl border border-[#212E29] bg-[#111816] p-3 lg:p-5`}
                >
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#212E29] pb-2.5 lg:gap-3 lg:pb-3.5">
                    <div className="hidden lg:block">
                      <h2 className="text-sm font-semibold text-[#F3F7F5]">
                        {lang === 'es'
                          ? 'Resumen automático listo para CRM'
                          : 'Auto-Generated CRM Summary'}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#8FA49C]">
                        {members.length > 1
                          ? lang === 'es'
                            ? `${members.length} personas en esta llamada · copia individual o todos juntos.`
                            : `${members.length} members on this call · copy individual or all together.`
                          : lang === 'es'
                            ? 'Generado con las decisiones que marcaste en esta llamada.'
                            : 'Built automatically from the branches you clicked on this call.'}
                      </p>
                    </div>
                    <div className="flex w-full flex-wrap items-center gap-1.5 lg:w-auto lg:gap-2">
                      <button
                        type="button"
                        onClick={handleCopySingleSummary}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-2 text-xs font-semibold text-[#051B14] whitespace-nowrap transition-colors hover:bg-[#34D399] lg:min-h-0 lg:flex-none lg:px-3.5"
                      >
                        {copiedSingle ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {copiedSingle
                            ? lang === 'es'
                              ? 'Copiado'
                              : 'Copied'
                            : members.length > 1
                              ? lang === 'es'
                                ? 'Copiar este'
                                : 'Copy This'
                              : lang === 'es'
                                ? 'Copiar CRM'
                                : 'Copy CRM'}
                        </span>
                      </button>

                      {members.length > 1 && (
                        <button
                          type="button"
                          onClick={handleCopyAllSummary}
                          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#10B981]/50 bg-[#132921] px-3 py-2 text-xs font-semibold text-[#34D399] whitespace-nowrap transition-colors hover:bg-[#19352B] lg:min-h-0 lg:flex-none lg:px-3.5"
                        >
                          {copiedAll ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {copiedAll
                              ? lang === 'es'
                                ? 'Todos copiados'
                                : 'All Copied'
                              : lang === 'es'
                                ? `Copiar todos (${members.length})`
                                : `Copy All (${members.length})`}
                          </span>
                        </button>
                      )}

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

                  <pre className="cockpit-scroll mt-2.5 min-h-0 w-full min-w-0 flex-1 overflow-y-auto overflow-x-hidden whitespace-pre-wrap break-words font-mono text-[11px] leading-[1.45] text-[#D8E5DF] lg:mt-4 lg:text-xs lg:leading-relaxed">
                    {crmSummaryText}
                  </pre>
                </div>

                {/* Official NP Notes (//) Tab Panel */}
                <div
                  className={`${
                    mobileStep9Tab === 'npNotes'
                      ? 'cockpit-scroll flex-1 overflow-y-auto'
                      : 'hidden'
                  } ${
                    desktopStep9DocTab === 'npNotes' ? 'lg:block' : 'lg:hidden'
                  } rounded-xl border border-[#212E29] bg-[#111816] p-3 lg:p-5`}
                >
                  <NpNotesPanel
                    lang={lang}
                    call={call}
                    members={members}
                    activeMemberIndex={activeMemberIndex}
                    onUpdateCall={onUpdateCall}
                  />
                </div>

                {/* Quick Optional Final ACW Adjustments + 4-System Pre-Close QA Checklist */}
                <div
                  className={`${
                    mobileStep9Tab === 'edit'
                      ? 'cockpit-scroll flex-1 overflow-y-auto'
                      : 'hidden'
                  } space-y-2.5 lg:block lg:space-y-4`}
                >
                  <QaSystemsChecklist
                    lang={lang}
                    call={call}
                    compliance={compliance}
                    onUpdateCall={onUpdateCall}
                    onSetKahunaCompleted={onSetKahunaCompleted}
                    onSetEnrollmentEmailSent={onSetEnrollmentEmailSent}
                    onSetGrievanceFlagged={onSetGrievanceFlagged}
                    onSetGrievanceEmailSent={onSetGrievanceEmailSent}
                    onOpenReports={onOpenReports}
                  />

                  <div className="space-y-2.5 rounded-xl border border-[#212E29] bg-[#111816] p-3 lg:space-y-4 lg:p-5">
                    <h3 className="hidden text-xs font-semibold text-[#E2ECE7] lg:block">
                      {lang === 'es'
                        ? 'Ajustes finales opcionales (se actualizan arriba al instante)'
                        : 'Quick optional final notes (live-updates summary above)'}
                    </h3>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:gap-3">
                    <div>
                      <label className="block text-[11px] text-[#8FA49C]">
                        {lang === 'es'
                          ? 'Resultado / Disposición'
                          : 'Disposition / Outcome'}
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
                        onChange={(e) =>
                          onUpdateCall({ languageNeeds: e.target.value })
                        }
                        placeholder={
                          lang === 'es'
                            ? 'Ej. Español, audición...'
                            : 'e.g. Spanish, hard of hearing...'
                        }
                        className="mt-1 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:px-3 lg:py-2"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#8FA49C]">
                        {lang === 'es'
                          ? 'Cuidador / Familiar'
                          : 'Caregiver involvement'}
                      </label>
                      <input
                        type="text"
                        value={call.caregiverNotes}
                        onChange={(e) =>
                          onUpdateCall({ caregiverNotes: e.target.value })
                        }
                        placeholder={
                          lang === 'es'
                            ? 'Ej. Hija ayudará con iPad...'
                            : 'e.g. Daughter helps with device...'
                        }
                        className="mt-1 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:px-3 lg:py-2"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#8FA49C]">
                        {lang === 'es'
                          ? 'Motivo / Callback'
                          : 'Decline / Callback window'}
                      </label>
                      <input
                        type="text"
                        value={
                          call.outcome === 'callback'
                            ? call.callbackTime
                            : call.declineReason
                        }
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
                      {lang === 'es'
                        ? 'Notas adicionales / Transferencia'
                        : 'Additional member need / notes'}
                    </label>
                    <input
                      type="text"
                      value={call.additionalNotes}
                      onChange={(e) =>
                        onUpdateCall({ additionalNotes: e.target.value })
                      }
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
                        onChange={(e) =>
                          onUpdateCall({ doNotCall: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#DC2626]"
                      />
                      <span>Do-Not-Call (DNC)</span>
                    </label>

                    <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-2 text-[#D1DDD8]">
                      <input
                        type="checkbox"
                        checked={call.medicinesReadyProvided}
                        onChange={(e) =>
                          onUpdateCall({
                            medicinesReadyProvided: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[#10B981]"
                      />
                      <span>
                        {lang === 'es' ? 'Medicinas listas' : 'Medicines-ready'}
                      </span>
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
                      <span>
                        {lang === 'es' ? 'Recordatorio' : 'Reminder explained'}
                      </span>
                    </label>
                  </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* MIDDLE STAGE CONTENT (Scrolls cleanly in Laptop Mode so bottom 1–4 buttons stay pinned) */}
                <div
                  className={`flex min-h-0 w-full min-w-0 flex-1 flex-col gap-2 lg:block ${
                    laptopMode
                      ? 'lg:cockpit-scroll lg:overflow-y-auto lg:pr-1 lg:space-y-2.5'
                      : 'lg:space-y-5'
                  }`}
                >
                {/* STEP 5 ACTIVE INBOUND MOCK CALL ROUTE BANNER */}
                {(node.id === 'n5-verify' || node.id === 'n5-worried') &&
                  !isOutboundCall &&
                  activeInboundIntentMeta && (
                    <div className="shrink-0 space-y-2 rounded-xl border border-[#10B981]/50 bg-[#10221C] px-3 py-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <span className="text-[#34D399]">
                            {renderInboundIntentIcon(activeInboundIntentMeta.id)}
                          </span>
                          <p className="min-w-0 truncate text-[11.5px] text-[#ECFDF5] lg:text-xs">
                            <span className="font-bold text-[#34D399]">
                              {lang === 'es' ? 'Ruta elegida: ' : 'Selected flow: '}
                            </span>
                            <span className="font-semibold">
                              {lang === 'es'
                                ? activeInboundIntentMeta.labelEs
                                : activeInboundIntentMeta.labelEn}
                            </span>
                            <span className="hidden text-[#9FC7B7] sm:inline">
                              {lang === 'es'
                                ? ' · Al verificar 3/3 HIPAA entrarás directo'
                                : ' · Auto-opens after 3/3 HIPAA verification'}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIntentChangerOpen((prev) => !prev)}
                          className="shrink-0 rounded-md border border-[#10B981]/45 bg-[#0B1713] px-2 py-1 text-[11px] font-semibold text-[#34D399] transition-colors hover:bg-[#142B23]"
                        >
                          {intentChangerOpen
                            ? lang === 'es'
                              ? 'Listo'
                              : 'Done'
                            : lang === 'es'
                              ? 'Cambiar'
                              : 'Change'}
                        </button>
                      </div>

                      {intentChangerOpen && (
                        <div className="flex flex-wrap gap-1.5 border-t border-[#10B981]/25 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateCall({ inboundIntent: '' });
                              setIntentChangerOpen(false);
                            }}
                            className="rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1 text-[11px] font-semibold text-[#D1DDD8] hover:border-[#10B981]"
                          >
                            {lang === 'es'
                              ? 'Agendar nueva CCV'
                              : 'Schedule new CCV'}
                          </button>
                          {INBOUND_MOCK_INTENTS.map((item) => {
                            const active = call.inboundIntent === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  onUpdateCall({ inboundIntent: item.id });
                                  setIntentChangerOpen(false);
                                }}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                  active
                                    ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                                    : item.tone === 'caution'
                                      ? 'border-amber-500/40 bg-[#1B150A] text-[#FEF3C7] hover:border-amber-400'
                                      : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/60'
                                }`}
                              >
                                {renderInboundIntentIcon(item.id)}
                                <span>
                                  {lang === 'es' ? item.shortEs : item.shortEn}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                {/* PRIMARY LIVE TELEPROMPTER SURFACE (Hidden in standard Step 7 because Guided 4-Micro-Steps renders each line cleanly in context; preserved if user manually customized Step 7 script) */}
                {(!isSchedulingStep || isScriptCustomized) && (
                  <div
                    className={`cockpit-scroll min-h-0 w-full min-w-0 max-w-full flex-1 overflow-y-auto overflow-x-hidden rounded-xl border px-3.5 py-3 whitespace-pre-line break-words lg:flex-none lg:overflow-visible ${mobileTeleprompterClass} ${
                      laptopMode
                        ? `lg:px-5 lg:py-3.5 ${laptopTeleprompterClass}`
                        : 'lg:px-7 lg:py-7 lg:text-[21px] lg:leading-[1.72]'
                    } ${
                      isVerbatimDisplay
                        ? 'border-[#D97706]/70 bg-[#21190B] text-[#FEF3C7]'
                        : 'border-[#212E29] bg-[#111816] text-[#F3F7F5]'
                    }`}
                  >
                    {displayedSegments.map((seg, idx) => {
                      if (seg.kind === 'spoken') {
                        return <span key={idx}>{seg.text}</span>;
                      }
                      if (seg.kind === 'variable') {
                        const resolved = resolveVariable(seg);
                        if (seg.varKey === '<Month/Year>') {
                          return (
                            <button
                              key={idx}
                              type="button"
                              title={seg.varKey}
                              onClick={() => setPriorCcvPickerOpen(true)}
                              className={
                                resolved.isFilled
                                  ? 'inline cursor-pointer break-words font-semibold text-[#34D399] underline decoration-[#10B981]/50 underline-offset-4 hover:text-[#6EE7B7]'
                                  : 'inline cursor-pointer break-words font-semibold text-[#E879F9] underline decoration-[#E879F9]/50 underline-offset-4 hover:text-[#F0ABFC]'
                              }
                            >
                              {resolved.text}
                            </button>
                          );
                        }
                        return (
                          <span
                            key={idx}
                            title={seg.varKey}
                            className={
                              resolved.isFilled
                                ? 'break-words font-semibold text-[#34D399] underline decoration-[#10B981]/50 underline-offset-4'
                                : 'break-words font-semibold text-[#E879F9]'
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
                            className={`my-1.5 block italic text-[#7CC7A8] ${mobileInstructionClass} ${
                              laptopMode
                                ? `lg:my-1.5 ${laptopInstructionClass}`
                                : 'lg:my-2 lg:text-[15px] lg:leading-relaxed'
                            }`}
                          >
                            {seg.text.trim()}
                          </span>
                        );
                      }
                      if (seg.kind === 'branch') {
                        return (
                          <span key={idx} className="font-semibold text-[#FCA5A5]">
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
                )}

                {/* STEP 1 THIRD-PARTY VERBAL CONSENT INLINE CAPTURE */}
                {node.id === 'n1-third-party-consent' && (
                  <div className="w-full min-w-0 shrink-0 space-y-2 rounded-xl border border-amber-500/40 bg-[#16140D] px-3 py-2 text-xs lg:space-y-3 lg:p-4">
                    <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={call.authorizedRepName}
                        onChange={(e) =>
                          onUpdateCall({ authorizedRepName: e.target.value })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') e.currentTarget.blur();
                        }}
                        placeholder={
                          lang === 'es'
                            ? 'Nombre de quien atiende (ej. Rosa, David)'
                            : 'Authorized rep name (e.g. Maria, David)'
                        }
                        className="h-9 w-full min-w-0 rounded-lg border border-[#2B2E26] bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#6E7A72] focus:border-[#10B981] focus:outline-none"
                      />

                      <div className="grid w-full min-w-0 grid-cols-4 gap-1">
                        {RELATION_PRESETS.map((rel) => {
                          const active = call.authorizedRepRelation === rel.value;
                          return (
                            <button
                              key={rel.value}
                              type="button"
                              onClick={() =>
                                onUpdateCall({
                                  authorizedRepRelation: active ? '' : rel.value,
                                })
                              }
                              className={`min-h-[36px] min-w-0 truncate rounded-lg border px-1 text-[10px] font-semibold transition-colors lg:text-[11px] ${
                                active
                                  ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                                  : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                              }`}
                            >
                              {lang === 'es' ? rel.labelEs : rel.labelEn}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      data-step-check-missing={
                        missingCheckIds.has('third-party-consent')
                          ? 'true'
                          : undefined
                      }
                      onClick={() =>
                        onUpdateCall({
                          thirdPartyVerbalConsent: !call.thirdPartyVerbalConsent,
                        })
                      }
                      className={`flex min-h-[38px] w-full min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-left text-xs font-semibold transition-colors ${
                        call.thirdPartyVerbalConsent
                          ? 'border-[#10B981]/60 bg-[#12261F] text-[#ECFDF5]'
                          : missingCheckIds.has('third-party-consent')
                            ? 'border-amber-400 bg-[#2A1F0B] text-[#FEF3C7] ring-2 ring-amber-400/80'
                            : 'border-amber-500/45 bg-[#21190B] text-[#FEF3C7]'
                      }`}
                    >
                      <span className="inline-flex min-w-0 flex-1 items-center gap-2">
                        <UserCheck
                          className={`h-4 w-4 shrink-0 ${
                            call.thirdPartyVerbalConsent
                              ? 'text-[#34D399]'
                              : 'text-[#FBBF24]'
                          }`}
                        />
                        <span className="min-w-0 break-words leading-snug">
                          {lang === 'es'
                            ? 'Permiso verbal del miembro obtenido (CRM)'
                            : 'Member verbal permission obtained (CRM)'}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px]">
                        {call.thirdPartyVerbalConsent ? 'OK' : 'MARCAR'}
                      </span>
                    </button>
                  </div>
                )}

                {/* STEP 1 INBOUND: 6 DEDICATED MOCK CALL MOTIVE FLOWS (→ STEP 5 HIPAA → DEDICATED FLOW) */}
                {node.id === 'n1-inbound' && (
                  <div className="w-full min-w-0 shrink-0 space-y-1.5 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-2 lg:px-3.5 lg:py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#34D399]">
                        {lang === 'es'
                          ? 'Motivo de la llamada (Mock Calls → Paso 5 HIPAA)'
                          : 'Inbound Call Reason (Mock Calls → Step 5 HIPAA)'}
                      </span>
                      <span className="hidden text-[10.5px] text-[#7F978E] sm:inline">
                        {lang === 'es'
                          ? '1 toque · verifica 3 pts y entra directo'
                          : '1 tap · verify 3 pts then auto-open'}
                      </span>
                    </div>

                    <div className="grid w-full min-w-0 grid-cols-2 gap-1.5 lg:grid-cols-3">
                      {INBOUND_MOCK_INTENTS.map((item) => {
                        const isCaution = item.tone === 'caution';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onSelectInboundIntent(item.id, false)}
                            className={`group flex min-h-[40px] w-full min-w-0 items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                              isCaution
                                ? 'border-amber-500/45 bg-[#1F1A10] text-[#FEF3C7] hover:border-amber-400 hover:bg-[#2A2213]'
                                : 'border-[#24332D] bg-[#131C19] text-[#E2ECE7] hover:border-[#10B981]/60 hover:bg-[#172721]'
                            }`}
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-1.5">
                              <span
                                className={
                                  isCaution ? 'text-[#FBBF24]' : 'text-[#34D399]'
                                }
                              >
                                {renderInboundIntentIcon(item.id)}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[11.5px] font-semibold leading-tight lg:text-xs">
                                  {lang === 'es' ? item.labelEs : item.labelEn}
                                </p>
                                {!laptopMode && (
                                  <p className="hidden truncate text-[10px] opacity-70 lg:block">
                                    {lang === 'es' ? item.hintEs : item.hintEn}
                                  </p>
                                )}
                              </div>
                            </div>
                            <ArrowRight className="h-3 w-3 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 1 PRE-CALL CHECK: LVH APP ($150 REWARD CHECK) */}
                {(node.id === 'n1-entry' || node.id === 'n1-inbound') && (
                  <button
                    type="button"
                    data-step-check-missing={
                      missingCheckIds.has('lvh-start') ? 'true' : undefined
                    }
                    onClick={() =>
                      onUpdateCall({
                        lvhRewardCheckedStart: !call.lvhRewardCheckedStart,
                      })
                    }
                    className={`flex min-h-[40px] w-full shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors lg:px-4 lg:py-2 lg:text-xs ${
                      call.lvhRewardCheckedStart
                        ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                        : missingCheckIds.has('lvh-start')
                          ? 'border-amber-400 bg-[#2A1F0B] text-[#FEF3C7] ring-2 ring-amber-400/80'
                          : 'border-amber-500/45 bg-[#1B160B] text-[#FEF3C7] hover:border-amber-400'
                    }`}
                  >
                    <span className="inline-flex min-w-0 flex-1 items-center gap-2">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          call.lvhRewardCheckedStart
                            ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                            : 'border-amber-500/60 bg-[#111816] text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <span className="min-w-0 leading-snug">
                        {lang === 'es'
                          ? 'Revisar LVH App: ¿ya recibió los $150 antes?'
                          : 'Check LVH App: already received $150 reward before?'}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 font-mono text-[10px] ${
                        call.lvhRewardCheckedStart
                          ? 'text-[#34D399]'
                          : 'text-[#FBBF24]'
                      }`}
                    >
                      {call.lvhRewardCheckedStart
                        ? lang === 'es'
                          ? 'REVISADO'
                          : 'CHECKED'
                        : 'LVH'}
                    </span>
                  </button>
                )}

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
                          memberSinceYear: e.target.value
                            .replace(/\D/g, '')
                            .slice(0, 4),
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
                      Callback:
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
                  <div className="shrink-0 space-y-1.5 rounded-xl border border-[#212E29] bg-[#0F1513] px-2.5 py-2 lg:space-y-3 lg:p-4">
                    {hasThirdPartyAuthorized && (
                      <div className="flex items-center gap-1.5 text-[11px] text-[#34D399]">
                        <UserCheck className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {lang === 'es'
                            ? `Atiende: ${thirdPartySummaryLabel} · Permiso verbal ${
                                call.thirdPartyVerbalConsent ? 'OK' : 'pendiente'
                              } (verificación flexible)`
                            : `Caller: ${thirdPartySummaryLabel} · Verbal consent ${
                                call.thirdPartyVerbalConsent ? 'OK' : 'pending'
                              } (flexible verify)`}
                        </span>
                      </div>
                    )}

                    {members.length > 1 && activeMemberIndex > 0 && !isPhiUnlocked && (
                      <p className="text-[11px] text-[#FBBF24]">
                        {lang === 'es'
                          ? `Familiar #${activeMemberIndex + 1}: verifica sus propios 3 puntos HIPAA antes de confirmar cita.`
                          : `Member #${activeMemberIndex + 1}: verify their own 3 HIPAA points before scheduling.`}
                      </p>
                    )}

                    <div
                      data-step-check-missing={
                        missingCheckIds.has('hipaa-3pts') ? 'true' : undefined
                      }
                      className={
                        missingCheckIds.has('hipaa-3pts')
                          ? 'space-y-2 rounded-lg border border-amber-400 bg-[#241A09] p-2 ring-2 ring-amber-400/75'
                          : 'space-y-2'
                      }
                    >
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
                              ? 'Marca 3 puntos verificados'
                              : 'Check 3 verified points'}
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

                    <p className="text-[10.5px] leading-snug text-[#8FA49C]">
                      {lang === 'es'
                        ? 'QA HIPAA (Auto-Fail 50%): First & Last Name (inicial del segundo nombre NO cuenta) · Address incl. Apt/Bldg/Lot # · Tercero/MS: confirmación verbal + POA/HIPAA.'
                        : 'QA HIPAA (50% Auto-Fail): First & Last Name (middle initial no longer counts) · Address incl. Apt/Bldg/Lot # · Third-party/MS: verbal Yes + POA/HIPAA.'}
                    </p>

                    {/* 1-Tap Address Confirmation Checklist (right after HIPAA verification) */}
                    <div className="border-t border-[#1F2D27] pt-2">
                      <button
                        type="button"
                        data-step-check-missing={
                          missingCheckIds.has('address-confirmed')
                            ? 'true'
                            : undefined
                        }
                        onClick={() =>
                          onUpdateCall({
                            contactAddressConfirmed:
                              !call.contactAddressConfirmed,
                          })
                        }
                        className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-lg border px-3 py-1.5 text-left text-xs transition-colors ${
                          call.contactAddressConfirmed
                            ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                            : missingCheckIds.has('address-confirmed')
                              ? 'border-amber-400 bg-[#2A1F0B] text-[#FEF3C7] ring-2 ring-amber-400/80'
                              : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/40'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            call.contactAddressConfirmed
                              ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                              : 'border-[#334840] bg-[#111816] text-transparent'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                        <span className="min-w-0 flex-1 leading-snug">
                          {lang === 'es'
                            ? 'Dirección completa confirmada en el sistema (incl. Apt / Bldg / Lot #)'
                            : 'Full address confirmed in computer system (incl. Apt / Bldg / Lot #)'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 6: MEMBER STATE / VENDOR SCHEDULING GUARD (AUTO-FAIL 2/5 & 3/5) */}
                {node.stepNumber === 6 && (
                  <StateVendorSelector
                    lang={lang}
                    memberState={call.memberState}
                    visitType={call.visitType}
                    nodeId={node.id}
                    onSelectState={(memberState) => onUpdateCall({ memberState })}
                    onOpenCareLinkGuide={onOpenCareLinkGuide}
                  />
                )}

                {/* STEP 5 VERIFIED: 1-Tap Member Since Year (Outbound only) & Prior CCV Controls */}
                {node.id === 'n5-verified' && (
                  <div className="shrink-0 space-y-2.5 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-2.5 text-xs lg:space-y-3 lg:p-4">
                    {/* Row 1: Clover Member Since (<Year>) — Outbound calls ONLY */}
                    {isOutboundCall && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="step5-join-year"
                            className="text-[11px] font-semibold text-[#8FA49C]"
                          >
                            {lang === 'es'
                              ? 'Miembro desde (opcional)'
                              : 'Clover member since (optional)'}
                          </label>
                          <span className="text-[11px] text-[#6B8078] tabular-nums">
                            {hasMemberSince
                              ? lang === 'es'
                                ? `Desde ${trimmedMemberSince}`
                                : `Since ${trimmedMemberSince}`
                              : lang === 'es'
                                ? 'Omitido'
                                : 'Skipped'}
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-1.5 lg:flex lg:flex-wrap lg:items-center">
                          <button
                            type="button"
                            onClick={() => onUpdateCall({ memberSinceYear: '' })}
                            className={`min-h-[40px] whitespace-nowrap rounded-lg border px-2 text-xs font-semibold transition-colors lg:min-h-[36px] lg:px-3 ${
                              !hasMemberSince
                                ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                                : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                            }`}
                          >
                            {lang === 'es' ? 'No aplica' : 'Skip'}
                          </button>

                          {recentMemberYears.map((yr) => {
                            const active = trimmedMemberSince === yr;
                            return (
                              <button
                                key={yr}
                                type="button"
                                onClick={() =>
                                  onUpdateCall({
                                    memberSinceYear: active ? '' : yr,
                                  })
                                }
                                className={`min-h-[40px] whitespace-nowrap rounded-lg border px-2 font-mono text-xs font-semibold tabular-nums transition-colors lg:min-h-[36px] lg:px-3 ${
                                  active
                                    ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                                    : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                                }`}
                              >
                                {yr}
                              </button>
                            );
                          })}

                          <input
                            id="step5-join-year"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={4}
                            value={isCustomMemberYear ? call.memberSinceYear : ''}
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
                            placeholder={lang === 'es' ? 'Otro' : 'Other'}
                            aria-label={
                              lang === 'es'
                                ? 'Otro año de ingreso'
                                : 'Custom join year'
                            }
                            className={`min-h-[40px] w-full rounded-lg border px-2 text-center font-mono text-xs tabular-nums focus:border-[#10B981] focus:outline-none lg:min-h-[36px] lg:w-[74px] ${
                              isCustomMemberYear
                                ? 'border-[#10B981] bg-[#132921] font-semibold text-[#34D399]'
                                : 'border-[#24332D] bg-[#0B0F0E] text-[#F3F7F5] placeholder:text-[#5B7068]'
                            }`}
                          />
                        </div>
                      </div>
                    )}

                    {/* Row 2: Prior CCV Toggle + Fast Month/Year Trigger */}
                    <div
                      className={`space-y-1.5 ${
                        isOutboundCall ? 'border-t border-[#1F2D27] pt-2.5' : ''
                      }`}
                    >
                      <span className="block text-[11px] font-semibold text-[#8FA49C]">
                        {lang === 'es'
                          ? 'Última visita (CCV previa)'
                          : 'Last visit (Prior CCV)'}
                      </span>

                      <div className="flex flex-col gap-1.5 lg:flex-row lg:items-center">
                        <div className="grid grid-cols-2 gap-1.5 lg:flex lg:shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateCall({
                                hasPriorCcv: false,
                                priorCcvDate: '',
                              })
                            }
                            className={`min-h-[40px] whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors lg:min-h-[36px] ${
                              !hasPriorCcvActive
                                ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                                : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                            }`}
                          >
                            {lang === 'es' ? 'Sin CCV previa' : 'No prior CCV'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onUpdateCall({ hasPriorCcv: true });
                              if (!call.priorCcvDate.trim()) {
                                setPriorCcvPickerOpen(true);
                              }
                            }}
                            className={`min-h-[40px] whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors lg:min-h-[36px] ${
                              hasPriorCcvActive
                                ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                                : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                            }`}
                          >
                            {lang === 'es' ? 'Tuvo CCV' : 'Had prior CCV'}
                          </button>
                        </div>

                        {hasPriorCcvActive && (
                          <button
                            type="button"
                            onClick={() => setPriorCcvPickerOpen(true)}
                            className={`flex min-h-[40px] w-full flex-1 items-center justify-between gap-2 rounded-lg border px-3 text-left text-xs transition-colors lg:min-h-[36px] ${
                              call.priorCcvDate.trim()
                                ? 'border-[#10B981]/60 bg-[#0B0F0E] text-[#34D399] hover:border-[#10B981]'
                                : 'border-[#D97706]/60 bg-[#1B160C] text-[#FBBF24] hover:border-[#FBBF24]'
                            }`}
                          >
                            <span className="truncate font-semibold">
                              {call.priorCcvDate.trim() ||
                                (lang === 'es'
                                  ? 'Elegir Mes / Año de última visita...'
                                  : 'Pick Month / Year of last visit...')}
                            </span>
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Row 3 (Inbound only): Quick Jump to any of the 6 Mock Call Flows if member pivots post-verification */}
                    {!isOutboundCall && (
                      <div className="space-y-1.5 border-t border-[#1F2D27] pt-2.5">
                        <span className="block text-[11px] font-semibold text-[#8FA49C]">
                          {lang === 'es'
                            ? '¿Llamó por otra gestión? (Ya verificado 3/3)'
                            : 'Calling for another reason? (Already verified 3/3)'}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {INBOUND_MOCK_INTENTS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onSelectInboundIntent(item.id, true)}
                              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                item.tone === 'caution'
                                  ? 'border-amber-500/45 bg-[#1F1A10] text-[#FEF3C7] hover:border-amber-400'
                                  : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/60 hover:text-[#34D399]'
                              }`}
                            >
                              {renderInboundIntentIcon(item.id)}
                              <span>
                                {lang === 'es' ? item.shortEs : item.shortEn}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* DEDICATED INBOUND FLOW CONTEXTUAL HELPERS */}
                {node.id === 'n5-inb-missed-visit' && (
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/60 bg-[#21190B] px-3 py-2.5 text-xs">
                    <div className="flex min-w-0 flex-1 items-center gap-2 text-[#FEF3C7]">
                      <Flag className="h-4 w-4 shrink-0 text-[#FBBF24]" />
                      <span className="min-w-0 leading-snug">
                        {call.grievanceFlagged
                          ? lang === 'es'
                            ? 'Queja (Grievance) ya marcada en esta llamada.'
                            : 'Grievance already flagged for this call.'
                          : lang === 'es'
                            ? 'Obligatorio en cita perdida / supervisor: registrar Queja (Grievance).'
                            : 'Required for missed visit / supervisor: log formal Grievance.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSetGrievanceFlagged(true);
                        onOpenReports('grievance');
                      }}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-[#D97706] px-3 py-1.5 text-xs font-bold text-[#140E04] transition-colors hover:bg-[#F59E0B]"
                    >
                      <Flag className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {lang === 'es'
                          ? 'Abrir Reportes → Queja'
                          : 'Open Reports → Grievance'}
                      </span>
                    </button>
                  </div>
                )}

                {node.id === 'n5-inb-cancel' && (
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-[#24332D] bg-[#0F1513] px-3 py-2 text-xs">
                    <span className="text-[#B7C7C0]">
                      {lang === 'es'
                        ? '¿Requiere reporte de cancelación en Big Kahuna?'
                        : 'Need to log this cancellation in Big Kahuna Reports?'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenReports('kahuna')}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[#10B981]/50 bg-[#12261F] px-3 py-1 text-[11px] font-semibold text-[#34D399] transition-colors hover:bg-[#173329]"
                    >
                      <Flag className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {lang === 'es'
                          ? 'Abrir Reportes (Big Kahuna)'
                          : 'Open Reports (Big Kahuna)'}
                      </span>
                    </button>
                  </div>
                )}

                {node.id === 'n5-inb-reschedule' && (
                  <div className="grid shrink-0 grid-cols-1 gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] p-3 text-xs sm:grid-cols-2">
                    <label className="space-y-1">
                      <span className="block text-[11px] font-semibold text-[#8FA49C]">
                        {lang === 'es'
                          ? 'Disponibilidad del cuidador (opcional)'
                          : 'Caregiver availability (optional)'}
                      </span>
                      <input
                        type="text"
                        value={call.caregiverNotes}
                        onChange={(e) =>
                          onUpdateCall({ caregiverNotes: e.target.value })
                        }
                        placeholder={
                          lang === 'es'
                            ? 'Ej. Cuidador solo disponible por la tarde'
                            : 'e.g. Caregiver only available in PM'
                        }
                        className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block text-[11px] font-semibold text-[#8FA49C]">
                        {lang === 'es'
                          ? 'Estacionamiento / acceso para la enfermera'
                          : 'Parking / access notes for nurse'}
                      </span>
                      <input
                        type="text"
                        value={call.parkingAccessNotes}
                        onChange={(e) =>
                          onUpdateCall({ parkingAccessNotes: e.target.value })
                        }
                        placeholder={
                          lang === 'es'
                            ? 'Ej. Estacionamiento en calle o entrada trasera'
                            : 'e.g. Street parking, use side entrance'
                        }
                        className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                      />
                    </label>
                  </div>
                )}

                {node.id === 'n5-inb-temp-address' && (
                  <div className="shrink-0 space-y-1.5 rounded-xl border border-[#212E29] bg-[#0F1513] p-3 text-xs">
                    <label className="block text-[11px] font-semibold text-[#34D399]">
                      {lang === 'es'
                        ? 'Dirección temporal (nota solo para esta visita — se guarda en CRM)'
                        : 'One-time temporary visit address (saved to CRM notes — mailing unchanged)'}
                    </label>
                    <input
                      type="text"
                      value={call.additionalNotes}
                      onChange={(e) =>
                        onUpdateCall({ additionalNotes: e.target.value })
                      }
                      placeholder={
                        lang === 'es'
                          ? 'Ej. Casa del vecino 124 Oak St (solo esta visita por remodelación; correo sin cambios)'
                          : 'e.g. Neighbor’s house 124 Oak St (one-time visit only due to remodel; mailing unchanged)'
                      }
                      className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                    />
                  </div>
                )}

                {/* STEP 7 & SLOT-TAKEN UNIFIED 4-STAGE GUIDED FLOW (Desktop + Mobile Inline) */}
                {isSchedulingStep && (
                  <FastSchedulePicker
                    lang={lang}
                    scriptLang={scriptLang}
                    nodeId={node.id}
                    call={call}
                    members={members}
                    mobileTeleprompterClass={mobileTeleprompterClass}
                    mobileInstructionClass={mobileInstructionClass}
                    isScriptCustomized={isScriptCustomized}
                    holdState={holdState}
                    onStartHold={handleStartHold}
                    onResumeHold={handleResumeHold}
                    onResetHold={handleResetHold}
                    onDismissHoldResume={handleDismissHoldResume}
                    onSelectPreferredTimeOfDay={handleSelectPreferredTimeOfDay}
                    onUpdateCall={onUpdateCall}
                    onJumpNode={onJumpNode}
                    onAddHouseholdMember={onAddHouseholdMember}
                    onOpenCareLinkGuide={onOpenCareLinkGuide}
                    missingCheckIds={missingCheckIds}
                    guardPromptTick={guardPromptTick}
                  />
                )}

                {/* STEP 8 RECAP QUICK PREP CHECK & MODE SWITCHER */}
                {isRecapStep && (
                  <div
                    data-step-check-missing={
                      missingCheckIds.has('medicines-ready')
                        ? 'true'
                        : undefined
                    }
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-[11px] lg:flex-wrap lg:gap-3 lg:px-4 lg:py-3 lg:text-xs ${
                      missingCheckIds.has('medicines-ready')
                        ? 'border-amber-400 bg-[#2A1F0B] ring-2 ring-amber-400/80'
                        : 'border-[#212E29] bg-[#0F1513]'
                    }`}
                  >
                    <label className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 text-[#D1DDD8]">
                      <input
                        type="checkbox"
                        checked={call.medicinesReadyProvided}
                        onChange={(e) =>
                          onUpdateCall({
                            medicinesReadyProvided: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 shrink-0 accent-[#10B981]"
                      />
                      <span className="truncate">
                        {lang === 'es'
                          ? 'Medicinas y preguntas'
                          : 'Medicines & questions'}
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

                {/* STEP 8 CLOSE QUICK CHECKBOXES + QA REMINDER CALL CUE (2 PTS) */}
                {node.id === 'n8-close' && (
                  <div className="shrink-0 space-y-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-2 text-[11px] lg:px-4 lg:py-3 lg:text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-start lg:gap-5">
                      <label
                        data-step-check-missing={
                          missingCheckIds.has('reminder-explained')
                            ? 'true'
                            : undefined
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[#D1DDD8] ${
                          missingCheckIds.has('reminder-explained')
                            ? 'border border-amber-400 bg-[#2A1F0B] text-[#FEF3C7] ring-2 ring-amber-400/80'
                            : ''
                        }`}
                      >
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
                            ? prefs.cloverReminderPhone.trim()
                              ? `Recordatorio ${prefs.cloverReminderPhone.trim()}`
                              : 'Recordatorio día anterior'
                            : prefs.cloverReminderPhone.trim()
                              ? `Reminder ${prefs.cloverReminderPhone.trim()}`
                              : 'Day-before reminder'}
                        </span>
                      </label>

                      <label
                        data-step-check-missing={
                          missingCheckIds.has('teach-back') ? 'true' : undefined
                        }
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[#D1DDD8] ${
                          missingCheckIds.has('teach-back')
                            ? 'border border-amber-400 bg-[#2A1F0B] text-[#FEF3C7] ring-2 ring-amber-400/80'
                            : ''
                        }`}
                      >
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

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1D2924] pt-1.5 text-[11px] text-[#B7C7C0]">
                      <span>
                        {prefs.cloverReminderPhone.trim()
                          ? lang === 'es'
                            ? `QA Reminder (2 pts): Da el número ${prefs.cloverReminderPhone.trim()} y pide que lo guarden en su celular.`
                            : `QA Reminder (2 pts): Provide ${prefs.cloverReminderPhone.trim()} and advise member to save it to their phone.`
                          : lang === 'es'
                            ? 'QA Reminder (2 pts): Ofrece el número de Reminder Call y pide que lo guarden en su celular.'
                            : 'QA Reminder (2 pts): Offer the Reminder Call phone number and advise member to save it to their phone.'}
                      </span>
                      {!prefs.cloverReminderPhone.trim() && (
                        <button
                          type="button"
                          onClick={onOpenSettings}
                          className="shrink-0 font-semibold text-[#34D399] whitespace-nowrap hover:underline"
                        >
                          {lang === 'es' ? 'Configurar #5' : 'Set in Settings'}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                </div>

                {/* COMPLIANCE GUARDRAIL LINE */}
                <button
                  type="button"
                  onClick={() => setRuleExpandedMobile((prev) => !prev)}
                  className={`flex w-full min-w-0 shrink-0 items-start justify-between gap-2 overflow-hidden rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-1.5 text-left text-[11px] leading-snug text-[#B7C7C0] lg:pointer-events-none ${
                    laptopMode
                      ? 'lg:px-3.5 lg:py-1.5 lg:text-[11.5px] lg:leading-snug'
                      : 'lg:px-5 lg:py-3 lg:text-xs lg:leading-relaxed'
                  }`}
                >
                  <p
                    className={`min-w-0 flex-1 break-words ${
                      ruleExpandedMobile ? '' : 'line-clamp-1 lg:line-clamp-none'
                    }`}
                  >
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

                {/* MISSING CHECKLIST REMINDER BAR (prevents forgetting required checks before advancing) */}
                {missingStepChecks.length > 0 && (
                  <div
                    role="alert"
                    className="flex w-full min-w-0 shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/75 bg-[#251B0A] px-3 py-2 text-[11px] text-[#FEF3C7] lg:px-4 lg:text-xs"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24] lg:h-4 lg:w-4" />
                      <div className="min-w-0 flex-1 leading-snug">
                        <span className="font-bold text-[#FBBF24]">
                          {lang === 'es'
                            ? 'Marca primero antes de seguir: '
                            : 'Check first before continuing: '}
                        </span>
                        <span>
                          {missingStepChecks
                            .map((item) =>
                              lang === 'es' ? item.labelEs : item.labelEn
                            )
                            .join(' · ')}
                        </span>
                      </div>
                    </div>
                    {onBypassStepGuard && (
                      <button
                        type="button"
                        onClick={onBypassStepGuard}
                        className="shrink-0 rounded-lg border border-amber-500/50 bg-[#171207] px-2.5 py-1 text-[11px] font-semibold text-[#FDE68A] whitespace-nowrap transition-colors hover:bg-[#2F230D]"
                      >
                        {lang === 'es' ? 'Continuar igual' : 'Continue anyway'}
                      </button>
                    )}
                  </div>
                )}

                {/* PINNED THUMB-ZONE DECISION BRANCHING BUTTONS */}
                <div
                  className={`w-full min-w-0 shrink-0 ${
                    laptopMode
                      ? 'lg:border-t lg:border-[#1D2924] lg:pt-2'
                      : 'lg:pt-1'
                  }`}
                >
                  <div className="hidden items-center justify-between lg:flex">
                    <h2
                      className={`font-semibold text-[#8FA49C] ${
                        laptopMode ? 'text-[11px]' : 'text-xs'
                      }`}
                    >
                      {lang === 'es'
                        ? '¿Qué ocurre ahora en la llamada? Elige o presiona 1–4'
                        : 'What happened on the call? Click or press 1–4'}
                    </h2>
                  </div>

                  <div
                    className={`grid w-full min-w-0 grid-cols-1 gap-1.5 lg:grid-cols-2 ${
                      laptopMode ? 'lg:mt-1.5 lg:gap-2' : 'lg:mt-3 lg:gap-3'
                    }`}
                  >
                    {visibleChoices.map((choice, idx) => {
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
                        visibleChoices.length <= 2 &&
                        Boolean(choice.hintEs || choice.hintEn);

                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => onChoose(choice)}
                          className={`group flex min-h-[44px] w-full min-w-0 items-center justify-between gap-2.5 overflow-hidden rounded-xl border px-3 py-2 text-left transition-colors ${
                            laptopMode
                              ? 'lg:min-h-[46px] lg:gap-2 lg:px-3 lg:py-2'
                              : 'lg:min-h-[64px] lg:gap-3 lg:px-4 lg:py-3.5'
                          } ${toneStyles}`}
                        >
                          <div
                            className={`flex min-w-0 flex-1 items-center gap-2.5 ${
                              laptopMode
                                ? 'lg:items-center lg:gap-2.5'
                                : 'lg:items-start lg:gap-3'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-semibold tabular-nums ${
                                laptopMode
                                  ? 'lg:h-5 lg:w-5 lg:text-[11px]'
                                  : 'lg:mt-0.5 lg:h-6 lg:w-6 lg:text-xs'
                              } ${badgeStyles}`}
                            >
                              {idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className={`break-words text-[13px] font-semibold leading-tight ${
                                  laptopMode
                                    ? 'lg:text-[13.5px] lg:leading-tight'
                                    : 'lg:text-[15px] lg:leading-snug'
                                }`}
                              >
                                {(choice.id === 'c-s5-verified' ||
                                  choice.id === 'c-s5w-yes') &&
                                activeInboundIntentMeta
                                  ? lang === 'es'
                                    ? `Verificó 3 puntos → Ir a ${activeInboundIntentMeta.labelEs}`
                                    : `Member verifies 3 points → Go to ${activeInboundIntentMeta.labelEn}`
                                  : lang === 'es'
                                    ? choice.labelEs
                                    : choice.labelEn}
                              </p>
                              {(choice.hintEs || choice.hintEn) && (
                                <p
                                  className={`${
                                    showMobileHint
                                      ? 'mt-0.5 truncate text-[11px]'
                                      : 'hidden'
                                  } opacity-75 ${
                                    laptopMode
                                      ? 'lg:mt-0.5 lg:block lg:truncate lg:text-[11px]'
                                      : 'lg:mt-1 lg:block lg:whitespace-normal lg:text-xs'
                                  }`}
                                >
                                  {(choice.id === 'c-s5-verified' ||
                                    choice.id === 'c-s5w-yes') &&
                                  activeInboundIntentMeta
                                    ? lang === 'es'
                                      ? `Entra directo al flujo: ${activeInboundIntentMeta.hintEs}`
                                      : `Opens directly: ${activeInboundIntentMeta.hintEn}`
                                    : applyCustomPhonesToText(
                                        (lang === 'es'
                                          ? choice.hintEs
                                          : choice.hintEn) ?? '',
                                        prefs,
                                        nodePhoneContext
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


      {/* Fast 2-Tap Prior CCV Picker Modal */}
      <PriorCcvPickerModal
        open={priorCcvPickerOpen}
        lang={lang}
        scriptLang={scriptLang}
        value={call.priorCcvDate}
        onChange={(nextVal) =>
          onUpdateCall({
            priorCcvDate: nextVal,
            hasPriorCcv: Boolean(nextVal.trim()),
          })
        }
        onClose={() => setPriorCcvPickerOpen(false)}
      />

      {/* Manual Per-Step Script Editor Modal */}
      <ScriptEditorModal
        open={scriptEditorOpen}
        lang={lang}
        scriptLang={scriptLang}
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
