import { AgentPrefs, CallDirection, LiveCallState } from '../types';

const PREFS_KEY = 'clover_ccv_live_prefs_v1';
const LEGACY_KEY = 'clover_ccv_trainer_v1';

export const OFFICIAL_CLOVER_CALLBACK_PHONE = '1-888-778-1478';
export const OFFICIAL_CLOVER_REMINDER_PHONE = '';
export const LEGACY_CLOVER_CALLBACK_PHONE = '201-620-9983';
export const LEGACY_CLOVER_REMINDER_PHONE = '1-888-254-7488';
export const OFFICIAL_CLOVER_HOURS = 'Mon–Fri · 8:00 am – 6:00 pm ET';

export const DEFAULT_AGENT_PREFS: AgentPrefs = {
  agentName: '',
  lang: 'es',
  scriptLang: 'en',
  callDirection: 'outbound',
  mobileTextScale: 'compact',
  cloverCallbackPhone: OFFICIAL_CLOVER_CALLBACK_PHONE,
  phoneDeclineCallback: OFFICIAL_CLOVER_CALLBACK_PHONE,
  phoneConsentDeclined: OFFICIAL_CLOVER_CALLBACK_PHONE,
  phoneReschedule: OFFICIAL_CLOVER_CALLBACK_PHONE,
  phoneVoicemail: OFFICIAL_CLOVER_CALLBACK_PHONE,
  cloverReminderPhone: OFFICIAL_CLOVER_REMINDER_PHONE,
  cloverHours: OFFICIAL_CLOVER_HOURS,
  customScripts: {},
};

function generateMemberId(): string {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createInitialCallState(
  direction: CallDirection = 'outbound'
): LiveCallState {
  const startNodeId = direction === 'inbound' ? 'n1-inbound' : 'n1-entry';
  return {
    id: generateMemberId(),
    activeNodeId: startNodeId,
    trail: [startNodeId],
    inboundIntent: '',
    memberName: '',
    memberSinceYear: '',
    hasPriorCcv: false,
    priorCcvDate: '',
    authorizedRepName: '',
    authorizedRepRelation: '',
    thirdPartyVerbalConsent: false,
    verifiedPoints: [],
    visitType: '',
    preferredTimeOfDay: '',
    confirmedSlotChoice: '',
    slotOption1: '',
    slotOption2: '',
    slot1Meta: { dateIso: '', block: '', customTime: '' },
    slot2Meta: { dateIso: '', block: '', customTime: '' },
    confirmedMeta: { dateIso: '', block: '', customTime: '' },
    includeWeekends: false,
    confirmedDate: '',
    confirmedTime: '',
    linkMethod: '',
    confirmedContact: '',
    virtualPhone: '',
    virtualEmail: '',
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
    memberState: '',
    memberCpid: '',
    confirmedPhone: '',
    confirmedAddress: '',
    preferredTimeRequested: '',
    petsStatus: '',
    petsDetail: '',
    parkingAccessNotes: '',
    diabeticFlag: false,
    weaponsCheckedGA: false,
    b2bAsked: false,
    b2bOtherCpid: '',
    b2bSameProvider: false,
    b2bSameBlock: false,
    b2bSameDay: false,
    virtualTechCheck: '',
    qaLvhRewardUpdated: false,
    qaCarelinkPhoneAddrConfirmed: false,
    qaResultCodeSet: false,
    qaAwsDispositionSet: false,
    lvhRewardCheckedStart: false,
    contactPhoneConfirmed: false,
    contactEmailConfirmed: false,
    contactAddressConfirmed: false,
    virtualConnectionHelpMentioned: false,
    b2bCpidsNoted: false,
    kahunaScenarios: [],
    kahunaCompleted: false,
    kahunaEnrollmentEmailSent: false,
    grievanceFlagged: false,
    grievanceEmailSent: false,
  };
}

export function createHouseholdMemberState(source: LiveCallState): LiveCallState {
  const base = createInitialCallState();
  return {
    ...base,
    activeNodeId: 'n5-verify',
    trail: ['n5-verify'],
    visitType: source.visitType,
    preferredTimeOfDay: source.preferredTimeOfDay,
    confirmedSlotChoice: source.confirmedSlotChoice,
    confirmedContact: source.confirmedContact,
    virtualPhone: source.virtualPhone,
    virtualEmail: source.virtualEmail,
    linkMethod: source.linkMethod,
    includeWeekends: source.includeWeekends,
    confirmedDate: source.confirmedDate,
    confirmedTime: source.confirmedTime,
    confirmedMeta: { ...source.confirmedMeta },
    consentStatus: source.visitType === 'In-Home' ? 'N/A' : 'Pending',
    languageNeeds: source.languageNeeds,
    memberState: source.memberState,
    confirmedPhone: source.confirmedPhone,
    confirmedAddress: source.confirmedAddress,
    petsStatus: source.petsStatus,
    petsDetail: source.petsDetail,
    parkingAccessNotes: source.parkingAccessNotes,
    weaponsCheckedGA: source.weaponsCheckedGA,
    b2bAsked: true,
    b2bOtherCpid: source.memberCpid,
    b2bSameProvider: source.b2bSameProvider,
    b2bSameBlock: source.b2bSameBlock,
    b2bSameDay: source.b2bSameDay || Boolean(source.confirmedDate.trim()),
    contactPhoneConfirmed: source.contactPhoneConfirmed,
    contactEmailConfirmed: source.contactEmailConfirmed,
    contactAddressConfirmed: source.contactAddressConfirmed,
    virtualConnectionHelpMentioned: source.virtualConnectionHelpMentioned,
    b2bCpidsNoted: source.b2bCpidsNoted,
    kahunaScenarios: [...source.kahunaScenarios],
    kahunaCompleted: source.kahunaCompleted,
    kahunaEnrollmentEmailSent: source.kahunaEnrollmentEmailSent,
    grievanceFlagged: source.grievanceFlagged,
    grievanceEmailSent: source.grievanceEmailSent,
    additionalNotes: source.memberName.trim()
      ? `Scheduled on same call with ${source.memberName.trim()}`
      : 'Scheduled on same household call',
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
    const customScripts: Record<string, string> = {};
    if (parsed.customScripts && typeof parsed.customScripts === 'object') {
      for (const [k, v] of Object.entries(parsed.customScripts)) {
        if (typeof v === 'string' && v.trim().length > 0) {
          customScripts[k] = v;
        }
      }
    }

    const hasPerContextPhones =
      typeof parsed.phoneDeclineCallback === 'string' ||
      typeof parsed.phoneConsentDeclined === 'string' ||
      typeof parsed.phoneReschedule === 'string' ||
      typeof parsed.phoneVoicemail === 'string';

    const rawCallback =
      typeof parsed.cloverCallbackPhone === 'string'
        ? parsed.cloverCallbackPhone.trim()
        : '';
    const migratedCallback =
      !rawCallback ||
      (!hasPerContextPhones && rawCallback === LEGACY_CLOVER_CALLBACK_PHONE)
        ? OFFICIAL_CLOVER_CALLBACK_PHONE
        : rawCallback;

    const resolveContextPhone = (value: unknown): string => {
      if (typeof value === 'string' && value.trim()) {
        return value.trim();
      }
      return migratedCallback;
    };

    const rawReminder =
      typeof parsed.cloverReminderPhone === 'string'
        ? parsed.cloverReminderPhone.trim()
        : '';
    const migratedReminder =
      !hasPerContextPhones && rawReminder === LEGACY_CLOVER_REMINDER_PHONE
        ? OFFICIAL_CLOVER_REMINDER_PHONE
        : rawReminder;

    return {
      agentName: typeof parsed.agentName === 'string' ? parsed.agentName : '',
      lang: parsed.lang === 'en' ? 'en' : 'es',
      scriptLang: parsed.scriptLang === 'es' ? 'es' : 'en',
      callDirection: parsed.callDirection === 'inbound' ? 'inbound' : 'outbound',
      mobileTextScale: validScale,
      cloverCallbackPhone: migratedCallback,
      phoneDeclineCallback: resolveContextPhone(parsed.phoneDeclineCallback),
      phoneConsentDeclined: resolveContextPhone(parsed.phoneConsentDeclined),
      phoneReschedule: resolveContextPhone(parsed.phoneReschedule),
      phoneVoicemail: resolveContextPhone(parsed.phoneVoicemail),
      cloverReminderPhone: migratedReminder,
      cloverHours:
        typeof parsed.cloverHours === 'string' && parsed.cloverHours.trim()
          ? parsed.cloverHours
          : OFFICIAL_CLOVER_HOURS,
      customScripts,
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
