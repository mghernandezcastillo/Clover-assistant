import { CallDirection, LiveCallState } from '../types';

export type StepCheckId =
  | 'lvh-start'
  | 'third-party-consent'
  | 'hipaa-3pts'
  | 'address-confirmed'
  | 'contact-email'
  | 'contact-phone'
  | 'pets'
  | 'parking'
  | 'medicines-ready'
  | 'reminder-explained'
  | 'teach-back';

export interface MissingStepCheckItem {
  id: StepCheckId;
  labelEs: string;
  labelEn: string;
}

const STEP1_OUTBOUND_LVH_CHOICES = new Set([
  'c-member-answers',
  'c-other-answers',
]);

const STEP5_INBOUND_SCHEDULE_LVH_CHOICES = new Set([
  'c-s6-pick-virtual',
  'c-s6-pick-vow',
  'c-s6-pick-inhome',
]);

const STEP7_GUARDED_CHOICES = new Set([
  'c-s7v-consent',
  'c-s7d-consent',
  'c-s7w-consent',
  'c-s7ih-step8',
  'c-st-continue',
]);

export function getMissingStepChecks(
  nodeId: string,
  choiceId: string,
  call: LiveCallState,
  callDirection: CallDirection = 'outbound'
): MissingStepCheckItem[] {
  const missing: MissingStepCheckItem[] = [];

  // Step 1 Outbound: Pre-call LVH App $150 check (never blocks Voicemail, FAQ, or Inbound Step 1)
  if (
    nodeId === 'n1-entry' &&
    STEP1_OUTBOUND_LVH_CHOICES.has(choiceId)
  ) {
    if (!call.lvhRewardCheckedStart) {
      missing.push({
        id: 'lvh-start',
        labelEs: 'Revisar LVH App: ¿ya recibió los $150 antes?',
        labelEn: 'Check LVH App: already received $150 reward before?',
      });
    }
    return missing;
  }

  // Step 5 Verified Inbound: LVH App $150 check before scheduling a new visit
  if (
    nodeId === 'n5-verified' &&
    callDirection === 'inbound' &&
    STEP5_INBOUND_SCHEDULE_LVH_CHOICES.has(choiceId)
  ) {
    if (!call.lvhRewardCheckedStart) {
      missing.push({
        id: 'lvh-start',
        labelEs: 'Revisar LVH App: ¿ya recibió los $150 antes?',
        labelEn: 'Check LVH App: already received $150 reward before?',
      });
    }
    return missing;
  }

  // Step 1: Third-party verbal permission check
  if (nodeId === 'n1-third-party-consent' && choiceId === 'c-tp-continue') {
    if (!call.thirdPartyVerbalConsent) {
      missing.push({
        id: 'third-party-consent',
        labelEs: 'Permiso verbal del miembro obtenido (CRM)',
        labelEn: 'Member verbal permission obtained (CRM)',
      });
    }
    return missing;
  }

  // Step 5: 3 HIPAA points + Address confirmed checklist
  if (nodeId === 'n5-verify' && choiceId === 'c-s5-verified') {
    if (call.verifiedPoints.length < 3) {
      missing.push({
        id: 'hipaa-3pts',
        labelEs: `3 puntos mínimos de HIPAA (${call.verifiedPoints.length}/3)`,
        labelEn: `3 minimum HIPAA points (${call.verifiedPoints.length}/3)`,
      });
    }
    if (!call.contactAddressConfirmed) {
      missing.push({
        id: 'address-confirmed',
        labelEs: 'Dirección completa confirmada en el sistema',
        labelEn: 'Full address confirmed in computer system',
      });
    }
    return missing;
  }

  // Step 7: Contact confirmation + Home-arrival Pets & Parking QA checks
  if (
    (nodeId === 'n7-schedule-virtual' ||
      nodeId === 'n7-schedule-delivery' ||
      nodeId === 'n7-schedule-vow' ||
      nodeId === 'n7-schedule-inhome' ||
      nodeId === 'n7-slot-taken') &&
    STEP7_GUARDED_CHOICES.has(choiceId)
  ) {
    const isVirtual =
      nodeId === 'n7-schedule-virtual' ||
      (nodeId === 'n7-slot-taken' && call.visitType === 'Virtual (Video)');

    if (isVirtual && call.linkMethod === 'Email' && !call.contactEmailConfirmed) {
      missing.push({
        id: 'contact-email',
        labelEs: 'Correo electrónico confirmado en el sistema',
        labelEn: 'Email confirmed in computer system',
      });
    }

    if (!call.contactPhoneConfirmed) {
      missing.push({
        id: 'contact-phone',
        labelEs: 'Teléfono confirmado en el sistema',
        labelEn: 'Phone number confirmed in computer system',
      });
    }

    if (!isVirtual) {
      if (call.petsStatus === '') {
        missing.push({
          id: 'pets',
          labelEs: 'Mascotas (Seguridad de las enfermeras)',
          labelEn: 'Pets (Nurse safety)',
        });
      }
      if (!call.parkingAccessNotes.trim()) {
        missing.push({
          id: 'parking',
          labelEs: 'Estacionamiento y acceso al hogar',
          labelEn: 'Parking & home access',
        });
      }
    }
    return missing;
  }

  // Step 8 Recap: Medicines & questions check
  if (
    (nodeId === 'n8-recap-virtual' && choiceId === 'c-s8v-close') ||
    (nodeId === 'n8-recap-inhome' && choiceId === 'c-s8ih-close')
  ) {
    if (!call.medicinesReadyProvided) {
      missing.push({
        id: 'medicines-ready',
        labelEs: 'Medicinas y preguntas',
        labelEn: 'Medicines & questions',
      });
    }
    return missing;
  }

  // Step 8 Close: Day-before reminder + Teach-back checks
  if (nodeId === 'n8-close' && choiceId === 'c-s8-acw') {
    if (!call.reminderExplained) {
      missing.push({
        id: 'reminder-explained',
        labelEs: 'Recordatorio día anterior',
        labelEn: 'Day-before reminder',
      });
    }
    if (!call.teachBackConfirmed) {
      missing.push({
        id: 'teach-back',
        labelEs: 'Teach-back OK',
        labelEn: 'Teach-back OK',
      });
    }
    return missing;
  }

  return missing;
}
