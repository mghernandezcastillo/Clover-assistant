import { AgentPrefs, ScriptSegment } from '../types';
import {
  OFFICIAL_CLOVER_CALLBACK_PHONE,
  OFFICIAL_CLOVER_REMINDER_PHONE,
} from './storage';

const KNOWN_VAR_TOKENS = new Set([
  '<Preferred Name>',
  '<Agent Name>',
  '<Year>',
  '<Month/Year>',
  '<Slot 1>',
  '<Slot 2>',
  '<Day of week, Date>',
  '<Time or Time Window>',
  '<Video / In-home / Video on Wheels / Virtual>',
  '<Confirmed Address / Phone / Email>',
]);

export function applyCustomPhonesToText(
  text: string,
  prefs: Pick<AgentPrefs, 'cloverCallbackPhone' | 'cloverReminderPhone'>
): string {
  let out = text;
  const cb = prefs.cloverCallbackPhone.trim() || OFFICIAL_CLOVER_CALLBACK_PHONE;
  const rem = prefs.cloverReminderPhone.trim() || OFFICIAL_CLOVER_REMINDER_PHONE;

  if (cb !== OFFICIAL_CLOVER_CALLBACK_PHONE) {
    out = out.split(OFFICIAL_CLOVER_CALLBACK_PHONE).join(cb);
  }
  if (rem !== OFFICIAL_CLOVER_REMINDER_PHONE) {
    out = out.split(OFFICIAL_CLOVER_REMINDER_PHONE).join(rem);
  }
  return out;
}

export function serializeSegmentsToEditableText(
  segments: ScriptSegment[],
  prefs: Pick<AgentPrefs, 'cloverCallbackPhone' | 'cloverReminderPhone'>
): string {
  const combined = segments
    .map((seg) => {
      if (seg.kind === 'variable') {
        return seg.varKey ?? seg.text;
      }
      return seg.text;
    })
    .join('');

  return applyCustomPhonesToText(combined, prefs);
}

export function parseCustomScriptToSegments(
  rawText: string,
  prefs: Pick<AgentPrefs, 'cloverCallbackPhone' | 'cloverReminderPhone'>
): ScriptSegment[] {
  const withPhones = applyCustomPhonesToText(rawText, prefs);
  // Match known <Variable> placeholders or [Branch] markers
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
  defaultSegments: ScriptSegment[],
  prefs: Pick<
    AgentPrefs,
    'cloverCallbackPhone' | 'cloverReminderPhone' | 'customScripts'
  >
): ScriptSegment[] {
  const custom = prefs.customScripts[nodeId];
  if (custom && custom.trim().length > 0) {
    return parseCustomScriptToSegments(custom, prefs);
  }

  return defaultSegments.map((seg) => {
    if (seg.kind === 'variable') return seg;
    return {
      ...seg,
      text: applyCustomPhonesToText(seg.text, prefs),
    };
  });
}
