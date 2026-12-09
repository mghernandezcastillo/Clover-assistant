import { AgentPrefs, LiveCallState } from '../types';

const PREFS_KEY = 'clover_ccv_live_prefs_v1';
const LEGACY_KEY = 'clover_ccv_trainer_v1';

export const DEFAULT_AGENT_PREFS: AgentPrefs = {
  agentName: '',
  lang: 'es',
  mobileTextScale: 'compact',
};

export function createInitialCallState(): LiveCallState {
  return {
    activeNodeId: 'n1-entry',
    trail: ['n1-entry'],
    memberName: '',
    memberSinceYear: '',
    priorCcvDate: '',
    verifiedPoints: [],
    visitType: '',
    slotOption1: '',
    slotOption2: '',
    confirmedDate: '',
    confirmedTime: '',
    linkMethod: '',
    confirmedContact: '',
    consentStatus: 'Pending',
    callbackTime: '',
    declineReason: '',
    doNotCall: false,
    languageNeeds: '',
    caregiverNotes: '',
    memberConcern: '',
    medicinesReadyProvided: false,
    reminderExplained: false,
    teachBackConfirmed: false,
    additionalNotes: '',
    outcome: 'in_progress',
  };
}

export function loadAgentPrefs(): AgentPrefs {
  if (typeof window === 'undefined') return DEFAULT_AGENT_PREFS;
  try {
    const raw =
      window.localStorage.getItem(PREFS_KEY) ??
      window.localStorage.getItem(LEGACY_KEY);
    if (!raw) return DEFAULT_AGENT_PREFS;
    const parsed = JSON.parse(raw) as Partial<AgentPrefs>;
    const validScale =
      parsed.mobileTextScale === 'compact' ||
      parsed.mobileTextScale === 'normal' ||
      parsed.mobileTextScale === 'large'
        ? parsed.mobileTextScale
        : 'compact';
    return {
      agentName: typeof parsed.agentName === 'string' ? parsed.agentName : '',
      lang: parsed.lang === 'en' ? 'en' : 'es',
      mobileTextScale: validScale,
    };
  } catch {
    return DEFAULT_AGENT_PREFS;
  }
}

export function saveAgentPrefs(prefs: AgentPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}
