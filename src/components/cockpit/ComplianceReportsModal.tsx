import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Copy,
  Flag,
  Mail,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  CallComplianceSummary,
  ComplianceReportTab,
  ENROLLMENT_EMAIL_SUBJECT,
  ENROLLMENT_EMAIL_TEMPLATE,
  ENROLLMENT_EMAIL_TO,
  GRIEVANCE_EMAIL_SUBJECT,
  GRIEVANCE_EMAIL_TEMPLATE,
  GRIEVANCE_FIVE_QUESTIONS,
  GRIEVANCE_PRE_SEND_CHECKLIST,
  GRIEVANCE_TIMELINES,
  KAHUNA_SCENARIOS,
} from '../../data/complianceReports';
import { KahunaScenarioId, Lang } from '../../types';
import { copyTextToClipboard } from '../../utils/crmSummary';

interface ComplianceReportsModalProps {
  open: boolean;
  initialTab: ComplianceReportTab;
  lang: Lang;
  compliance: CallComplianceSummary;
  onToggleKahunaScenario: (scenarioId: KahunaScenarioId) => void;
  onSetKahunaCompleted: (done: boolean) => void;
  onSetEnrollmentEmailSent: (sent: boolean) => void;
  onSetGrievanceFlagged: (flagged: boolean) => void;
  onSetGrievanceEmailSent: (sent: boolean) => void;
  onClose: () => void;
}

export function ComplianceReportsModal({
  open,
  initialTab,
  lang,
  compliance,
  onToggleKahunaScenario,
  onSetKahunaCompleted,
  onSetEnrollmentEmailSent,
  onSetGrievanceFlagged,
  onSetGrievanceEmailSent,
  onClose,
}: ComplianceReportsModalProps) {
  const [activeTab, setActiveTab] = useState<ComplianceReportTab>(initialTab);
  const [selectedScenarioId, setSelectedScenarioId] =
    useState<KahunaScenarioId>('appointment');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [openGrievanceSection, setOpenGrievanceSection] = useState<
    'questions' | 'rules' | 'aor' | null
  >('questions');

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    if (compliance.activeKahunaScenarios.length > 0) {
      setSelectedScenarioId(compliance.activeKahunaScenarios[0]);
    } else {
      setSelectedScenarioId('appointment');
    }
  }, [open, initialTab, compliance.activeKahunaScenarios]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  const selectedScenario =
    KAHUNA_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
    KAHUNA_SCENARIOS[0];

  const isSelectedScenarioActive = compliance.activeKahunaScenarios.includes(
    selectedScenario.id
  );
  const isSelectedScenarioAutoLocked =
    selectedScenario.id === 'appointment' && compliance.hasScheduledMember;

  const kahunaPendingCount = compliance.pendingItems.filter(
    (item) => item.targetTab === 'kahuna'
  ).length;
  const grievancePendingCount = compliance.pendingItems.filter(
    (item) => item.targetTab === 'grievance'
  ).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === 'es'
          ? 'Reportes: Big Kahuna Form 2.0 y Quejas'
          : 'Reports: Big Kahuna Form 2.0 & Grievances'
      }
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#24332D] bg-[#0E1412] text-[#F3F7F5] shadow-2xl sm:max-h-[88dvh] sm:rounded-2xl">
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-[#2A3B34]" />
        </div>

        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#212E29] px-4 py-2.5 sm:px-5 sm:py-3.5">
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-bold text-[#F3F7F5] sm:text-base">
              {lang === 'es'
                ? 'Reportes · Big Kahuna 2.0 y Quejas'
                : 'Reports · Big Kahuna 2.0 & Grievances'}
            </h2>
            <p className="mt-0.5 text-[11px] text-[#8FA49C]">
              {lang === 'es'
                ? 'Guía operativa rápida y plantillas oficiales listas para copiar.'
                : 'Quick operational guide and official copy-ready email templates.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'es' ? 'Cerrar reportes' : 'Close reports'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#24332D] bg-[#111816] text-[#8FA49C] transition-colors hover:text-[#F3F7F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2-Tab Switcher */}
        <div className="shrink-0 border-b border-[#212E29] bg-[#0B0F0E] px-4 py-2 sm:px-5">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#212E29] bg-[#111816] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('kahuna')}
              className={`flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'kahuna'
                  ? 'bg-[#162822] text-[#34D399]'
                  : 'text-[#8FA49C] hover:text-[#F3F7F5]'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5 shrink-0" />
              <span>Big Kahuna 2.0</span>
              {kahunaPendingCount > 0 && (
                <span className="font-mono text-[11px] font-bold text-[#FBBF24] tabular-nums">
                  · {kahunaPendingCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('grievance')}
              className={`flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'grievance'
                  ? 'bg-[#162822] text-[#34D399]'
                  : 'text-[#8FA49C] hover:text-[#F3F7F5]'
              }`}
            >
              <Flag className="h-3.5 w-3.5 shrink-0" />
              <span>{lang === 'es' ? 'Quejas (Grievances)' : 'Grievances'}</span>
              {grievancePendingCount > 0 && (
                <span className="font-mono text-[11px] font-bold text-[#FBBF24] tabular-nums">
                  · {grievancePendingCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="cockpit-scroll min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3 sm:px-5 sm:py-4">
          {activeTab === 'kahuna' ? (
            <>
              {/* General Access Rule */}
              <div className="rounded-xl border border-[#212E29] bg-[#111816] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#D1DDD8]">
                <span className="font-semibold text-[#34D399]">
                  {lang === 'es' ? 'Google Forms — The big Kahuna Form 2.0: ' : 'Google Forms — The big Kahuna Form 2.0: '}
                </span>
                {lang === 'es'
                  ? 'Inicia sesión con tu correo de vendor (@vendors.cloverhealth.com) y marca la casilla para registrar el correo. Llenar cada vez que ocurra cualquiera de estos 9 casos.'
                  : 'Sign in with your vendor email (@vendors.cloverhealth.com) and check the box to record your email. Complete whenever any of these 9 cases occur.'}
              </div>

              {/* Subtle Smart Suggestions (e.g., Diabetes or B2B household detected) */}
              {compliance.suggestedKahunaScenarios.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-[#1B160B] px-3 py-2 text-[11px] text-[#FEF3C7]">
                  <span>
                    {lang === 'es'
                      ? 'Detectado en esta llamada (opcional si hubo cambio):'
                      : 'Detected on this call (optional if an update is needed):'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {compliance.suggestedKahunaScenarios.map((scId) => {
                      const sc = KAHUNA_SCENARIOS.find((s) => s.id === scId);
                      if (!sc) return null;
                      return (
                        <button
                          key={scId}
                          type="button"
                          onClick={() => {
                            onToggleKahunaScenario(scId);
                            setSelectedScenarioId(scId);
                          }}
                          className="min-h-[32px] rounded-md border border-amber-500/50 bg-[#271F0E] px-2.5 py-1 text-[11px] font-semibold text-[#FBBF24] whitespace-nowrap transition-colors hover:bg-[#332812]"
                        >
                          + {lang === 'es' ? sc.shortLabelEs : sc.shortLabelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 9-Scenario Compact Interactive Grid */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#E2ECE7]">
                    {lang === 'es'
                      ? '1. Toca un escenario para ver qué elegir y marca los que apliquen'
                      : '1. Tap a scenario for exact form fields and mark applicable cases'}
                  </p>
                  <span className="font-mono text-[11px] text-[#8FA49C] tabular-nums">
                    {compliance.activeKahunaScenarios.length}{' '}
                    {lang === 'es' ? 'activos' : 'active'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {KAHUNA_SCENARIOS.map((sc) => {
                    const isActive = compliance.activeKahunaScenarios.includes(
                      sc.id
                    );
                    const isAuto =
                      sc.id === 'appointment' && compliance.hasScheduledMember;
                    const isFocused = selectedScenarioId === sc.id;

                    return (
                      <div
                        key={sc.id}
                        className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 transition-colors ${
                          isFocused
                            ? 'border-[#10B981] bg-[#12241D]'
                            : isActive
                              ? 'border-[#10B981]/45 bg-[#101C18]'
                              : 'border-[#212E29] bg-[#111816]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedScenarioId(sc.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left"
                        >
                          <span className="font-mono text-[11px] font-bold text-[#34D399] tabular-nums">
                            {sc.number}.
                          </span>
                          <span className="truncate text-xs font-medium text-[#F3F7F5]">
                            {lang === 'es' ? sc.shortLabelEs : sc.shortLabelEn}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={isAuto}
                          onClick={() => {
                            if (isAuto) return;
                            onToggleKahunaScenario(sc.id);
                            setSelectedScenarioId(sc.id);
                          }}
                          className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                            isAuto
                              ? 'border-[#10B981]/50 bg-[#142D23] text-[#34D399]'
                              : isActive
                                ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                                : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                          }`}
                        >
                          {isActive && <Check className="h-3 w-3 shrink-0" />}
                          <span>
                            {isAuto
                              ? 'Auto'
                              : isActive
                                ? lang === 'es'
                                  ? 'Aplica'
                                  : 'Active'
                                : lang === 'es'
                                  ? 'Marcar'
                                  : 'Mark'}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Focused Scenario Operational Guide Card */}
              <div className="space-y-2.5 rounded-xl border border-[#24332D] bg-[#111816] p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#1D2823] pb-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#8FA49C]">
                      {lang === 'es'
                        ? selectedScenario.formSectionEs
                        : selectedScenario.formSectionEn}
                    </p>
                    <h3 className="mt-0.5 text-sm font-bold text-[#F3F7F5]">
                      {selectedScenario.number}.{' '}
                      {lang === 'es'
                        ? selectedScenario.situationEs
                        : selectedScenario.situationEn}
                    </h3>
                  </div>

                  {!isSelectedScenarioAutoLocked && (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleKahunaScenario(selectedScenario.id)
                      }
                      className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                        isSelectedScenarioActive
                          ? 'border-[#10B981]/60 bg-[#13261F] text-[#34D399]'
                          : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/50'
                      }`}
                    >
                      {isSelectedScenarioActive && (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isSelectedScenarioActive
                          ? lang === 'es'
                            ? 'Marcado en esta llamada'
                            : 'Active on this call'
                          : lang === 'es'
                            ? 'Marcar para esta llamada'
                            : 'Flag for this call'}
                      </span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="text-[#D1DDD8]">
                    <span className="font-semibold text-[#8FA49C]">
                      {lang === 'es'
                        ? 'Opción en Kahuna 2.0: '
                        : 'Option in Kahuna 2.0: '}
                    </span>
                    <span className="font-mono font-semibold text-[#34D399]">
                      {selectedScenario.formOption}
                    </span>
                  </p>
                  <p className="leading-relaxed text-[#E2ECE7]">
                    <span className="font-semibold text-[#FBBF24]">
                      {lang === 'es' ? 'Acción obligatoria: ' : 'Mandatory action: '}
                    </span>
                    {lang === 'es'
                      ? selectedScenario.mandatoryActionEs
                      : selectedScenario.mandatoryActionEn}
                  </p>
                </div>

                <div className="space-y-1 border-t border-[#1D2823] pt-2.5">
                  <p className="text-[11px] font-semibold text-[#8FA49C]">
                    {lang === 'es' ? 'Campos requeridos:' : 'Required fields:'}
                  </p>
                  <ul className="space-y-1 text-xs leading-relaxed text-[#D8E5DF]">
                    {(lang === 'es'
                      ? selectedScenario.fieldsEs
                      : selectedScenario.fieldsEn
                    ).map((field, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#34D399]"
                        />
                        <span>{field}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Mandatory Enrollment Email Template (Scenario 2) */}
                {selectedScenario.requiresEnrollmentEmail && (
                  <div className="space-y-2.5 rounded-xl border border-amber-500/45 bg-[#19150B] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FBBF24]">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {lang === 'es'
                            ? 'Correo Obligatorio — Member Address / Phone / Deceased'
                            : 'Mandatory Email — Member Address / Phone / Deceased'}
                        </span>
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#2C2412] bg-[#0E1412] px-2.5 py-2">
                        <div className="min-w-0">
                          <span className="block text-[10px] text-[#8FA49C]">
                            {lang === 'es' ? 'Enviar a:' : 'To:'}
                          </span>
                          <span className="break-all font-mono text-xs font-semibold text-[#F3F7F5]">
                            {ENROLLMENT_EMAIL_TO}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy('enroll-to', ENROLLMENT_EMAIL_TO)
                          }
                          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-md border border-[#24332D] bg-[#111816] px-2.5 py-1 text-[11px] font-semibold text-[#34D399] whitespace-nowrap hover:bg-[#162822]"
                        >
                          {copiedKey === 'enroll-to' ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {copiedKey === 'enroll-to'
                              ? lang === 'es'
                                ? 'Copiado'
                                : 'Copied'
                              : lang === 'es'
                                ? 'Copiar correo'
                                : 'Copy email'}
                          </span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#2C2412] bg-[#0E1412] px-2.5 py-2">
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] text-[#8FA49C]">
                            {lang === 'es' ? 'Asunto exacto:' : 'Exact subject:'}
                          </span>
                          <span className="break-words font-mono text-[11.5px] font-semibold text-[#FEF3C7]">
                            {ENROLLMENT_EMAIL_SUBJECT}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy('enroll-sub', ENROLLMENT_EMAIL_SUBJECT)
                          }
                          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-md border border-[#24332D] bg-[#111816] px-2.5 py-1 text-[11px] font-semibold text-[#34D399] whitespace-nowrap hover:bg-[#162822]"
                        >
                          {copiedKey === 'enroll-sub' ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {copiedKey === 'enroll-sub'
                              ? lang === 'es'
                                ? 'Copiado'
                                : 'Copied'
                              : lang === 'es'
                                ? 'Copiar asunto'
                                : 'Copy subject'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#2C2412] bg-[#0B0F0E] p-2.5">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#8FA49C]">
                          {lang === 'es'
                            ? 'Plantilla fija de cuerpo'
                            : 'Official email body template'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy('enroll-body', ENROLLMENT_EMAIL_TEMPLATE)
                          }
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#10B981] px-2.5 py-1 text-[11px] font-semibold text-[#051B14] whitespace-nowrap transition-colors hover:bg-[#34D399]"
                        >
                          {copiedKey === 'enroll-body' ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {copiedKey === 'enroll-body'
                              ? lang === 'es'
                                ? 'Plantilla copiada'
                                : 'Template copied'
                              : lang === 'es'
                                ? 'Copiar plantilla'
                                : 'Copy template'}
                          </span>
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-relaxed text-[#D8E5DF]">
                        {ENROLLMENT_EMAIL_TEMPLATE}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Grievance Call Status Toggle */}
              <div className="space-y-2 rounded-xl border border-[#24332D] bg-[#111816] p-3">
                <p className="text-xs font-semibold text-[#E2ECE7]">
                  {lang === 'es'
                    ? '¿Hubo queja o insatisfacción (Grievance) en esta llamada?'
                    : 'Was there a Grievance / dissatisfaction on this call?'}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onSetGrievanceFlagged(false);
                      onSetGrievanceEmailSent(false);
                    }}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      !compliance.grievanceFlagged
                        ? 'border-[#10B981]/60 bg-[#13261F] text-[#34D399]'
                        : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    {!compliance.grievanceFlagged && (
                      <Check className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>
                      {lang === 'es' ? 'No aplica' : 'Not applicable'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetGrievanceFlagged(true)}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      compliance.grievanceFlagged
                        ? 'border-amber-500/70 bg-[#271F0E] text-[#FBBF24]'
                        : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {lang === 'es'
                        ? 'Sí, enviar Grievance'
                        : 'Yes, file Grievance'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Operational Update (Dec 2026) */}
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/45 bg-[#1B160B] px-3 py-2.5 text-xs leading-relaxed text-[#FEF3C7]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
                <div>
                  <span className="font-semibold text-[#FBBF24]">
                    {lang === 'es'
                      ? 'Actualización vigente (Dic. 2026): '
                      : 'Active Update (Dec 2026): '}
                  </span>
                  {lang === 'es'
                    ? 'Ya NO se reporta en Salesforce. Toda queja se envía ahora por correo electrónico con la plantilla oficial de abajo.'
                    : 'No longer reported in Salesforce. All grievances must be sent by email using the official template below.'}
                </div>
              </div>

              {/* Fixed Official Grievance Email Template */}
              <div className="space-y-2.5 rounded-xl border border-[#24332D] bg-[#111816] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-xs font-semibold text-[#F3F7F5]">
                      {lang === 'es'
                        ? 'Plantilla oficial de correo (fija)'
                        : 'Official Grievance Email Template'}
                    </h3>
                    <p className="mt-0.5 font-mono text-[11px] text-[#34D399]">
                      {GRIEVANCE_EMAIL_SUBJECT}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('griev-sub', GRIEVANCE_EMAIL_SUBJECT)
                      }
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 py-1.5 text-xs font-semibold text-[#D1DDD8] whitespace-nowrap transition-colors hover:border-[#10B981]/50 hover:text-[#34D399]"
                    >
                      {copiedKey === 'griev-sub' ? (
                        <Check className="h-3.5 w-3.5 text-[#34D399]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedKey === 'griev-sub'
                          ? lang === 'es'
                            ? 'Asunto copiado'
                            : 'Subject copied'
                          : lang === 'es'
                            ? 'Copiar asunto'
                            : 'Copy subject'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('griev-full', GRIEVANCE_EMAIL_TEMPLATE)
                      }
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-[#051B14] whitespace-nowrap transition-colors hover:bg-[#34D399]"
                    >
                      {copiedKey === 'griev-full' ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedKey === 'griev-full'
                          ? lang === 'es'
                            ? 'Plantilla copiada'
                            : 'Template copied'
                          : lang === 'es'
                            ? 'Copiar plantilla'
                            : 'Copy template'}
                      </span>
                    </button>
                  </div>
                </div>

                <pre className="whitespace-pre-wrap break-words rounded-lg border border-[#212E29] bg-[#0B0F0E] p-3 font-mono text-[11px] leading-relaxed text-[#D8E5DF]">
                  {GRIEVANCE_EMAIL_TEMPLATE}
                </pre>
              </div>

              {/* Collapsible Quick Guide Accordions (Zero Mobile Bloat) */}
              <div className="divide-y divide-[#212E29] overflow-hidden rounded-xl border border-[#212E29] bg-[#111816]">
                {/* Accordion 1: 5 Key Questions */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenGrievanceSection((prev) =>
                        prev === 'questions' ? null : 'questions'
                      )
                    }
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-[#E2ECE7]"
                  >
                    <span>
                      {lang === 'es'
                        ? 'Las 5 preguntas clave durante la llamada'
                        : '5 Key Questions During the Call'}
                    </span>
                    {openGrievanceSection === 'questions' ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#8FA49C]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#8FA49C]" />
                    )}
                  </button>
                  {openGrievanceSection === 'questions' && (
                    <ol className="space-y-1.5 border-t border-[#1D2823] px-3.5 py-2.5 text-xs text-[#D8E5DF]">
                      {GRIEVANCE_FIVE_QUESTIONS.map((q, idx) => (
                        <li key={idx} className="leading-snug">
                          <span className="font-mono font-bold text-[#34D399]">
                            {idx + 1}.{' '}
                          </span>
                          <span className="font-semibold text-[#F3F7F5]">
                            {q.en}
                          </span>
                          {lang === 'es' && (
                            <span className="text-[#8FA49C]"> — {q.es}</span>
                          )}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                {/* Accordion 2: CMS Definition & Timelines */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenGrievanceSection((prev) =>
                        prev === 'rules' ? null : 'rules'
                      )
                    }
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-[#E2ECE7]"
                  >
                    <span>
                      {lang === 'es'
                        ? 'Qué es una Grievance, obligación CMS y plazos'
                        : 'What is a Grievance, CMS Obligation & Timelines'}
                    </span>
                    {openGrievanceSection === 'rules' ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#8FA49C]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#8FA49C]" />
                    )}
                  </button>
                  {openGrievanceSection === 'rules' && (
                    <div className="space-y-2.5 border-t border-[#1D2823] px-3.5 py-2.5 text-xs leading-relaxed text-[#D8E5DF]">
                      <p>
                        <strong className="text-[#34D399]">
                          {lang === 'es' ? 'Cómo identificarla: ' : 'How to spot it: '}
                        </strong>
                        {lang === 'es'
                          ? 'Tono, sarcasmo, enojo, frustración o insatisfacción con Clover, proveedores o farmacias (que NO sea solicitud de autorización, pago o apelación). Debe documentarse aunque el miembro no quiera presentar una queja.'
                          : 'Tone, sarcasm, anger, frustration, or dissatisfaction with Clover, providers, or pharmacies (not an authorization, payment, or appeal). Must be documented even if the member declines to file.'}
                      </p>
                      <div className="space-y-1.5 border-t border-[#1D2823] pt-2">
                        {GRIEVANCE_TIMELINES.map((row, idx) => (
                          <div key={idx} className="text-[11.5px]">
                            <span className="font-semibold text-[#F3F7F5]">
                              {lang === 'es' ? row.titleEs : row.titleEn}
                            </span>
                            <span className="text-[#6E857C]"> · </span>
                            <span className="font-mono font-semibold text-[#34D399]">
                              {lang === 'es' ? row.windowEs : row.windowEn}
                            </span>
                            <p className="text-[#9CAFA7]">
                              {lang === 'es' ? row.detailEs : row.detailEn}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Accordion 3: Unauthorized Rep, AOR & Pre-send Checklist */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenGrievanceSection((prev) =>
                        prev === 'aor' ? null : 'aor'
                      )
                    }
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-[#E2ECE7]"
                  >
                    <span>
                      {lang === 'es'
                        ? 'Representante no autorizado, AOR y checklist'
                        : 'Unauthorized Rep, AOR & Pre-Send Checklist'}
                    </span>
                    {openGrievanceSection === 'aor' ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#8FA49C]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#8FA49C]" />
                    )}
                  </button>
                  {openGrievanceSection === 'aor' && (
                    <div className="space-y-2 border-t border-[#1D2823] px-3.5 py-2.5 text-xs leading-relaxed text-[#D8E5DF]">
                      <p>
                        <strong className="text-[#FBBF24]">
                          {lang === 'es'
                            ? 'Si llama alguien NO autorizado: '
                            : 'Unauthorized caller: '}
                        </strong>
                        {lang === 'es'
                          ? 'Obtener obligatoriamente First & Last Name y Caller’s Address. Informar que se enviará el formulario AOR (también disponible en Cloverhealth.com) y que debe estar en archivo para trabajar el caso.'
                          : 'Must collect First & Last Name and Caller’s Address. Explain the AOR form will be sent (also on Cloverhealth.com) and must be on file to work the case.'}
                      </p>
                      <ul className="space-y-1 border-t border-[#1D2823] pt-2 text-[11.5px] text-[#C6D4CE]">
                        {GRIEVANCE_PRE_SEND_CHECKLIST.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#34D399]"
                            />
                            <span>{lang === 'es' ? item.es : item.en}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer: 1-Tap Completion Controls */}
        <div className="shrink-0 space-y-2 border-t border-[#212E29] bg-[#0B0F0E] px-4 py-3 pb-safe sm:px-5">
          {activeTab === 'kahuna' ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() =>
                    onSetKahunaCompleted(!compliance.kahunaCompleted)
                  }
                  className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    compliance.kahunaCompleted
                      ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                      : compliance.requiresKahuna
                        ? 'border-amber-500/60 bg-[#21190B] text-[#FBBF24] hover:bg-[#2B210E]'
                        : 'border-[#24332D] bg-[#111816] text-[#E2ECE7] hover:border-[#10B981]/50'
                  }`}
                >
                  <Check className="h-4 w-4 shrink-0" />
                  <span>
                    {compliance.kahunaCompleted
                      ? lang === 'es'
                        ? 'Big Kahuna 2.0 completado'
                        : 'Big Kahuna 2.0 completed'
                      : lang === 'es'
                        ? 'Marcar Big Kahuna 2.0 completado'
                        : 'Mark Big Kahuna 2.0 done'}
                  </span>
                </button>

                {compliance.requiresEnrollmentEmail && (
                  <button
                    type="button"
                    onClick={() =>
                      onSetEnrollmentEmailSent(!compliance.enrollmentEmailSent)
                    }
                    className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      compliance.enrollmentEmailSent
                        ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                        : 'border-amber-500/60 bg-[#21190B] text-[#FBBF24] hover:bg-[#2B210E]'
                    }`}
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span>
                      {compliance.enrollmentEmailSent
                        ? lang === 'es'
                          ? 'Correo Enrollment enviado'
                          : 'Enrollment email sent'
                        : lang === 'es'
                          ? 'Marcar correo Enrollment enviado'
                          : 'Mark Enrollment email sent'}
                    </span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] shrink-0 rounded-xl border border-[#24332D] bg-[#111816] px-4 py-2 text-xs font-semibold text-[#D1DDD8] transition-colors hover:bg-[#192420]"
              >
                {lang === 'es' ? 'Listo' : 'Done'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              {compliance.grievanceFlagged ? (
                <button
                  type="button"
                  onClick={() =>
                    onSetGrievanceEmailSent(!compliance.grievanceEmailSent)
                  }
                  className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    compliance.grievanceEmailSent
                      ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                      : 'border-amber-500/60 bg-[#21190B] text-[#FBBF24] hover:bg-[#2B210E]'
                  }`}
                >
                  <Check className="h-4 w-4 shrink-0" />
                  <span>
                    {compliance.grievanceEmailSent
                      ? lang === 'es'
                        ? 'Correo de Grievance enviado'
                        : 'Grievance email sent'
                      : lang === 'es'
                        ? 'Marcar correo de Grievance enviado'
                        : 'Mark Grievance email sent'}
                  </span>
                </button>
              ) : (
                <p className="text-xs text-[#8FA49C]">
                  {lang === 'es'
                    ? 'Sin queja activa en esta llamada. No se pedirá envío al cerrar.'
                    : 'No active grievance on this call. Nothing required on close.'}
                </p>
              )}

              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] shrink-0 rounded-xl border border-[#24332D] bg-[#111816] px-4 py-2 text-xs font-semibold text-[#D1DDD8] transition-colors hover:bg-[#192420]"
              >
                {lang === 'es' ? 'Cerrar' : 'Close'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface NewCallComplianceGuardModalProps {
  open: boolean;
  lang: Lang;
  compliance: CallComplianceSummary;
  onOpenReports: (tab: ComplianceReportTab) => void;
  onConfirmNewCall: () => void;
  onCancel: () => void;
}

export function NewCallComplianceGuardModal({
  open,
  lang,
  compliance,
  onOpenReports,
  onConfirmNewCall,
  onCancel,
}: NewCallComplianceGuardModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const firstPendingTab: ComplianceReportTab =
    compliance.pendingItems[0]?.targetTab ?? 'kahuna';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === 'es'
          ? 'Reportes pendientes antes de nueva llamada'
          : 'Pending reports before starting new call'
      }
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-t-3xl border border-[#2A3B34] bg-[#0E1412] p-5 pb-safe text-[#F3F7F5] shadow-2xl sm:rounded-2xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/45 bg-[#21190B] text-[#FBBF24]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-sm font-bold text-[#F3F7F5] sm:text-base">
              {lang === 'es'
                ? 'Antes de pasar a una nueva llamada'
                : 'Before starting a new call'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#9CAFA7]">
              {lang === 'es'
                ? 'Aún no has marcado como completado lo siguiente en esta llamada:'
                : 'You still have pending post-call report items on this call:'}
            </p>
          </div>
        </div>

        <ul className="mt-4 space-y-2">
          {compliance.pendingItems.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-amber-500/40 bg-[#18140B] px-3 py-2.5"
            >
              <p className="text-xs font-semibold text-[#FEF3C7]">
                {lang === 'es' ? item.titleEs : item.titleEn}
              </p>
              <p className="mt-0.5 text-[11px] text-[#D8C79B]">
                {lang === 'es' ? item.detailEs : item.detailEn}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onOpenReports(firstPendingTab)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-[#051B14] transition-colors hover:bg-[#34D399]"
          >
            <ClipboardList className="h-4 w-4 shrink-0" />
            <span>
              {lang === 'es'
                ? 'Abrir Reportes y completar'
                : 'Open Reports & Complete'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[42px] rounded-xl border border-[#24332D] bg-[#111816] px-3 py-2 text-xs font-semibold text-[#D1DDD8] transition-colors hover:bg-[#192420]"
            >
              {lang === 'es' ? 'Seguir aquí' : 'Stay on call'}
            </button>
            <button
              type="button"
              onClick={onConfirmNewCall}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-amber-500/45 bg-[#21190B] px-3 py-2 text-xs font-semibold text-[#FBBF24] transition-colors hover:bg-[#2C210F]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>{lang === 'es' ? 'Salir igual' : 'New call anyway'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
