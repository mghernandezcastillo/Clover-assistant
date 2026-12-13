import { Check, PhoneIncoming, PhoneOutgoing, RotateCcw, Voicemail } from 'lucide-react';
import { getNodeById, PIPELINE_STEPS } from '../../data/decisionGraph';
import { CallDirection, Lang, LiveCallState } from '../../types';
import { getOutcomeLabel } from '../../utils/crmSummary';

interface LeftRouteRailProps {
  lang: Lang;
  scriptLang: Lang;
  callDirection: CallDirection;
  agentName: string;
  call: LiveCallState;
  laptopMode?: boolean;
  onChangeLang: (lang: Lang) => void;
  onChangeScriptLang: (scriptLang: Lang) => void;
  onChangeCallDirection: (direction: CallDirection) => void;
  onChangeAgentName: (name: string) => void;
  onSelectStepNode: (nodeId: string) => void;
  onJumpTrailIndex: (index: number) => void;
  onNewCall: () => void;
}

export function LeftRouteRail({
  lang,
  scriptLang,
  callDirection,
  agentName,
  call,
  laptopMode = false,
  onChangeLang,
  onChangeScriptLang,
  onChangeCallDirection,
  onChangeAgentName,
  onSelectStepNode,
  onJumpTrailIndex,
  onNewCall,
}: LeftRouteRailProps) {
  const activeNode = getNodeById(call.activeNodeId);
  const currentStepNum = activeNode.stepNumber;

  const visitedStepNumbers = new Set(
    call.trail.map((id) => getNodeById(id).stepNumber)
  );

  const mainSteps = PIPELINE_STEPS.filter((s) => s.stepNumber > 0);
  const voicemailStep = PIPELINE_STEPS.find((s) => s.stepNumber === 0)!;
  const isVerified = call.verifiedPoints.length >= 3;

  return (
    <aside className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden bg-[#111816] lg:w-full lg:border-r lg:border-[#212E29]">
      {/* Persistent Shift Config: Script Language + Coach Language + Agent Name */}
      <div
        className={`shrink-0 space-y-2 border-b border-[#212E29] p-3 ${
          laptopMode ? 'lg:space-y-1.5 lg:p-2.5' : 'lg:space-y-2.5 lg:p-4'
        }`}
      >
        <div className="grid grid-cols-2 gap-2 lg:block lg:space-y-2">
          {/* Spoken Script Language Switcher */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-medium text-[#8FA49C] whitespace-nowrap">
              {lang === 'es' ? 'Guion' : 'Script'}
            </span>
            <div className="flex h-8 items-center rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5 lg:h-auto lg:rounded-md">
              <button
                type="button"
                onClick={() => onChangeScriptLang('en')}
                className={`h-full rounded-md px-2 text-[11px] font-semibold transition-colors lg:rounded lg:px-2 lg:py-0.5 ${
                  scriptLang === 'en'
                    ? 'bg-[#10B981] text-[#051B14]'
                    : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeScriptLang('es')}
                className={`h-full rounded-md px-2 text-[11px] font-semibold transition-colors lg:rounded lg:px-2 lg:py-0.5 ${
                  scriptLang === 'es'
                    ? 'bg-[#10B981] text-[#051B14]'
                    : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                }`}
              >
                ES
              </button>
            </div>
          </div>

          {/* Guide Language Switcher */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-medium text-[#8FA49C] whitespace-nowrap">
              {lang === 'es' ? 'Guía' : 'Guide'}
            </span>
            <div className="flex h-8 items-center rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5 lg:h-auto lg:rounded-md">
              <button
                type="button"
                onClick={() => onChangeLang('es')}
                className={`h-full rounded-md px-2 text-[11px] font-semibold transition-colors lg:rounded lg:px-2 lg:py-0.5 ${
                  lang === 'es'
                    ? 'bg-[#10B981] text-[#051B14]'
                    : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`h-full rounded-md px-2 text-[11px] font-semibold transition-colors lg:rounded lg:px-2 lg:py-0.5 ${
                  lang === 'en'
                    ? 'bg-[#10B981] text-[#051B14]'
                    : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* Call Opening Direction Switcher (Outbound / Inbound) */}
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5">
          <button
            type="button"
            onClick={() => onChangeCallDirection('outbound')}
            className={`inline-flex h-8 items-center justify-center gap-1 rounded-md text-[11px] font-semibold transition-colors lg:h-7 ${
              callDirection === 'outbound'
                ? 'bg-[#10B981] text-[#051B14]'
                : 'text-[#8FA49C] hover:text-[#F3F7F5]'
            }`}
          >
            <PhoneOutgoing className="h-3 w-3 shrink-0" />
            <span>Outbound</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeCallDirection('inbound')}
            className={`inline-flex h-8 items-center justify-center gap-1 rounded-md text-[11px] font-semibold transition-colors lg:h-7 ${
              callDirection === 'inbound'
                ? 'bg-[#10B981] text-[#051B14]'
                : 'text-[#8FA49C] hover:text-[#F3F7F5]'
            }`}
          >
            <PhoneIncoming className="h-3 w-3 shrink-0" />
            <span>Inbound</span>
          </button>
        </div>

        {/* Agent Name Input */}
        <div className="min-w-0">
          <label
            htmlFor="live-agent-name"
            className="hidden text-[11px] font-medium text-[#8FA49C] lg:block"
          >
            {lang === 'es' ? 'Tu nombre (<Agent Name>)' : 'Your name (<Agent Name>)'}
          </label>
          <input
            id="live-agent-name"
            type="text"
            value={agentName}
            onChange={(e) => onChangeAgentName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || e.key === 'Enter') {
                e.currentTarget.blur();
              }
            }}
            placeholder={
              lang === 'es'
                ? 'Tu nombre (<Agent Name>)'
                : 'Your name (<Agent Name>)'
            }
            className="h-9 w-full rounded-lg border border-[#24332D] bg-[#0B0F0E] px-2.5 text-xs text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none lg:mt-1 lg:h-auto lg:py-1.5"
          />
        </div>
      </div>

      {/* Live 9-Step Call Route + Voicemail (2-column zero-scroll grid on mobile, vertical rail on desktop) */}
      <div
        className={`cockpit-scroll flex min-h-0 flex-1 flex-col overflow-y-auto p-3 ${
          laptopMode ? 'lg:p-2' : ''
        }`}
      >
        <div
          className={`mb-2 flex shrink-0 items-center justify-between px-0.5 lg:px-1.5 ${
            laptopMode ? 'lg:mb-1' : ''
          }`}
        >
          <span className="text-[11px] font-semibold text-[#8FA49C]">
            {lang === 'es' ? 'Flujo de llamada (1–9)' : 'Call Flow (1–9)'}
          </span>
          <span className="text-[10px] text-[#6E857C] lg:hidden">
            {lang === 'es' ? 'Toca para saltar al guion' : 'Tap to jump to script'}
          </span>
        </div>

        <ol
          className={`grid shrink-0 grid-cols-2 gap-1.5 lg:block ${
            laptopMode ? 'lg:space-y-0.5' : 'lg:space-y-1'
          }`}
        >
          {mainSteps.map((step) => {
            const isActive = currentStepNum === step.stepNumber;
            const isVisited = visitedStepNumbers.has(step.stepNumber);
            const targetNodeId =
              step.stepNumber === 1 && callDirection === 'inbound'
                ? 'n1-inbound'
                : step.stepNumber === 2 && callDirection === 'inbound'
                  ? 'n2-pitch-inbound'
                  : step.defaultNodeId;

            return (
              <li key={step.stepNumber}>
                <button
                  type="button"
                  onClick={() => onSelectStepNode(targetNodeId)}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs transition-colors lg:min-h-0 lg:gap-1.5 lg:rounded-lg lg:border-transparent ${
                    laptopMode ? 'lg:px-2 lg:py-1.5 lg:text-[11.5px]' : 'lg:gap-2'
                  } ${
                    isActive
                      ? 'border-[#10B981]/50 bg-[#162822] font-semibold text-[#ECFDF5] lg:ring-1 lg:ring-[#10B981]/50'
                      : isVisited
                        ? 'border-[#212E29] bg-[#131C19] text-[#D1DDD8] hover:bg-[#16201D] lg:bg-transparent'
                        : 'border-[#1B2622] bg-[#0E1412] text-[#8FA49C] hover:bg-[#16201D] hover:text-[#E2ECE7] lg:bg-transparent'
                  }`}
                >
                  <span className="truncate">
                    {lang === 'es' ? step.labelEs : step.labelEn}
                  </span>
                  {isVisited && !isActive && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                  )}
                </button>
              </li>
            );
          })}

          {/* Cell 10 on Mobile Grid: Voicemail Quick Jump */}
          <li className="lg:hidden">
            <button
              type="button"
              onClick={() => onSelectStepNode(voicemailStep.defaultNodeId)}
              className={`flex min-h-[44px] w-full items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs transition-colors ${
                currentStepNum === 0
                  ? 'border-[#D97706]/70 bg-[#21190B] font-semibold text-[#FEF3C7]'
                  : 'border-[#2B2516] bg-[#161510] text-[#D6B87A]'
              }`}
            >
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <Voicemail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {lang === 'es' ? voicemailStep.labelEs : voicemailStep.labelEn}
                </span>
              </span>
            </button>
          </li>
        </ol>

        {/* Dedicated Voicemail Quick Jump (Desktop) */}
        <div
          className={`hidden border-t border-[#212E29] lg:block ${
            laptopMode ? 'mt-2 pt-2' : 'mt-3 pt-3'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectStepNode(voicemailStep.defaultNodeId)}
            className={`flex w-full items-center justify-between gap-2 rounded-lg text-left transition-colors ${
              laptopMode ? 'px-2 py-1.5 text-[11.5px]' : 'px-2.5 py-2 text-xs'
            } ${
              currentStepNum === 0
                ? 'bg-[#21190B] font-semibold text-[#FEF3C7] ring-1 ring-[#D97706]/70'
                : 'text-[#D6B87A] hover:bg-[#1A1A14]'
            }`}
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Voicemail className="h-3.5 w-3.5 shrink-0" />
              <span>{lang === 'es' ? voicemailStep.labelEs : voicemailStep.labelEn}</span>
            </span>
          </button>
        </div>

        {/* Clickable Live Call Trail */}
        {call.trail.length > 0 && (
          <div className="mt-3 border-t border-[#212E29] pt-2.5 lg:mt-4 lg:pt-3.5">
            <div className="flex items-center justify-between px-0.5 lg:px-1">
              <span className="text-[11px] font-semibold text-[#8FA49C]">
                {lang === 'es' ? 'Camino actual' : 'Current trail'}
              </span>
              <button
                type="button"
                onClick={onNewCall}
                className="inline-flex items-center gap-1 text-[11px] text-[#8FA49C] transition-colors hover:text-[#F3F7F5]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{lang === 'es' ? 'Limpiar' : 'Clear'}</span>
              </button>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1 px-0.5 lg:mt-2 lg:px-1">
              {call.trail.map((nodeId, idx) => {
                const trailNode = getNodeById(nodeId);
                const isLast = idx === call.trail.length - 1;
                return (
                  <button
                    key={`${nodeId}-${idx}`}
                    type="button"
                    onClick={() => onJumpTrailIndex(idx)}
                    className={`rounded px-2 py-1 text-[11px] transition-colors lg:px-1.5 lg:py-0.5 ${
                      isLast
                        ? 'bg-[#162822] font-medium text-[#34D399]'
                        : 'bg-[#16201D] text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    {lang === 'es' ? trailNode.shortLabelEs : trailNode.shortLabelEn}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Live Call Status Footer (Unboxed Tabular Metadata) */}
      <div
        className={`shrink-0 border-t border-[#212E29] bg-[#0E1412] px-3 py-2 text-[11px] text-[#8FA49C] lg:space-y-1 ${
          laptopMode ? 'lg:px-2.5 lg:py-2' : 'lg:px-4 lg:py-3'
        }`}
      >
        {/* Mobile 1-row summary */}
        <div className="flex items-center justify-between gap-2 lg:hidden">
          <span className="truncate font-medium text-[#E2ECE7]">
            {getOutcomeLabel(call.outcome, lang)}
          </span>
          <div className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
            <span className={isVerified ? 'text-[#34D399]' : 'text-[#FBBF24]'}>
              {lang === 'es' ? 'Verif' : 'Verif'} {call.verifiedPoints.length}/3
            </span>
            {call.visitType && (
              <>
                <span aria-hidden="true" className="text-[#4D615A]">
                  ·
                </span>
                <span className="max-w-[110px] truncate font-sans font-medium text-[#34D399]">
                  {call.visitType}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Desktop 3-row summary */}
        <div className="hidden space-y-1 lg:block">
          <div className="flex items-center justify-between gap-2">
            <span>{lang === 'es' ? 'Estado' : 'Status'}</span>
            <span className="truncate font-medium text-[#E2ECE7]">
              {getOutcomeLabel(call.outcome, lang)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
            <span>{lang === 'es' ? 'Verificación' : 'Verified'}</span>
            <span className={isVerified ? 'text-[#34D399]' : 'text-[#FBBF24]'}>
              {call.verifiedPoints.length}/3
            </span>
          </div>
          {call.visitType && (
            <div className="flex items-center justify-between gap-2">
              <span>{lang === 'es' ? 'Visita' : 'Visit'}</span>
              <span className="truncate font-medium text-[#34D399]">
                {call.visitType}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
