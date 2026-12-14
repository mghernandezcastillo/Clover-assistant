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
import { StepCheckId } from '../../utils/stepCheckGuard';

const EASY_PARKING_NOTE = 'Easy parking / no special access instructions';

interface QaProbingBarProps {
  lang: Lang;
  scriptLang: Lang;
  nodeId: string;
  call: LiveCallState;
  members: LiveCallState[];
  mode?: 'blocks-only' | 'full';
  missingCheckIds?: Set<StepCheckId>;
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
  mode = 'full',
  missingCheckIds,
  onUpdateCall,
  onJumpNode,
  onAddHouseholdMember,
}: QaProbingBarProps) {
  const [showPreferredTimeInput, setShowPreferredTimeInput] = useState(
    () => Boolean(call.preferredTimeRequested.trim())
  );
  const [showParkingDetailInput, setShowParkingDetailInput] = useState(() => {
    const trimmed = call.parkingAccessNotes.trim();
    return Boolean(trimmed && trimmed !== EASY_PARKING_NOTE);
  });
  const [showB2bDetails, setShowB2bDetails] = useState(
    () =>
      members.length > 1 ||
      Boolean(
        call.b2bOtherCpid.trim() ||
          call.b2bSameProvider ||
          call.b2bSameBlock ||
          call.b2bSameDay
      )
  );

  const isPureVirtual =
    nodeId === 'n7-schedule-virtual' ||
    (nodeId === 'n7-slot-taken' && call.visitType === 'Virtual (Video)');

  const isVirtualTechRelevant =
    isPureVirtual ||
    nodeId === 'n7-schedule-delivery' ||
    call.visitType === 'Virtual (Video)' ||
    call.visitType === 'Virtual (iPad Delivery - NJ/GA)';

  const isHomeArrival = !isPureVirtual;
  const isGeorgia = call.memberState === 'GA';

  const trimmedParking = call.parkingAccessNotes.trim();
  const isParkingEasy = trimmedParking === EASY_PARKING_NOTE;
  const hasCustomParking = Boolean(trimmedParking && !isParkingEasy);
  const isParkingDone = Boolean(trimmedParking);

  const b2bAnsweredSolo =
    call.b2bAsked && !showB2bDetails && members.length === 1;
  const b2bHasMultiple = showB2bDetails || members.length > 1;
  const b2bDone = call.b2bAsked || members.length > 1;

  const b2bCompleteCount = [
    call.b2bSameProvider,
    call.b2bSameBlock,
    call.b2bSameDay,
  ].filter(Boolean).length;

  const handleSelectPetsStatus = (status: PetsStatus) => {
    if (call.petsStatus === status) {
      onUpdateCall({ petsStatus: '', petsDetail: '' });
      return;
    }
    if (status === 'none') {
      onUpdateCall({ petsStatus: 'none', petsDetail: '' });
      return;
    }
    onUpdateCall({ petsStatus: 'secured' });
  };

  const handleMarkParkingEasy = () => {
    if (isParkingEasy) {
      onUpdateCall({ parkingAccessNotes: '' });
      return;
    }
    setShowParkingDetailInput(false);
    onUpdateCall({ parkingAccessNotes: EASY_PARKING_NOTE });
  };

  const handleToggleParkingDetail = () => {
    if (isParkingEasy) {
      onUpdateCall({ parkingAccessNotes: '' });
      setShowParkingDetailInput(true);
      return;
    }
    setShowParkingDetailInput((prev) => !prev);
  };

  const handleSelectTechCheck = (status: VirtualTechCheckStatus) => {
    onUpdateCall({
      virtualTechCheck: call.virtualTechCheck === status ? '' : status,
    });
  };

  // Compact Time-Blocks Guardrail only (used in Micro-Step 3 while reading 2 slot offers)
  if (mode === 'blocks-only') {
    return (
      <div className="space-y-2 rounded-xl border border-[#212E29] bg-[#0F1513] p-2.5 lg:p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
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
            onClick={() => setShowPreferredTimeInput((prev) => !prev)}
            className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              call.preferredTimeRequested.trim() || showPreferredTimeInput
                ? 'border-amber-500/50 bg-[#21190B] text-[#FBBF24]'
                : 'border-[#24332D] bg-[#111816] text-[#9CAFA7] hover:text-[#F3F7F5]'
            }`}
          >
            <span>
              {call.preferredTimeRequested.trim()
                ? `Pref: ${call.preferredTimeRequested.trim()}`
                : lang === 'es'
                  ? 'Insiste hora'
                  : 'Insists time'}
            </span>
          </button>
        </div>

        {showPreferredTimeInput && (
          <div className="space-y-1.5 border-t border-[#1D2823] pt-2 text-[11px]">
            <p className="font-medium leading-snug text-[#FEF3C7]">
              {scriptLang === 'es'
                ? 'Di: “Puedo anotar su horario preferido como nota para la enfermera practicante, pero las horas exactas no están garantizadas dentro del bloque.”'
                : 'Say: “I can note your preferred time for the Nurse Practitioner, though exact times aren’t guaranteed within the time block.”'}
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
              className="h-9 w-full rounded-lg border border-amber-500/40 bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#6E857C] focus:border-amber-400 focus:outline-none"
            />
          </div>
        )}
      </div>
    );
  }

  // Full Guided Spoken Script + Interactive 1-Tap Probing QA (used in Micro-Step 4 while talking with the member)
  return (
    <div className="rounded-xl border border-[#212E29] bg-[#0F1513] p-3 lg:p-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#1D2823] pb-2.5">
        <span className="text-xs font-semibold text-[#ECFDF5]">
          {lang === 'es'
            ? 'Preguntas QA con guion (va directo a NP Notes //)'
            : 'Guided QA Probing & Scripts (syncs to NP Notes //)'}
        </span>
        <span className="font-mono text-[10px] text-[#8FA49C] whitespace-nowrap">
          {lang === 'es' ? 'Lee y marca en 1 toque' : 'Read & tap to log'}
        </span>
      </div>

      <div className="divide-y divide-[#1D2823]">
        {/* 1. PETS (NURSE SAFETY) — Home-Arrival Visits */}
        {isHomeArrival && (
          <div
            data-step-check-missing={
              missingCheckIds?.has('pets') ? 'true' : undefined
            }
            className={`space-y-2 py-3 ${
              missingCheckIds?.has('pets')
                ? 'my-1 rounded-lg border border-amber-400 bg-[#241A09] px-2.5 ring-2 ring-amber-400/75'
                : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#34D399]">
                <PawPrint className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {lang === 'es'
                    ? 'Mascotas · Seguridad de las enfermeras'
                    : 'Pets · Nurse safety'}
                </span>
              </span>
              {call.petsStatus !== '' && (
                <span className="text-[11px] font-semibold text-[#34D399]">
                  {call.petsStatus === 'none'
                    ? lang === 'es'
                      ? 'Sin mascotas ✓'
                      : 'No pets ✓'
                    : lang === 'es'
                      ? 'Asegurar ✓'
                      : 'Will secure ✓'}
                </span>
              )}
            </div>

            <p className="text-[13.5px] leading-relaxed text-[#F3F7F5] lg:text-[15.5px] lg:leading-relaxed">
              {scriptLang === 'es'
                ? '“¿Tiene animales o mascotas en casa, como un perro o un gato? Si es así, ¿podría mantenerlos apartados por la seguridad de nuestras enfermeras (podrían ser alérgicas)?”'
                : '“Do you have any animals or pets, like a dog or a cat? If so, could you please put them away for the safety of our nurses (they could be allergic)?”'}
            </p>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectPetsStatus('none')}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  call.petsStatus === 'none'
                    ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                    : 'border-[#24332D] bg-[#0B0F0E] text-[#B7C7C0] hover:text-[#F3F7F5]'
                }`}
              >
                {call.petsStatus === 'none' && <Check className="h-3.5 w-3.5 shrink-0" />}
                <span>{lang === 'es' ? 'Sin mascotas' : 'No pets'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPetsStatus('secured')}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  call.petsStatus === 'secured'
                    ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                    : 'border-[#24332D] bg-[#0B0F0E] text-[#B7C7C0] hover:text-[#F3F7F5]'
                }`}
              >
                {call.petsStatus === 'secured' && <Check className="h-3.5 w-3.5 shrink-0" />}
                <span className="truncate">
                  {lang === 'es' ? 'Tiene (asegurar)' : 'Has pets (secure)'}
                </span>
              </button>
            </div>

            {call.petsStatus === 'secured' && (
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
                className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
              />
            )}
          </div>
        )}

        {/* 2. PARKING & HOUSE ACCESS — Home-Arrival Visits */}
        {isHomeArrival && (
          <div
            data-step-check-missing={
              missingCheckIds?.has('parking') ? 'true' : undefined
            }
            className={`space-y-2 py-3 ${
              missingCheckIds?.has('parking')
                ? 'my-1 rounded-lg border border-amber-400 bg-[#241A09] px-2.5 ring-2 ring-amber-400/75'
                : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#34D399]">
                <Car className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {lang === 'es'
                    ? 'Estacionamiento y acceso al hogar'
                    : 'Parking & home access'}
                </span>
              </span>
              {isParkingDone && (
                <span className="text-[11px] font-semibold text-[#34D399]">
                  {lang === 'es' ? 'Listo ✓' : 'Logged ✓'}
                </span>
              )}
            </div>

            <p className="text-[13.5px] leading-relaxed text-[#F3F7F5] lg:text-[15.5px] lg:leading-relaxed">
              {scriptLang === 'es'
                ? '“¿Hay estacionamiento disponible, como estacionamiento en la calle o entrada privada (driveway)? ¿Y hay algún código de entrada o indicación especial para llegar a su hogar?”'
                : '“Is there parking available, like street parking or a driveway? And is there any gate code or special instruction to access your home?”'}
            </p>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleMarkParkingEasy}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isParkingEasy
                    ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                    : 'border-[#24332D] bg-[#0B0F0E] text-[#B7C7C0] hover:text-[#F3F7F5]'
                }`}
              >
                {isParkingEasy && <Check className="h-3.5 w-3.5 shrink-0" />}
                <span className="truncate">
                  {lang === 'es' ? 'Acceso fácil / OK' : 'Easy parking / OK'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleParkingDetail}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  hasCustomParking || showParkingDetailInput
                    ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                    : 'border-[#24332D] bg-[#0B0F0E] text-[#B7C7C0] hover:text-[#F3F7F5]'
                }`}
              >
                {hasCustomParking && <Check className="h-3.5 w-3.5 shrink-0" />}
                <span className="truncate">
                  {lang === 'es' ? 'Anotar detalle' : 'Add access note'}
                </span>
              </button>
            </div>

            {showParkingDetailInput && (
              <input
                type="text"
                value={isParkingEasy ? '' : call.parkingAccessNotes}
                onChange={(e) =>
                  onUpdateCall({ parkingAccessNotes: e.target.value })
                }
                onKeyDown={(e) => {
                  if (e.key === 'Escape') e.currentTarget.blur();
                }}
                placeholder={
                  lang === 'es'
                    ? 'Ej. Driveway libre, tocar timbre #2B, código portón 1234'
                    : 'e.g. Driveway available, buzz #2B, gate code 1234'
                }
                className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
              />
            )}
          </div>
        )}

        {/* 3. WEAPONS CHECK — GEORGIA ONLY (Home-Arrival Visits) */}
        {isHomeArrival && isGeorgia && (
          <div className="space-y-2 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FBBF24]">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {lang === 'es'
                    ? 'Solo Georgia · Seguridad de nuestras enfermeras'
                    : 'Georgia only · Nurse safety check'}
                </span>
              </span>
              {call.weaponsCheckedGA && (
                <span className="text-[11px] font-semibold text-[#34D399]">
                  {lang === 'es' ? 'Verificado ✓' : 'Checked ✓'}
                </span>
              )}
            </div>

            <p className="text-[13.5px] leading-relaxed text-[#F3F7F5] lg:text-[15.5px] lg:leading-relaxed">
              {scriptLang === 'es'
                ? '“Y como verificación estándar de seguridad en Georgia para nuestras enfermeras, ¿hay armas de fuego o armas en el hogar? Si es así, le pedimos amablemente mantenerlas guardadas en un lugar seguro durante la visita.”'
                : '“And as a standard safety check in Georgia for our nurses, are there any firearms or weapons in the home? If so, we kindly ask that they remain safely secured and put away during the visit.”'}
            </p>

            <button
              type="button"
              onClick={() =>
                onUpdateCall({ weaponsCheckedGA: !call.weaponsCheckedGA })
              }
              className={`flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                call.weaponsCheckedGA
                  ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                  : 'border-amber-500/55 bg-[#21190B] text-[#FBBF24] hover:bg-[#2A200E]'
              }`}
            >
              {call.weaponsCheckedGA ? (
                <Check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {call.weaponsCheckedGA
                  ? lang === 'es'
                    ? 'Verificación de armas (GA) completada ✓'
                    : 'Weapons check (GA) completed ✓'
                  : lang === 'es'
                    ? 'Marcar armas verificadas (GA)'
                    : 'Mark weapons checked (GA)'}
              </span>
            </button>
          </div>
        )}

        {/* 4. B2B — ANOTHER CLOVER MEMBER IN HOME (All Visit Types) */}
        <div className="space-y-2 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7CC7A8]">
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>
                {lang === 'es'
                  ? 'B2B · Otro miembro Clover en casa'
                  : 'B2B · Another Clover member in home'}
              </span>
            </span>
            {b2bDone && (
              <span className="text-[11px] font-semibold text-[#34D399]">
                {b2bHasMultiple
                  ? lang === 'es'
                    ? `B2B (${b2bCompleteCount}/3)`
                    : `B2B (${b2bCompleteCount}/3)`
                  : lang === 'es'
                    ? 'Preguntado ✓'
                    : 'Asked ✓'}
              </span>
            )}
          </div>

          {members.length === 1 && (
            <p className="text-[13.5px] leading-relaxed text-[#F3F7F5] lg:text-[15.5px] lg:leading-relaxed">
              {scriptLang === 'es'
                ? '“Por cierto, ¿vive algún otro miembro de Clover Health en su casa que también desee programar una visita?”'
                : '“By the way, does any other Clover Health member live in your home who would also like to schedule a visit?”'}
            </p>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setShowB2bDetails(false);
                onUpdateCall({ b2bAsked: !b2bAnsweredSolo });
              }}
              className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                b2bAnsweredSolo
                  ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                  : 'border-[#24332D] bg-[#0B0F0E] text-[#B7C7C0] hover:text-[#F3F7F5]'
              }`}
            >
              {b2bAnsweredSolo && <Check className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">
                {lang === 'es' ? 'Solo 1 miembro (OK)' : 'Only 1 member (OK)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const nextOpen = !showB2bDetails;
                setShowB2bDetails(nextOpen);
                if (nextOpen) {
                  onUpdateCall({ b2bAsked: true });
                }
              }}
              className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                b2bHasMultiple
                  ? 'border-amber-500/60 bg-[#21190B] text-[#FBBF24]'
                  : 'border-[#24332D] bg-[#0B0F0E] text-[#B7C7C0] hover:text-[#F3F7F5]'
              }`}
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {lang === 'es' ? 'Sí, hay otro miembro' : 'Yes, another member'}
              </span>
            </button>
          </div>

          {/* B2B 3-Rules Auto-Fail Guard */}
          {b2bHasMultiple && (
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
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#10B981]/50 bg-[#132921] px-2.5 font-semibold text-[#34D399] whitespace-nowrap hover:bg-[#19352B]"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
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
                  className={`flex min-h-[36px] items-center justify-center gap-1 rounded-md border px-1.5 font-semibold whitespace-nowrap transition-colors ${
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
                  className={`flex min-h-[36px] items-center justify-center gap-1 rounded-md border px-1.5 font-semibold whitespace-nowrap transition-colors ${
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
                  className={`flex min-h-[36px] items-center justify-center gap-1 rounded-md border px-1.5 font-semibold whitespace-nowrap transition-colors ${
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
                  placeholder={
                    lang === 'es' ? 'CPID otro familiar' : 'Other member CPID'
                  }
                  className="h-8 w-full rounded-md border border-[#2D3E37] bg-[#0B0F0E] px-2 font-mono text-[11px] text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* 5. VIRTUAL TECH CHECK (Only for Virtual Visits) */}
        {isVirtualTechRelevant && (
          <div className="space-y-2 py-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#D1DDD8]">
              <Laptop className="h-3.5 w-3.5 text-[#34D399]" />
              <span>
                {lang === 'es'
                  ? 'Virtual Tech Check al agendar (2 pts)'
                  : 'Virtual Tech Check at booking (2 pts)'}
              </span>
            </span>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectTechCheck('passed')}
                className={`min-h-[38px] rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  call.virtualTechCheck === 'passed'
                    ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                    : 'border-[#24332D] bg-[#0B0F0E] text-[#9CAFA7] hover:text-[#F3F7F5]'
                }`}
              >
                {lang === 'es' ? 'Exitoso' : 'Passed'}
              </button>
              <button
                type="button"
                onClick={() => handleSelectTechCheck('failed_reschedule')}
                className={`min-h-[38px] rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  call.virtualTechCheck === 'failed_reschedule'
                    ? 'border-amber-500/60 bg-[#21190B] text-[#FBBF24]'
                    : 'border-[#24332D] bg-[#0B0F0E] text-[#9CAFA7] hover:text-[#F3F7F5]'
                }`}
              >
                {lang === 'es' ? 'Falló → IP/VoW' : 'Failed → IP/VoW'}
              </button>
              <button
                type="button"
                onClick={() => handleSelectTechCheck('callback')}
                className={`min-h-[38px] rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  call.virtualTechCheck === 'callback'
                    ? 'border-sky-500/50 bg-sky-950/40 text-sky-200'
                    : 'border-[#24332D] bg-[#0B0F0E] text-[#9CAFA7] hover:text-[#F3F7F5]'
                }`}
              >
                {lang === 'es' ? 'Callback Tech' : 'Tech Callback'}
              </button>
            </div>

            {call.virtualTechCheck === 'failed_reschedule' && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                <span className="text-[#FBBF24]">
                  {lang === 'es' ? 'Reagendar como:' : 'Switch visit to:'}
                </span>
                <button
                  type="button"
                  onClick={() => onJumpNode('n6-inhome')}
                  className="min-h-[34px] rounded-md border border-[#10B981]/50 bg-[#132921] px-2.5 font-semibold text-[#34D399] hover:bg-[#19352B]"
                >
                  In-Home
                </button>
                <button
                  type="button"
                  onClick={() => onJumpNode('n6-vow')}
                  className="min-h-[34px] rounded-md border border-[#10B981]/50 bg-[#132921] px-2.5 font-semibold text-[#34D399] hover:bg-[#19352B]"
                >
                  Video on Wheels
                </button>
                <button
                  type="button"
                  onClick={() => onJumpNode('n1-callback')}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#24332D] bg-[#111816] px-2.5 font-semibold text-[#D1DDD8] hover:border-[#10B981]/50"
                >
                  <PhoneCall className="h-3 w-3" />
                  <span>Callback</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 6. QUICK FOOTER FLAGS: Diabetes (CareLink) + Preferred Time Note */}
        <div className="space-y-2 pt-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateCall({ diabeticFlag: !call.diabeticFlag })}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                call.diabeticFlag
                  ? 'border-[#10B981] bg-[#132921] text-[#34D399]'
                  : 'border-[#24332D] bg-[#0B0F0E] text-[#9CAFA7] hover:text-[#F3F7F5]'
              }`}
            >
              {call.diabeticFlag ? (
                <Check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Droplets className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {lang === 'es' ? 'Diabetes (Carelink)' : 'Diabetes (Carelink)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowPreferredTimeInput((prev) => !prev)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                call.preferredTimeRequested.trim() || showPreferredTimeInput
                  ? 'border-amber-500/50 bg-[#21190B] text-[#FBBF24]'
                  : 'border-[#24332D] bg-[#0B0F0E] text-[#9CAFA7] hover:text-[#F3F7F5]'
              }`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>
                {call.preferredTimeRequested.trim()
                  ? `Pref: ${call.preferredTimeRequested.trim()}`
                  : lang === 'es'
                    ? 'Insiste hora exacta'
                    : 'Preferred time note'}
              </span>
            </button>
          </div>

          {showPreferredTimeInput && (
            <div className="space-y-1.5 rounded-lg border border-amber-500/35 bg-[#19140B] p-2.5 text-[11px]">
              <p className="font-medium leading-snug text-[#FEF3C7]">
                {scriptLang === 'es'
                  ? 'Di: “Puedo anotar su horario preferido como nota para la enfermera practicante, pero las horas exactas no están garantizadas dentro del bloque.”'
                  : 'Say: “I can note your preferred time for the Nurse Practitioner, though exact times aren’t guaranteed within the time block.”'}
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
                className="h-9 w-full rounded-md border border-amber-500/40 bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#6E857C] focus:border-amber-400 focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
