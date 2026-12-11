import { MemberStateCode, VisitTypeOption } from '../types';

export type CareLinkModality = 'in_person' | 'vow' | 'virtual';

export interface CareLinkParamProfile {
  state: 'NJ' | 'GA';
  modality: CareLinkModality;
  titleEn: string;
  titleEs: string;
  officeFilter: string;
  providerType: string;
  providers: string;
  visitType: string;
  visitLocation: string;
  maxDistance: string | null;
  highlightNoteEs: string;
  highlightNoteEn: string;
  isSearchInMode?: boolean;
  is1099VirtualOnly?: boolean;
}

export const VENDOR_STATES: ReadonlyArray<MemberStateCode> = ['TX', 'SC', 'PA'];

export const CARELINK_GENERAL_RULES = {
  rule1099En: '1099 Providers: Only do Virtual appts.',
  rule1099Es: '1099 Providers: Solo realizan citas Virtual.',
  ruleInPersonDaysEn: 'In Person appts: Monday–Friday only.',
  ruleInPersonDaysEs: 'Citas In-Person: Solo Lunes a Viernes.',
  timeBlocks: [
    { id: 'AM BLOCK', range: '8am–12pm' },
    { id: 'PM BLOCK', range: '12pm–4pm' },
    { id: 'EVENING BLOCK', range: '4pm–8pm' },
  ],
  matrixRuleEn: 'Matrix: In Person for SC, PA, TX',
  matrixRuleEs: 'Matrix: Visitas In-Person para SC, PA, TX',
  healthTapRuleEn:
    'HealthTap: Virtual for SC, PA, TX (and if Scheduling Priority states it)',
  healthTapRuleEs:
    'HealthTap: Visitas Virtual para SC, PA, TX (y si Scheduling Priority lo indica)',
} as const;

export const CARELINK_PROFILES: Record<
  'NJ' | 'GA',
  Record<CareLinkModality, CareLinkParamProfile>
> = {
  NJ: {
    in_person: {
      state: 'NJ',
      modality: 'in_person',
      titleEn: 'NJ In Person',
      titleEs: 'NJ In-Person',
      officeFilter: 'ALL OFFICES',
      providerType: 'NJ CCV/WHV Provider',
      providers: 'Search in MODE',
      visitType: 'CCV',
      visitLocation: 'Patient Home',
      maxDistance: null,
      highlightNoteEs: 'Providers: buscar en MODE · In-Person solo Lun–Vie',
      highlightNoteEn: 'Providers: Search in MODE · In-Person Mon–Fri only',
      isSearchInMode: true,
    },
    vow: {
      state: 'NJ',
      modality: 'vow',
      titleEn: 'NJ VoW 2.0 (In Person)',
      titleEs: 'NJ VoW 2.0 (In-Person)',
      officeFilter: 'ALL OFFICES',
      providerType: 'NJ CCV/WHV Provider',
      providers: 'Search in MODE',
      visitType: 'CCV VoW 2.0',
      visitLocation: 'E-visit (Patient Home)',
      maxDistance: null,
      highlightNoteEs: 'Providers: buscar en MODE · Location: E-visit (Patient Home)',
      highlightNoteEn: 'Providers: Search in MODE · Location: E-visit (Patient Home)',
      isSearchInMode: true,
    },
    virtual: {
      state: 'NJ',
      modality: 'virtual',
      titleEn: 'NJ Virtual',
      titleEs: 'NJ Virtual',
      officeFilter: 'ALL OFFICES',
      providerType: 'NJ 1099 Provider',
      providers: 'Select All',
      visitType: 'CCV',
      visitLocation: 'E-visit',
      maxDistance: null,
      highlightNoteEs: '1099 Providers solo hacen Virtual · HealthTap solo si Scheduling Priority lo indica',
      highlightNoteEn: '1099 Providers only do Virtual · HealthTap only if Scheduling Priority states it',
      is1099VirtualOnly: true,
    },
  },
  GA: {
    in_person: {
      state: 'GA',
      modality: 'in_person',
      titleEn: 'GA In Person',
      titleEs: 'GA In-Person',
      officeFilter: 'All Offices',
      providerType: 'GA CCV/WHV Provider',
      providers: 'Select All',
      visitType: 'CCV Vow 2.0',
      visitLocation: 'E-visit (patient Home)',
      maxDistance: '20 miles',
      highlightNoteEs: 'Máx. 20 millas del paciente agendado más cercano · Visit Type: CCV Vow 2.0 · Solo Lun–Vie',
      highlightNoteEn: 'Max 20 miles from nearest scheduled patient · Visit Type: CCV Vow 2.0 · Mon–Fri only',
    },
    virtual: {
      state: 'GA',
      modality: 'virtual',
      titleEn: 'GA Virtual',
      titleEs: 'GA Virtual',
      officeFilter: 'ALL OFFICES',
      providerType: 'GA 1099 Provider',
      providers: 'Select All',
      visitType: 'CCV',
      visitLocation: 'E-visit',
      maxDistance: null,
      highlightNoteEs: '1099 Providers solo hacen Virtual · HealthTap solo si Scheduling Priority lo indica',
      highlightNoteEn: '1099 Providers only do Virtual · HealthTap only if Scheduling Priority states it',
      is1099VirtualOnly: true,
    },
    vow: {
      state: 'GA',
      modality: 'vow',
      titleEn: 'GA VoW',
      titleEs: 'GA VoW',
      officeFilter: 'All Offices',
      providerType: 'GA CCV/WHV Provider',
      providers: 'Select All',
      visitType: 'CCV VOW',
      visitLocation: 'E-visit (Patient Home)',
      maxDistance: '20 miles',
      highlightNoteEs: 'Máx. 20 millas del paciente agendado más cercano · Solo Lun–Vie',
      highlightNoteEn: 'Max 20 miles from nearest scheduled patient · Mon–Fri only',
    },
  },
};

export function isVendorStateCode(state: MemberStateCode): boolean {
  return state === 'TX' || state === 'SC' || state === 'PA';
}

export function resolveModalityFromContext(
  visitType: VisitTypeOption,
  nodeId?: string
): CareLinkModality | null {
  if (
    nodeId === 'n6-inhome' ||
    nodeId === 'n6-inhome-objection' ||
    nodeId === 'n7-schedule-inhome' ||
    visitType === 'In-Home'
  ) {
    return 'in_person';
  }
  if (
    nodeId === 'n6-vow' ||
    nodeId === 'n6-vow-objection' ||
    nodeId === 'n7-schedule-vow' ||
    visitType === 'Video on Wheels'
  ) {
    return 'vow';
  }
  if (
    nodeId === 'n6-virtual' ||
    nodeId === 'n6-virtual-objection' ||
    nodeId === 'n6-ipad-nj-ga' ||
    nodeId === 'n7-schedule-virtual' ||
    nodeId === 'n7-schedule-delivery' ||
    visitType === 'Virtual (Video)' ||
    visitType === 'Virtual (iPad Delivery - NJ/GA)'
  ) {
    return 'virtual';
  }
  return null;
}

export function getVendorPlatformForContext(
  state: MemberStateCode,
  visitType: VisitTypeOption,
  nodeId?: string
): 'Matrix' | 'HealthTap' | 'Matrix / HealthTap' | null {
  if (!isVendorStateCode(state)) return null;
  const modality = resolveModalityFromContext(visitType, nodeId);
  if (modality === 'virtual') return 'HealthTap';
  if (modality === 'in_person' || modality === 'vow') return 'Matrix';
  return 'Matrix / HealthTap';
}

export function getCareLinkProfile(
  state: MemberStateCode,
  visitType: VisitTypeOption,
  nodeId?: string
): CareLinkParamProfile | null {
  if (state !== 'NJ' && state !== 'GA') return null;
  const modality = resolveModalityFromContext(visitType, nodeId);
  if (!modality) return null;
  return CARELINK_PROFILES[state][modality];
}
