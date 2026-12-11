import { KahunaScenarioId, LiveCallState } from '../types';

export type ComplianceReportTab = 'kahuna' | 'grievance';

export interface KahunaScenarioGuide {
  id: KahunaScenarioId;
  number: number;
  shortLabelEs: string;
  shortLabelEn: string;
  situationEs: string;
  situationEn: string;
  formOption: string;
  formSectionEs: string;
  formSectionEn: string;
  mandatoryActionEs: string;
  mandatoryActionEn: string;
  fieldsEs: string[];
  fieldsEn: string[];
  requiresEnrollmentEmail?: boolean;
}

export const ENROLLMENT_EMAIL_TO = 'enrollment.mailbox@cloverhealth.com';
export const ENROLLMENT_EMAIL_SUBJECT =
  'Enrollment Escalation from Clinical Outreach team (secure)';
export const ENROLLMENT_EMAIL_TEMPLATE = `CPID:
New Permanent Address:
New Mailing Address:
New Phone Number:
New DOB:
Deceased date:
Notified by:`;

export const GRIEVANCE_EMAIL_SUBJECT = 'Grievance [MM/DD/YYYY](SECURE)';
export const GRIEVANCE_EMAIL_TEMPLATE = `Subject: Grievance [MM/DD/YYYY](SECURE)

Hello Team,

I hope this email finds you well, please help with the following situation:

Who is the caller:
Member ID number:
Date of birth:
Source (phone, fax, email, etc.): phone
Date/Time of Call: [MM/DD/YYYY, HH:MM AM/PM]
What did the caller complain about (Full Description)?

Grievance Description Detail:
Who is the caller upset with?
What is the caller upset with?
When did the issue occur?
Where did the issue occur? By phone call
Why is the member upset?`;

export const KAHUNA_SCENARIOS: KahunaScenarioGuide[] = [
  {
    id: 'appointment',
    number: 1,
    shortLabelEs: 'Cita agendada',
    shortLabelEn: 'Scheduled Appt',
    situationEs: 'Cita programada (siempre)',
    situationEn: 'Appointment scheduled (always)',
    formOption: 'Appointment tracker 3.0',
    formSectionEs: 'Formulario 1: Appointment Tracker 3.0',
    formSectionEn: 'Form 1: Appointment Tracker 3.0',
    mandatoryActionEs:
      'Llenar después de cada cita agendada (CCV, WHV/RPP o Case Management).',
    mandatoryActionEn:
      'Complete after every scheduled appointment (CCV, WHV/RPP, or Case Management).',
    fieldsEs: [
      'Name * (lista desplegable con tu nombre)',
      'Date of the Appt * (mm/dd/yyyy) | CPID *',
      'Campaign *: CCV | WHV (RPP) | Case Management (request)',
      'Scheduling Tool *: Carelink | HealthTap (OH/TX/SC/PA/NJ) | Mockup/both | CAPPS (monthly appointments) | Other',
      'Confirmación de idioma / visita: responder Yes / No; si NO agendó In-Person, elegir motivo (sin disponibilidad en hogar, no se siente cómodo, u Other).',
    ],
    fieldsEn: [
      'Name * (dropdown with your name)',
      'Date of the Appt * (mm/dd/yyyy) | CPID *',
      'Campaign *: CCV | WHV (RPP) | Case Management (request)',
      'Scheduling Tool *: Carelink | HealthTap (OH/TX/SC/PA/NJ) | Mockup/both | CAPPS (monthly appointments) | Other',
      'Language / visit confirmation: answer Yes / No; if NOT In-Person, select reason (no home visits available, uncomfortable with home visits, or Other).',
    ],
  },
  {
    id: 'account_contact',
    number: 2,
    shortLabelEs: 'Dir / Tel / DOB / Fallecido',
    shortLabelEn: 'Addr / Phone / DOB / Deceased',
    situationEs: 'Cambio de dirección, teléfono, DOB o fallecido',
    situationEn: 'Address, phone, DOB, or deceased update',
    formOption: 'Member Account updates',
    formSectionEs: 'Formulario 2: Member Account Updates (+ Correo Obligatorio)',
    formSectionEn: 'Form 2: Member Account Updates (+ Mandatory Email)',
    mandatoryActionEs:
      'Enviar correo seguro a enrollment.mailbox@cloverhealth.com con el asunto y plantilla oficial antes de continuar.',
    mandatoryActionEn:
      'Send secure email to enrollment.mailbox@cloverhealth.com using the exact subject and template.',
    fieldsEs: [
      'Enviar correo obligatorio a enrollment.mailbox@cloverhealth.com con asunto exacto (secure).',
      'Luego en Kahuna 2.0 elegir: What type of account update? * → Other account updates (Name, DOB, etc.) según corresponda.',
    ],
    fieldsEn: [
      'Send mandatory email to enrollment.mailbox@cloverhealth.com with the exact (secure) subject.',
      'Then in Kahuna 2.0 choose: What type of account update? * → Other account updates (Name, DOB, etc.) as applicable.',
    ],
    requiresEnrollmentEmail: true,
  },
  {
    id: 'account_diabetic',
    number: 3,
    shortLabelEs: 'Estatus diabético',
    shortLabelEn: 'Diabetic Status',
    situationEs: 'Cambio de estatus diabético',
    situationEn: 'Diabetic status change',
    formOption: 'Member Account updates',
    formSectionEs: 'Formulario 2: Member Account Updates',
    formSectionEn: 'Form 2: Member Account Updates',
    mandatoryActionEs:
      'Seleccionar: Diabetic tag update OR Link two accounts.',
    mandatoryActionEn:
      'Select: Diabetic tag update OR Link two accounts.',
    fieldsEs: [
      'Opción en Kahuna 2.0: Member Account updates',
      'What type of account update? * → Diabetic tag update OR Link two accounts',
    ],
    fieldsEn: [
      'Kahuna 2.0 Option: Member Account updates',
      'What type of account update? * → Diabetic tag update OR Link two accounts',
    ],
  },
  {
    id: 'account_link',
    number: 4,
    shortLabelEs: 'Vincular cuentas',
    shortLabelEn: 'Link Accounts',
    situationEs: 'Vincular cuentas (esposos, hogar)',
    situationEn: 'Link two accounts (spouses / household)',
    formOption: 'Member Account updates',
    formSectionEs: 'Formulario 2: Member Account Updates',
    formSectionEn: 'Form 2: Member Account Updates',
    mandatoryActionEs:
      'Seleccionar: Diabetic tag update OR Link two accounts.',
    mandatoryActionEn:
      'Select: Diabetic tag update OR Link two accounts.',
    fieldsEs: [
      'Opción en Kahuna 2.0: Member Account updates',
      'What type of account update? * → Diabetic tag update OR Link two accounts',
    ],
    fieldsEn: [
      'Kahuna 2.0 Option: Member Account updates',
      'What type of account update? * → Diabetic tag update OR Link two accounts',
    ],
  },
  {
    id: 'account_aor',
    number: 5,
    shortLabelEs: 'AOR (Representante)',
    shortLabelEn: 'AOR Updates',
    situationEs: 'AOR Updates (persona autorizada / representante)',
    situationEn: 'AOR Updates (authorized representative)',
    formOption: 'Member Account updates',
    formSectionEs: 'Formulario 2: Member Account Updates — AOR',
    formSectionEn: 'Form 2: Member Account Updates — AOR',
    mandatoryActionEs:
      'Seleccionar AOR updates y llamar a Member Services (MS) antes del fin del día (by the end of day) para personas autorizadas.',
    mandatoryActionEn:
      'Select AOR updates and call Member Services (MS) by the end of day for authorized persons.',
    fieldsEs: [
      'What type of account update? * → AOR updates',
      'Recordatorio obligatorio: llamar a Member Services antes de terminar el día.',
    ],
    fieldsEn: [
      'What type of account update? * → AOR updates',
      'Mandatory action: call Member Services before the end of the day.',
    ],
  },
  {
    id: 'account_other',
    number: 6,
    shortLabelEs: 'Nombre / DOB',
    shortLabelEn: 'Name / DOB Fix',
    situationEs: 'Correcciones de nombre / DOB',
    situationEn: 'Name / DOB corrections',
    formOption: 'Member Account updates',
    formSectionEs: 'Formulario 2: Member Account Updates — Otros',
    formSectionEn: 'Form 2: Member Account Updates — Other',
    mandatoryActionEs:
      'Seleccionar: Other account updates (Name, DOB, etc.).',
    mandatoryActionEn:
      'Select: Other account updates (Name, DOB, etc.).',
    fieldsEs: [
      'What type of account update? * → Other account updates (Name, DOB, etc.)',
    ],
    fieldsEn: [
      'What type of account update? * → Other account updates (Name, DOB, etc.)',
    ],
  },
  {
    id: 'misrouted',
    number: 7,
    shortLabelEs: 'Mal transferida',
    shortLabelEn: 'Misrouted Call',
    situationEs: 'Llamada mal transferida / solicitud incorrecta',
    situationEn: 'Misrouted call / incorrect transfer',
    formOption: 'Misrouted Calls/Incorrect Transfer',
    formSectionEs: 'Formulario 3: Incorrect Transfers / Misroutes',
    formSectionEn: 'Form 3: Incorrect Transfers / Misroutes',
    mandatoryActionEs:
      'Registrar departamento correcto, CPID, si fue cold transfer, nombre del rep (o N/A) y motivo real.',
    mandatoryActionEn:
      'Log correct department, CPID, cold transfer status, rep name (or N/A), and actual reason.',
    fieldsEs: [
      'Department it should have been transferred to *: In Home Care | Member services | Other',
      'CPID *',
      'Was it a cold transfer? *: Yes | No | Maybe',
      'Rep Name * (si no pudiste obtener el nombre, escribe N/A)',
      'What was the nature of the request? * (motivo real de la llamada)',
    ],
    fieldsEn: [
      'Department it should have been transferred to *: In Home Care | Member services | Other',
      'CPID *',
      'Was it a cold transfer? *: Yes | No | Maybe',
      'Rep Name * (if unavailable, enter N/A)',
      'What was the nature of the request? * (actual reason for the call)',
    ],
  },
  {
    id: 'downtime',
    number: 8,
    shortLabelEs: 'Falla técnica',
    shortLabelEn: 'Downtime',
    situationEs: 'Falla técnica (VPN, Okta, Zscaler, CareLink)',
    situationEn: 'Technical outage (VPN, Okta, Zscaler, CareLink)',
    formOption: 'Downtime tracker',
    formSectionEs: 'Formulario 4: Downtime Tracker',
    formSectionEn: 'Form 4: Downtime Tracker',
    mandatoryActionEs:
      'Reportar al Team Lead (TL) de inmediato si es falla de Clover; ingresar horarios en EST e incluir INC#.',
    mandatoryActionEn:
      'Report to Team Lead (TL) immediately for Clover issues; enter times in EST and include INC#.',
    fieldsEs: [
      'Oracle ID * | Name * (desplegable) | Team Leader * (desplegable)',
      'TTEC or Clover *: Clover/Clover | TTEC/Clover | Agent issue (not Clover/TTEC)',
      'If Clover technical issue, did you report this to TL immediately? *: Yes | No | N/A',
      'Date * (mm/dd/yyyy) | Start Time * (EST) | End Time * (EST)',
      'INC# *: número de incidente/ticket (Clover IT o TTEC IT)',
      'Description of technical issue *: detalle claro de la falla',
    ],
    fieldsEn: [
      'Oracle ID * | Name * (dropdown) | Team Leader * (dropdown)',
      'TTEC or Clover *: Clover/Clover | TTEC/Clover | Agent issue (not Clover/TTEC)',
      'If Clover technical issue, did you report this to TL immediately? *: Yes | No | N/A',
      'Date * (mm/dd/yyyy) | Start Time * (EST) | End Time * (EST)',
      'INC# *: incident/ticket number (Clover IT or TTEC IT)',
      'Description of technical issue *: clear issue details',
    ],
  },
  {
    id: 'cancellation',
    number: 9,
    shortLabelEs: 'Cancelación',
    shortLabelEn: 'Cancellation',
    situationEs: 'Cancelación (reagendada o no)',
    situationEn: 'Cancellation (rescheduled or not)',
    formOption: 'Cancelation rescheduled',
    formSectionEs: 'Formulario 5: Cancelation Reschedule',
    formSectionEn: 'Form 5: Cancelation Reschedule',
    mandatoryActionEs:
      'Registrar CPID, si se reagendó en vivo, motivo si fue No (o #NA si fue Yes), aviso al NP y actualización en CareLink.',
    mandatoryActionEn:
      'Log CPID, whether rescheduled live, reason if No (or #NA if Yes), NP notified, and CareLink updated.',
    fieldsEs: [
      'CPID *',
      'Appointment Rescheduled *: Yes | No',
      'If no why? If yes enter #NA *: motivo si no reagendó, o #NA si sí reagendó',
      'NP Notified *: Yes | No',
      'Updated in Carelink? *: Yes | No',
    ],
    fieldsEn: [
      'CPID *',
      'Appointment Rescheduled *: Yes | No',
      'If no why? If yes enter #NA *: reason if not rescheduled, or #NA if rescheduled',
      'NP Notified *: Yes | No',
      'Updated in Carelink? *: Yes | No',
    ],
  },
];

export const GRIEVANCE_FIVE_QUESTIONS = [
  {
    en: 'Why is the caller upset?',
    es: '¿Por qué está molesto?',
  },
  {
    en: 'Who is the caller upset with?',
    es: '¿Con quién está molesto?',
  },
  {
    en: 'When did the issue occur?',
    es: '¿Cuándo ocurrió el problema?',
  },
  {
    en: 'Where did the issue occur? (e.g., By phone call)',
    es: '¿Dónde ocurrió el problema? (ej. By phone call)',
  },
  {
    en: 'What did you do to help?',
    es: '¿Qué hiciste para ayudar?',
  },
];

export const GRIEVANCE_TIMELINES = [
  {
    titleEs: 'Aceptación (Filing)',
    titleEn: 'Filing Window',
    windowEs: 'Hasta 60 días tras el incidente',
    windowEn: 'Up to 60 days after the incident',
    detailEs: 'Si pasa de 60 días, seguir proceso de desestimación.',
    detailEn: 'After 60 days, follow the dismissal process.',
  },
  {
    titleEs: 'Expedited Grievance',
    titleEn: 'Expedited Grievance',
    windowEs: '≤ 24 horas',
    windowEn: '≤ 24 hours',
    detailEs:
      'Rechazo de revisión acelerada o extensión de determinación/apelación. Si requiere respuesta escrita: aviso verbal ≤ 24h y escrita ≤ 3 días calendario.',
    detailEn:
      'Denial of expedited review or extension of determination/appeal. Written follow-up within 3 calendar days after ≤ 24h verbal notice.',
  },
  {
    titleEs: 'Standard Grievance',
    titleEn: 'Standard Grievance',
    windowEs: '≤ 30 días (+14 si aplica)',
    windowEn: '≤ 30 days (+14 if applicable)',
    detailEs:
      'Insatisfacción con Clover o proveedores/farmacias (Benefit Package, Access, Customer Service, Quality of Care, etc.).',
    detailEn:
      'Dissatisfaction with Clover or providers/pharmacies (Benefit Package, Access, Customer Service, Quality of Care, etc.).',
  },
];

export const GRIEVANCE_PRE_SEND_CHECKLIST = [
  {
    es: 'Verifica que el asunto mantenga la etiqueta (SECURE) y la fecha correcta del día.',
    en: 'Confirm the subject keeps the (SECURE) tag and today’s correct date.',
  },
  {
    es: 'Si llamó un representante no autorizado: anota Nombre completo (First & Last Name) y Dirección, y recuérdale enviar el formulario AOR desde Cloverhealth.com.',
    en: 'If an unauthorized representative called: record First & Last Name and Address, and remind them to submit the AOR form via Cloverhealth.com.',
  },
  {
    es: 'Documenta hechos objetivos, sin omitir el motivo de la insatisfacción ni lo que hiciste para ayudar.',
    en: 'Document objective facts, including the exact dissatisfaction and what you did to help.',
  },
];

export interface PendingComplianceItem {
  id: 'kahuna' | 'enrollment_email' | 'grievance';
  targetTab: ComplianceReportTab;
  titleEs: string;
  titleEn: string;
  detailEs: string;
  detailEn: string;
}

export interface CallComplianceSummary {
  hasScheduledMember: boolean;
  activeKahunaScenarios: KahunaScenarioId[];
  suggestedKahunaScenarios: KahunaScenarioId[];
  requiresKahuna: boolean;
  kahunaCompleted: boolean;
  requiresEnrollmentEmail: boolean;
  enrollmentEmailSent: boolean;
  grievanceFlagged: boolean;
  grievanceEmailSent: boolean;
  pendingItems: PendingComplianceItem[];
  pendingCount: number;
}

export function getCallComplianceSummary(
  members: LiveCallState[]
): CallComplianceSummary {
  const hasScheduledMember = members.some((m) => m.outcome === 'scheduled');
  const scenarioSet = new Set<KahunaScenarioId>();
  if (hasScheduledMember) {
    scenarioSet.add('appointment');
  }
  for (const m of members) {
    for (const sc of m.kahunaScenarios ?? []) {
      scenarioSet.add(sc);
    }
  }
  const activeKahunaScenarios = Array.from(scenarioSet);
  const requiresKahuna = activeKahunaScenarios.length > 0;
  const kahunaCompleted = members.some((m) => m.kahunaCompleted);
  const requiresEnrollmentEmail = scenarioSet.has('account_contact');
  const enrollmentEmailSent = members.some((m) => m.kahunaEnrollmentEmailSent);
  const grievanceFlagged = members.some((m) => m.grievanceFlagged);
  const grievanceEmailSent = members.some((m) => m.grievanceEmailSent);

  const suggestedKahunaScenarios: KahunaScenarioId[] = [];
  const hasDiabeticFlag = members.some((m) => m.diabeticFlag);
  if (hasDiabeticFlag && !scenarioSet.has('account_diabetic')) {
    suggestedKahunaScenarios.push('account_diabetic');
  }
  const hasHouseholdB2b =
    members.length > 1 || members.some((m) => m.b2bAsked);
  if (hasHouseholdB2b && !scenarioSet.has('account_link')) {
    suggestedKahunaScenarios.push('account_link');
  }

  const pendingItems: PendingComplianceItem[] = [];

  if (requiresKahuna && !kahunaCompleted) {
    const labelsEs = activeKahunaScenarios
      .map(
        (id) =>
          KAHUNA_SCENARIOS.find((s) => s.id === id)?.shortLabelEs ?? id
      )
      .join(' · ');
    const labelsEn = activeKahunaScenarios
      .map(
        (id) =>
          KAHUNA_SCENARIOS.find((s) => s.id === id)?.shortLabelEn ?? id
      )
      .join(' · ');
    pendingItems.push({
      id: 'kahuna',
      targetTab: 'kahuna',
      titleEs: 'Llenar The Big Kahuna Form 2.0',
      titleEn: 'Complete The Big Kahuna Form 2.0',
      detailEs: labelsEs,
      detailEn: labelsEn,
    });
  }

  if (requiresEnrollmentEmail && !enrollmentEmailSent) {
    pendingItems.push({
      id: 'enrollment_email',
      targetTab: 'kahuna',
      titleEs: 'Enviar correo obligatorio a Enrollment',
      titleEn: 'Send mandatory Enrollment email',
      detailEs: ENROLLMENT_EMAIL_TO,
      detailEn: ENROLLMENT_EMAIL_TO,
    });
  }

  if (grievanceFlagged && !grievanceEmailSent) {
    pendingItems.push({
      id: 'grievance',
      targetTab: 'grievance',
      titleEs: 'Enviar correo oficial de Queja (Grievance)',
      titleEn: 'Send official Grievance email',
      detailEs: 'Plantilla con (SECURE) — ya NO se reporta en Salesforce',
      detailEn: '(SECURE) email template — no longer filed in Salesforce',
    });
  }

  return {
    hasScheduledMember,
    activeKahunaScenarios,
    suggestedKahunaScenarios,
    requiresKahuna,
    kahunaCompleted,
    requiresEnrollmentEmail,
    enrollmentEmailSent,
    grievanceFlagged,
    grievanceEmailSent,
    pendingItems,
    pendingCount: pendingItems.length,
  };
}
