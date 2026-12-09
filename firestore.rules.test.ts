/**
 * Phase 0 Security Test Specification for Clover CCV Live Firestore Rules.
 * Covers all 12 Dirty Dozen adversarial payloads against /users/{userId}
 * and /users/{userId}/customScripts/{scriptId}.
 *
 * Run against Firebase Emulator Suite (@firebase/rules-unit-testing) when testing locally.
 */
export interface DirtyDozenTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read on /users/alice',
    collectionPath: '/users/alice',
    operation: 'get',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user read by bob on /users/alice',
    collectionPath: '/users/alice',
    operation: 'get',
    auth: { uid: 'bob', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Blanket list query on /users collection',
    collectionPath: '/users',
    operation: 'list',
    auth: { uid: 'alice', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection (isAdmin: true) on UserSettings create',
    collectionPath: '/users/alice',
    operation: 'create',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      ownerId: 'alice',
      agentName: 'Alice',
      lang: 'es',
      scriptLang: 'en',
      mobileTextScale: 'compact',
      cloverCallbackPhone: '1-888-778-1478',
      phoneDeclineCallback: '1-888-778-1478',
      phoneConsentDeclined: '1-888-778-1478',
      phoneReschedule: '1-888-778-1478',
      phoneVoicemail: '1-888-778-1478',
      cloverReminderPhone: '',
      cloverHours: 'Mon–Fri · 8:00 am – 6:00 pm ET',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity spoofing (ownerId mismatch) on UserSettings create',
    collectionPath: '/users/alice',
    operation: 'create',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      ownerId: 'bob',
      agentName: 'Alice',
      lang: 'es',
      scriptLang: 'en',
      mobileTextScale: 'compact',
      cloverCallbackPhone: '1-888-778-1478',
      phoneDeclineCallback: '1-888-778-1478',
      phoneConsentDeclined: '1-888-778-1478',
      phoneReschedule: '1-888-778-1478',
      phoneVoicemail: '1-888-778-1478',
      cloverReminderPhone: '',
      cloverHours: 'Mon–Fri · 8:00 am – 6:00 pm ET',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unverified email user write attempt',
    collectionPath: '/users/alice',
    operation: 'create',
    auth: { uid: 'alice', email_verified: false },
    payload: { ownerId: 'alice', agentName: 'Alice' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client-forged createdAt timestamp on create',
    collectionPath: '/users/alice',
    operation: 'create',
    auth: { uid: 'alice', email_verified: true },
    payload: { ownerId: 'alice', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable ownerId/createdAt tampering on update',
    collectionPath: '/users/alice',
    operation: 'update',
    auth: { uid: 'alice', email_verified: true },
    payload: { ownerId: 'bob', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Value poisoning with oversized agentName (>80 chars) and invalid enum lang',
    collectionPath: '/users/alice',
    operation: 'update',
    auth: { uid: 'alice', email_verified: true },
    payload: { agentName: 'A'.repeat(500), lang: 'fr' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Path variable ID poisoning on customScripts document ID',
    collectionPath: '/users/alice/customScripts/bad:key$with!chars',
    operation: 'create',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      ownerId: 'alice',
      nodeId: 'n1-entry',
      scriptLang: 'en',
      text: 'Hello',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Orphaned subcollection write when parent /users/alice does not exist',
    collectionPath: '/users/alice/customScripts/n1-entry__en',
    operation: 'create',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      ownerId: 'alice',
      nodeId: 'n1-entry',
      scriptLang: 'en',
      text: 'Hello',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'CustomScript update attempting nodeId mutation and >8000 char text',
    collectionPath: '/users/alice/customScripts/n1-entry__en',
    operation: 'update',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      nodeId: 'n8-close',
      text: 'X'.repeat(9000),
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
];
