import { useState } from 'react';
import {
  AlertTriangle,
  Car,
  Check,
  Clock,
  Droplets,
  Laptop,
  PawPrint,
  PhoneCall,
  ShieldAlert,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Lang,
  LiveCallState,
  PetsStatus,
  VirtualTechCheckStatus,
} from '../../types';

interface QaProbingBarProps {
  lang: Lang;
  scriptLang: Lang;
  nodeId: string;
  call: LiveCallState;
  members: LiveCallState[];
  onUpdateCall: (patch: Partial<LiveCallState>) => void;
  onJumpNode: (nodeId: string) => void;
  onAddHouseholdMember: () => void;
}

export function QaProbingBar({
  lang,
  scriptLang,
  nodeId,
  call,
  members,
  onUpdateCall,
  onJumpNode,
  onAddHouseholdMember,
}: QaProbingBarProps) {
  const [openEditor, setOpenEditor] = useState<
    null | 'pets' | 'parking' | 'b2b' | 'preferredTime'
  >(null);

  const isVirtualNode =
    nodeId === 'n7-schedule-virtual' ||
    nodeId === 'n7-schedule-delivery' ||
    call.visitType === 'Virtual (Video)' ||
    call.visitType === 'Virtual (iPad Delivery - NJ/GA)';

  const isInPersonNode =
    nodeId === 'n7-schedule-inhome' ||
    nodeId === 'n7-schedule-vow' ||
    call.visitType === 'In-Home' ||
    call.visitType === 'Video on Wheels' ||
    !isVirtualNode;

  const isGeorgia = call.memberState === 'GA';
  const showB2bRules = members.length > 1 || call.b2bAsked;

  const toggleEditor = (key: 'pets' | 'parking' | 'b2b' | 'preferredTime') => {
    setOpenEditor((prev) => (prev === key ? null : key));
  };

  const handleCyclePets = () => {
    if (call.petsStatus === '') {
      onUpdateCall({ petsStatus: 'secured' });
      setOpenEditor('pets');
    } else if (call.petsStatus === 'secured') {
      onUpdateCall({ petsStatus: 'none' });
    } else {
      onUpdateCall({ petsStatus: '', petsDetail: '' });
      if (openEditor === 'pets') setOpenEditor(null);
    }
  };

  const handleSelectPetsStatus = (status: PetsStatus) => {
    onUpdateCall({ petsStatus: status });
  };

  const handleToggleB2b = () => {
    const next = !call.b2bAsked;
    onUpdateCall({ b2bAsked: next });
    if (next) {
      setOpenEditor('b2b');
    } else if (openEditor === 'b2b') {
      setOpenEditor(null);
    }
  };

  const handleSelectTechCheck = (status: VirtualTechCheckStatus) => {
    onUpdateCall({
      virtualTechCheck: call.virtualTechCheck === status ? '' : status,
    });
  };

  const b2bCompleteCount = [
    call.b2bSameProvider,
    call.b2bSameBlock,
    call.b2bSameDay,
  ].filter(Boolean).length;

  return (
    <div className="space-y-2 rounded-xl border border-[#212E29] bg-[#0F1513] p-2.5 lg:p-3.5">
      {/* Compact Header + Dead Air <= 20s cue */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-[11px] font-semibold text-[#D1DDD8]">
          {lang === 'es'
            ? 'Probing QA (va directo a NP Notes //)'
            : 'QA Probing (syncs to NP Notes //)'}
        </span>
        <span className="font-mono text-[10px] text-[#8FA49C] whitespace-nowrap">
          {lang === 'es' ? 'Dead Air ≤ 20s · Avisar antes de Hold' : 'Dead Air ≤ 20s · Warn before Hold'}
        </span>
      </div>

      {/* Time Blocks QA Rule + Optional Preferred Time (Not Guaranteed) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#212E29] bg-[#0B0F0E] px-2.5 py-1.5 text-[11px]">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[#B7C7C0]">
          <Clock className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
          <span className="leading-snug">
            {lang === 'es'
              ? 'Ofrece bloques (no hora exacta). Si insiste, anótala y aclara que no es garantizada.'
              : 'Offer time blocks (do not offer exact time). If member insists, note preferred time (not guaranteed).'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => toggleEditor('preferredTime')}
          className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
            call.preferredTimeRequested.trim() || openEditor === 'preferredTime'
              ? 'border-amber-500/50 bg-[#21190B] text-[#FBBF24]'
              : 'border-[#24332D] bg-[#111816] text-[#9CAFA7] hover:text-[#F3F7F5]'
          }`}
        >
          <span>
            {call.preferredTimeRequested.trim()
              ? lang === 'es'
                ? `Pref: ${call.preferredTimeRequested.trim()}`
                : `Pref: ${call.preferredTimeRequested.trim()}`
              : lang === 'es'
                ? 'Insiste hora'
                : 'Insists time'}
          </span>
        </button>
      </div>

      {openEditor === 'preferredTime' && (
        <div className="space-y-1.5 rounded-lg border border-amber-500/35 bg-[#19140B] p-2.5 text-[11px]">
          <p className="font-medium text-[#FEF3C7]">
            {scriptLang === 'es'
              ? 'Di: "Puedo anotar su horario preferido como nota para la enfermera practicante, pero las horas exactas no están garantizadas dentro del bloque."'
              : 'Say: "I can note your preferred time for the Nurse Practitioner, though exact times aren\'t guaranteed within the time block."'}
          </p>
          <input
            type="text"
            value={call.preferredTimeRequested}
            onChange={(e) =>
              onUpdateCall({ preferredTimeRequested: e.target.value })
            }
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.currentTarget.blur();
            }}
            placeholder={
              lang === 'es'
                ? 'Ej. Prefiere después de 10:00 AM (no garantizado)'
                : 'e.g. Prefers after 10:00 AM (not guaranteed)'
            }
            className="h-8 w-full rounded-md border border-amber-500/40 bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#6E857C] focus:border-amber-400 focus:outline-none"
          />
        </div>
      )}

      {/* Always-Visible Contextual Quick Probing Chips */}
      <div className="flex flex-wrap gap-1.5">
        {/* B2B Chip (Always relevant) */}
        <button
          type="button"
          onClick={handleToggleB2b}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
            showB2bRules
              ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
              : 'border-[#24332D] bg-[#111816] text-[#9CAFA7] hover:text-[#F3F7F5]'
          }`}
        >
          {showB2bRules ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
          ) : (
            <Users className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>
            {lang === 'es' ? 'B2B otro miembro' : 'B2B other member'}
          </span>
        </button>

        {/* Diabetes Chip (Carelink check — always relevant) */}
        <button
          type="button"
          onClick={() => onUpdateCall({ diabeticFlag: !call.diabeticFlag })}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
            call.diabeticFlag
              ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
              : 'border-[#24332D] bg-[#111816] text-[#9CAFA7] hover:text-[#F3F7F5]'
          }`}
        >
          {call.diabeticFlag ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
          ) : (
            <Droplets className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{lang === 'es' ? 'Diabetes (Carelink)' : 'Diabetes (Carelink)'}</span>
        </button>

        {/* In-Person Probing Chips: Pets, Parking/Access, GA Weapons */}
        {isInPersonNode && (
          <>
            <button
              type="button"
              onClick={handleCyclePets}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                call.petsStatus !== ''
                  ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                  : 'border-[#24332D] bg-[#111816] text-[#9CAFA7] hover:text-[#F3F7F5]'
              }`}
            >
              {call.petsStatus !== '' ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
              ) : (
                <PawPrint className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {call.petsStatus === 'secured'
                  ? lang === 'es'
                    ? 'Mascotas: asegurar'
                    : 'Pets: secured'
                  : call.petsStatus === 'none'
                    ? lang === 'es'
                      ? 'Sin mascotas'
                      : 'No pets'
                    : lang === 'es'
                      ? 'Mascotas'
                      : 'Pets'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleEditor('parking')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                call.parkingAccessNotes.trim() || openEditor === 'parking'
                  ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                  : 'border-[#24332D] bg-[#111816] text-[#9CAFA7] hover:text-[#F3F7F5]'
              }`}
            >
              {call.parkingAccessNotes.trim() ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
              ) : (
                <Car className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {lang === 'es' ? 'Parking / Acceso' : 'Parking / Access'}
              </span>
            </button>

            {isGeorgia && (
              <button
                type="button"
                onClick={() =>
                  onUpdateCall({ weaponsCheckedGA: !call.weaponsCheckedGA })
                }
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  call.weaponsCheckedGA
                    ? 'border-[#10B981]/60 bg-[#13241E] text-[#ECFDF5]'
                    : 'border-amber-500/55 bg-[#21190B] text-[#FBBF24] hover:bg-[#2A200E]'
                }`}
              >
                {call.weaponsCheckedGA ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>
                  {lang === 'es' ? 'Armas (GA)' : 'Weapons check (GA)'}
                </span>
              </button>
            )}
          </>
        )}
      </div>

      {/* Inline Detail Row for Pets */}
      {isInPersonNode && openEditor === 'pets' && (
        <div className="space-y-1.5 rounded-lg border border-[#24332D] bg-[#0B0F0E] p-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectPetsStatus('secured')}
              className={`min-h-[32px] rounded-md border px-2.5 text-[11px] font-semibold ${
                call.petsStatus === 'secured'
                  ? 'border-[#10B981]/60 bg-[#13241E] text-[#34D399]'
                  : 'border-[#24332D] text-[#8FA49C]'
              }`}
            >
              {lang === 'es' ? 'Tiene mascotas (asegurar)' : 'Has pets (will secure)'}
            </button>
            <button
              type="button"
              onClick={() => handleSelectPetsStatus('none')}
              className={`min-h-[32px] rounded-md border px-2.5 text-[11px] font-semibold ${
                call.petsStatus === 'none'
                  ? 'border-[#10B981]/60 bg-[#13241E] text-[#34D399]'
                  : 'border-[#24332D] text-[#8FA49C]'
              }`}
            >
              {lang === 'es' ? 'No tiene mascotas' : 'No pets'}
            </button>
          </div>
          <input
            type="text"
            value={call.petsDetail}
            onChange={(e) => onUpdateCall({ petsDetail: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.currentTarget.blur();
            }}
            placeholder={
              lang === 'es'
                ? 'Detalle opcional (ej. 1 perro pequeño en otra habitación)'
                : 'Optional detail (e.g. 1 small dog kept in another room)'
            }
            className="h-8 w-full rounded-md border border-[#24332D] bg-[#111816] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
          />
        </div>
      )}

      {/* Inline Detail Row for Parking & House Access */}
      {isInPersonNode && openEditor === 'parking' && (
        <div className="space-y-1 rounded-lg border border-[#24332D] bg-[#0B0F0E] p-2.5">
          <label className="block text-[11px] font-medium text-[#8FA49C]">
            {lang === 'es'
              ? 'Parking, puerta, código de portón o acceso a casa (NP Notes)'
              : 'Parking, gate code, buzzer, or house access (NP Notes)'}
          </label>
          <input
            type="text"
            value={call.parkingAccessNotes}
            onChange={(e) => onUpdateCall({ parkingAccessNotes: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.currentTarget.blur();
            }}
            placeholder={
              lang === 'es'
                ? 'Ej. Driveway libre, tocar timbre #2B, código portón 1234'
                : 'e.g. Driveway available, buzz #2B, gate code 1234'
            }
            className="h-8 w-full rounded-md border border-[#24332D] bg-[#111816] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
          />
        </div>
      )}

      {/* Virtual Tech Check Bar (Only shown for Virtual visits) */}
      {isVirtualNode && (
        <div className="space-y-2 rounded-lg border border-[#24332D] bg-[#0B0F0E] p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#D1DDD8]">
              <Laptop className="h-3.5 w-3.5 text-[#34D399]" />
              <span>
                {lang === 'es'
                  ? 'Virtual Tech Check al agendar (2 pts)'
                  : 'Virtual Tech Check at booking (2 pts)'}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectTechCheck('passed')}
              className={`min-h-[36px] rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                call.virtualTechCheck === 'passed'
                  ? 'border-[#10B981]/60 bg-[#13241E] text-[#34D399]'
                  : 'border-[#24332D] bg-[#111816] text-[#9CAFA7] hover:text-[#F3F7F5]'
              }`}
            >
              {lang === 'es' ? 'Exitoso' : 'Passed'}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTechCheck('failed_reschedule')}
              className={`min-h-[36px] rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                call.virtualTechCheck === 'failed_reschedule'
                  ? 'border-amber-500/60 bg-[#21190B] text-[#FBBF24]'
                  : 'border-[#24332D] bg-[#111816] text-[#9CAFA7] hover:text-[#F3F7F5]'
              }`}
            >
              {lang === 'es' ? 'Falló → IP/VoW' : 'Failed → IP/VoW'}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTechCheck('callback')}
              className={`min-h-[36px] rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                call.virtualTechCheck === 'callback'
                  ? 'border-sky-500/50 bg-sky-950/40 text-sky-200'
                  : 'border-[#24332D] bg-[#111816] text-[#9CAFA7] hover:text-[#F3F7F5]'
              }`}
            >
              {lang === 'es' ? 'Callback Tech' : 'Tech Callback'}
            </button>
          </div>

          {call.virtualTechCheck === 'failed_reschedule' && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[#1E2B26] pt-2 text-[11px]">
              <span className="text-[#FBBF24]">
                {lang === 'es'
                  ? 'Reagendar como:'
                  : 'Switch visit to:'}
              </span>
              <button
                type="button"
                onClick={() => onJumpNode('n6-inhome')}
                className="min-h-[32px] rounded-md border border-[#10B981]/50 bg-[#132921] px-2.5 font-semibold text-[#34D399] hover:bg-[#19352B]"
              >
                In-Home
              </button>
              <button
                type="button"
                onClick={() => onJumpNode('n6-vow')}
                className="min-h-[32px] rounded-md border border-[#10B981]/50 bg-[#132921] px-2.5 font-semibold text-[#34D399] hover:bg-[#19352B]"
              >
                Video on Wheels
              </button>
              <button
                type="button"
                onClick={() => onJumpNode('n1-callback')}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#24332D] bg-[#111816] px-2.5 font-semibold text-[#D1DDD8] hover:border-[#10B981]/50"
              >
                <PhoneCall className="h-3 w-3" />
                <span>Callback</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* B2B 3-Rules Auto-Fail Guard (shown when 2+ members or B2B chip active) */}
      {showB2bRules && (
        <div className="space-y-2 rounded-lg border border-amber-500/35 bg-[#17140D] p-2.5 text-[11px]">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#FEF3C7]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
              <span>
                {lang === 'es'
                  ? `Reglas B2B (${b2bCompleteCount}/3 · Auto-Fail 4/5)`
                  : `B2B Rules (${b2bCompleteCount}/3 · Auto-Fail 4/5)`}
              </span>
            </span>
            {members.length === 1 && (
              <button
                type="button"
                onClick={onAddHouseholdMember}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-[#10B981]/50 bg-[#132921] px-2 font-semibold text-[#34D399] whitespace-nowrap hover:bg-[#19352B]"
              >
                <UserPlus className="h-3 w-3" />
                <span>{lang === 'es' ? '+ Familiar' : '+ Member'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() =>
                onUpdateCall({ b2bSameProvider: !call.b2bSameProvider })
              }
              className={`flex min-h-[34px] items-center justify-center gap-1 rounded-md border px-1.5 font-semibold whitespace-nowrap transition-colors ${
                call.b2bSameProvider
                  ? 'border-[#10B981]/60 bg-[#13241E] text-[#34D399]'
                  : 'border-[#2D3E37] bg-[#0B0F0E] text-[#B7C7C0]'
              }`}
            >
              {call.b2bSameProvider && <Check className="h-3 w-3 shrink-0" />}
              <span className="truncate">
                {lang === 'es' ? 'Mismo NP' : 'Same NP'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateCall({ b2bSameBlock: !call.b2bSameBlock })}
              className={`flex min-h-[34px] items-center justify-center gap-1 rounded-md border px-1.5 font-semibold whitespace-nowrap transition-colors ${
                call.b2bSameBlock
                  ? 'border-[#10B981]/60 bg-[#13241E] text-[#34D399]'
                  : 'border-[#2D3E37] bg-[#0B0F0E] text-[#B7C7C0]'
              }`}
            >
              {call.b2bSameBlock && <Check className="h-3 w-3 shrink-0" />}
              <span className="truncate">
                {lang === 'es' ? 'Mismo bloque' : 'Same block'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateCall({ b2bSameDay: !call.b2bSameDay })}
              className={`flex min-h-[34px] items-center justify-center gap-1 rounded-md border px-1.5 font-semibold whitespace-nowrap transition-colors ${
                call.b2bSameDay
                  ? 'border-[#10B981]/60 bg-[#13241E] text-[#34D399]'
                  : 'border-[#2D3E37] bg-[#0B0F0E] text-[#B7C7C0]'
              }`}
            >
              {call.b2bSameDay && <Check className="h-3 w-3 shrink-0" />}
              <span className="truncate">
                {lang === 'es' ? 'Mismo día' : 'Same day'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              value={call.memberCpid}
              onChange={(e) => onUpdateCall({ memberCpid: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Escape') e.currentTarget.blur();
              }}
              placeholder={lang === 'es' ? 'CPID miembro 1' : 'Member 1 CPID'}
              className="h-8 w-full rounded-md border border-[#2D3E37] bg-[#0B0F0E] px-2 font-mono text-[11px] text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
            />
            <input
              type="text"
              value={call.b2bOtherCpid}
              onChange={(e) => onUpdateCall({ b2bOtherCpid: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Escape') e.currentTarget.blur();
              }}
              placeholder={lang === 'es' ? 'CPID otro familiar' : 'Other member CPID'}
              className="h-8 w-full rounded-md border border-[#2D3E37] bg-[#0B0F0E] px-2 font-mono text-[11px] text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
