import { CallOutcome, LiveCallState } from '../types';

export const VERIFY_POINT_LABELS = [
  'Full Name',
  'DOB',
  'Address',
  'CPID (Last 4)',
  'Phone Number',
] as const;

export function getOutcomeLabel(outcome: CallOutcome, lang: 'es' | 'en'): string {
  switch (outcome) {
    case 'scheduled':
      return lang === 'es' ? 'Visita agendada' : 'Visit Scheduled';
    case 'callback':
      return lang === 'es' ? 'Callback solicitado' : 'Callback Requested';
    case 'declined':
      return lang === 'es' ? 'Declinada' : 'Declined';
    case 'voicemail_left':
      return lang === 'es' ? 'Buzón de voz dejado' : 'Voicemail Left';
    case 'ended_unverified':
      return lang === 'es' ? 'Cerrada sin verificar' : 'Ended — Unverified';
    case 'not_available':
      return lang === 'es' ? 'Miembro no disponible' : 'Member Not Available';
    default:
      return lang === 'es' ? 'En curso' : 'In Progress';
  }
}

export function buildCrmSummary(call: LiveCallState, agentName: string): string {
  const verifiedDone = call.verifiedPoints.length >= 3;
  const verificationLine = verifiedDone
    ? `Yes (${call.verifiedPoints.length}/3+: ${call.verifiedPoints.join(', ')})`
    : call.verifiedPoints.length > 0
      ? `No (${call.verifiedPoints.length}/3: ${call.verifiedPoints.join(', ')})`
      : 'No';

  const scheduled = call.outcome === 'scheduled';
  const dateTimeParts = [call.confirmedDate.trim(), call.confirmedTime.trim()].filter(Boolean);
  const appointmentLine =
    dateTimeParts.length > 0
      ? dateTimeParts.join(' · ')
      : scheduled
        ? 'Confirmed on call'
        : 'N/A';

  const contactLine = (() => {
    const contact = call.confirmedContact.trim();
    if (contact && call.linkMethod) return `${contact} (Link via ${call.linkMethod})`;
    if (contact) return contact;
    if (call.linkMethod) return `Link via ${call.linkMethod}`;
    return 'N/A';
  })();

  const consentLine = (() => {
    if (call.visitType === 'In-Home') return 'N/A (In-Home)';
    if (call.consentStatus === 'Pending') {
      return scheduled ? 'Not marked' : 'N/A';
    }
    return call.consentStatus;
  })();

  const outcomeEn = getOutcomeLabel(call.outcome, 'en');

  const lines: string[] = [
    'CLOVER CARE VISIT (CCV) — AFTER-CALL SUMMARY',
    agentName.trim() ? `Agent: ${agentName.trim()}` : null,
    call.memberName.trim() ? `Member: ${call.memberName.trim()}` : null,
    `Disposition: ${outcomeEn}`,
    '---',
    `1. Verification completed: ${verificationLine}`,
    `2. Visit scheduled: ${scheduled ? 'Yes' : 'No'}`,
    `3. Visit type: ${call.visitType || 'N/A'}`,
    `4. Appointment date & time: ${appointmentLine}`,
    `5. Address / virtual contact confirmed: ${contactLine}`,
    `6. Telehealth consent obtained: ${consentLine}`,
    `7. Language / accessibility needs: ${call.languageNeeds.trim() || 'None reported'}`,
    `8. Caregiver involvement requested: ${call.caregiverNotes.trim() || 'None'}`,
    `9. Member concern or goal: ${call.memberConcern.trim() || 'None noted'}`,
    `10. Medicines-ready instruction provided: ${call.medicinesReadyProvided ? 'Yes' : 'No'}`,
    `11. Reminder process (1-888-254-7488) & teach-back explained: ${
      call.reminderExplained || call.teachBackConfirmed ? 'Yes' : 'No'
    }`,
    `12. Callback scheduled: ${call.callbackTime.trim() || 'No'}`,
    `13. Decline reason: ${call.declineReason.trim() || 'N/A'}`,
    `14. Do-not-call request: ${call.doNotCall ? 'YES — LOG DNC' : 'No'}`,
    `15. Additional member need / notes: ${call.additionalNotes.trim() || 'None'}`,
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback (iframe compatibility)
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
