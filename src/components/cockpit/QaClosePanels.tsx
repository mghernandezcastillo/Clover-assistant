import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardCheck,
  Copy,
  MapPin,
} from 'lucide-react';
import { Lang, LiveCallState, MemberStateCode } from '../../types';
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
  onSelectState: (state: MemberStateCode) => void;
}

export function StateVendorSelector({
  lang,
  memberState,
  onSelectState,
}: StateVendorSelectorProps) {
  const isVendorState =
    memberState === 'TX' || memberState === 'SC' || memberState === 'PA';

  return (
    <div className="shrink-0 space-y-1.5 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-2 lg:px-4 lg:py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B7C7C0]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
          <span>
            {lang === 'es'
              ? 'Estado del miembro (Regla QA)'
              : 'Member State (QA Rule)'}
          </span>
        </span>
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

      {isVendorState && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/50 bg-[#21190B] px-2.5 py-1.5 text-[11px] leading-snug text-[#FEF3C7]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
          <span>
            {lang === 'es'
              ? `${memberState}: Agendar con VENDOR (NO interno en Carelink). Evita Auto-Fail QA 2/5 y 3/5.`
              : `${memberState}: Schedule with VENDOR (NOT internally in Carelink). Prevents QA Auto-Fail 2/5 & 3/5.`}
          </span>
        </div>
      )}

      {memberState === 'NJ' && (
        <p className="text-[11px] leading-snug text-[#7CC7A8]">
          {lang === 'es'
            ? 'NJ: Confirma y sigue el flujo de General Scheduling Priority antes de agendar.'
            : 'NJ: Confirm and follow General Scheduling Priority workflow before booking.'}
        </p>
      )}

      {memberState === 'GA' && (
        <p className="text-[11px] leading-snug text-[#7CC7A8]">
          {lang === 'es'
            ? 'GA: Aplica iPad Delivery si no tiene equipo · En Paso 7 presencial se activa el chip de Armas (GA).'
            : 'GA: iPad Delivery applies if no device · In-Person Step 7 enables the GA Weapons check chip.'}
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
      {/* Quick Editable Fields Feeding Exact // Template */}
      <div
        className={`grid gap-2 ${
          compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        <div>
          <label className="block text-[10px] font-medium text-[#8FA49C]">
            {lang === 'es' ? 'Phone Number confirmado' : 'Confirmed Phone Number'}
          </label>
          <input
            type="text"
            inputMode="tel"
            value={call.confirmedPhone}
            onChange={(e) => onUpdateCall({ confirmedPhone: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.currentTarget.blur();
            }}
            placeholder={call.virtualPhone || '555-123-4567'}
            className="mt-0.5 h-8 w-full rounded-md border border-[#24332D] bg-[#0B0F0E] px-2 font-mono text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[10px] font-medium text-[#8FA49C]">
            {lang === 'es'
              ? 'Address (incl. Apt / Bldg / Lot #)'
              : 'Address (incl. Apt / Bldg / Lot #)'}
          </label>
          <input
            type="text"
            value={call.confirmedAddress}
            onChange={(e) => onUpdateCall({ confirmedAddress: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.currentTarget.blur();
            }}
            placeholder={
              lang === 'es'
                ? '123 Main St, Apt 4B'
                : '123 Main St, Apt 4B'
            }
            className="mt-0.5 h-8 w-full rounded-md border border-[#24332D] bg-[#0B0F0E] px-2 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
          />
        </div>

        {isB2b && (
          <>
            <div>
              <label className="block text-[10px] font-medium text-[#FBBF24]">
                {lang === 'es' ? 'B2B · CPID Miembro 1' : 'B2B · Member 1 CPID'}
              </label>
              <input
                type="text"
                value={call.memberCpid}
                onChange={(e) => onUpdateCall({ memberCpid: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') e.currentTarget.blur();
                }}
                placeholder="CPID"
                className="mt-0.5 h-8 w-full rounded-md border border-amber-500/40 bg-[#0B0F0E] px-2 font-mono text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-[#FBBF24]">
                {lang === 'es'
                  ? 'B2B · CPID Otro Familiar'
                  : 'B2B · Other Member CPID'}
              </label>
              <input
                type="text"
                value={call.b2bOtherCpid}
                onChange={(e) => onUpdateCall({ b2bOtherCpid: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') e.currentTarget.blur();
                }}
                placeholder="CPID"
                className="mt-0.5 h-8 w-full rounded-md border border-amber-500/40 bg-[#0B0F0E] px-2 font-mono text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
              />
            </div>
          </>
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
  onUpdateCall: (patch: Partial<LiveCallState>) => void;
}

export function QaSystemsChecklist({
  lang,
  call,
  onUpdateCall,
}: QaSystemsChecklistProps) {
  const items = [
    {
      key: 'qaLvhRewardUpdated' as const,
      checked: call.qaLvhRewardUpdated,
      labelEs: 'Fecha de Reward actualizada en LVH App (3 pts)',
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
    <div className="rounded-xl border border-[#212E29] bg-[#0F1513] p-3">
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
  );
}
