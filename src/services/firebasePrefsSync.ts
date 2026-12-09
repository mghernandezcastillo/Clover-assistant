import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { AgentPrefs, Lang, MobileTextScale } from '../types';
import { getCustomScriptKey } from '../utils/scriptCustomization';
import {
  DEFAULT_AGENT_PREFS,
  OFFICIAL_CLOVER_CALLBACK_PHONE,
  OFFICIAL_CLOVER_HOURS,
} from '../utils/storage';

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

export interface CloudSettingsFields {
  agentName: string;
  lang: Lang;
  scriptLang: Lang;
  mobileTextScale: MobileTextScale;
  cloverCallbackPhone: string;
  phoneDeclineCallback: string;
  phoneConsentDeclined: string;
  phoneReschedule: string;
  phoneVoicemail: string;
  cloverReminderPhone: string;
  cloverHours: string;
}

export function sanitizeSettingsForCloud(prefs: AgentPrefs): CloudSettingsFields {
  const lang: Lang = prefs.lang === 'en' ? 'en' : 'es';
  const scriptLang: Lang = prefs.scriptLang === 'es' ? 'es' : 'en';
  const mobileTextScale: MobileTextScale =
    prefs.mobileTextScale === 'normal' || prefs.mobileTextScale === 'large'
      ? prefs.mobileTextScale
      : 'compact';

  const fallbackPhone = (prefs.cloverCallbackPhone || OFFICIAL_CLOVER_CALLBACK_PHONE)
    .trim()
    .slice(0, 40);

  return {
    agentName: (prefs.agentName ?? '').slice(0, 80),
    lang,
    scriptLang,
    mobileTextScale,
    cloverCallbackPhone: fallbackPhone || OFFICIAL_CLOVER_CALLBACK_PHONE,
    phoneDeclineCallback: (prefs.phoneDeclineCallback ?? fallbackPhone).slice(0, 40),
    phoneConsentDeclined: (prefs.phoneConsentDeclined ?? fallbackPhone).slice(0, 40),
    phoneReschedule: (prefs.phoneReschedule ?? fallbackPhone).slice(0, 40),
    phoneVoicemail: (prefs.phoneVoicemail ?? fallbackPhone).slice(0, 40),
    cloverReminderPhone: (prefs.cloverReminderPhone ?? '').slice(0, 40),
    cloverHours: (prefs.cloverHours ?? OFFICIAL_CLOVER_HOURS).slice(0, 80),
  };
}

export function serializeCloudSettings(fields: CloudSettingsFields): string {
  return JSON.stringify([
    fields.agentName,
    fields.lang,
    fields.scriptLang,
    fields.mobileTextScale,
    fields.cloverCallbackPhone,
    fields.phoneDeclineCallback,
    fields.phoneConsentDeclined,
    fields.phoneReschedule,
    fields.phoneVoicemail,
    fields.cloverReminderPhone,
    fields.cloverHours,
  ]);
}

function parseCloudSettingsDoc(data: Record<string, unknown>): CloudSettingsFields {
  const base = DEFAULT_AGENT_PREFS;
  const fallbackPhone =
    typeof data.cloverCallbackPhone === 'string' && data.cloverCallbackPhone.trim()
      ? data.cloverCallbackPhone.slice(0, 40)
      : OFFICIAL_CLOVER_CALLBACK_PHONE;

  return {
    agentName: typeof data.agentName === 'string' ? data.agentName.slice(0, 80) : base.agentName,
    lang: data.lang === 'en' ? 'en' : 'es',
    scriptLang: data.scriptLang === 'es' ? 'es' : 'en',
    mobileTextScale:
      data.mobileTextScale === 'normal' || data.mobileTextScale === 'large'
        ? data.mobileTextScale
        : 'compact',
    cloverCallbackPhone: fallbackPhone,
    phoneDeclineCallback:
      typeof data.phoneDeclineCallback === 'string'
        ? data.phoneDeclineCallback.slice(0, 40)
        : fallbackPhone,
    phoneConsentDeclined:
      typeof data.phoneConsentDeclined === 'string'
        ? data.phoneConsentDeclined.slice(0, 40)
        : fallbackPhone,
    phoneReschedule:
      typeof data.phoneReschedule === 'string'
        ? data.phoneReschedule.slice(0, 40)
        : fallbackPhone,
    phoneVoicemail:
      typeof data.phoneVoicemail === 'string'
        ? data.phoneVoicemail.slice(0, 40)
        : fallbackPhone,
    cloverReminderPhone:
      typeof data.cloverReminderPhone === 'string'
        ? data.cloverReminderPhone.slice(0, 40)
        : '',
    cloverHours:
      typeof data.cloverHours === 'string' && data.cloverHours.trim()
        ? data.cloverHours.slice(0, 80)
        : OFFICIAL_CLOVER_HOURS,
  };
}

export function toFirestoreScriptId(nodeId: string, scriptLang: Lang): string {
  return `${nodeId}__${scriptLang}`;
}

function parseLocalCustomScriptKey(rawKey: string): { nodeId: string; scriptLang: Lang } | null {
  if (rawKey.endsWith(':en')) {
    const nodeId = rawKey.slice(0, -3);
    if (!ID_PATTERN.test(nodeId)) return null;
    return { nodeId, scriptLang: 'en' };
  }
  if (rawKey.endsWith(':es')) {
    const nodeId = rawKey.slice(0, -3);
    if (!ID_PATTERN.test(nodeId)) return null;
    return { nodeId, scriptLang: 'es' };
  }
  if (!ID_PATTERN.test(rawKey)) return null;
  return { nodeId: rawKey, scriptLang: 'en' };
}

export async function ensureUserSettingsDoc(
  uid: string,
  localPrefs: AgentPrefs
): Promise<{ created: boolean; initialSettings: CloudSettingsFields }> {
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (snap.exists()) {
    return {
      created: false,
      initialSettings: parseCloudSettingsDoc(snap.data() as Record<string, unknown>),
    };
  }

  const sanitized = sanitizeSettingsForCloud(localPrefs);
  try {
    await setDoc(userRef, {
      ownerId: uid,
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, userPath);
  }

  // Migrate any existing local customScripts only AFTER parent /users/{uid} exists (Master Gate)
  const localScripts = Object.entries(localPrefs.customScripts ?? {});
  if (localScripts.length > 0) {
    const batch = writeBatch(db);
    let writeCount = 0;

    for (const [rawKey, rawText] of localScripts) {
      const parsed = parseLocalCustomScriptKey(rawKey);
      const cleanText = typeof rawText === 'string' ? rawText.slice(0, 8000) : '';
      if (!parsed || !cleanText.trim()) continue;

      const scriptId = toFirestoreScriptId(parsed.nodeId, parsed.scriptLang);
      const scriptRef = doc(db, 'users', uid, 'customScripts', scriptId);
      batch.set(scriptRef, {
        ownerId: uid,
        nodeId: parsed.nodeId,
        scriptLang: parsed.scriptLang,
        text: cleanText,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      writeCount += 1;
      if (writeCount >= 100) break;
    }

    if (writeCount > 0) {
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/customScripts`);
      }
    }
  }

  return { created: true, initialSettings: sanitized };
}

export interface CloudSyncCallbacks {
  onSettingsSnapshot: (settings: CloudSettingsFields) => void;
  onCustomScriptsSnapshot: (scriptsMap: Record<string, string>) => void;
  onSyncReady: () => void;
  onSyncError: (error: unknown) => void;
}

export async function bootstrapAndSubscribeUserCloudData(
  uid: string,
  localPrefs: AgentPrefs,
  callbacks: CloudSyncCallbacks
): Promise<() => void> {
  await ensureUserSettingsDoc(uid, localPrefs);

  let settingsHydrated = false;
  let scriptsHydrated = false;
  const checkReady = () => {
    if (settingsHydrated && scriptsHydrated) {
      callbacks.onSyncReady();
    }
  };

  const userPath = `users/${uid}`;
  const unsubUser = onSnapshot(
    doc(db, 'users', uid),
    (snapshot) => {
      if (snapshot.exists()) {
        const parsed = parseCloudSettingsDoc(snapshot.data() as Record<string, unknown>);
        callbacks.onSettingsSnapshot(parsed);
      }
      settingsHydrated = true;
      checkReady();
    },
    (err) => {
      callbacks.onSyncError(err);
      handleFirestoreError(err, OperationType.GET, userPath);
    }
  );

  const scriptsPath = `users/${uid}/customScripts`;
  const scriptsQuery = query(
    collection(db, 'users', uid, 'customScripts'),
    where('ownerId', '==', uid),
    limit(100)
  );
  const unsubScripts = onSnapshot(
    scriptsQuery,
    (snapshot) => {
      const nextMap: Record<string, string> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const nodeId = typeof data.nodeId === 'string' ? data.nodeId : '';
        const scriptLang: Lang = data.scriptLang === 'es' ? 'es' : 'en';
        const text = typeof data.text === 'string' ? data.text : '';
        if (nodeId && text.trim()) {
          nextMap[getCustomScriptKey(nodeId, scriptLang)] = text;
        }
      });
      callbacks.onCustomScriptsSnapshot(nextMap);
      scriptsHydrated = true;
      checkReady();
    },
    (err) => {
      callbacks.onSyncError(err);
      handleFirestoreError(err, OperationType.LIST, scriptsPath);
    }
  );

  return () => {
    unsubUser();
    unsubScripts();
  };
}

export async function saveUserSettingsToCloud(
  uid: string,
  prefs: AgentPrefs
): Promise<CloudSettingsFields> {
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  const sanitized = sanitizeSettingsForCloud(prefs);

  try {
    await updateDoc(userRef, {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
    return sanitized;
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === 'not-found') {
      try {
        await setDoc(userRef, {
          ownerId: uid,
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return sanitized;
      } catch (createErr) {
        handleFirestoreError(createErr, OperationType.CREATE, userPath);
      }
    }
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function saveCustomScriptToCloud(
  uid: string,
  nodeId: string,
  scriptLang: Lang,
  text: string
): Promise<void> {
  if (!ID_PATTERN.test(nodeId)) return;
  const cleanText = text.slice(0, 8000);
  const scriptId = toFirestoreScriptId(nodeId, scriptLang);
  const scriptPath = `users/${uid}/customScripts/${scriptId}`;
  const scriptRef = doc(db, 'users', uid, 'customScripts', scriptId);

  if (!cleanText.trim()) {
    await deleteCustomScriptFromCloud(uid, nodeId, scriptLang);
    return;
  }

  let existingSnap;
  try {
    existingSnap = await getDoc(scriptRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, scriptPath);
  }

  if (existingSnap.exists()) {
    try {
      await updateDoc(scriptRef, {
        text: cleanText,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, scriptPath);
    }
  } else {
    try {
      await setDoc(scriptRef, {
        ownerId: uid,
        nodeId,
        scriptLang,
        text: cleanText,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, scriptPath);
    }
  }
}

export async function deleteCustomScriptFromCloud(
  uid: string,
  nodeId: string,
  scriptLang: Lang
): Promise<void> {
  if (!ID_PATTERN.test(nodeId)) return;
  const scriptId = toFirestoreScriptId(nodeId, scriptLang);
  const scriptPath = `users/${uid}/customScripts/${scriptId}`;
  const scriptRef = doc(db, 'users', uid, 'customScripts', scriptId);

  try {
    await deleteDoc(scriptRef);
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === 'not-found') return;
    handleFirestoreError(err, OperationType.DELETE, scriptPath);
  }
}

export async function resetAllCustomScriptsInCloud(uid: string): Promise<void> {
  const scriptsPath = `users/${uid}/customScripts`;
  const scriptsQuery = query(
    collection(db, 'users', uid, 'customScripts'),
    where('ownerId', '==', uid),
    limit(100)
  );

  let snapshot;
  try {
    snapshot = await getDocs(scriptsQuery);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, scriptsPath);
  }

  if (snapshot.empty) return;

  const batch = writeBatch(db);
  snapshot.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, scriptsPath);
  }
}
