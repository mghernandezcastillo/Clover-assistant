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

export function buildCrmSummary(
  call: LiveCallState,
  agentName: string,
  reminderPhone = ''
): string {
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
    const vPhone = call.virtualPhone.trim();
    const vEmail = call.virtualEmail.trim();

    if (call.visitType === 'Virtual (Video)' && (vPhone || vEmail)) {
      const primary =
        call.linkMethod === 'Text'
          ? vPhone || contact
          : call.linkMethod === 'Email'
            ? vEmail || contact
            : contact || vPhone || vEmail;
      const secondary =
        call.linkMethod === 'Text'
          ? vEmail && vEmail !== primary
            ? `Email: ${vEmail}`
            : ''
          : call.linkMethod === 'Email'
            ? vPhone && vPhone !== primary
              ? `Phone: ${vPhone}`
              : ''
            : vPhone && vEmail && vPhone !== vEmail
              ? primary === vPhone
                ? `Email: ${vEmail}`
                : `Phone: ${vPhone}`
              : '';

      const primaryPart =
        primary && call.linkMethod
          ? `${primary} (Link via ${call.linkMethod})`
          : primary || `Link via ${call.linkMethod}`;
      return secondary ? `${primaryPart} · ${secondary}` : primaryPart;
    }

    if (contact && call.linkMethod) return `${contact} (Link via ${call.linkMethod})`;
    if (contact) return contact;

    const confirmedParts: string[] = [];
    if (call.linkMethod) {
      confirmedParts.push(`Link via ${call.linkMethod}`);
    }
    if (call.contactAddressConfirmed) {
      confirmedParts.push('Address confirmed');
    }
    if (call.contactEmailConfirmed) {
      confirmedParts.push('Email confirmed');
    }
    if (call.contactPhoneConfirmed) {
      confirmedParts.push('Phone confirmed');
    }
    if (confirmedParts.length > 0) {
      return confirmedParts.join(' · ');
    }
    if (call.qaCarelinkPhoneAddrConfirmed) {
      return 'Confirmed in Carelink';
    }
    return 'N/A';
  })();

  const consentLine = (() => {
    if (call.visitType === 'In-Home') return 'N/A (In-Home)';
    if (call.consentStatus === 'Pending') {
      return scheduled ? 'Not marked' : 'N/A';
    }
    return call.consentStatus;
  })();

  const hasThirdParty =
    call.thirdPartyVerbalConsent ||
    Boolean(call.authorizedRepName.trim()) ||
    Boolean(call.authorizedRepRelation.trim());

  const thirdPartyLine = (() => {
    if (!hasThirdParty) return null;
    const whoParts = [
      call.authorizedRepName.trim(),
      call.authorizedRepRelation.trim() ? `(${call.authorizedRepRelation.trim()})` : '',
    ].filter(Boolean);
    const who = whoParts.length > 0 ? whoParts.join(' ') : 'Authorized representative';
    const consentStatus = call.thirdPartyVerbalConsent
      ? 'Verbal consent obtained from member'
      : 'Verbal consent NOT marked';
    return `Third-party caller: ${who} — ${consentStatus}`;
  })();

  const caregiverCombined = (() => {
    const base = call.caregiverNotes.trim();
    if (base) return base;
    if (hasThirdParty) {
      const who = [
        call.authorizedRepName.trim(),
        call.authorizedRepRelation.trim() ? `(${call.authorizedRepRelation.trim()})` : '',
      ]
        .filter(Boolean)
        .join(' ');
      return who ? `Authorized on call: ${who}` : 'Authorized representative on call';
    }
    return 'None';
  })();

  const outcomeEn = getOutcomeLabel(call.outcome, 'en');
  const remPhone = reminderPhone.trim();
  const reminderLineLabel = remPhone
    ? `11. Reminder process (${remPhone}) & teach-back explained`
    : '11. Reminder process & teach-back explained';

  const lines: string[] = [
    'CLOVER CARE VISIT (CCV) — AFTER-CALL SUMMARY',
    agentName.trim() ? `Agent: ${agentName.trim()}` : null,
    call.memberName.trim() ? `Member: ${call.memberName.trim()}` : null,
    thirdPartyLine,
    `Disposition: ${outcomeEn}`,
    '---',
    `1. Verification completed: ${verificationLine}`,
    `2. Visit scheduled: ${scheduled ? 'Yes' : 'No'}`,
    `3. Visit type: ${call.visitType || 'N/A'}`,
    `4. Appointment date & time: ${appointmentLine}`,
    `5. Address / virtual contact confirmed: ${contactLine}`,
    `6. Telehealth consent obtained: ${consentLine}`,
    `7. Language / accessibility needs: ${call.languageNeeds.trim() || 'None reported'}`,
    `8. Caregiver involvement requested: ${caregiverCombined}`,
    `9. Member concern or goal: ${call.memberConcern.trim() || 'None noted'}`,
    `10. Medicines-ready instruction provided: ${call.medicinesReadyProvided ? 'Yes' : 'No'}`,
    `${reminderLineLabel}: ${
      call.reminderExplained || call.teachBackConfirmed ? 'Yes' : 'No'
    }`,
    `12. Callback scheduled: ${call.callbackTime.trim() || 'No'}`,
    `13. Decline reason: ${call.declineReason.trim() || 'N/A'}`,
    `14. Do-not-call request: ${call.doNotCall ? 'YES — LOG DNC' : 'No'}`,
    `15. Additional member need / notes: ${call.additionalNotes.trim() || 'None'}`,
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

export function buildHouseholdCrmSummary(
  members: LiveCallState[],
  agentName: string,
  reminderPhone = ''
): string {
  if (members.length <= 1) {
    return buildCrmSummary(members[0], agentName, reminderPhone);
  }

  return members
    .map((member, idx) => {
      const label = member.memberName.trim()
        ? `MEMBER ${idx + 1} OF ${members.length}: ${member.memberName.trim().toUpperCase()}`
        : `MEMBER ${idx + 1} OF ${members.length}`;
      const divider = '========================================';
      return `${divider}\n${label}\n${divider}\n${buildCrmSummary(
        member,
        agentName,
        reminderPhone
      )}`;
    })
    .join('\n\n');
}

export function buildNpNotesTemplate(
  call: LiveCallState,
  members: LiveCallState[] = [call],
  activeMemberIndex = 0
): string {
  const isVirtual =
    call.visitType === 'Virtual (Video)' ||
    call.visitType === 'Virtual (iPad Delivery - NJ/GA)';
  const isInPerson =
    call.visitType === 'In-Home' || call.visitType === 'Video on Wheels';

  const phoneVal =
    call.confirmedPhone.trim() ||
    call.virtualPhone.trim() ||
    (isVirtual && call.linkMethod === 'Text' ? call.confirmedContact.trim() : '') ||
    (call.contactPhoneConfirmed || call.qaCarelinkPhoneAddrConfirmed
      ? 'Confirmed'
      : '[Confirm Phone]');

  const addressVal =
    call.confirmedAddress.trim() ||
    (isInPerson ? call.confirmedContact.trim() : '') ||
    (call.contactAddressConfirmed || call.qaCarelinkPhoneAddrConfirmed
      ? 'Confirmed'
      : '[Confirm Address]');

  const petsVal = (() => {
    const detail = call.petsDetail.trim();
    if (isVirtual && !call.petsStatus && !detail) return 'N/A';
    if (call.petsStatus === 'none') return detail ? `No pets (${detail})` : 'No pets';
    if (call.petsStatus === 'secured') {
      return detail ? `Pets secured (${detail})` : 'Yes - pets will be secured';
    }
    return detail || (isVirtual ? 'N/A' : 'Reminded');
  })();

  const medsVal = call.medicinesReadyProvided
    ? 'Yes - meds list/bottles ready'
    : 'Reminded';

  const parkingVal = (() => {
    const note = call.parkingAccessNotes.trim();
    if (note) return note;
    return isVirtual ? 'N/A' : 'Confirmed / No issues';
  })();

  const virtualVal = (() => {
    if (call.visitType === 'In-Home') return 'N/A';
    const parts: string[] = [];
    if (call.linkMethod) {
      parts.push(`Link via ${call.linkMethod}`);
    }
    if (call.virtualTechCheck === 'passed') {
      parts.push('Tech check passed');
    } else if (call.virtualTechCheck === 'failed_reschedule') {
      parts.push('Tech check failed - rescheduled In-Home');
    } else if (call.virtualTechCheck === 'callback') {
      parts.push('Tech check callback scheduled');
    }
    if (call.consentStatus === 'Yes') {
      parts.push('Consent obtained');
    }
    return parts.length > 0 ? parts.join(', ') : isVirtual ? 'Reminded' : 'N/A';
  })();

  const extraParts: string[] = [];
  if (call.diabeticFlag) {
    extraParts.push('Diabetic');
  }
  if (call.parkingAccessNotes.trim()) {
    extraParts.push(`House Access: ${call.parkingAccessNotes.trim()}`);
  }
  if (call.preferredTimeRequested.trim()) {
    extraParts.push(
      `Preferred time requested: ${call.preferredTimeRequested.trim()} (advised not guaranteed)`
    );
  }
  if (call.memberState === 'GA' && call.weaponsCheckedGA) {
    extraParts.push('GA weapons check completed');
  }
  if (call.memberState === 'TX' || call.memberState === 'SC' || call.memberState === 'PA') {
    const vendorName = isVirtual
      ? 'HealthTap'
      : isInPerson
        ? 'Matrix'
        : 'Matrix/HealthTap';
    extraParts.push(`State: ${call.memberState} (${vendorName} Vendor)`);
  }
  if (call.languageNeeds.trim()) {
    extraParts.push(`Language/Access: ${call.languageNeeds.trim()}`);
  }
  if (call.caregiverNotes.trim()) {
    extraParts.push(`Caregiver: ${call.caregiverNotes.trim()}`);
  }
  if (call.memberConcern.trim()) {
    extraParts.push(`Goal/Concern: ${call.memberConcern.trim()}`);
  }
  if (call.additionalNotes.trim()) {
    extraParts.push(call.additionalNotes.trim());
  }

  const additionalVal = extraParts.length > 0 ? extraParts.join('; ') : 'None';

  const isB2b =
    members.length > 1 ||
    call.b2bAsked ||
    Boolean(call.b2bOtherCpid.trim());

  let b2bPrefix = '';
  if (isB2b) {
    const primaryCpid = call.memberCpid.trim() || 'CPID';
    const otherMember = members.find((_, idx) => idx !== activeMemberIndex);
    const otherCpid =
      call.b2bOtherCpid.trim() ||
      otherMember?.memberCpid.trim() ||
      'CPID';
    b2bPrefix = `B2B ${primaryCpid} & ${otherCpid} // `;
  }

  return `${b2bPrefix}Phone Number: ${phoneVal} // Address: ${addressVal} // Pets Reminder: ${petsVal} // Meds Reminder: ${medsVal} // Parking: ${parkingVal} // Virtual Reminder: ${virtualVal} // Additional Notes: ${additionalVal}`;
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
