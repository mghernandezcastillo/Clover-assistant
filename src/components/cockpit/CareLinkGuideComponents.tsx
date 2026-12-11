import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  ExternalLink,
  MapPin,
  X,
} from 'lucide-react';
import {
  CARELINK_GENERAL_RULES,
  CARELINK_PROFILES,
  getCareLinkProfile,
  getVendorPlatformForContext,
  isVendorStateCode,
  resolveModalityFromContext,
} from '../../data/carelinkParams';
import { Lang, MemberStateCode, VisitTypeOption } from '../../types';

const QUICK_STATES: MemberStateCode[] = ['NJ', 'GA', 'TX', 'SC', 'PA'];

interface CareLinkStep7CardProps {
  lang: Lang;
  memberState: MemberStateCode;
  visitType: VisitTypeOption;
  nodeId: string;
  onSelectState: (state: MemberStateCode) => void;
  onOpenFullGuide: () => void;
}

export function CareLinkStep7Card({
  lang,
  memberState,
  visitType,
  nodeId,
  onSelectState,
  onOpenFullGuide,
}: CareLinkStep7CardProps) {
  const modality = resolveModalityFromContext(visitType, nodeId);
  const vendorPlatform = getVendorPlatformForContext(memberState, visitType, nodeId);
  const profile = getCareLinkProfile(memberState, visitType, nodeId);
  const isInPersonModality = modality === 'in_person' || modality === 'vow';

  // Case 1: Vendor State (SC, PA, TX) -> Matrix (In Person) or HealthTap (Virtual)
  if (vendorPlatform && isVendorStateCode(memberState)) {
    const isMatrix = vendorPlatform === 'Matrix';
    return (
      <div className="space-y-2 rounded-xl border border-amber-500/50 bg-[#1F190D] p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 font-semibold text-[#FEF3C7]">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#FBBF24]" />
            <span className="truncate">
              {lang === 'es'
                ? `Usar ${vendorPlatform.toUpperCase()} (${memberState} · NO CareLink)`
                : `Use ${vendorPlatform.toUpperCase()} (${memberState} · NOT CareLink)`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectState('')}
              className="text-[11px] font-medium text-[#D6B87A] hover:text-[#FEF3C7] hover:underline whitespace-nowrap"
            >
              {lang === 'es' ? 'Cambiar estado' : 'Change state'}
            </button>
            <button
              type="button"
              onClick={onOpenFullGuide}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FBBF24] hover:underline whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{lang === 'es' ? 'Guía' : 'Guide'}</span>
            </button>
          </div>
        </div>

        <p className="text-[11px] leading-snug text-[#F5DEB0]">
          {isMatrix
            ? lang === 'es'
              ? `En ${memberState}, las citas In-Person se agendan en Matrix (solo Lunes a Viernes). No agendar internamente en CareLink.`
              : `In ${memberState}, In-Person visits are booked in Matrix (Monday–Friday only). Do not schedule internally in CareLink.`
            : lang === 'es'
              ? `En ${memberState}, las citas Virtual se agendan en HealthTap. No agendar internamente en CareLink.`
              : `In ${memberState}, Virtual visits are booked in HealthTap. Do not schedule internally in CareLink.`}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-amber-500/20 pt-1.5 font-mono text-[10.5px] text-[#E5C98E] tabular-nums">
          <span>AM: 8am–12pm</span>
          <span aria-hidden="true">·</span>
          <span>PM: 12pm–4pm</span>
          <span aria-hidden="true">·</span>
          <span>Evening: 4pm–8pm</span>
        </div>
      </div>
    );
  }

  // Case 2: CareLink State (NJ or GA) with exact filtered search parameters
  if (profile) {
    return (
      <div className="space-y-2 rounded-xl border border-[#24332D] bg-[#0F1513] p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
            <span className="font-semibold text-[#ECFDF5] truncate">
              {lang === 'es'
                ? `Filtros CareLink · ${profile.titleEs}`
                : `CareLink Filters · ${profile.titleEn}`}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectState('')}
              className="text-[11px] text-[#8FA49C] hover:text-[#F3F7F5] hover:underline whitespace-nowrap"
            >
              {lang === 'es' ? 'Cambiar' : 'Change'}
            </button>
            <button
              type="button"
              onClick={onOpenFullGuide}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#34D399] hover:underline whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{lang === 'es' ? 'Tabla completa' : 'Full Table'}</span>
            </button>
          </div>
        </div>

        {/* Clean 2-Column Parameter Readout (Exact PDF Values) */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg border border-[#1E2B26] bg-[#0B0F0E] px-2.5 py-2 text-[11px]">
          <div className="min-w-0">
            <span className="block text-[10px] text-[#7D948C]">Office Filter</span>
            <span className="block truncate font-mono font-semibold text-[#E2ECE7]">
              {profile.officeFilter}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] text-[#7D948C]">Provider Type</span>
            <span
              className={`block truncate font-mono font-semibold ${
                profile.is1099VirtualOnly ? 'text-[#34D399]' : 'text-[#E2ECE7]'
              }`}
            >
              {profile.providerType}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] text-[#7D948C]">Providers</span>
            <span
              className={`block truncate font-mono font-semibold ${
                profile.isSearchInMode ? 'text-[#FBBF24]' : 'text-[#E2ECE7]'
              }`}
            >
              {profile.providers}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] text-[#7D948C]">Visit Type</span>
            <span className="block truncate font-mono font-semibold text-[#34D399]">
              {profile.visitType}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] text-[#7D948C]">Visit Location</span>
            <span className="block truncate font-mono font-semibold text-[#E2ECE7]">
              {profile.visitLocation}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] text-[#7D948C]">
              {profile.maxDistance
                ? lang === 'es'
                  ? 'Distancia máx.'
                  : 'Max Distance'
                : lang === 'es'
                  ? 'Regla clave'
                  : 'Key Rule'}
            </span>
            <span
              className={`block truncate font-mono font-semibold tabular-nums ${
                profile.maxDistance
                  ? 'text-[#FBBF24]'
                  : profile.is1099VirtualOnly
                    ? 'text-[#7CC7A8]'
                    : 'text-[#8FA49C]'
              }`}
            >
              {profile.maxDistance
                ? profile.maxDistance
                : profile.is1099VirtualOnly
                  ? lang === 'es'
                    ? '1099 = Virtual'
                    : '1099 = Virtual'
                  : isInPersonModality
                    ? lang === 'es'
                      ? 'Lun–Vie'
                      : 'Mon–Fri'
                    : '—'}
            </span>
          </div>
        </div>

        {/* Highlighted Operational Alert Line */}
        <p className="text-[11px] leading-snug text-[#B7C7C0]">
          <span
            className={`font-semibold ${
              profile.isSearchInMode || profile.maxDistance
                ? 'text-[#FBBF24]'
                : 'text-[#34D399]'
            }`}
          >
            {lang === 'es' ? 'Clave: ' : 'Note: '}
          </span>
          {lang === 'es' ? profile.highlightNoteEs : profile.highlightNoteEn}
        </p>
      </div>
    );
  }

  // Case 3: State not picked yet -> 1-row quick state selector right inside Step 7
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#212E29] bg-[#0F1513] px-3 py-2 text-xs">
      <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-[#B7C7C0]">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
        <span className="font-medium">
          {lang === 'es'
            ? 'Elige estado para ver filtros CareLink / Vendor:'
            : 'Pick state for CareLink / Vendor filters:'}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {QUICK_STATES.map((st) => {
          const isVendor = isVendorStateCode(st);
          return (
            <button
              key={st}
              type="button"
              onClick={() => onSelectState(st)}
              className={`min-h-[32px] rounded-md border px-2 font-mono text-[11px] font-semibold whitespace-nowrap transition-colors ${
                isVendor
                  ? 'border-amber-500/35 bg-[#19150C] text-[#E5C98E] hover:border-amber-500/70 hover:text-[#FBBF24]'
                  : 'border-[#24332D] bg-[#0B0F0E] text-[#D1DDD8] hover:border-[#10B981]/60 hover:text-[#34D399]'
              }`}
            >
              {st}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenFullGuide}
          className="ml-1 inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#24332D] bg-[#111816] px-2 text-[11px] font-semibold text-[#34D399] whitespace-nowrap hover:border-[#10B981]/60"
        >
          <BookOpen className="h-3 w-3" />
          <span>{lang === 'es' ? 'Guía' : 'Guide'}</span>
        </button>
      </div>
    </div>
  );
}

interface CareLinkQuickRefModalProps {
  open: boolean;
  lang: Lang;
  activeState: MemberStateCode;
  activeVisitType: VisitTypeOption;
  onClose: () => void;
}

export function CareLinkQuickRefModal({
  open,
  lang,
  activeState,
  activeVisitType,
  onClose,
}: CareLinkQuickRefModalProps) {
  const [sectionFilter, setSectionFilter] = useState<'all' | 'nj' | 'ga' | 'vendors'>('all');

  if (!open) return null;

  const activeModality = resolveModalityFromContext(activeVisitType);

  const njCols = [
    CARELINK_PROFILES.NJ.in_person,
    CARELINK_PROFILES.NJ.vow,
    CARELINK_PROFILES.NJ.virtual,
  ];
  const gaCols = [
    CARELINK_PROFILES.GA.in_person,
    CARELINK_PROFILES.GA.virtual,
    CARELINK_PROFILES.GA.vow,
  ];

  const showVendors = sectionFilter === 'all' || sectionFilter === 'vendors';
  const showNj = sectionFilter === 'all' || sectionFilter === 'nj';
  const showGa = sectionFilter === 'all' || sectionFilter === 'ga';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-sm lg:items-center lg:justify-center lg:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={
          lang === 'es'
            ? 'Guía rápida CareLink, Matrix y HealthTap'
            : 'CareLink, Matrix & HealthTap Quick Reference'
        }
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[86dvh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-[#24332D] bg-[#111816] shadow-2xl pb-safe lg:max-h-[85vh] lg:max-w-3xl lg:rounded-2xl lg:border"
      >
        {/* Mobile grab handle */}
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-[#2B3E37] lg:hidden" />

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#212E29] px-4 py-3 lg:px-6 lg:py-4">
          <div className="min-w-0">
            <h2 className="font-display text-sm font-bold text-[#F3F7F5] lg:text-base">
              {lang === 'es'
                ? 'CareLink: Parámetros de Búsqueda y Vendors'
                : 'CareLink: Searching Parameters & Vendors'}
            </h2>
            <p className="mt-0.5 text-[11px] text-[#8FA49C]">
              {lang === 'es'
                ? 'Referencia rápida oficial · NJ, GA, SC, PA y TX'
                : 'Official Quick-Reference Guide · NJ, GA, SC, PA & TX'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'es' ? 'Cerrar' : 'Close'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#24332D] bg-[#0B0F0E] text-[#8FA49C] hover:text-[#F3F7F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Section Filter Bar */}
        <div className="shrink-0 border-b border-[#212E29] bg-[#0E1412] px-4 py-2 lg:px-6">
          <div className="grid grid-cols-4 gap-1 rounded-lg border border-[#212E29] bg-[#0B0F0E] p-1 text-xs">
            {(
              [
                { id: 'all', labelEs: 'Todo', labelEn: 'All' },
                { id: 'vendors', labelEs: 'Vendors', labelEn: 'Vendors' },
                { id: 'nj', labelEs: 'NJ', labelEn: 'NJ' },
                { id: 'ga', labelEs: 'GA', labelEn: 'GA' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSectionFilter(tab.id)}
                className={`min-h-[34px] rounded-md px-2 font-semibold whitespace-nowrap transition-colors ${
                  sectionFilter === tab.id
                    ? 'bg-[#162822] text-[#34D399]'
                    : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                }`}
              >
                {lang === 'es' ? tab.labelEs : tab.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Reference Body */}
        <div className="cockpit-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 text-xs lg:px-6 lg:py-5">
          {/* General Rules, Time Blocks & Matrix/HealthTap */}
          {showVendors && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {/* General Rules */}
              <div className="space-y-1.5 rounded-xl border border-[#212E29] bg-[#0B0F0E] p-3">
                <h3 className="text-[11px] font-semibold text-[#34D399]">
                  {lang === 'es' ? 'Reglas Generales' : 'General Scheduling Rules'}
                </h3>
                <p className="leading-snug text-[#E2ECE7]">
                  <strong className="text-[#F3F7F5]">1099 Providers:</strong>{' '}
                  {lang === 'es' ? 'Solo citas Virtual.' : 'Only do Virtual appts.'}
                </p>
                <p className="leading-snug text-[#E2ECE7]">
                  <strong className="text-[#F3F7F5]">In Person appts:</strong>{' '}
                  {lang === 'es' ? 'Solo Lunes a Viernes.' : 'Monday–Friday only.'}
                </p>
              </div>

              {/* Time Blocks */}
              <div className="space-y-1.5 rounded-xl border border-[#212E29] bg-[#0B0F0E] p-3">
                <h3 className="text-[11px] font-semibold text-[#34D399]">
                  Time Blocks
                </h3>
                <ul className="space-y-1 font-mono text-[11px] tabular-nums text-[#E2ECE7]">
                  {CARELINK_GENERAL_RULES.timeBlocks.map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-2">
                      <span className="text-[#8FA49C]">{b.id}</span>
                      <span className="font-semibold text-[#ECFDF5]">{b.range}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Matrix & HealthTap */}
              <div className="space-y-1.5 rounded-xl border border-amber-500/45 bg-[#1B160C] p-3">
                <h3 className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FBBF24]">
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Matrix & HealthTap (Vendors)</span>
                </h3>
                <p className="leading-snug text-[#FEF3C7]">
                  <strong>Matrix:</strong>{' '}
                  {lang === 'es'
                    ? 'In-Person para SC, PA, TX'
                    : 'In Person for SC, PA, TX'}
                </p>
                <p className="leading-snug text-[#FEF3C7]">
                  <strong>HealthTap:</strong>{' '}
                  {lang === 'es'
                    ? 'Virtual para SC, PA, TX (y si Scheduling Priority lo indica)'
                    : 'Virtual for SC, PA, TX (and if Scheduling Priority states it)'}
                </p>
              </div>
            </div>
          )}

          {/* NEW JERSEY (NJ) TABLE */}
          {showNj && (
            <div className="overflow-hidden rounded-xl border border-[#212E29] bg-[#0B0F0E]">
              <div className="flex items-center justify-between border-b border-[#212E29] bg-[#10221B] px-3.5 py-2">
                <h3 className="font-display text-xs font-bold text-[#ECFDF5]">
                  New Jersey (NJ) — CareLink Search Parameters
                </h3>
                {activeState === 'NJ' && (
                  <span className="font-mono text-[10px] font-semibold text-[#34D399]">
                    {lang === 'es' ? 'Estado activo' : 'Active State'}
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] border-collapse text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-[#212E29] bg-[#0F1513] text-[#8FA49C]">
                      <th className="px-3 py-2 font-semibold">Parameter</th>
                      {njCols.map((col) => {
                        const isActiveCol =
                          activeState === 'NJ' && activeModality === col.modality;
                        return (
                          <th
                            key={col.modality}
                            className={`px-3 py-2 font-semibold ${
                              isActiveCol
                                ? 'bg-[#132921] text-[#34D399]'
                                : 'text-[#E2ECE7]'
                            }`}
                          >
                            {col.titleEn}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1A2520] font-mono">
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Office Filter
                      </td>
                      {njCols.map((c) => (
                        <td key={c.modality} className="px-3 py-2 text-[#D8E5DF]">
                          {c.officeFilter}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Provider Type
                      </td>
                      {njCols.map((c) => (
                        <td
                          key={c.modality}
                          className={`px-3 py-2 font-semibold ${
                            c.is1099VirtualOnly ? 'text-[#34D399]' : 'text-[#E2ECE7]'
                          }`}
                        >
                          {c.providerType}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Providers
                      </td>
                      {njCols.map((c) => (
                        <td
                          key={c.modality}
                          className={`px-3 py-2 font-semibold ${
                            c.isSearchInMode ? 'text-[#FBBF24]' : 'text-[#D8E5DF]'
                          }`}
                        >
                          {c.providers}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Visit Type
                      </td>
                      {njCols.map((c) => (
                        <td
                          key={c.modality}
                          className="px-3 py-2 font-semibold text-[#34D399]"
                        >
                          {c.visitType}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Visit Location
                      </td>
                      {njCols.map((c) => (
                        <td key={c.modality} className="px-3 py-2 text-[#D8E5DF]">
                          {c.visitLocation}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* GEORGIA (GA) TABLE */}
          {showGa && (
            <div className="overflow-hidden rounded-xl border border-[#212E29] bg-[#0B0F0E]">
              <div className="flex items-center justify-between border-b border-[#212E29] bg-[#102029] px-3.5 py-2">
                <h3 className="font-display text-xs font-bold text-[#ECFDF5]">
                  Georgia (GA) — CareLink Search Parameters
                </h3>
                {activeState === 'GA' && (
                  <span className="font-mono text-[10px] font-semibold text-[#34D399]">
                    {lang === 'es' ? 'Estado activo' : 'Active State'}
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] border-collapse text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-[#212E29] bg-[#0F1513] text-[#8FA49C]">
                      <th className="px-3 py-2 font-semibold">Parameter</th>
                      {gaCols.map((col) => {
                        const isActiveCol =
                          activeState === 'GA' && activeModality === col.modality;
                        return (
                          <th
                            key={col.modality}
                            className={`px-3 py-2 font-semibold ${
                              isActiveCol
                                ? 'bg-[#132921] text-[#34D399]'
                                : 'text-[#E2ECE7]'
                            }`}
                          >
                            {col.titleEn}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1A2520] font-mono">
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Office Filter
                      </td>
                      {gaCols.map((c) => (
                        <td key={c.modality} className="px-3 py-2 text-[#D8E5DF]">
                          {c.officeFilter}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Provider Type
                      </td>
                      {gaCols.map((c) => (
                        <td
                          key={c.modality}
                          className={`px-3 py-2 font-semibold ${
                            c.is1099VirtualOnly ? 'text-[#34D399]' : 'text-[#E2ECE7]'
                          }`}
                        >
                          {c.providerType}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Providers
                      </td>
                      {gaCols.map((c) => (
                        <td key={c.modality} className="px-3 py-2 text-[#D8E5DF]">
                          {c.providers}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Visit Type
                      </td>
                      {gaCols.map((c) => (
                        <td
                          key={c.modality}
                          className="px-3 py-2 font-semibold text-[#34D399]"
                        >
                          {c.visitType}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Visit Location
                      </td>
                      {gaCols.map((c) => (
                        <td key={c.modality} className="px-3 py-2 text-[#D8E5DF]">
                          {c.visitLocation}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium text-[#8FA49C]">
                        Max Distance (Nearest Patient)
                      </td>
                      {gaCols.map((c) => (
                        <td
                          key={c.modality}
                          className={`px-3 py-2 font-semibold tabular-nums ${
                            c.maxDistance ? 'text-[#FBBF24]' : 'text-[#6E857C]'
                          }`}
                        >
                          {c.maxDistance ?? '—'}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
