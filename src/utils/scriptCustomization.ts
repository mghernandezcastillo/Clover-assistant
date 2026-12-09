import { AgentPrefs, Lang, ScriptSegment } from '../types';
import { SPANISH_NODE_SEGMENTS } from '../data/spanishScripts';
import {
  OFFICIAL_CLOVER_CALLBACK_PHONE,
  OFFICIAL_CLOVER_REMINDER_PHONE,
} from './storage';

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
  prefs: Pick<
    AgentPrefs,
    'cloverCallbackPhone' | 'cloverReminderPhone' | 'customScripts' | 'scriptLang'
  >
): ScriptSegment[] {
  const custom = getCustomScriptForLang(
    prefs.customScripts,
    nodeId,
    prefs.scriptLang
  );
  if (custom) {
    return parseCustomScriptToSegments(custom, prefs);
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
      text: applyCustomPhonesToText(seg.text, prefs),
    };
  });
}
