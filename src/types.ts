export type Lang = 'es' | 'en';

export type ViewTab = 'map' | 'memorize' | 'simulator' | 'faqs';

export type SegmentKind =
  | 'spoken'
  | 'instruction'
  | 'branch'
  | 'jump'
  | 'variable'
  | 'note';

export interface ScriptSegment {
  kind: SegmentKind;
  text: string;
  targetSectionId?: string;
  varKey?: string;
  highlight?: boolean;
}

export interface ScriptBlock {
  id: string;
  titleEn: string;
  titleEs: string;
  isVerbatim?: boolean;
  isHighlightedReview?: boolean;
  reviewNoteEs?: string;
  reviewNoteEn?: string;
  segments: ScriptSegment[];
  memorizeText: string;
  keyTokens: string[];
  complianceRuleEs?: string;
  complianceRuleEn?: string;
}

export interface ScriptSection {
  id: string;
  stepLabelEn: string;
  stepLabelEs: string;
  titleEn: string;
  titleEs: string;
  summaryEs: string;
  summaryEn: string;
  pageNumber: number;
  nextSectionIds: string[];
  blocks: ScriptBlock[];
  acwChecklist?: string[];
}

export type FaqCategory = 'general' | 'visit-types' | 'rewards' | 'scheduling';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  instruction?: string;
  keyTokens: string[];
  coachingTipEs: string;
  coachingTipEn: string;
}

export interface MemberProfile {
  fullName: string;
  preferredName: string;
  dob: string;
  address: string;
  phone: string;
  cpidLast4: string;
  cpidFull: string;
  state: 'NJ' | 'GA' | 'PA' | 'TX';
  memberSince: string;
  recommendedVisitType: 'Virtual' | 'Video on Wheels' | 'In-home';
  priorCcvDate?: string;
  phiNotes: string;
  hasDevice: boolean;
  hasPet?: boolean;
  answeredByOther?: {
    name: string;
    relation: string;
  };
}

export interface SimulationScenario {
  id: string;
  titleEs: string;
  titleEn: string;
  subtitleEs: string;
  subtitleEn: string;
  difficulty: 'core' | 'intermediate' | 'advanced';
  isVoicemail?: boolean;
  voiceName: 'Kore' | 'Charon' | 'Fenrir' | 'Puck' | 'Zephyr';
  voiceStyle: string;
  openingLine: string;
  personaPrompt: string;
  focusSteps: string[];
  objectivesEs: string[];
  objectivesEn: string[];
  member: MemberProfile;
}

export interface CallMessage {
  id: string;
  sender: 'member' | 'agent' | 'system';
  text: string;
  timestamp: string;
  audioBase64?: string;
  coachNote?: string;
  complianceWarning?: string;
}

export interface ComplianceState {
  currentStep: number;
  recordingDisclosed: boolean;
  verificationPoints: string[];
  verificationComplete: boolean;
  visitTypeRecommended: boolean;
  verbatimConsentDone: boolean;
  teachBackDone: boolean;
  warnings: string[];
  callOutcome: 'in_progress' | 'scheduled' | 'callback' | 'declined' | 'voicemail_left' | 'ended_unverified';
}

export interface AcwFormState {
  verificationCompleted: 'Yes' | 'No';
  visitScheduled: 'Yes' | 'No';
  visitType: string;
  appointmentDateTime: string;
  contactConfirmed: string;
  consentObtained: 'Yes' | 'No' | 'N/A';
  languageAccessibility: string;
  caregiverRequested: string;
  memberConcernOrGoal: string;
  medicinesReadyProvided: boolean;
  reminderProcessExplained: boolean;
  callbackScheduled: string;
  declineReason: string;
  doNotCallRequest: boolean;
  additionalNeedDisposition: string;
}

export interface RubricCriterion {
  name: string;
  score: number;
  maxScore: number;
  status: 'pass' | 'partial' | 'miss';
  feedback: string;
}

export interface CallEvaluation {
  overallScore: number;
  readinessLabel: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  complianceViolations: string[];
  criteria: RubricCriterion[];
}

export interface CallHistoryEntry {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  dateIso: string;
  overallScore: number;
  outcome: string;
}

export interface StudyProgress {
  agentName: string;
  lang: Lang;
  masteredBlockIds: string[];
  masteredFaqIds: string[];
  callHistory: CallHistoryEntry[];
}

export type CallOutcome =
  | 'in_progress'
  | 'scheduled'
  | 'callback'
  | 'declined'
  | 'voicemail_left'
  | 'ended_unverified'
  | 'not_available';

export type VisitTypeOption =
  | ''
  | 'Virtual (Video)'
  | 'Virtual (iPad Delivery - NJ/GA)'
  | 'Video on Wheels'
  | 'In-Home';

export type ConsentStatus = 'Pending' | 'Yes' | 'No' | 'N/A';

export type LinkMethod = '' | 'Text' | 'Email';

export type TimeBlockId = '' | 'morning' | 'afternoon' | 'evening' | 'custom';

export type PreferredTimeOfDay = '' | 'morning' | 'afternoon' | 'evening' | 'any';

export type ConfirmedSlotChoice = '' | 'slot1' | 'slot2' | 'custom';

export interface SlotSelectionMeta {
  dateIso: string;
  block: TimeBlockId;
  customTime: string;
}

export type MobileTextScale = 'compact' | 'normal' | 'large';

export type MobileModule = 'script' | 'flow' | 'verify' | 'faqs' | 'crm';

export type CloverPhoneContext =
  | 'decline'
  | 'consent'
  | 'reschedule'
  | 'voicemail'
  | 'general';

export type CallDirection = 'outbound' | 'inbound';

export type InboundIntent =
  | ''
  | 'cancel'
  | 'reschedule'
  | 'confirm'
  | 'temp_address'
  | 'missed_visit'
  | 'rewards_benefits';

export type MemberStateCode = '' | 'NJ' | 'GA' | 'TX' | 'SC' | 'PA' | 'OTHER';

export type PetsStatus = '' | 'none' | 'secured';

export type VirtualTechCheckStatus =
  | ''
  | 'passed'
  | 'failed_reschedule'
  | 'callback';

export type KahunaScenarioId =
  | 'appointment'
  | 'account_contact'
  | 'account_diabetic'
  | 'account_link'
  | 'account_aor'
  | 'account_other'
  | 'misrouted'
  | 'downtime'
  | 'cancellation';

export interface AgentPrefs {
  agentName: string;
  lang: Lang;
  scriptLang: Lang;
  callDirection: CallDirection;
  mobileTextScale: MobileTextScale;
  cloverCallbackPhone: string;
  phoneDeclineCallback: string;
  phoneConsentDeclined: string;
  phoneReschedule: string;
  phoneVoicemail: string;
  cloverReminderPhone: string;
  cloverHours: string;
  customScripts: Record<string, string>;
}

export interface LiveCallState {
  id: string;
  activeNodeId: string;
  trail: string[];
  inboundIntent: InboundIntent;
  memberName: string;
  memberSinceYear: string;
  hasPriorCcv?: boolean;
  priorCcvDate: string;
  authorizedRepName: string;
  authorizedRepRelation: string;
  thirdPartyVerbalConsent: boolean;
  verifiedPoints: string[];
  visitType: VisitTypeOption;
  preferredTimeOfDay: PreferredTimeOfDay;
  confirmedSlotChoice: ConfirmedSlotChoice;
  slotOption1: string;
  slotOption2: string;
  slot1Meta: SlotSelectionMeta;
  slot2Meta: SlotSelectionMeta;
  confirmedMeta: SlotSelectionMeta;
  includeWeekends: boolean;
  confirmedDate: string;
  confirmedTime: string;
  linkMethod: LinkMethod;
  confirmedContact: string;
  virtualPhone: string;
  virtualEmail: string;
  consentStatus: ConsentStatus;
  callbackTime: string;
  declineReason: string;
  doNotCall: boolean;
  languageNeeds: string;
  caregiverNotes: string;
  memberConcern: string;
  medicinesReadyProvided: boolean;
  reminderExplained: boolean;
  teachBackConfirmed: boolean;
  additionalNotes: string;
  outcome: CallOutcome;
  // QA 100/100 Shield per-call fields (in-memory only, reset on New Call)
  memberState: MemberStateCode;
  memberCpid: string;
  confirmedPhone: string;
  confirmedAddress: string;
  preferredTimeRequested: string;
  petsStatus: PetsStatus;
  petsDetail: string;
  parkingAccessNotes: string;
  diabeticFlag: boolean;
  weaponsCheckedGA: boolean;
  b2bAsked: boolean;
  b2bOtherCpid: string;
  b2bSameProvider: boolean;
  b2bSameBlock: boolean;
  b2bSameDay: boolean;
  virtualTechCheck: VirtualTechCheckStatus;
  qaLvhRewardUpdated: boolean;
  qaCarelinkPhoneAddrConfirmed: boolean;
  qaResultCodeSet: boolean;
  qaAwsDispositionSet: boolean;
  // 1-Tap Contact & Link Confirmation Checklists (no keyboard typing needed on phone)
  lvhRewardCheckedStart: boolean;
  contactPhoneConfirmed: boolean;
  contactEmailConfirmed: boolean;
  contactAddressConfirmed: boolean;
  virtualConnectionHelpMentioned: boolean;
  b2bCpidsNoted: boolean;
  // Post-call Compliance Reports (Big Kahuna Form 2.0 & Grievances)
  kahunaScenarios: KahunaScenarioId[];
  kahunaCompleted: boolean;
  kahunaEnrollmentEmailSent: boolean;
  grievanceFlagged: boolean;
  grievanceEmailSent: boolean;
}

