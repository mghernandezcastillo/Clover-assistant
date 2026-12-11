import { RefObject, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Lock,
  Pencil,
  RotateCcw,
  Search,
  Unlock,
} from 'lucide-react';
import { FAQ_ITEMS, STEP_4_CONCERNS } from '../../data/cloverScript';
import {
  SPANISH_FAQ_TRANSLATIONS,
  VISIT_EXAM_EXAMPLES,
} from '../../data/spanishScripts';
import {
  CallComplianceSummary,
  ComplianceReportTab,
} from '../../data/complianceReports';
import { AgentPrefs, FaqCategory, Lang, LiveCallState } from '../../types';
import {
  buildCrmSummary,
  buildHouseholdCrmSummary,
  copyTextToClipboard,
  VERIFY_POINT_LABELS,
} from '../../utils/crmSummary';
import {
  applyCustomPhonesToText,
  getPhoneForContext,
} from '../../utils/scriptCustomization';
import { NpNotesPanel, QaSystemsChecklist } from './QaClosePanels';

export type RightDockTab = 'verify' | 'objections' | 'crm';

interface RightQuickDockProps {
  prefs: AgentPrefs;
  call: LiveCallState;
  members: LiveCallState[];
  activeMemberIndex: number;
  compliance: CallComplianceSummary;
  activeTab: RightDockTab;
  faqQuery: string;
  faqSearchRef: RefObject<HTMLInputElement | null>;
  onChangeTab: (tab: RightDockTab) => void;
  onChangeFaqQuery: (q: string) => void;
  onToggleVerifyPoint: (point: string) => void;
  onClearVerifyPoints: () => void;
  onUpdateCall: (patch: Partial<LiveCallState>) => void;
  onSetKahunaCompleted: (done: boolean) => void;
  onSetEnrollmentEmailSent: (sent: boolean) => void;
  onSetGrievanceFlagged: (flagged: boolean) => void;
  onSetGrievanceEmailSent: (sent: boolean) => void;
  onOpenReports: (tab?: ComplianceReportTab) => void;
  onOpenSettings: () => void;
  onOpenCareLinkGuide: () => void;
  onNewCall: () => void;
}

export function RightQuickDock({
  prefs,
  call,
  members,
  activeMemberIndex,
  compliance,
  activeTab,
  faqQuery,
  faqSearchRef,
  onChangeTab,
  onChangeFaqQuery,
  onToggleVerifyPoint,
  onClearVerifyPoints,
  onUpdateCall,
  onSetKahunaCompleted,
  onSetEnrollmentEmailSent,
  onSetGrievanceFlagged,
  onSetGrievanceEmailSent,
  onOpenReports,
  onOpenSettings,
  onOpenCareLinkGuide,
  onNewCall,
}: RightQuickDockProps) {
  const [faqCategory, setFaqCategory] = useState<'all' | FaqCategory>('all');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(FAQ_ITEMS[0].id);
  const [copiedSingle, setCopiedSingle] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
  const [vitalsExpandedInDock, setVitalsExpandedInDock] = useState(false);
  const [crmDocMode, setCrmDocMode] = useState<'summary' | 'npNotes'>('summary');

  const lang: Lang = prefs.lang;
  const scriptLang: Lang = prefs.scriptLang;
  const agentName = prefs.agentName;

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (faqCategory !== 'all' && item.category !== faqCategory) return false;
      if (!q) return true;
      const es = SPANISH_FAQ_TRANSLATIONS[item.id];
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.coachingTipEs.toLowerCase().includes(q) ||
        item.coachingTipEn.toLowerCase().includes(q) ||
        (es?.questionEs.toLowerCase().includes(q) ?? false) ||
        (es?.answerEs.toLowerCase().includes(q) ?? false)
      );
    });
  }, [faqCategory, faqQuery]);

  const crmSummaryText = useMemo(
    () => buildCrmSummary(call, agentName, prefs.cloverReminderPhone),
    [call, agentName, prefs.cloverReminderPhone]
  );

  const householdCrmSummaryText = useMemo(
    () => buildHouseholdCrmSummary(members, agentName, prefs.cloverReminderPhone),
    [members, agentName, prefs.cloverReminderPhone]
  );

  const handleCopyCrmSingle = async () => {
    const ok = await copyTextToClipboard(crmSummaryText);
    if (ok) {
      setCopiedSingle(true);
      window.setTimeout(() => setCopiedSingle(false), 2000);
    }
  };

  const handleCopyCrmAll = async () => {
    const ok = await copyTextToClipboard(householdCrmSummaryText);
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleCopyNumber = async (num: string) => {
    const ok = await copyTextToClipboard(num);
    if (ok) {
      setCopiedNumber(num);
      window.setTimeout(() => setCopiedNumber(null), 1600);
    }
  };

  const verifiedCount = call.verifiedPoints.length;
  const isPhiUnlocked = verifiedCount >= 3;

  return (
    <aside className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden bg-[#111816] lg:w-full lg:border-l lg:border-[#212E29]">
      {/* Desktop 3-Tab Live Support Switcher (Mobile uses dedicated bottom dock tabs) */}
      <div className="hidden shrink-0 border-b border-[#212E29] p-3 lg:block">
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#212E29] bg-[#0B0F0E] p-1 text-xs">
          <button
            type="button"
            onClick={() => onChangeTab('verify')}
            className={`rounded-md py-1.5 font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'verify'
                ? 'bg-[#162822] text-[#34D399]'
                : 'text-[#8FA49C] hover:text-[#F3F7F5]'
            }`}
          >
            {lang === 'es' ? 'Verif. / Nums' : 'Verify / Nums'}
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('objections')}
            className={`rounded-md py-1.5 font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'objections'
                ? 'bg-[#162822] text-[#34D399]'
                : 'text-[#8FA49C] hover:text-[#F3F7F5]'
            }`}
          >
            {lang === 'es' ? 'Objeciones' : 'Objections'}
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('crm')}
            className={`rounded-md py-1.5 font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'crm'
                ? 'bg-[#162822] text-[#34D399]'
                : 'text-[#8FA49C] hover:text-[#F3F7F5]'
            }`}
          >
            {members.length > 1
              ? `CRM (${members.length})`
              : lang === 'es'
                ? 'Resumen CRM'
                : 'CRM Summary'}
          </button>
        </div>
      </div>

      {/* TAB 1: HIPAA 3-POINT VERIFICATION GATE, OFFICIAL NUMBERS & CLINICAL CHECKS */}
      {activeTab === 'verify' && (
        <div className="cockpit-scroll min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3 lg:space-y-4 lg:p-4">
          <div className="space-y-2 border-b border-[#212E29] pb-2.5 lg:space-y-3 lg:pb-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-[#E2ECE7]">
                {lang === 'es'
                  ? 'Verificación 3 puntos (Paso 5)'
                  : '3-Point Verification (Step 5)'}
              </h2>
              <div className="flex items-center gap-2.5">
                {verifiedCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearVerifyPoints}
                    className="inline-flex items-center gap-1 text-[11px] text-[#8FA49C] hover:text-[#F3F7F5] lg:hidden"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{lang === 'es' ? 'Limpiar' : 'Reset'}</span>
                  </button>
                )}
                <span
                  className={`font-mono text-xs font-bold tabular-nums ${
                    isPhiUnlocked ? 'text-[#34D399]' : 'text-[#FBBF24]'
                  }`}
                >
                  {verifiedCount}/3
                </span>
              </div>
            </div>

            {/* 2-col compact touch grid on mobile, 1-col list on desktop */}
            <div className="grid grid-cols-2 gap-1.5 lg:block lg:space-y-1.5">
              {VERIFY_POINT_LABELS.map((pt, idx) => {
                const checked = call.verifiedPoints.includes(pt);
                const isLastOdd = idx === VERIFY_POINT_LABELS.length - 1;
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => onToggleVerifyPoint(pt)}
                    className={`flex min-h-[40px] w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs transition-colors lg:min-h-0 lg:px-3 lg:py-2 ${
                      isLastOdd ? 'col-span-2 lg:col-span-1' : ''
                    } ${
                      checked
                        ? 'border-[#10B981]/50 bg-[#13241E] text-[#ECFDF5]'
                        : 'border-[#212E29] bg-[#0E1412] text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    <span className="inline-flex min-w-0 items-center gap-1.5 lg:gap-2">
                      {checked && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                      )}
                      <span className="truncate">{pt}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px]">
                      {checked ? 'OK' : lang === 'es' ? 'MARCAR' : 'CHECK'}
                    </span>
                  </button>
                );
              })}

              {verifiedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearVerifyPoints}
                  className="hidden items-center gap-1 pt-1 text-[11px] text-[#8FA49C] hover:text-[#F3F7F5] lg:inline-flex"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{lang === 'es' ? 'Limpiar verificación' : 'Reset check'}</span>
                </button>
              )}
            </div>

            <p className="text-[10.5px] leading-snug text-[#8FA49C]">
              {lang === 'es'
                ? 'QA HIPAA (Auto-Fail 50%): First & Last Name (inicial del segundo nombre NO cuenta) · Address incl. Apt/Bldg/Lot # · Tercero/MS: confirmación verbal + POA/HIPAA.'
                : 'QA HIPAA (50% Auto-Fail): First & Last Name (middle initial no longer counts) · Address incl. Apt/Bldg/Lot # · Third-party/MS: verbal Yes + POA/HIPAA.'}
            </p>

            {/* PHI Gate Status */}
            <div
              className={`rounded-xl border p-2.5 text-[11px] lg:p-3.5 lg:text-xs ${
                isPhiUnlocked
                  ? 'border-[#10B981]/45 bg-[#10241C] text-[#D1FAE5]'
                  : 'border-[#D97706]/70 bg-[#21190B] text-[#FEF3C7]'
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold">
                {isPhiUnlocked ? (
                  <Unlock className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                ) : (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
                )}
                <span>
                  {isPhiUnlocked
                    ? lang === 'es'
                      ? 'PHI Desbloqueado (3+ puntos)'
                      : 'PHI Unlocked (3+ points)'
                    : lang === 'es'
                      ? 'PHI Bloqueado — Verificar primero'
                      : 'PHI Locked — Verify first'}
                </span>
              </div>
              <p className="mt-1 leading-snug opacity-90 lg:mt-1.5 lg:leading-relaxed">
                {isPhiUnlocked
                  ? lang === 'es'
                    ? 'Ya puedes mencionar CCV previa (Trust Builder) y recomendar el tipo de visita.'
                    : 'You may now mention prior CCV (Trust Builder) and recommend a visit type.'
                  : lang === 'es'
                    ? 'No menciones visitas previas, doctores ni condiciones de salud ni le dictes datos.'
                    : 'Do not mention prior visits, doctors, or health conditions, and never prompt answers.'}
              </p>
            </div>
          </div>

          {/* Collapsible Clinical Checks: Vital Signs, Physical Exam & Enhanced Testing */}
          <div className="rounded-xl border border-[#212E29] bg-[#0E1412]">
            <button
              type="button"
              onClick={() => setVitalsExpandedInDock((prev) => !prev)}
              className="flex min-h-[38px] w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-[#E2ECE7]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                <span>
                  {lang === 'es'
                    ? 'Signos vitales, examen y pruebas'
                    : 'Vital Signs, Exam & Testing'}
                </span>
              </span>
              {vitalsExpandedInDock ? (
                <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[#8FA49C]" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#8FA49C]" />
              )}
            </button>

            {vitalsExpandedInDock && (
              <div className="space-y-2.5 border-t border-[#1D2823] px-3 py-2.5 text-[11px]">
                {VISIT_EXAM_EXAMPLES.map((group) => (
                  <div key={group.id}>
                    <p className="font-semibold text-[#34D399]">
                      {scriptLang === 'es' ? group.titleEs : group.titleEn}
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#D1DDD8]">
                      {(scriptLang === 'es' ? group.itemsEs : group.itemsEn).join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pinned Exact Numbers & Golden Rules (Editable via Settings) */}
          <div className="space-y-1.5 text-[11px] lg:space-y-2.5 lg:text-xs">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-[#E2ECE7]">
                {lang === 'es' ? 'Números y reglas fijas' : 'Official Numbers & Rules'}
              </h3>
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#34D399] hover:underline"
              >
                <Pencil className="h-3 w-3" />
                <span>{lang === 'es' ? 'Editar' : 'Edit'}</span>
              </button>
            </div>
            <dl className="space-y-2 rounded-xl border border-[#212E29] bg-[#0E1412] p-2.5 lg:space-y-2.5 lg:p-3.5">
              {(() => {
                const pDecline = getPhoneForContext(prefs, 'decline');
                const pConsent = getPhoneForContext(prefs, 'consent');
                const pReschedule = getPhoneForContext(prefs, 'reschedule');
                const pVoicemail = getPhoneForContext(prefs, 'voicemail');
                const allFourMatch =
                  pDecline === pConsent &&
                  pConsent === pReschedule &&
                  pReschedule === pVoicemail;

                const rows: Array<{ key: string; label: string; phone: string }> =
                  allFourMatch
                    ? [
                        {
                          key: 'all',
                          label:
                            lang === 'es'
                              ? 'Clover Callback / Cambios / Buzón'
                              : 'Clover Callback / Reschedule / VM',
                          phone: pReschedule,
                        },
                      ]
                    : [
                        {
                          key: 'decline',
                          label:
                            lang === 'es'
                              ? 'Paso 4 · Declinación'
                              : 'Step 4 · Decline Callback',
                          phone: pDecline,
                        },
                        {
                          key: 'consent',
                          label:
                            lang === 'es'
                              ? 'Paso 7 · Consentimiento No'
                              : 'Step 7 · Consent Declined',
                          phone: pConsent,
                        },
                        {
                          key: 'reschedule',
                          label:
                            lang === 'es'
                              ? 'Paso 8 / FAQs · Cambios y Cita Perdida'
                              : 'Step 8 / FAQs · Reschedule & Missed',
                          phone: pReschedule,
                        },
                        {
                          key: 'voicemail',
                          label:
                            lang === 'es' ? 'Buzón de voz' : 'Voicemail Callback',
                          phone: pVoicemail,
                        },
                      ];

                return rows.map((row, idx) => (
                  <div
                    key={row.key}
                    className={`flex items-center justify-between gap-2 ${
                      idx > 0 ? 'border-t border-[#1D2823] pt-2' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <dt className="text-[10px] text-[#6E857C] lg:text-[11px]">
                        {row.label}
                      </dt>
                      <dd className="break-words font-mono font-semibold text-[#F3F7F5] tabular-nums">
                        {row.phone} (TTY 711)
                      </dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyNumber(row.phone)}
                      className="min-h-[32px] shrink-0 rounded-md border border-[#24332D] px-2.5 py-1 text-[11px] font-medium text-[#8FA49C] hover:text-[#F3F7F5] lg:min-h-0 lg:px-2 lg:text-[10px]"
                    >
                      {copiedNumber === row.phone ? 'OK' : 'Copy'}
                    </button>
                  </div>
                ));
              })()}
              {prefs.cloverReminderPhone.trim() && (
                <div className="flex items-center justify-between gap-2 border-t border-[#1D2823] pt-2">
                  <div className="min-w-0">
                    <dt className="text-[10px] text-[#6E857C] lg:text-[11px]">
                      {lang === 'es'
                        ? 'Recordatorio día anterior'
                        : 'Day-Before Reminder'}
                    </dt>
                    <dd className="break-words font-mono font-semibold text-[#F3F7F5] tabular-nums">
                      {prefs.cloverReminderPhone.trim()}
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyNumber(prefs.cloverReminderPhone.trim())
                    }
                    className="min-h-[32px] shrink-0 rounded-md border border-[#24332D] px-2.5 py-1 text-[11px] font-medium text-[#8FA49C] hover:text-[#F3F7F5] lg:min-h-0 lg:px-2 lg:text-[10px]"
                  >
                    {copiedNumber === prefs.cloverReminderPhone.trim()
                      ? 'OK'
                      : 'Copy'}
                  </button>
                </div>
              )}
              <div className="border-t border-[#1D2823] pt-2">
                <dt className="text-[10px] text-[#6E857C] lg:text-[11px]">
                  Hours (Eastern)
                </dt>
                <dd className="font-mono text-[#D1DDD8] tabular-nums">
                  {prefs.cloverHours}
                </dd>
              </div>
              <div className="border-t border-[#1D2823] pt-2">
                <dt className="text-[10px] text-[#6E857C] lg:text-[11px]">
                  $150 Reward Rule
                </dt>
                <dd className="leading-snug text-[#D1DDD8] lg:leading-relaxed">
                  Once/year on <strong className="text-[#34D399]">LiveHealthycard</strong> ·{' '}
                  <strong className="text-[#FCA5A5]">NEVER say cash</strong> · 90 days claim · Groceries OK · No alcohol/tobacco/firearms.
                </dd>
              </div>
              <div className="border-t border-[#1D2823] pt-2">
                <dt className="text-[10px] text-[#6E857C] lg:text-[11px]">
                  Staffing & Never Say
                </dt>
                <dd className="leading-snug text-[#D1DDD8] lg:leading-relaxed">
                  Virtual: NP · VoW: MA + NP video · In-Home: NP + MA. Never say you are a nurse unless authorized.
                </dd>
              </div>
            </dl>
          </div>

          {/* 1-Tap CareLink Searching Parameters & Matrix/HealthTap Quick Reference */}
          <div className="border-t border-[#212E29] pt-2.5 lg:pt-3">
            <button
              type="button"
              onClick={onOpenCareLinkGuide}
              className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl border border-[#24332D] bg-[#0B0F0E] px-3 py-2 text-left text-xs transition-colors hover:border-[#10B981]/60"
            >
              <span className="inline-flex min-w-0 items-center gap-2 font-semibold text-[#ECFDF5]">
                <BookOpen className="h-4 w-4 shrink-0 text-[#34D399]" />
                <span className="truncate">
                  {lang === 'es'
                    ? 'Guía CareLink, Matrix y HealthTap'
                    : 'CareLink, Matrix & HealthTap Guide'}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[10px] font-semibold text-[#34D399] whitespace-nowrap">
                NJ · GA · TX/SC/PA
              </span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: INSTANT OBJECTIONS & APPROVED FAQS (BILINGUAL EN/ES + VITALS IN WHAT-HAPPENS) */}
      {activeTab === 'objections' && (
        <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden">
          <div className="w-full min-w-0 shrink-0 space-y-2 border-b border-[#212E29] p-3 lg:space-y-2.5 lg:p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E857C]" />
              <input
                ref={faqSearchRef}
                type="search"
                value={faqQuery}
                onChange={(e) => onChangeFaqQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') e.currentTarget.blur();
                }}
                placeholder={
                  lang === 'es'
                    ? 'Buscar $150, vitales, mascotas, doctor, video...'
                    : 'Search $150, vitals, pets, doctor, video...'
                }
                className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] pl-8 pr-3 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:h-auto lg:py-1.5"
              />
            </div>

            {/* Category Filter Buttons */}
            <div className="grid grid-cols-5 gap-1 lg:flex lg:flex-wrap">
              {(
                [
                  ['all', lang === 'es' ? 'Todas' : 'All'],
                  ['general', 'CCV'],
                  ['visit-types', lang === 'es' ? 'Visitas' : 'Visits'],
                  ['rewards', '$150'],
                  ['scheduling', lang === 'es' ? 'Agenda' : 'Sched'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFaqCategory(id)}
                  className={`min-h-[32px] min-w-0 truncate rounded-md px-1.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors lg:min-h-0 lg:px-2 ${
                    faqCategory === id
                      ? 'bg-[#10B981] text-[#051B14]'
                      : 'bg-[#16201D] text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* 7 Step-4 Quick Concern Jumpers + 1-Tap Vitals/What-Happens Jumper */}
            <div className="no-scrollbar flex w-full max-w-full min-w-0 gap-1.5 overflow-x-auto pb-0.5 lg:flex-wrap lg:gap-1 lg:overflow-visible lg:pb-0">
              <button
                type="button"
                onClick={() => {
                  setFaqCategory('all');
                  onChangeFaqQuery('');
                  setExpandedFaqId('faq-what-happens');
                }}
                className="shrink-0 rounded-md border border-[#10B981]/45 bg-[#11231C] px-2.5 py-1 text-[11px] font-medium text-[#34D399] whitespace-nowrap hover:bg-[#173127] lg:rounded lg:px-2 lg:py-0.5 lg:text-[10px]"
              >
                {lang === 'es' ? 'Signos vitales / Qué revisan' : 'Vitals & Checks'}
              </button>
              {STEP_4_CONCERNS.map((c) => (
                <button
                  key={c.linkedFaqId}
                  type="button"
                  onClick={() => {
                    setFaqCategory('all');
                    onChangeFaqQuery('');
                    setExpandedFaqId(c.linkedFaqId);
                  }}
                  className="shrink-0 rounded-md border border-[#24332D] bg-[#0E1412] px-2.5 py-1 text-[11px] text-[#9CAFA7] whitespace-nowrap hover:border-[#10B981]/50 hover:text-[#F3F7F5] lg:rounded lg:px-2 lg:py-0.5 lg:text-[10px]"
                >
                  {scriptLang === 'es' ? c.es : c.en.replace('The member ', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="cockpit-scroll min-h-0 flex-1 divide-y divide-[#212E29] overflow-y-auto px-3 lg:px-3.5">
            {filteredFaqs.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#6E857C]">
                {lang === 'es'
                  ? 'Sin resultados para esa búsqueda.'
                  : 'No matching objections or FAQs.'}
              </p>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = expandedFaqId === faq.id;
                const esTrans = SPANISH_FAQ_TRANSLATIONS[faq.id];
                const displayQuestion =
                  scriptLang === 'es' && esTrans ? esTrans.questionEs : faq.question;
                const displayAnswer =
                  scriptLang === 'es' && esTrans ? esTrans.answerEs : faq.answer;
                const displayInstruction =
                  scriptLang === 'es' && esTrans?.instructionEs
                    ? esTrans.instructionEs
                    : faq.instruction;

                return (
                  <div key={faq.id} className="py-2.5">
                    <button
                      type="button"
                      onClick={() => setExpandedFaqId(isOpen ? null : faq.id)}
                      className="flex min-h-[36px] w-full items-center justify-between gap-2 text-left lg:min-h-0 lg:items-start"
                    >
                      <span className="text-xs font-semibold leading-snug text-[#FCA5A5]">
                        {displayQuestion}
                      </span>
                      <span className="shrink-0 text-[#6E857C] lg:pt-0.5">
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
                        ) : (
                          <ChevronDown className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="mt-2 space-y-2 lg:mt-2.5">
                        <p className="break-words rounded-lg border border-[#212E29] bg-[#0E1412] p-2.5 text-[12.5px] leading-relaxed text-[#F3F7F5] lg:p-3 lg:text-[13px]">
                          {applyCustomPhonesToText(displayAnswer, prefs, 'reschedule')}
                        </p>

                        {/* Contextual Clinical Vitals, Physical Exam & Enhanced Testing Reference right inside "What happens during the visit?" */}
                        {faq.id === 'faq-what-happens' && (
                          <div className="space-y-2 rounded-lg border border-[#10B981]/35 bg-[#0D1A15] p-2.5 text-[11px]">
                            {VISIT_EXAM_EXAMPLES.map((group) => (
                              <div key={group.id}>
                                <p className="font-semibold text-[#34D399]">
                                  {scriptLang === 'es' ? group.titleEs : group.titleEn}
                                </p>
                                <p className="mt-0.5 leading-snug text-[#D8E5DF]">
                                  {(scriptLang === 'es'
                                    ? group.itemsEs
                                    : group.itemsEn
                                  ).join(' · ')}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {displayInstruction && (
                          <p className="text-[11px] italic text-[#7CC7A8]">
                            {displayInstruction}
                          </p>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <p className="text-[11px] text-[#8FA49C]">
                            <strong className="text-[#34D399]">Tip: </strong>
                            {applyCustomPhonesToText(
                              lang === 'es' ? faq.coachingTipEs : faq.coachingTipEn,
                              prefs,
                              'reschedule'
                            )}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateCall({
                                memberConcern: faq.question.replace(/[?"]/g, ''),
                              })
                            }
                            className="min-h-[30px] shrink-0 rounded-md border border-[#24332D] px-2.5 py-0.5 text-[11px] font-medium text-[#8FA49C] hover:border-[#10B981]/50 hover:text-[#34D399] lg:min-h-0 lg:rounded lg:px-2 lg:text-[10px]"
                          >
                            + CRM
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: LIVE AUTO-GENERATED CRM SUMMARY + NP NOTES (//) TAB + QA CHECKLIST */}
      {activeTab === 'crm' && (
        <div className="cockpit-scroll flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3 lg:block lg:space-y-4 lg:p-4">
          {/* 2-Tab Document Switcher: Intact 15-Item CRM Summary | Official NP Notes (//) */}
          <div className="grid shrink-0 grid-cols-2 gap-1 rounded-lg border border-[#212E29] bg-[#0B0F0E] p-1 text-xs">
            <button
              type="button"
              onClick={() => setCrmDocMode('summary')}
              className={`min-h-[34px] rounded-md px-2 py-1 font-semibold whitespace-nowrap transition-colors lg:min-h-0 lg:py-1.5 ${
                crmDocMode === 'summary'
                  ? 'bg-[#162822] text-[#34D399]'
                  : 'text-[#8FA49C] hover:text-[#F3F7F5]'
              }`}
            >
              {lang === 'es' ? 'Resumen 15 ítems' : '15-Item CRM'}
            </button>
            <button
              type="button"
              onClick={() => setCrmDocMode('npNotes')}
              className={`min-h-[34px] rounded-md px-2 py-1 font-semibold whitespace-nowrap transition-colors lg:min-h-0 lg:py-1.5 ${
                crmDocMode === 'npNotes'
                  ? 'bg-[#162822] text-[#34D399]'
                  : 'text-[#8FA49C] hover:text-[#F3F7F5]'
              }`}
            >
              NP Notes (//)
            </button>
          </div>

          {crmDocMode === 'summary' ? (
            <>
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-[#E2ECE7]">
                  {members.length > 1
                    ? lang === 'es'
                      ? `CRM · Persona ${activeMemberIndex + 1} de ${members.length}`
                      : `CRM · Member ${activeMemberIndex + 1} of ${members.length}`
                    : lang === 'es'
                      ? 'Resumen CRM en vivo'
                      : 'Live CRM Summary'}
                </h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyCrmSingle}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#10B981] px-2.5 py-1.5 text-xs font-semibold text-[#051B14] whitespace-nowrap transition-colors hover:bg-[#34D399] lg:min-h-0"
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
                            ? 'Este'
                            : 'This'
                          : lang === 'es'
                            ? 'Copiar'
                            : 'Copy'}
                    </span>
                  </button>

                  {members.length > 1 && (
                    <button
                      type="button"
                      onClick={handleCopyCrmAll}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#10B981]/50 bg-[#132921] px-2.5 py-1.5 text-xs font-semibold text-[#34D399] whitespace-nowrap transition-colors hover:bg-[#19352B] lg:min-h-0"
                    >
                      {copiedAll ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedAll
                          ? 'OK'
                          : lang === 'es'
                            ? `Todos (${members.length})`
                            : `All (${members.length})`}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <pre className="w-full min-w-0 overflow-x-hidden rounded-xl border border-[#212E29] bg-[#0B0F0E] p-3 font-mono text-[11px] leading-[1.45] whitespace-pre-wrap break-words text-[#D8E5DF] lg:p-3.5 lg:leading-relaxed">
                {crmSummaryText}
              </pre>
            </>
          ) : (
            <NpNotesPanel
              lang={lang}
              call={call}
              members={members}
              activeMemberIndex={activeMemberIndex}
              onUpdateCall={onUpdateCall}
              compact
            />
          )}

          {/* 4-System Pre-Close QA Checklist + Big Kahuna / Grievances Reports */}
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

          <div className="shrink-0 space-y-2 border-t border-[#212E29] pt-2.5 text-xs lg:space-y-2.5 lg:pt-3">
            <div>
              <label
                htmlFor="dock-quick-notes"
                className="block text-[11px] font-medium text-[#8FA49C]"
              >
                {lang === 'es' ? 'Nota rápida de llamada' : 'Quick call note'}
              </label>
              <textarea
                id="dock-quick-notes"
                rows={2}
                value={call.additionalNotes}
                onChange={(e) => onUpdateCall({ additionalNotes: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') e.currentTarget.blur();
                }}
                placeholder={
                  lang === 'es'
                    ? 'Anota aquí cualquier detalle extra para el CRM...'
                    : 'Jot any extra detail to include in CRM summary...'
                }
                className="mt-1 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] p-2 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:p-2.5"
              />
            </div>

            <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-2 text-xs text-[#FCA5A5] lg:min-h-0">
              <input
                type="checkbox"
                checked={call.doNotCall}
                onChange={(e) => onUpdateCall({ doNotCall: e.target.checked })}
                className="h-4 w-4 accent-[#DC2626] lg:h-3.5 lg:w-3.5"
              />
              <span>
                {lang === 'es'
                  ? 'Miembro pidió Do-Not-Call (DNC)'
                  : 'Member requested Do-Not-Call (DNC)'}
              </span>
            </label>

            <div className="pt-0.5 lg:pt-2">
              <button
                type="button"
                onClick={onNewCall}
                className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#24332D] bg-[#16201D] py-2 text-xs font-semibold text-[#E2ECE7] transition-colors hover:bg-[#1E2E28] lg:min-h-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {lang === 'es'
                    ? 'Limpiar e iniciar nueva llamada'
                    : 'Clear & Start New Call'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
