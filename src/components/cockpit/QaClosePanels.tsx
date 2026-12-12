import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ClipboardCheck,
  Copy,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  getVendorPlatformForContext,
  resolveModalityFromContext,
} from '../../data/carelinkParams';
import {
  CallComplianceSummary,
  ComplianceReportTab,
} from '../../data/complianceReports';
import {
  Lang,
  LiveCallState,
  MemberStateCode,
  VisitTypeOption,
} from '../../types';
import {
  buildNpNotesTemplate,
  copyTextToClipboard,
} from '../../utils/crmSummary';

const STATE_OPTIONS: Array<{
  code: MemberStateCode;
  labelEs: string;
  labelEn: string;
}> = [
  { code: 'NJ', labelEs: 'NJ', labelEn: 'NJ' },
  { code: 'GA', labelEs: 'GA', labelEn: 'GA' },
  { code: 'TX', labelEs: 'TX', labelEn: 'TX' },
  { code: 'SC', labelEs: 'SC', labelEn: 'SC' },
  { code: 'PA', labelEs: 'PA', labelEn: 'PA' },
  { code: 'OTHER', labelEs: 'Otro', labelEn: 'Other' },
];

interface StateVendorSelectorProps {
  lang: Lang;
  memberState: MemberStateCode;
  visitType: VisitTypeOption;
  nodeId: string;
  onSelectState: (state: MemberStateCode) => void;
  onOpenCareLinkGuide: () => void;
}

export function StateVendorSelector({
  lang,
  memberState,
  visitType,
  nodeId,
  onSelectState,
  onOpenCareLinkGuide,
}: StateVendorSelectorProps) {
  const vendorPlatform = getVendorPlatformForContext(
    memberState,
    visitType,
    nodeId
  );
  const modality = resolveModalityFromContext(visitType, nodeId);

  return (
    <div className="shrink-0 space-y-1.5 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-2 lg:px-4 lg:py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B7C7C0]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
            <span>
              {lang === 'es'
                ? 'Estado y plataforma'
                : 'State & Platform'}
            </span>
          </span>
          <button
            type="button"
            onClick={onOpenCareLinkGuide}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#34D399] whitespace-nowrap hover:underline"
          >
            <BookOpen className="h-3 w-3" />
            <span>{lang === 'es' ? 'Guía CareLink' : 'CareLink Guide'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {STATE_OPTIONS.map((opt) => {
            const active = memberState === opt.code;
            const isVendor =
              opt.code === 'TX' || opt.code === 'SC' || opt.code === 'PA';
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onSelectState(active ? '' : opt.code)}
                className={`min-h-[32px] rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? isVendor
                      ? 'border-amber-500/60 bg-[#21190B] text-[#FBBF24]'
                      : 'border-[#10B981]/60 bg-[#13241E] text-[#34D399]'
                    : 'border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]'
                }`}
              >
                {lang === 'es' ? opt.labelEs : opt.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {vendorPlatform && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/50 bg-[#21190B] px-2.5 py-1.5 text-[11px] leading-snug text-[#FEF3C7]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
          <span>
            {vendorPlatform === 'Matrix'
              ? lang === 'es'
                ? `${memberState} (In-Person): Agendar en MATRIX — NO usar CareLink (solo Lunes–Viernes · evita Auto-Fail 2/5 y 3/5).`
                : `${memberState} (In-Person): Book in MATRIX — NOT CareLink (Mon–Fri only · prevents Auto-Fail 2/5 & 3/5).`
              : vendorPlatform === 'HealthTap'
                ? lang === 'es'
                  ? `${memberState} (Virtual): Agendar en HEALTHTAP — NO usar CareLink (evita Auto-Fail 2/5 y 3/5).`
                  : `${memberState} (Virtual): Book in HEALTHTAP — NOT CareLink (prevents Auto-Fail 2/5 & 3/5).`
                : lang === 'es'
                  ? `${memberState}: Usar MATRIX (In-Person · Lun–Vie) o HEALTHTAP (Virtual) — NO usar CareLink (Auto-Fail 2/5 y 3/5).`
                  : `${memberState}: Use MATRIX (In-Person · Mon–Fri) or HEALTHTAP (Virtual) — NOT CareLink (Auto-Fail 2/5 & 3/5).`}
          </span>
        </div>
      )}

      {memberState === 'NJ' && (
        <p className="text-[11px] leading-snug text-[#7CC7A8]">
          {modality === 'virtual'
            ? lang === 'es'
              ? 'NJ Virtual (CareLink): NJ 1099 Provider (solo Virtual) · Usar HealthTap solo si Scheduling Priority lo indica.'
              : 'NJ Virtual (CareLink): NJ 1099 Provider (Virtual only) · Use HealthTap only if Scheduling Priority states it.'
            : lang === 'es'
              ? 'NJ (CareLink): Seguir General Scheduling Priority · Providers: Search in MODE (In-Person / VoW 2.0 · Lun–Vie).'
              : 'NJ (CareLink): Follow General Scheduling Priority · Providers: Search in MODE (In-Person / VoW 2.0 · Mon–Fri).'}
        </p>
      )}

      {memberState === 'GA' && (
        <p className="text-[11px] leading-snug text-[#7CC7A8]">
          {modality === 'virtual'
            ? lang === 'es'
              ? 'GA Virtual (CareLink): GA 1099 Provider (solo Virtual) · Aplica iPad Delivery si no tiene equipo · HealthTap si Scheduling Priority lo indica.'
              : 'GA Virtual (CareLink): GA 1099 Provider (Virtual only) · iPad Delivery if no device · HealthTap if Scheduling Priority states it.'
            : lang === 'es'
              ? 'GA (CareLink): Máx. 20 millas del paciente agendado más cercano · Solo Lun–Vie · Armas (GA) activo en Paso 7.'
              : 'GA (CareLink): Max 20 miles from nearest scheduled patient · Mon–Fri only · GA Weapons check enabled in Step 7.'}
        </p>
      )}
    </div>
  );
}

interface NpNotesPanelProps {
  lang: Lang;
  call: LiveCallState;
  members: LiveCallState[];
  activeMemberIndex: number;
  onUpdateCall: (patch: Partial<LiveCallState>) => void;
  compact?: boolean;
}

export function NpNotesPanel({
  lang,
  call,
  members,
  activeMemberIndex,
  onUpdateCall,
  compact = false,
}: NpNotesPanelProps) {
  const [copiedNp, setCopiedNp] = useState(false);

  const npNotesText = useMemo(
    () => buildNpNotesTemplate(call, members, activeMemberIndex),
    [call, members, activeMemberIndex]
  );

  const isB2b =
    members.length > 1 || call.b2bAsked || Boolean(call.b2bOtherCpid.trim());

  const handleCopyNp = async () => {
    const ok = await copyTextToClipboard(npNotesText);
    if (ok) {
      setCopiedNp(true);
      window.setTimeout(() => setCopiedNp(false), 2000);
    }
  };

  return (
    <div className="space-y-2.5">
      {/* 1-Tap NP Notes Confirmation Checklist (no typing needed on phone) */}
      <div
        className={`grid gap-1.5 ${
          compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        <button
          type="button"
          onClick={() =>
            onUpdateCall({
              contactPhoneConfirmed: !call.contactPhoneConfirmed,
            })
          }
          className={`flex min-h-[42px] w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
            call.contactPhoneConfirmed || call.qaCarelinkPhoneAddrConfirmed
              ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
              : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/40'
          }`}
        >
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
              call.contactPhoneConfirmed || call.qaCarelinkPhoneAddrConfirmed
                ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                : 'border-[#334840] bg-[#111816] text-transparent'
            }`}
          >
            <Check className="h-3 w-3" />
          </span>
          <Phone className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
          <span className="min-w-0 flex-1 leading-snug">
            {lang === 'es'
              ? 'Teléfono confirmado en Carelink'
              : 'Phone Number confirmed in Carelink'}
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            onUpdateCall({
              contactAddressConfirmed: !call.contactAddressConfirmed,
            })
          }
          className={`flex min-h-[42px] w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
            call.contactAddressConfirmed || call.qaCarelinkPhoneAddrConfirmed
              ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
              : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/40'
          }`}
        >
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
              call.contactAddressConfirmed || call.qaCarelinkPhoneAddrConfirmed
                ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                : 'border-[#334840] bg-[#111816] text-transparent'
            }`}
          >
            <Check className="h-3 w-3" />
          </span>
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
          <span className="min-w-0 flex-1 leading-snug">
            {lang === 'es'
              ? 'Dirección confirmada (incl. Apt / Bldg / Lot #)'
              : 'Address confirmed (incl. Apt / Bldg / Lot #)'}
          </span>
        </button>

        {isB2b && (
          <button
            type="button"
            onClick={() =>
              onUpdateCall({
                b2bCpidsNoted: !call.b2bCpidsNoted,
              })
            }
            className={`flex min-h-[42px] w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
              compact ? '' : 'sm:col-span-2'
            } ${
              call.b2bCpidsNoted
                ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                : 'border-amber-500/45 bg-[#1B160B] text-[#FEF3C7] hover:border-amber-400'
            }`}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                call.b2bCpidsNoted
                  ? 'border-[#10B981] bg-[#10B981] text-[#051B14]'
                  : 'border-amber-500/60 bg-[#111816] text-transparent'
              }`}
            >
              <Check className="h-3 w-3" />
            </span>
            <span className="min-w-0 flex-1 leading-snug">
              {lang === 'es'
                ? 'B2B: anoté ambos CPID en las NP Notes de Carelink'
                : 'B2B: included both member CPIDs in Carelink NP Notes'}
            </span>
          </button>
        )}
      </div>

      {/* Generated NP Notes (//) Preview + 1-Tap Copy */}
      <div className="rounded-xl border border-[#24332D] bg-[#0B0F0E] p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#34D399]">
            {isB2b
              ? 'NP Notes (//) — B2B'
              : 'NP Notes (//) — Carelink'}
          </span>
          <button
            type="button"
            onClick={handleCopyNp}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-[#051B14] whitespace-nowrap transition-colors hover:bg-[#34D399]"
          >
            {copiedNp ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>
              {copiedNp
                ? lang === 'es'
                  ? 'NP Notes copiado'
                  : 'NP Notes Copied'
                : lang === 'es'
                  ? 'Copiar NP Notes (//)'
                  : 'Copy NP Notes (//)'}
            </span>
          </button>
        </div>

        <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-[#D8E5DF] lg:text-xs">
          {npNotesText}
        </pre>
      </div>
    </div>
  );
}

interface QaSystemsChecklistProps {
  lang: Lang;
  call: LiveCallState;
  compliance?: CallComplianceSummary;
  onUpdateCall: (patch: Partial<LiveCallState>) => void;
  onSetKahunaCompleted?: (done: boolean) => void;
  onSetEnrollmentEmailSent?: (sent: boolean) => void;
  onSetGrievanceFlagged?: (flagged: boolean) => void;
  onSetGrievanceEmailSent?: (sent: boolean) => void;
  onOpenReports?: (tab: ComplianceReportTab) => void;
}

export function QaSystemsChecklist({
  lang,
  call,
  compliance,
  onUpdateCall,
  onSetKahunaCompleted,
  onSetEnrollmentEmailSent,
  onSetGrievanceFlagged,
  onSetGrievanceEmailSent,
  onOpenReports,
}: QaSystemsChecklistProps) {
  const items = [
    {
      key: 'qaLvhRewardUpdated' as const,
      checked: call.qaLvhRewardUpdated,
      labelEs: 'Fecha de Reward discussion actualizada en LVH App (3 pts)',
      labelEn: 'Reward discussion date updated in LVH App (3 pts)',
    },
    {
      key: 'qaCarelinkPhoneAddrConfirmed' as const,
      checked: call.qaCarelinkPhoneAddrConfirmed,
      labelEs: 'Phone & Address confirmados en Carelink (6 pts)',
      labelEn: 'Phone & Address confirmed in Carelink (6 pts)',
    },
    {
      key: 'qaResultCodeSet' as const,
      checked: call.qaResultCodeSet,
      labelEs: 'Result Code correcto en Carelink (6 pts)',
      labelEn: 'Correct Result Code set in Carelink (6 pts)',
    },
    {
      key: 'qaAwsDispositionSet' as const,
      checked: call.qaAwsDispositionSet,
      labelEs: 'Disposition exacta en AWS Connect (6 pts)',
      labelEn: 'Exact Disposition set in AWS Connect (6 pts)',
    },
  ];

  const doneCount = items.filter((i) => i.checked).length;

  return (
    <div className="space-y-3 rounded-xl border border-[#212E29] bg-[#0F1513] p-3">
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E2ECE7]">
            <ClipboardCheck className="h-3.5 w-3.5 text-[#34D399]" />
            <span>
              {lang === 'es'
                ? 'Checklist QA antes de cerrar'
                : 'Pre-Close QA Systems Checklist'}
            </span>
          </span>
          <span
            className={`font-mono text-[11px] font-bold tabular-nums ${
              doneCount === 4 ? 'text-[#34D399]' : 'text-[#FBBF24]'
            }`}
          >
            {doneCount}/4
          </span>
        </div>

        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {items.map((item) => (
            <label
              key={item.key}
              className={`flex min-h-[36px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors ${
                item.checked
                  ? 'border-[#10B981]/50 bg-[#13241E] text-[#ECFDF5]'
                  : 'border-[#212E29] bg-[#0B0F0E] text-[#B7C7C0] hover:text-[#F3F7F5]'
              }`}
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => onUpdateCall({ [item.key]: e.target.checked })}
                className="h-3.5 w-3.5 shrink-0 accent-[#10B981]"
              />
              <span className="leading-snug">
                {lang === 'es' ? item.labelEs : item.labelEn}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Compact Post-Call Reports Section: Big Kahuna 2.0 & Grievances */}
      {compliance && onOpenReports && (
        <div className="space-y-1.5 border-t border-[#1D2823] pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#E2ECE7]">
              {lang === 'es'
                ? 'Reportes obligatorios (Kahuna 2.0 / Quejas)'
                : 'Required Reports (Kahuna 2.0 / Grievances)'}
            </span>
            {compliance.pendingCount > 0 ? (
              <span className="font-mono text-[11px] font-bold text-[#FBBF24] tabular-nums">
                {compliance.pendingCount}{' '}
                {lang === 'es' ? 'pend.' : 'pending'}
              </span>
            ) : (
              <span className="font-mono text-[11px] font-semibold text-[#34D399]">
                OK
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            {/* Big Kahuna 2.0 Row */}
            <div
              className={`flex min-h-[40px] flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors ${
                compliance.requiresKahuna && !compliance.kahunaCompleted
                  ? 'border-amber-500/50 bg-[#1B160B] text-[#FEF3C7]'
                  : compliance.kahunaCompleted
                    ? 'border-[#10B981]/50 bg-[#13241E] text-[#ECFDF5]'
                    : 'border-[#212E29] bg-[#0B0F0E] text-[#B7C7C0]'
              }`}
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={compliance.kahunaCompleted}
                  onChange={(e) => onSetKahunaCompleted?.(e.target.checked)}
                  className="h-3.5 w-3.5 shrink-0 accent-[#10B981]"
                />
                <span className="min-w-0 leading-snug">
                  <strong className="font-semibold">Big Kahuna 2.0</strong>
                  {compliance.hasScheduledMember
                    ? lang === 'es'
                      ? ' · Cita agendada (Appointment 3.0)'
                      : ' · Scheduled Appt (Appointment 3.0)'
                    : compliance.requiresKahuna
                      ? lang === 'es'
                        ? ` · ${compliance.activeKahunaScenarios.length} escenario(s)`
                        : ` · ${compliance.activeKahunaScenarios.length} scenario(s)`
                      : lang === 'es'
                        ? ' · Otros 8 escenarios si aplica'
                        : ' · Other 8 scenarios if applicable'}
                </span>
              </label>

              <button
                type="button"
                onClick={() => onOpenReports('kahuna')}
                className="min-h-[30px] shrink-0 rounded-md border border-[#24332D] bg-[#111816] px-2 py-0.5 text-[11px] font-semibold text-[#34D399] whitespace-nowrap hover:border-[#10B981]/60"
              >
                {lang === 'es' ? 'Ver guía' : 'Guide'}
              </button>
            </div>

            {/* Enrollment Email Row (ONLY shown when Scenario 2 is active) */}
            {compliance.requiresEnrollmentEmail && (
              <div
                className={`flex min-h-[40px] flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors ${
                  !compliance.enrollmentEmailSent
                    ? 'border-amber-500/50 bg-[#1B160B] text-[#FEF3C7]'
                    : 'border-[#10B981]/50 bg-[#13241E] text-[#ECFDF5]'
                }`}
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={compliance.enrollmentEmailSent}
                    onChange={(e) =>
                      onSetEnrollmentEmailSent?.(e.target.checked)
                    }
                    className="h-3.5 w-3.5 shrink-0 accent-[#10B981]"
                  />
                  <span className="min-w-0 leading-snug">
                    {lang === 'es'
                      ? 'Correo a enrollment.mailbox@cloverhealth.com enviado'
                      : 'Email to enrollment.mailbox@cloverhealth.com sent'}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => onOpenReports('kahuna')}
                  className="min-h-[30px] shrink-0 rounded-md border border-[#24332D] bg-[#111816] px-2 py-0.5 text-[11px] font-semibold text-[#34D399] whitespace-nowrap hover:border-[#10B981]/60"
                >
                  {lang === 'es' ? 'Plantilla' : 'Template'}
                </button>
              </div>
            )}

            {/* Grievance Row */}
            <div
              className={`flex min-h-[40px] flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors ${
                compliance.grievanceFlagged && !compliance.grievanceEmailSent
                  ? 'border-amber-500/50 bg-[#1B160B] text-[#FEF3C7]'
                  : compliance.grievanceFlagged && compliance.grievanceEmailSent
                    ? 'border-[#10B981]/50 bg-[#13241E] text-[#ECFDF5]'
                    : 'border-[#212E29] bg-[#0B0F0E] text-[#9CAFA7]'
              }`}
            >
              {compliance.grievanceFlagged ? (
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={compliance.grievanceEmailSent}
                    onChange={(e) => onSetGrievanceEmailSent?.(e.target.checked)}
                    className="h-3.5 w-3.5 shrink-0 accent-[#10B981]"
                  />
                  <span className="min-w-0 leading-snug">
                    <strong className="font-semibold">
                      {lang === 'es' ? 'Queja (Grievance)' : 'Grievance'}
                    </strong>
                    {compliance.grievanceEmailSent
                      ? lang === 'es'
                        ? ' · Correo (SECURE) enviado'
                        : ' · (SECURE) email sent'
                      : lang === 'es'
                        ? ' · Pendiente enviar correo (SECURE)'
                        : ' · Pending (SECURE) email'}
                  </span>
                </label>
              ) : (
                <span className="min-w-0 flex-1 leading-snug">
                  <strong className="font-medium text-[#D1DDD8]">
                    {lang === 'es' ? 'Queja (Grievance)' : 'Grievance'}
                  </strong>
                  {lang === 'es'
                    ? ' · Sin queja en esta llamada'
                    : ' · None on this call'}
                </span>
              )}

              <div className="flex shrink-0 items-center gap-1">
                {!compliance.grievanceFlagged && onSetGrievanceFlagged && (
                  <button
                    type="button"
                    onClick={() => {
                      onSetGrievanceFlagged(true);
                      onOpenReports('grievance');
                    }}
                    className="min-h-[30px] rounded-md border border-amber-500/40 bg-[#1B160B] px-2 py-0.5 text-[11px] font-semibold text-[#FBBF24] whitespace-nowrap hover:bg-[#271F0E]"
                  >
                    {lang === 'es' ? 'Hubo queja' : 'Flag'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenReports('grievance')}
                  className="min-h-[30px] rounded-md border border-[#24332D] bg-[#111816] px-2 py-0.5 text-[11px] font-semibold text-[#34D399] whitespace-nowrap hover:border-[#10B981]/60"
                >
                  {lang === 'es' ? 'Plantilla' : 'Template'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
