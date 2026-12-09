import { AgentPrefs, CloverPhoneContext, Lang, ScriptSegment } from '../types';
import { SPANISH_NODE_SEGMENTS } from '../data/spanishScripts';
import {
  LEGACY_CLOVER_CALLBACK_PHONE,
  LEGACY_CLOVER_REMINDER_PHONE,
  OFFICIAL_CLOVER_CALLBACK_PHONE,
} from './storage';

export type PhonePrefsSlice = Pick<
  AgentPrefs,
  | 'cloverCallbackPhone'
  | 'phoneDeclineCallback'
  | 'phoneConsentDeclined'
  | 'phoneReschedule'
  | 'phoneVoicemail'
  | 'cloverReminderPhone'
>;

const KNOWN_VAR_TOKENS = new Set([
  '<Preferred Name>',
  '<Agent Name>',
  '<Authorized Rep>',
  '<Year>',
  '<Month/Year>',
  '<Slot 1>',
  '<Slot 2>',
  '<Day of week, Date>',
  '<Time or Time Window>',
  '<Video / In-home / Video on Wheels / Virtual>',
  '<Confirmed Address / Phone / Email>',
]);

export function getNodePhoneContext(nodeId: string): CloverPhoneContext {
  switch (nodeId) {
    case 'n4-decline':
    case 'n4-concern':
      return 'decline';
    case 'n7-consent-denied':
    case 'n7-consent':
      return 'consent';
    case 'n8-close':
      return 'reschedule';
    case 'n-voicemail':
      return 'voicemail';
    default:
      return 'general';
  }
}

export function getPhoneForContext(
  prefs: PhonePrefsSlice,
  context: CloverPhoneContext = 'general'
): string {
  const fallback =
    prefs.cloverCallbackPhone?.trim() || OFFICIAL_CLOVER_CALLBACK_PHONE;

  switch (context) {
    case 'decline':
      return prefs.phoneDeclineCallback?.trim() || fallback;
    case 'consent':
      return prefs.phoneConsentDeclined?.trim() || fallback;
    case 'reschedule':
      return prefs.phoneReschedule?.trim() || fallback;
    case 'voicemail':
      return prefs.phoneVoicemail?.trim() || fallback;
    default:
      return fallback;
  }
}

export function getCustomScriptKey(nodeId: string, scriptLang: Lang): string {
  return `${nodeId}:${scriptLang}`;
}

export function getCustomScriptForLang(
  customScripts: Record<string, string>,
  nodeId: string,
  scriptLang: Lang
): string | undefined {
  const scoped = customScripts[getCustomScriptKey(nodeId, scriptLang)];
  if (scoped && scoped.trim().length > 0) return scoped;
  // Backward compatibility with existing un-suffixed EN edits
  if (scriptLang === 'en') {
    const legacy = customScripts[nodeId];
    if (legacy && legacy.trim().length > 0) return legacy;
  }
  return undefined;
}

export function getDefaultSegmentsForLang(
  nodeId: string,
  defaultEnSegments: ScriptSegment[],
  scriptLang: Lang
): ScriptSegment[] {
  if (scriptLang === 'es' && SPANISH_NODE_SEGMENTS[nodeId]) {
    return SPANISH_NODE_SEGMENTS[nodeId];
  }
  return defaultEnSegments;
}

export function applyCustomPhonesToText(
  text: string,
  prefs: PhonePrefsSlice,
  context: CloverPhoneContext = 'general'
): string {
  let out = text;
  const targetPhone = getPhoneForContext(prefs, context);
  const rem = prefs.cloverReminderPhone?.trim() || '';

  if (targetPhone !== OFFICIAL_CLOVER_CALLBACK_PHONE) {
    out = out.split(OFFICIAL_CLOVER_CALLBACK_PHONE).join(targetPhone);
  }
  if (out.includes(LEGACY_CLOVER_CALLBACK_PHONE)) {
    out = out.split(LEGACY_CLOVER_CALLBACK_PHONE).join(targetPhone);
  }

  if (rem) {
    if (out.includes(LEGACY_CLOVER_REMINDER_PHONE)) {
      out = out.split(LEGACY_CLOVER_REMINDER_PHONE).join(rem);
    }
    if (
      out.includes(
        'You will receive a reminder call the day before your appointment.'
      )
    ) {
      out = out
        .split(
          'You will receive a reminder call the day before your appointment.'
        )
        .join(
          `You will receive a reminder call the day before from ${rem}. You may want to save that number in your phone.`
        );
    }
    if (
      out.includes(
        'Recibirá una llamada recordatoria un día antes de su cita.'
      )
    ) {
      out = out
        .split(
          'Recibirá una llamada recordatoria un día antes de su cita.'
        )
        .join(
          `Recibirá una llamada recordatoria un día antes desde el ${rem}. Le recomendamos guardar ese número en su teléfono.`
        );
    }
    if (
      out.includes(
        'Recibirá una llamada de recordatorio el día anterior a su cita.'
      )
    ) {
      out = out
        .split(
          'Recibirá una llamada de recordatorio el día anterior a su cita.'
        )
        .join(
          `Recibirá una llamada recordatoria un día antes desde el ${rem}. Le recomendamos guardar ese número en su teléfono.`
        );
    }
  }

  return out;
}

export function serializeSegmentsToEditableText(
  segments: ScriptSegment[],
  prefs: PhonePrefsSlice,
  context: CloverPhoneContext = 'general'
): string {
  const combined = segments
    .map((seg) => {
      if (seg.kind === 'variable') {
        return seg.varKey ?? seg.text;
      }
      return seg.text;
    })
    .join('');

  return applyCustomPhonesToText(combined, prefs, context);
}

export function parseCustomScriptToSegments(
  rawText: string,
  prefs: PhonePrefsSlice,
  context: CloverPhoneContext = 'general'
): ScriptSegment[] {
  const withPhones = applyCustomPhonesToText(rawText, prefs, context);
  const tokenRegex = /(<[^>]+>|\[[^\]]+\])/g;
  const parts = withPhones.split(tokenRegex);
  const segments: ScriptSegment[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (KNOWN_VAR_TOKENS.has(part)) {
      segments.push({ kind: 'variable', text: part, varKey: part });
    } else if (part.startsWith('[') && part.endsWith(']')) {
      segments.push({ kind: 'branch', text: part });
    } else {
      segments.push({ kind: 'spoken', text: part });
    }
  }

  return segments.length > 0 ? segments : [{ kind: 'spoken', text: withPhones }];
}

export function resolveNodeSegments(
  nodeId: string,
  defaultEnSegments: ScriptSegment[],
  prefs: PhonePrefsSlice & Pick<AgentPrefs, 'customScripts' | 'scriptLang'>
): ScriptSegment[] {
  const context = getNodePhoneContext(nodeId);
  const custom = getCustomScriptForLang(
    prefs.customScripts,
    nodeId,
    prefs.scriptLang
  );
  if (custom) {
    return parseCustomScriptToSegments(custom, prefs, context);
  }

  const baseSegments = getDefaultSegmentsForLang(
    nodeId,
    defaultEnSegments,
    prefs.scriptLang
  );

  return baseSegments.map((seg) => {
    if (seg.kind === 'variable') return seg;
    return {
      ...seg,
      text: applyCustomPhonesToText(seg.text, prefs, context),
    };
  });
}
