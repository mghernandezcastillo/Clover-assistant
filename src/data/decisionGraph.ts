import { InboundIntent, ScriptSegment } from '../types';

export interface InboundMockIntentMeta {
  id: Exclude<InboundIntent, ''>;
  targetNodeId: string;
  labelEs: string;
  labelEn: string;
  shortEs: string;
  shortEn: string;
  hintEs: string;
  hintEn: string;
  tone?: 'neutral' | 'caution';
}

export const INBOUND_MOCK_INTENTS: InboundMockIntentMeta[] = [
  {
    id: 'cancel',
    targetNodeId: 'n5-inb-cancel',
    labelEs: 'Cancelar cita',
    labelEn: 'Cancel Appt',
    shortEs: 'Cancelar cita',
    shortEn: 'Cancel Appt',
    hintEs: 'Sin costo + ofrecer reagendar',
    hintEn: 'No fee + offer reschedule',
    tone: 'neutral',
  },
  {
    id: 'reschedule',
    targetNodeId: 'n5-inb-reschedule',
    labelEs: 'Reprogramar horario',
    labelEn: 'Reschedule',
    shortEs: 'Reprogramar',
    shortEn: 'Reschedule',
    hintEs: 'Cambiar bloque, cuidador y parqueo',
    hintEn: 'Move block, caregiver & parking',
    tone: 'neutral',
  },
  {
    id: 'confirm',
    targetNodeId: 'n5-inb-confirm',
    labelEs: 'Confirmar cita',
    labelEn: 'Confirm Appt',
    shortEs: 'Confirmar cita',
    shortEn: 'Confirm Appt',
    hintEs: 'Bloque, llamada previa e ID Clover',
    hintEn: 'Block, pre-call & Clover ID',
    tone: 'neutral',
  },
  {
    id: 'temp_address',
    targetNodeId: 'n5-inb-temp-address',
    labelEs: 'Dirección temporal',
    labelEn: 'Temp Address',
    shortEs: 'Dir. temporal',
    shortEn: 'Temp Address',
    hintEs: 'Solo esta visita, no cambia correo',
    hintEn: 'One-time note, mail unchanged',
    tone: 'neutral',
  },
  {
    id: 'missed_visit',
    targetNodeId: 'n5-inb-missed-visit',
    labelEs: 'Cita perdida / Supervisor',
    labelEn: 'Missed / Supervisor',
    shortEs: 'No-Show / Sup.',
    shortEn: 'No-Show / Sup.',
    hintEs: 'Queja (Grievance) + protocolo',
    hintEn: 'Log Grievance + escalation',
    tone: 'caution',
  },
  {
    id: 'rewards_benefits',
    targetNodeId: 'n5-inb-rewards-benefits',
    labelEs: 'PCP / Bono / Beneficios',
    labelEn: 'PCP / Reward / Benefits',
    shortEs: 'PCP / Beneficios',
    shortEn: 'PCP / Benefits',
    hintEs: 'CA PCP, 90 días, dental o ayuda hogar',
    hintEn: 'CA PCP, 90d, dental or home aide',
    tone: 'neutral',
  },
];

export function getInboundIntentMeta(
  intent: InboundIntent | undefined
): InboundMockIntentMeta | undefined {
  if (!intent) return undefined;
  return INBOUND_MOCK_INTENTS.find((item) => item.id === intent);
}

export function getInboundIntentTargetNode(
  intent: InboundIntent | undefined
): string | undefined {
  return getInboundIntentMeta(intent)?.targetNodeId;
}

export interface DecisionChoice {
  id: string;
  labelEn: string;
  labelEs: string;
  hintEn?: string;
  hintEs?: string;
  targetNodeId?: string;
  openRightTab?: 'verify' | 'objections' | 'acw';
  tone?: 'primary' | 'neutral' | 'caution' | 'danger';
}

export interface DecisionNode {
  id: string;
  stepNumber: number; // 1..9, 0 = Voicemail
  shortLabelEn: string;
  shortLabelEs: string;
  titleEn: string;
  titleEs: string;
  isVerbatim?: boolean;
  isCritical?: boolean;
  isHighlightedReview?: boolean;
  reviewNoteEs?: string;
  reviewNoteEn?: string;
  segments: ScriptSegment[];
  memorizeText: string;
  keyTokens: string[];
  complianceEs: string;
  complianceEn: string;
  choices: DecisionChoice[];
}

export const PIPELINE_STEPS = [
  { stepNumber: 1, defaultNodeId: 'n1-entry', labelEn: '1. Introduction', labelEs: '1. Introducción' },
  { stepNumber: 2, defaultNodeId: 'n2-pitch', labelEn: '2. Explain CCV', labelEs: '2. Explicar CCV' },
  { stepNumber: 3, defaultNodeId: 'n3-fork', labelEn: '3. Respond', labelEs: '3. Responder' },
  { stepNumber: 4, defaultNodeId: 'n4-concern', labelEn: '4. Concern', labelEs: '4. Objeción' },
  { stepNumber: 5, defaultNodeId: 'n5-verify', labelEn: '5. Verify (3 pts)', labelEs: '5. Verificar (3 pts)' },
  { stepNumber: 6, defaultNodeId: 'n6-select', labelEn: '6. Visit Type', labelEs: '6. Tipo de visita' },
  { stepNumber: 7, defaultNodeId: 'n7-schedule-virtual', labelEn: '7. Schedule & Consent', labelEs: '7. Agenda y Cons.' },
  { stepNumber: 8, defaultNodeId: 'n8-recap-virtual', labelEn: '8. Confirm & Close', labelEs: '8. Confirmar y Cerrar' },
  { stepNumber: 9, defaultNodeId: 'n9-acw', labelEn: '9. After-Call Work', labelEs: '9. After-Call Work' },
  { stepNumber: 0, defaultNodeId: 'n-voicemail', labelEn: 'Voicemail Script', labelEs: 'Buzón de voz' },
];

export const DECISION_NODES: DecisionNode[] = [
  // STEP 1
  {
    id: 'n1-entry',
    stepNumber: 1,
    shortLabelEn: 'S1 · Answer Check',
    shortLabelEs: 'P1 · ¿Quién contesta?',
    titleEn: 'Step 1: Confirm Who Answered',
    titleEs: 'Paso 1: Confirmar quién contestó',
    segments: [
      { kind: 'spoken', text: 'Hello. Is this ' },
      { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
      { kind: 'spoken', text: '?\n' },
      {
        kind: 'instruction',
        text: 'Speak slowly. Use short sentences. Listen before responding. Do not explain the reason for the call to another person. Never say you are a nurse unless authorized.',
      },
    ],
    memorizeText: 'Hello. Is this <Preferred Name>?',
    keyTokens: ['<Preferred Name>'],
    complianceEs: 'Regla HIPAA inmediata: Si contesta otra persona, NUNCA menciones Clover Health ni el motivo médico de la llamada.',
    complianceEn: 'Immediate HIPAA rule: If someone else answers, NEVER explain the reason for the call.',
    choices: [
      {
        id: 'c-member-answers',
        labelEn: 'Yes, speaking (Member on line)',
        labelEs: 'Sí, soy yo (Miembro en línea)',
        hintEn: 'Deliver intro + recording disclosure',
        hintEs: 'Presentación + aviso de grabación',
        targetNodeId: 'n1-member',
        tone: 'primary',
      },
      {
        id: 'c-other-answers',
        labelEn: 'Someone else answered',
        labelEs: 'Contestó un familiar u otra persona',
        hintEn: 'Ask if member is available (no details)',
        hintEs: 'Pedir al miembro sin dar detalles',
        targetNodeId: 'n1-someone-else',
        tone: 'caution',
      },
      {
        id: 'c-voicemail',
        labelEn: 'No answer — Voicemail beep',
        labelEs: 'No contestan — Entra buzón de voz',
        hintEn: 'Jump to approved Voicemail script',
        hintEs: 'Ir al guion oficial de Voicemail',
        targetNodeId: 'n-voicemail',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n1-inbound',
    stepNumber: 1,
    shortLabelEn: 'S1 · Inbound Greeting',
    shortLabelEs: 'P1 · Saludo Inbound',
    titleEn: 'Step 1: Inbound Call Greeting',
    titleEs: 'Paso 1: Saludo de llamada Inbound',
    isCritical: true,
    segments: [
      {
        kind: 'spoken',
        text: 'Thank you for calling Dr. Mark Spektor’s office, the medical director of Clover Health, your Medicare Advantage health plan. My name is ',
        highlight: true,
      },
      {
        kind: 'variable',
        text: '<Agent Name>',
        varKey: '<Agent Name>',
        highlight: true,
      },
      {
        kind: 'spoken',
        text: '.',
        highlight: true,
      },
      {
        kind: 'spoken',
        text: ' How can I help you today?\n\nThis call may be recorded for quality and training purposes. Is this a good time to talk?\n',
      },
      {
        kind: 'instruction',
        text: 'Speak slowly. Use short sentences. Listen to the member’s reason for calling. Do not mention prior visits, doctors, or personal health details until 3-point HIPAA verification is complete in Step 5.',
      },
    ],
    memorizeText:
      'Thank you for calling Dr. Mark Spektor\'s office, the medical director of Clover Health, your Medicare Advantage health plan. My name is <Agent Name>. How can I help you today? This call may be recorded for quality and training purposes. Is this a good time to talk?',
    keyTokens: [
      'Dr. Mark Spektor\'s',
      'medical director',
      'Clover Health',
      'Medicare Advantage',
      '<Agent Name>',
      'How can I help you today',
      'recorded for quality and training purposes',
      'good time to talk',
    ],
    complianceEs:
      'Inbound (Amarillo = obligatorio literal): Lee el saludo del Dr. Mark Spektor + tu nombre, luego avisa la grabación. Agendar → Paso 2 (Explicar CCV) antes de verificar. Reprogramar o Cancelar → directo a Paso 5 HIPAA. Otros motivos → botón Otro.',
    complianceEn:
      'Inbound (Yellow = read verbatim): Deliver Dr. Mark Spektor greeting + your name, then recording disclosure. New visit → Step 2 (Explain CCV) before HIPAA. Reschedule or Cancel → straight to Step 5 HIPAA. Everything else → Other.',
    choices: [
      {
        id: 'c-inb-schedule',
        labelEn: 'Schedule a new visit → Step 2 (Explain CCV)',
        labelEs: 'Agendar nueva visita → Paso 2 (Explicar CCV)',
        hintEn: 'Explain the Clover Care Visit first, then verify HIPAA in Step 5',
        hintEs: 'Explicar la visita primero (Paso 2) y luego verificar HIPAA',
        targetNodeId: 'n2-pitch-inbound',
        tone: 'primary',
      },
      {
        id: 'c-inb-reschedule',
        labelEn: 'Reschedule appointment → Step 5 (Verify)',
        labelEs: 'Reprogramar cita → Paso 5 (Verificar)',
        hintEn: 'Verify 3 HIPAA points and enter Reschedule flow directly',
        hintEs: 'Verificar 3 puntos HIPAA y entrar directo a Reprogramar',
        targetNodeId: 'n5-verify',
        openRightTab: 'verify',
        tone: 'neutral',
      },
      {
        id: 'c-inb-cancel',
        labelEn: 'Cancel appointment → Step 5 (Verify)',
        labelEs: 'Cancelar cita → Paso 5 (Verificar)',
        hintEn: 'Verify 3 HIPAA points and enter Cancel flow directly',
        hintEs: 'Verificar 3 puntos HIPAA y entrar directo a Cancelar',
        targetNodeId: 'n5-verify',
        openRightTab: 'verify',
        tone: 'caution',
      },
      {
        id: 'c-inb-other',
        labelEn: 'Other request (Mock Calls / Caregiver / Family)',
        labelEs: 'Otro motivo (Mock Calls / Cuidador / Familiar)',
        hintEn: 'Home aide/benefits, confirm appt, temp address, missed visit, or family',
        hintEs: 'Cuidador en casa, beneficios, confirmar cita, dir. temporal, queja o familiar',
        targetNodeId: 'n1-inbound-other',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n1-inbound-other',
    stepNumber: 1,
    shortLabelEn: 'S1 · Other / Scope',
    shortLabelEs: 'P1 · Otro / Alcance',
    titleEn: 'Inbound: Other Request & CCV Scope',
    titleEs: 'Inbound: Otro Motivo y Alcance de la Visita',
    segments: [
      {
        kind: 'spoken',
        text: 'I would be happy to help. Our department specifically handles your annual Clover Care Visit—a no-charge wellness visit with a Clover care provider.\n\nIf you are looking for ongoing in-home care, a caregiver, or other plan benefits, what support is available depends on your plan benefits and what the provider evaluates during your wellness visit—and I can also connect you with Member Services or Care Management.\n\nWould you like me to explain the Clover Care Visit so we can schedule it, or can I verify your account to help with your specific request?\n',
      },
      {
        kind: 'instruction',
        text: 'Pre-HIPAA scope guide: Do not discuss personal account or medical details yet. Choose the exact Mock Call case below to verify HIPAA and go straight to that flow, or go to Step 2 first to explain the Clover Care Visit.',
      },
    ],
    memorizeText:
      'Our department specifically handles your annual Clover Care Visit, a no-charge wellness visit with a Clover care provider. Ongoing in-home care, a caregiver, or other plan benefits depend on your plan and the provider’s evaluation, and I can also connect you with Member Services or Care Management.',
    keyTokens: [
      'annual Clover Care Visit',
      'no-charge wellness visit',
      'depends on your plan',
      'provider evaluates',
      'Member Services or Care Management',
    ],
    complianceEs:
      'Aún sin verificar HIPAA (no reveles datos de la cuenta). Si pide cuidador en casa o pregunta qué cubre la visita, explica el Paso 2 primero o elige abajo el caso exacto para verificar en Paso 5.',
    complianceEn:
      'Pre-HIPAA (do not disclose account PHI yet). If asking for a home caregiver or plan benefits, explain Step 2 first or pick the exact case below to verify in Step 5.',
    choices: [
      {
        id: 'c-inb-oth-explain',
        labelEn: 'Explain & offer the CCV first → Step 2 (Yellow)',
        labelEs: 'Explicar y ofrecer la CCV primero → Paso 2 (Amarillo)',
        hintEn: 'Read the mandatory Step 2 explanation before HIPAA verification',
        hintEs: 'Leer primero la explicación obligatoria del Paso 2 antes de verificar',
        targetNodeId: 'n2-pitch-inbound',
        tone: 'primary',
      },
      {
        id: 'c-inb-oth-verify',
        labelEn: 'Verify account now → Step 5 (HIPAA)',
        labelEs: 'Verificar cuenta ahora → Paso 5 (HIPAA)',
        hintEn: 'Verify 3 points first, then open all post-HIPAA options',
        hintEs: 'Verificar 3 puntos primero y luego abrir el menú post-HIPAA',
        targetNodeId: 'n5-verify',
        openRightTab: 'verify',
        tone: 'neutral',
      },
      {
        id: 'c-inb-oth-thirdparty',
        labelEn: 'Family member / caregiver calling (Not AOR)',
        labelEs: 'Llama un familiar o cuidador (Sin AOR)',
        hintEn: 'Obtain member verbal permission before HIPAA verification',
        hintEs: 'Pedir permiso verbal directo del miembro antes de verificar',
        targetNodeId: 'n1-third-party-consent',
        tone: 'caution',
      },
      {
        id: 'c-inb-oth-faq',
        labelEn: 'General question only (No PHI) → Open FAQs',
        labelEs: 'Solo duda general (Sin PHI) → Abrir FAQs',
        hintEn: 'Answer general Clover Care Visit FAQs without opening account',
        hintEs: 'Responder dudas generales sin abrir el expediente',
        openRightTab: 'objections',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n1-someone-else',
    stepNumber: 1,
    shortLabelEn: 'S1 · Third Party',
    shortLabelEs: 'P1 · Tercero contesta',
    titleEn: 'If Someone Else Answers',
    titleEs: 'Si contesta otra persona',
    isCritical: true,
    segments: [
      { kind: 'instruction', text: 'Do not explain the reason for the call to another person.\n' },
      { kind: 'branch', text: '[If not] ' },
      { kind: 'spoken', text: 'Is ' },
      { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
      { kind: 'spoken', text: ' available?' },
    ],
    memorizeText: 'Hello. Is this <Preferred Name>? Is <Preferred Name> available?',
    keyTokens: ['<Preferred Name>', 'available'],
    complianceEs: 'Aunque te pregunten "¿de parte de quién o sobre qué es?", no reveles información de salud ni motivo de la visita.',
    complianceEn: 'Even if asked what the call is about, do not reveal call purpose to anyone other than the member.',
    choices: [
      {
        id: 'c-member-joins',
        labelEn: 'Member picks up the phone',
        labelEs: 'El miembro toma el teléfono',
        targetNodeId: 'n1-member',
        tone: 'primary',
      },
      {
        id: 'c-third-party-consent',
        labelEn: 'Member is nearby — Ask verbal consent',
        labelEs: 'El miembro está al lado — Pedir permiso verbal',
        hintEn: 'Member grants verbal permission for third party to handle call',
        hintEs: 'El miembro autoriza verbalmente a quien contesta',
        targetNodeId: 'n1-third-party-consent',
        tone: 'caution',
      },
      {
        id: 'c-not-available',
        labelEn: 'Member is not available',
        labelEs: 'No está disponible ahora',
        targetNodeId: 'n1-callback',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n1-third-party-consent',
    stepNumber: 1,
    shortLabelEn: 'S1 · 3rd-Party Consent',
    shortLabelEs: 'P1 · Permiso verbal',
    titleEn: 'Step 1: Third-Party Verbal Consent (Member Nearby)',
    titleEs: 'Paso 1: Permiso verbal de tercero (Miembro al lado)',
    isCritical: true,
    segments: [
      {
        kind: 'instruction',
        text: 'Do NOT share health details before the member gives verbal permission. Ask to briefly hear the member on the line or speakerphone.\n',
      },
      { kind: 'branch', text: '[To person who answered] ' },
      {
        kind: 'spoken',
        text: 'Before I can share any details, could I briefly hear ',
      },
      { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
      {
        kind: 'spoken',
        text: ' confirm their name and give verbal permission for you to speak on their behalf for this call?\n\n',
      },
      { kind: 'branch', text: '[To the Member] ' },
      { kind: 'spoken', text: 'Hello, ' },
      { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
      { kind: 'spoken', text: '. ' },
      { kind: 'spoken', text: 'My name is ', highlight: true },
      {
        kind: 'variable',
        text: '<Agent Name>',
        varKey: '<Agent Name>',
        highlight: true,
      },
      {
        kind: 'spoken',
        text: ', calling from Dr. Mark Spektor’s office, the medical director of Clover Health, your Medicare Advantage health plan.',
        highlight: true,
      },
      {
        kind: 'spoken',
        text: ' This call may be recorded for quality and training purposes.\n\nDo I have your verbal permission to speak with ',
      },
      { kind: 'variable', text: '<Authorized Rep>', varKey: '<Authorized Rep>' },
      {
        kind: 'spoken',
        text: ' and schedule your Clover Care Visit on your behalf today?',
      },
    ],
    memorizeText:
      'Before I can share any details, could I briefly hear <Preferred Name> confirm their name and give verbal permission for you to speak on their behalf for this call? Hello, <Preferred Name>. My name is <Agent Name>, calling from Dr. Mark Spektor\'s office, the medical director of Clover Health, your Medicare Advantage health plan. This call may be recorded for quality and training purposes. Do I have your verbal permission to speak with <Authorized Rep> and schedule your Clover Care Visit on your behalf today?',
    keyTokens: [
      'verbal permission',
      'Dr. Mark Spektor\'s',
      'Clover Health',
      'recorded',
      'quality and training',
      '<Authorized Rep>',
    ],
    complianceEs: 'Regla HIPAA: Obtén primero el permiso verbal directo del miembro y da el aviso de grabación. Registra abajo el nombre, parentesco y marca la casilla de permiso verbal.',
    complianceEn: 'HIPAA rule: Obtain direct verbal permission from the member first and deliver the recording disclosure. Log rep name, relation, and verbal consent below.',
    choices: [
      {
        id: 'c-tp-continue',
        labelEn: 'Verbal consent granted → Step 2 Explain CCV',
        labelEs: 'Permiso verbal dado → Paso 2 Explicar CCV',
        hintEn: 'Continue call with authorized family member / caregiver',
        hintEs: 'Continuar llamada con el familiar / cuidador autorizado',
        targetNodeId: 'n2-pitch',
        tone: 'primary',
      },
      {
        id: 'c-tp-member-takes',
        labelEn: 'Member decides to stay on line themselves',
        labelEs: 'El miembro prefiere continuar él mismo',
        targetNodeId: 'n1-member',
        tone: 'neutral',
      },
      {
        id: 'c-tp-callback',
        labelEn: 'Member cannot give permission → Callback',
        labelEs: 'No puede dar permiso ahora → Callback',
        targetNodeId: 'n1-callback',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n1-member',
    stepNumber: 1,
    shortLabelEn: 'S1 · Intro & Recording',
    shortLabelEs: 'P1 · Intro y Grabación',
    titleEn: 'When the Member Is on the Phone',
    titleEs: 'Presentación y aviso de grabación',
    isCritical: true,
    segments: [
      { kind: 'spoken', text: 'Hello, ' },
      { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
      { kind: 'spoken', text: '. ' },
      { kind: 'spoken', text: 'My name is ', highlight: true },
      {
        kind: 'variable',
        text: '<Agent Name>',
        varKey: '<Agent Name>',
        highlight: true,
      },
      {
        kind: 'spoken',
        text: ', and I’m calling from Dr. Mark Spektor’s office, the medical director of Clover Health, your Medicare Advantage health plan.',
        highlight: true,
      },
      { kind: 'spoken', text: '\n' },
      { kind: 'branch', text: '[If we know when they joined Clover] ' },
      { kind: 'spoken', text: 'Thank you for being a Clover Member since ' },
      { kind: 'variable', text: '<Year>', varKey: '<Year>' },
      {
        kind: 'spoken',
        text: '.\n\nThis call may be recorded for quality and training purposes. Is this a good time to talk?',
      },
    ],
    memorizeText:
      'Hello, <Preferred Name>. My name is <Agent Name>, and I\'m calling from Dr. Mark Spektor\'s office, the medical director of Clover Health, your Medicare Advantage health plan. Thank you for being a Clover Member since <Year>. This call may be recorded for quality and training purposes. Is this a good time to talk?',
    keyTokens: [
      'Dr. Mark Spektor\'s',
      'medical director',
      'Clover Health',
      'Medicare Advantage',
      'recorded',
      'quality and training',
      'good time to talk',
    ],
    complianceEs: 'Obligatorio: nombrar la oficina del Dr. Mark Spektor (medical director of Clover Health) y dar el aviso de grabación.',
    complianceEn: 'Mandatory: state Dr. Mark Spektor’s office (medical director of Clover Health) and deliver the recording disclosure.',
    choices: [
      {
        id: 'c-good-time',
        labelEn: 'Yes, it’s a good time to talk',
        labelEs: 'Sí, es buen momento para hablar',
        hintEn: 'Go to Step 2: Explain CCV',
        hintEs: 'Ir a Paso 2: Explicar CCV',
        targetNodeId: 'n2-pitch',
        tone: 'primary',
      },
      {
        id: 'c-bad-time',
        labelEn: 'No, I’m busy right now',
        labelEs: 'No, estoy ocupado ahora',
        hintEn: 'Schedule callback time',
        hintEs: 'Preguntar horario de callback',
        targetNodeId: 'n1-callback',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n1-callback',
    stepNumber: 1,
    shortLabelEn: 'S1 · Callback',
    shortLabelEs: 'P1 · Callback',
    titleEn: 'Ask for a Callback Time',
    titleEs: 'Solicitar hora para devolver la llamada',
    segments: [
      { kind: 'branch', text: '[If not] ' },
      { kind: 'spoken', text: 'When would be a good time to call back?' },
    ],
    memorizeText: 'When would be a good time to call back?',
    keyTokens: ['good time', 'call back'],
    complianceEs: 'Registra la hora de callback en el Paso 9 (After-Call Work) sin presionar al miembro.',
    complianceEn: 'Log the callback window in Step 9 (After-Call Work) without pressuring the member.',
    choices: [
      {
        id: 'c-cb-acw',
        labelEn: 'Log Callback in Step 9 ACW',
        labelEs: 'Registrar Callback en Paso 9 ACW',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'primary',
      },
      {
        id: 'c-cb-continue',
        labelEn: 'Member says "Actually, go ahead"',
        labelEs: 'El miembro dice "Bueno, dime rápido"',
        targetNodeId: 'n2-pitch',
        tone: 'neutral',
      },
    ],
  },

  // STEP 2
  {
    id: 'n2-pitch',
    stepNumber: 2,
    shortLabelEn: 'S2 · Explain CCV',
    shortLabelEs: 'P2 · Explicar CCV',
    titleEn: 'Step 2: Explain the Clover Care Visit',
    titleEs: 'Paso 2: Explicar la Clover Care Visit',
    segments: [
      {
        kind: 'spoken',
        text: 'I’m reaching out to see if you would like to schedule your no-charge wellness visit that is part of your Clover benefits.\n\n',
      },
      {
        kind: 'spoken',
        text: 'A Clover care provider will spend about 30 minutes with you in the comfort of your own home, so you do not need to travel. They can review your medicines, answer your questions, and help with any care or support you may need.',
        highlight: true,
      },
      { kind: 'spoken', text: '\n\n' },
      {
        kind: 'spoken',
        text: 'The visit is a great opportunity to check in on your overall health and allow our providers to help you in any way you may need.',
        highlight: true,
      },
      {
        kind: 'spoken',
        text: '\n\nThere is no cost to you, and members who complete an eligible visit can earn a $150 reward. Would you like me to help you find a time that works?',
      },
    ],
    memorizeText:
      'I\'m reaching out to see if you would like to schedule your no-charge wellness visit that is part of your Clover benefits. A Clover care provider will spend about 30 minutes with you in the comfort of your own home, so you do not need to travel. They can review your medicines, answer your questions, and help with any care or support you may need. The visit is a great opportunity to check in on your overall health and allow our providers to help you in any way you may need. There is no cost to you, and members who complete an eligible visit can earn a $150 reward. Would you like me to help you find a time that works?',
    keyTokens: [
      'no-charge wellness visit',
      '30 minutes',
      'comfort of your own home',
      'not need to travel',
      'review your medicines',
      'overall health',
      'no cost',
      '$150 reward',
      'eligible visit',
    ],
    complianceEs: 'Amarillo = lectura obligatoria exacta del PDF oficial. Usa "no-charge wellness visit", "about 30 minutes" y "$150 reward" por una "eligible visit". NUNCA digas "cash".',
    complianceEn: 'Yellow = exact mandatory wording from official script. Use no-charge wellness visit, about 30 minutes, and $150 reward for an eligible visit. NEVER say cash.',
    choices: [
      {
        id: 'c-s2-interested',
        labelEn: 'Interested — "Yes, let’s schedule it"',
        labelEs: 'Interesado — "Sí, busquemos un horario"',
        hintEn: 'Step 3 → Straight to Step 5 Verification',
        hintEs: 'Paso 3 → Directo a Paso 5 Verificación',
        targetNodeId: 'n3-interested',
        tone: 'primary',
      },
      {
        id: 'c-s2-unsure',
        labelEn: 'Unsure / Not interested',
        labelEs: 'Dudoso / No interesado',
        hintEn: 'Step 3 → Step 4 (Do NOT repeat pitch)',
        hintEs: 'Paso 3 → Paso 4 (NO repetir el pitch)',
        targetNodeId: 'n3-unsure',
        tone: 'caution',
      },
      {
        id: 'c-s2-faq',
        labelEn: 'Member asks a specific question / $150 FAQ',
        labelEs: 'Hace pregunta puntual / Bono $150',
        hintEn: 'Opens Objections & FAQs on right dock',
        hintEs: 'Abre Objeciones y FAQs en el panel derecho',
        openRightTab: 'objections',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n2-pitch-inbound',
    stepNumber: 2,
    shortLabelEn: 'S2 · Explain CCV (Inbound)',
    shortLabelEs: 'P2 · Explicar CCV (Inbound)',
    titleEn: 'Step 2 (Inbound): Explain the Clover Care Visit',
    titleEs: 'Paso 2 (Inbound): Explicar la Clover Care Visit',
    segments: [
      {
        kind: 'spoken',
        text: 'I’d be happy to explain your no-charge wellness visit that is part of your Clover benefits.\n\n',
      },
      {
        kind: 'spoken',
        text: 'A Clover care provider will spend about 30 minutes with you in the comfort of your own home, so you do not need to travel. They can review your medicines, answer your questions, and help with any care or support you may need.',
        highlight: true,
      },
      { kind: 'spoken', text: '\n\n' },
      {
        kind: 'spoken',
        text: 'The visit is a great opportunity to check in on your overall health and allow our providers to help you in any way you may need.',
        highlight: true,
      },
      {
        kind: 'spoken',
        text: '\n\nThere is no cost to you, and members who complete an eligible visit can earn a $150 reward. Would you like me to help you find a time that works?',
      },
    ],
    memorizeText:
      'I\'d be happy to explain your no-charge wellness visit that is part of your Clover benefits. A Clover care provider will spend about 30 minutes with you in the comfort of your own home, so you do not need to travel. They can review your medicines, answer your questions, and help with any care or support you may need. The visit is a great opportunity to check in on your overall health and allow our providers to help you in any way you may need. There is no cost to you, and members who complete an eligible visit can earn a $150 reward. Would you like me to help you find a time that works?',
    keyTokens: [
      'no-charge wellness visit',
      '30 minutes',
      'comfort of your own home',
      'not need to travel',
      'review your medicines',
      'overall health',
      'no cost',
      '$150 reward',
      'eligible visit',
    ],
    complianceEs:
      'Inbound (Paso 2 ANTES de verificar): Lee en amarillo los 2 párrafos obligatorios exactos del PDF. Al aceptar, pasa directo al Paso 5 HIPAA (y luego directo al Paso 6). NUNCA digas "cash".',
    complianceEn:
      'Inbound (Step 2 BEFORE verification): Read the 2 yellow mandatory paragraphs verbatim from the official script. If interested, go straight to Step 5 HIPAA (then directly to Step 6). NEVER say cash.',
    choices: [
      {
        id: 'c-s2-interested',
        labelEn: 'Interested — "Yes, let’s schedule" → Step 5 Verify HIPAA',
        labelEs: 'Interesado — "Sí, agendemos" → Paso 5 Verificar HIPAA',
        hintEn: 'Verify 3 HIPAA points first, then go straight to Step 6 Visit Type',
        hintEs: 'Verificar 3 puntos HIPAA primero y luego pasa directo al Paso 6',
        targetNodeId: 'n5-verify',
        openRightTab: 'verify',
        tone: 'primary',
      },
      {
        id: 'c-s2-unsure',
        labelEn: 'Unsure / Not interested',
        labelEs: 'Dudoso / No interesado',
        hintEn: 'Step 3 → Step 4 (Do NOT repeat pitch)',
        hintEs: 'Paso 3 → Paso 4 (NO repetir el pitch)',
        targetNodeId: 'n3-unsure',
        tone: 'caution',
      },
      {
        id: 'c-s2-faq',
        labelEn: 'Member asks a specific question / $150 FAQ',
        labelEs: 'Hace pregunta puntual / Bono $150',
        hintEn: 'Opens Objections & FAQs on right dock',
        hintEs: 'Abre Objeciones y FAQs en el panel derecho',
        openRightTab: 'objections',
        tone: 'neutral',
      },
    ],
  },

  // STEP 3
  {
    id: 'n3-fork',
    stepNumber: 3,
    shortLabelEn: 'S3 · Decision Fork',
    shortLabelEs: 'P3 · Bifurcación',
    titleEn: 'Step 3: Respond to the Member',
    titleEs: 'Paso 3: Responder al Miembro',
    segments: [
      { kind: 'branch', text: '[Interested] ' },
      {
        kind: 'spoken',
        text: 'Great. I can help you look at the available visit times. Before I open your information and schedule the visit, I need to make sure I’m speaking with the right person.\n\n',
      },
      { kind: 'branch', text: '[Unsure / Not interested] ' },
      {
        kind: 'spoken',
        text: 'That’s okay. Can I ask what does not sound helpful, or what might make the visit hard for you?\n',
      },
      { kind: 'instruction', text: 'Listen for the real concern. Do not immediately repeat the original pitch.' },
    ],
    memorizeText:
      'Great. I can help you look at the available visit times. Before I open your information and schedule the visit, I need to make sure I\'m speaking with the right person. That\'s okay. Can I ask what does not sound helpful, or what might make the visit hard for you?',
    keyTokens: ['available visit times', 'open your information', 'right person', 'not sound helpful', 'make the visit hard'],
    complianceEs: 'Dos caminos limpios: Interesado salta directo al Paso 5; Dudoso va al Paso 4 escuchando la objeción real.',
    complianceEn: 'Two clear paths: Interested skips straight to Step 5; Unsure/Not Interested moves to Step 4 to hear the real concern.',
    choices: [
      {
        id: 'c-s3-go5',
        labelEn: 'Interested → Proceed to Step 5',
        labelEs: 'Interesado → Ir a Paso 5 Verificación',
        targetNodeId: 'n5-verify',
        openRightTab: 'verify',
        tone: 'primary',
      },
      {
        id: 'c-s3-go4',
        labelEn: 'Unsure / Not interested → Step 4',
        labelEs: 'Dudoso / No interesado → Ir a Paso 4',
        targetNodeId: 'n4-concern',
        openRightTab: 'objections',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n3-interested',
    stepNumber: 3,
    shortLabelEn: 'S3 · Interested',
    shortLabelEs: 'P3 · Interesado',
    titleEn: 'Step 3A: Member Is Interested',
    titleEs: 'Paso 3A: Miembro interesado',
    segments: [
      { kind: 'branch', text: '[Interested] ' },
      {
        kind: 'spoken',
        text: 'Great. I can help you look at the available visit times. Before I open your information and schedule the visit, I need to make sure I’m speaking with the right person.',
      },
    ],
    memorizeText:
      'Great. I can help you look at the available visit times. Before I open your information and schedule the visit, I need to make sure I\'m speaking with the right person.',
    keyTokens: ['available visit times', 'open your information', 'right person'],
    complianceEs: 'Salta el Paso 4 y avanza directo al Paso 5 para verificar 3 puntos de identidad.',
    complianceEn: 'Skip Step 4 and move straight to Step 5 to verify 3 points of ID.',
    choices: [
      {
        id: 'c-s3a-next',
        labelEn: 'Proceed to Step 5: Member Verification',
        labelEs: 'Avanzar a Paso 5: Verificación del Miembro',
        targetNodeId: 'n5-verify',
        openRightTab: 'verify',
        tone: 'primary',
      },
    ],
  },
  {
    id: 'n3-unsure',
    stepNumber: 3,
    shortLabelEn: 'S3 · Unsure',
    shortLabelEs: 'P3 · Dudoso',
    titleEn: 'Step 3B: Member Is Unsure or Not Interested',
    titleEs: 'Paso 3B: Dudoso o no interesado',
    segments: [
      { kind: 'branch', text: '[Unsure / Not interested] ' },
      {
        kind: 'spoken',
        text: 'That’s okay. Can I ask what does not sound helpful, or what might make the visit hard for you?\n',
      },
      { kind: 'instruction', text: 'Listen for the real concern. Do not immediately repeat the original pitch.' },
    ],
    memorizeText:
      'That\'s okay. Can I ask what does not sound helpful, or what might make the visit hard for you?',
    keyTokens: ['That\'s okay', 'not sound helpful', 'make the visit hard'],
    complianceEs: 'Escucha primero la preocupación real. No repitas el discurso inicial de memoria.',
    complianceEn: 'Listen for the real concern first. Do not repeat the original pitch.',
    choices: [
      {
        id: 'c-s3b-next',
        labelEn: 'Proceed to Step 4: Understand the Concern',
        labelEs: 'Avanzar a Paso 4: Entender la Preocupación',
        targetNodeId: 'n4-concern',
        openRightTab: 'objections',
        tone: 'caution',
      },
    ],
  },

  // STEP 4
  {
    id: 'n4-concern',
    stepNumber: 4,
    shortLabelEn: 'S4 · Concern',
    shortLabelEs: 'P4 · Objeción',
    titleEn: 'Step 4: Understand the Concern',
    titleEs: 'Paso 4: Entender y resolver la preocupación',
    segments: [
      { kind: 'spoken', text: 'Can you tell me a little more about what is giving you pause?\n\n' },
      {
        kind: 'instruction',
        text: 'Acknowledge the concern, ask one helpful question, offer one relevant solution, and ask once whether that solution would work. Use the Objections dock on the right for the 7 common concerns & 24 approved FAQ answers.\n\n',
      },
      { kind: 'spoken', text: 'Would you like me to look at the available times?\n' },
      { kind: 'branch', text: '[Yes] ' },
      {
        kind: 'spoken',
        text: 'Great. Before I schedule it, I need to verify that I’m speaking with the right person.',
      },
    ],
    memorizeText:
      'Can you tell me a little more about what is giving you pause? Would you like me to look at the available times? Great. Before I schedule it, I need to verify that I\'m speaking with the right person.',
    keyTokens: ['giving you pause', 'available times', 'verify', 'right person'],
    complianceEs: 'Regla 1-1-1: Reconoce la objeción, haz 1 pregunta útil, da 1 solución relevante (usa el panel de Objeciones a la derecha) y pregunta una sola vez.',
    complianceEn: 'Acknowledge, ask one helpful question, offer one relevant solution (see Right Objections Dock), and ask once.',
    choices: [
      {
        id: 'c-s4-yes',
        labelEn: 'Yes — Proceed to Step 5 Verification',
        labelEs: 'Sí acepta — Ir a Paso 5 Verificación',
        targetNodeId: 'n5-verify',
        openRightTab: 'verify',
        tone: 'primary',
      },
      {
        id: 'c-s4-no',
        labelEn: 'No — Still declines the visit',
        labelEs: 'No — Sigue declinando la visita',
        hintEn: 'Give callback number 1-888-778-1478 (TTY 711)',
        hintEs: 'Dar teléfono 1-888-778-1478 (TTY 711)',
        targetNodeId: 'n4-decline',
        tone: 'danger',
      },
      {
        id: 'c-s4-faqs',
        labelEn: 'Open 7 Concerns & 24 FAQs on Right Dock',
        labelEs: 'Abrir 7 Objeciones y 24 FAQs a la derecha',
        openRightTab: 'objections',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n4-decline',
    stepNumber: 4,
    shortLabelEn: 'S4 · Polite Decline',
    shortLabelEs: 'P4 · Cierre cortés',
    titleEn: 'Step 4: Polite Decline Close',
    titleEs: 'Paso 4: Cierre cortés si declina',
    isCritical: true,
    segments: [
      { kind: 'branch', text: '[No] ' },
      {
        kind: 'spoken',
        text: 'I understand. Thank you for taking the time to speak with me. If you change your mind, you can call 1-888-778-1478 (TTY 711) or the number on the back of your Clover member ID card, Monday to Friday from 8 am to 6 pm Eastern time.',
      },
    ],
    memorizeText:
      'I understand. Thank you for taking the time to speak with me. If you change your mind, you can call 1-888-778-1478 (TTY 711) or the number on the back of your Clover member ID card, Monday to Friday from 8 am to 6 pm Eastern time.',
    keyTokens: ['1-888-778-1478', 'TTY 711', 'back of your Clover member ID card', 'Monday to Friday', '8 am to 6 pm Eastern time'],
    complianceEs: 'Memoriza el número exacto 1-888-778-1478 (TTY 711) y el horario Monday to Friday, 8 am to 6 pm Eastern time.',
    complianceEn: 'Always provide exact number 1-888-778-1478 (TTY 711) and Monday to Friday, 8 am to 6 pm Eastern time.',
    choices: [
      {
        id: 'c-s4d-acw',
        labelEn: 'Log Decline Reason in Step 9 ACW',
        labelEs: 'Registrar motivo en Paso 9 ACW',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'primary',
      },
    ],
  },

  // STEP 5
  {
    id: 'n5-verify',
    stepNumber: 5,
    shortLabelEn: 'S5 · 3-Point Verify',
    shortLabelEs: 'P5 · Verificar 3 pts',
    titleEn: 'Step 5: Member Verification (3 Points Required)',
    titleEs: 'Paso 5: Verificación de Identidad (3 puntos)',
    isCritical: true,
    segments: [
      {
        kind: 'spoken',
        text: 'To get you scheduled and protect your privacy, can you please verify a few details with me?\n\n',
      },
      {
        kind: 'instruction',
        text: 'Flexible wording (not yellow verbatim). Ask for any 3 minimum points: Full Name, DOB, Address, CPID (Last 4), or Phone Number. Do not mention prior visits, doctors, or health conditions until verification is complete. Never tell the member the answers to confirm.',
      },
    ],
    memorizeText:
      'To get you scheduled and protect your privacy, can you please verify a few details with me?',
    keyTokens: [
      'protect your privacy',
      'verify a few details',
    ],
    complianceEs: 'CRÍTICO HIPAA (frase flexible, sin amarillo): Pide los 3 puntos que prefieras (Nombre completo, DOB, Dirección, CPID Last 4 o Teléfono). Nunca dictes el dato ni reveles visitas previas antes de verificar.',
    complianceEn: 'CRITICAL HIPAA (flexible wording, not yellow): Ask for any 3 of 5 points (Full Name, DOB, Address, CPID Last 4, Phone). Never prompt answers or disclose prior visits before verification.',
    choices: [
      {
        id: 'c-s5-verified',
        labelEn: 'Member verifies 3 points → Continue',
        labelEs: 'Verificó 3 puntos → Continuar',
        hintEn: 'Outbound (or Inbound from Step 2) goes straight to Step 6; Inbound existing calls open clean menu',
        hintEs: 'Outbound (o Inbound tras Paso 2) pasa directo a Paso 6; otras Inbound abren menú limpio',
        targetNodeId: 'n5-verified',
        openRightTab: 'verify',
        tone: 'primary',
      },
      {
        id: 'c-s5-worried',
        labelEn: 'Member is worried about giving info',
        labelEs: 'Desconfía / Preocupado por privacidad',
        hintEn: 'Never ask SSN, bank, or credit card',
        hintEs: 'Aclarar: nunca pedimos SSN, banco ni tarjeta',
        targetNodeId: 'n5-worried',
        tone: 'caution',
      },
      {
        id: 'c-s5-refused',
        labelEn: 'Member will NOT verify',
        labelEs: 'Se niega a verificar identidad',
        hintEn: 'Cannot discuss or schedule — End call',
        hintEs: 'No agendar ni discutir datos — Fin',
        targetNodeId: 'n5-refused',
        tone: 'danger',
      },
    ],
  },
  {
    id: 'n5-worried',
    stepNumber: 5,
    shortLabelEn: 'S5 · Privacy Worry',
    shortLabelEs: 'P5 · Duda privacidad',
    titleEn: 'If Member Is Worried About Verification',
    titleEs: 'Si el miembro desconfía de verificar datos',
    isCritical: true,
    segments: [
      { kind: 'branch', text: '[Member is worried about verification] ' },
      {
        kind: 'spoken',
        text: 'I understand. It is always smart to be careful. I will never ask for your Social Security number, bank information, or credit card number. We use these questions to protect your information and make sure we schedule the right person.\n\nIf you would rather call Clover yourself, you can call the number on the back of your Clover member ID card and ask about a Clover Care Visit. Would you like to continue now, or would you rather call us back?',
      },
    ],
    memorizeText:
      'I understand. It is always smart to be careful. I will never ask for your Social Security number, bank information, or credit card number. We use these questions to protect your information and make sure we schedule the right person. If you would rather call Clover yourself, you can call the number on the back of your Clover member ID card and ask about a Clover Care Visit. Would you like to continue now, or would you rather call us back?',
    keyTokens: ['smart to be careful', 'Social Security number', 'bank information', 'credit card number', 'back of your Clover member ID card'],
    complianceEs: 'Nombra los 3 datos prohibidos exactos: Social Security number, bank information, credit card number.',
    complianceEn: 'State all three never-asked items: Social Security number, bank information, or credit card number.',
    choices: [
      {
        id: 'c-s5w-yes',
        labelEn: 'Reassured — Member verifies 3 points now',
        labelEs: 'Tranquilo — Verifica los 3 puntos ahora',
        targetNodeId: 'n5-verified',
        tone: 'primary',
      },
      {
        id: 'c-s5w-no',
        labelEn: 'Prefers to call back / Will not verify',
        labelEs: 'Prefiere llamar luego / No verifica',
        targetNodeId: 'n5-refused',
        tone: 'danger',
      },
    ],
  },
  {
    id: 'n5-refused',
    stepNumber: 5,
    shortLabelEn: 'S5 · Unverified End',
    shortLabelEs: 'P5 · Sin verificar',
    titleEn: 'Member Will Not Verify (End Call)',
    titleEs: 'Si no verifica — Terminar llamada cortésmente',
    isCritical: true,
    segments: [
      { kind: 'branch', text: '[Member will not verify] ' },
      {
        kind: 'spoken',
        text: 'That’s okay. We cannot discuss your information or schedule the visit without verifying who you are. You can call the number on the back of your Clover member ID card and ask about a Clover Care Visit. Thank you for your time.\n',
      },
      { kind: 'instruction', text: 'End the call.' },
    ],
    memorizeText:
      'That\'s okay. We cannot discuss your information or schedule the visit without verifying who you are. You can call the number on the back of your Clover member ID card and ask about a Clover Care Visit. Thank you for your time.',
    keyTokens: ['cannot discuss your information', 'without verifying', 'Clover member ID card'],
    complianceEs: 'No agendes ni comentes nada del expediente. Cierra cortésmente y registra Verification: No en ACW.',
    complianceEn: 'Never discuss PHI or schedule unverified. End politely and log Verification: No in ACW.',
    choices: [
      {
        id: 'c-s5r-acw',
        labelEn: 'Complete Step 9 ACW (Unverified)',
        labelEs: 'Completar Paso 9 ACW (Sin verificar)',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'primary',
      },
    ],
  },
  {
    id: 'n5-verified',
    stepNumber: 5,
    shortLabelEn: 'S5 · Verified Menu',
    shortLabelEs: 'P5 · Menú Verificado',
    titleEn: 'Verified (3/3) — Select Inbound Request',
    titleEs: 'Verificado (3/3) — ¿En qué le ayudamos hoy?',
    segments: [
      {
        kind: 'spoken',
        text: 'Thank you for verifying your information. How can I help you with your visit today?\n',
      },
      {
        kind: 'instruction',
        text: 'PHI is now unlocked. Pick the member’s exact request below—or continue to Step 6 if they want to book a new visit.',
      },
    ],
    memorizeText:
      'Thank you for verifying your information. How can I help you with your visit today?',
    keyTokens: ['Thank you for verifying', 'How can I help you'],
    complianceEs: 'Identidad verificada (3/3). Elige abajo uno de los 6 motivos Inbound o pasa directo al Paso 6 para agendar una nueva visita.',
    complianceEn: 'Identity verified (3/3). Pick one of the 6 Inbound requests below, or proceed to Step 6 to schedule a new visit.',
    choices: [
      {
        id: 'c-s5v-schedule',
        labelEn: 'Schedule a new Clover Care Visit → Step 6 (Visit Type)',
        labelEs: 'Agendar nueva Clover Care Visit → Paso 6 (Tipo de visita)',
        hintEn: 'Choose Virtual or In-Home visit',
        hintEs: 'Elegir visita Virtual o En Persona (In-Home)',
        targetNodeId: 'n6-select',
        tone: 'primary',
      },
      {
        id: 'c-s5v-explain',
        labelEn: 'Member asks what the visit is → Step 2 (Explain CCV)',
        labelEs: 'Pregunta qué es la visita → Paso 2 (Explicar CCV)',
        hintEn: 'Shows the exact yellow mandatory explanation',
        hintEs: 'Muestra los 2 párrafos obligatorios en amarillo',
        targetNodeId: 'n2-pitch-inbound',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n5-inb-cancel',
    stepNumber: 5,
    shortLabelEn: 'S5 · Cancel Appt',
    shortLabelEs: 'P5 · Cancelar cita',
    titleEn: 'Inbound Flow: Cancel Appointment',
    titleEs: 'Flujo Inbound: Cancelar Cita',
    segments: [
      {
        kind: 'spoken',
        text: 'Thank you for verifying your information. I can certainly help you cancel your upcoming Clover Care Visit.\n\nThere is no charge or penalty for canceling, and you remain eligible for the $150 LiveHealthy reward as long as you complete an eligible visit during this year.\n\nWould you like me to help you reschedule for another day or next month instead, or just cancel for now?\n',
      },
      {
        kind: 'instruction',
        text: 'Cancel the appointment in CareLink. If the member is traveling or busy right now, offer to reschedule for next month. Remember to log Cancellation in Big Kahuna Reports if required.',
      },
    ],
    memorizeText:
      'Thank you for verifying your information. I can certainly help you cancel your upcoming Clover Care Visit. There is no charge or penalty for canceling, and you remain eligible for the $150 LiveHealthy reward as long as you complete an eligible visit during this year. Would you like me to help you reschedule for another day or next month instead, or just cancel for now?',
    keyTokens: [
      'no charge or penalty',
      'remain eligible',
      '$150 LiveHealthy reward',
      'eligible visit',
      'reschedule',
    ],
    complianceEs:
      'Confirma que cancelar no tiene costo ni afecta la elegibilidad del bono de $150 si completa una visita elegible este año. Ofrece reagendar sin presionar.',
    complianceEn:
      'Confirm canceling has no fee and never hurts $150 reward eligibility once an eligible visit is completed this year. Offer to reschedule without pressure.',
    choices: [
      {
        id: 'c-inb-can-resched-v',
        labelEn: 'Wants to reschedule Virtual → Step 7',
        labelEs: 'Quiere reagendar Virtual → Paso 7',
        hintEn: 'Pick new date/time block and video link method',
        hintEs: 'Elegir nueva fecha/bloque y método de enlace',
        targetNodeId: 'n7-schedule-virtual',
        tone: 'primary',
      },
      {
        id: 'c-inb-can-resched-ih',
        labelEn: 'Wants to reschedule In-Home → Step 7',
        labelEs: 'Quiere reagendar In-Home → Paso 7',
        hintEn: 'Pick new date/time block, pets & parking notes',
        hintEs: 'Elegir nueva fecha/bloque, mascotas y estacionamiento',
        targetNodeId: 'n7-schedule-inhome',
        tone: 'neutral',
      },
      {
        id: 'c-inb-can-acw',
        labelEn: 'Cancel only for now → Step 9 ACW',
        labelEs: 'Solo cancelar por ahora → Paso 9 ACW',
        hintEn: 'Tags Cancellation for Reports/CRM & closes cleanly',
        hintEs: 'Marca Cancelación para Reportes/CRM y cierra',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'caution',
      },
      {
        id: 'c-inb-can-faq',
        labelEn: 'Member asks about $150 reward / FAQs',
        labelEs: 'Pregunta sobre recompensa $150 / FAQs',
        hintEn: 'Opens Objections & FAQs guide',
        hintEs: 'Abre guía rápida de Objeciones y FAQs',
        openRightTab: 'objections',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n5-inb-reschedule',
    stepNumber: 5,
    shortLabelEn: 'S5 · Reschedule',
    shortLabelEs: 'P5 · Reprogramar',
    titleEn: 'Inbound Flow: Reschedule Appointment',
    titleEs: 'Flujo Inbound: Reprogramar Horario',
    segments: [
      {
        kind: 'spoken',
        text: 'Thank you for verifying your information. I would be happy to move your appointment to a time that works better for you.\n\nThere is no extra charge for changing the date or time block.\n\nBefore I look at the new openings, are there any caregiver availability notes or parking instructions you want me to make sure the nurse has?\n',
      },
      {
        kind: 'instruction',
        text: 'Capture caregiver timing (e.g., PM only) and parking/access notes below before selecting the new slot in Step 7.',
      },
    ],
    memorizeText:
      'Thank you for verifying your information. I would be happy to move your appointment to a time that works better for you. There is no extra charge for changing the date or time block. Are there any caregiver availability notes or parking instructions you want me to make sure the nurse has?',
    keyTokens: ['no extra charge', 'date or time block', 'caregiver', 'parking instructions'],
    complianceEs:
      'Aclara que cambiar la fecha o pasar de mañana a tarde NO tiene ningún cargo extra. Anota cuidador y estacionamiento para la enfermera.',
    complianceEn:
      'Confirm changing the date or moving morning to afternoon has NO extra charge. Log caregiver and parking notes for the nurse.',
    choices: [
      {
        id: 'c-inb-res-inhome',
        labelEn: 'Pick new In-Home date & block → Step 7',
        labelEs: 'Elegir nuevo horario In-Home → Paso 7',
        hintEn: 'Carry caregiver & parking notes into Step 7',
        hintEs: 'Lleva notas de cuidador y estacionamiento al Paso 7',
        targetNodeId: 'n7-schedule-inhome',
        tone: 'primary',
      },
      {
        id: 'c-inb-res-virtual',
        labelEn: 'Pick new Virtual date & block → Step 7',
        labelEs: 'Elegir nuevo horario Virtual → Paso 7',
        hintEn: 'Confirm link method & telehealth consent',
        hintEs: 'Confirmar enlace y consentimiento virtual',
        targetNodeId: 'n7-schedule-virtual',
        tone: 'neutral',
      },
      {
        id: 'c-inb-res-cb',
        labelEn: 'Needs to check calendar → Callback / ACW',
        labelEs: 'Debe revisar su agenda → Callback / ACW',
        targetNodeId: 'n1-callback',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n5-inb-confirm',
    stepNumber: 5,
    shortLabelEn: 'S5 · Confirm Appt',
    shortLabelEs: 'P5 · Confirmar cita',
    titleEn: 'Inbound Flow: Confirm Existing Appointment',
    titleEs: 'Flujo Inbound: Confirmar Cita Existente',
    segments: [
      {
        kind: 'spoken',
        text: 'Thank you for verifying your information. I see your upcoming Clover Care Visit is confirmed for ',
      },
      { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
      { kind: 'spoken', text: ' during the ' },
      { kind: 'variable', text: '<Time or Time Window>', varKey: '<Time or Time Window>' },
      {
        kind: 'spoken',
        text: ' time block.\n\nBecause provider routes are finalized on the day of the visit, we cannot share the nurse’s name or an exact arrival time in advance. However, the nurse will call you when they are on their way, and they will arrive wearing Clover Health clothing with an official Clover ID badge.\n',
      },
      {
        kind: 'instruction',
        text: 'Confirm day + time block only (never promise an exact hour). Reassure the member about the pre-arrival phone call, Clover clothing, and official Clover ID badge.',
      },
    ],
    memorizeText:
      'Your upcoming Clover Care Visit is confirmed for <Day of week, Date> during the <Time or Time Window> time block. We cannot share the nurse\'s name or an exact arrival time in advance, but the nurse will call you when they are on their way and will wear Clover Health clothing with an official Clover ID badge.',
    keyTokens: [
      'time block',
      'routes are finalized on the day',
      'call you when they are on their way',
      'Clover Health clothing',
      'official Clover ID badge',
    ],
    complianceEs:
      'Nunca prometas hora exacta de llegada ni nombre de la enfermera por adelantado. Confirma el bloque, la llamada previa y la ropa + credencial oficial de Clover.',
    complianceEn:
      'Never promise an exact arrival time or nurse name in advance. Confirm time block, on-the-way call, and Clover clothing + official Clover ID badge.',
    choices: [
      {
        id: 'c-inb-conf-close',
        labelEn: 'All confirmed → Step 8 Reminder & Close',
        labelEs: 'Todo confirmado → Paso 8 Recordatorio y Cierre',
        hintEn: 'Give medicines reminder & 1-888-778-1478 if anything changes',
        hintEs: 'Recordar medicamentos y número 1-888-778-1478',
        targetNodeId: 'n8-close',
        tone: 'primary',
      },
      {
        id: 'c-inb-conf-acw',
        labelEn: 'Done confirming → Step 9 ACW',
        labelEs: 'Confirmación lista → Paso 9 ACW',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'neutral',
      },
      {
        id: 'c-inb-conf-resched',
        labelEn: 'Wants to move date/time → Reschedule',
        labelEs: 'Quiere cambiar fecha/hora → Reprogramar',
        targetNodeId: 'n5-inb-reschedule',
        tone: 'neutral',
      },
      {
        id: 'c-inb-conf-tempaddr',
        labelEn: 'Cannot host at home → One-time Temp Address',
        labelEs: 'No puede recibir en su casa → Dirección temporal',
        targetNodeId: 'n5-inb-temp-address',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n5-inb-temp-address',
    stepNumber: 5,
    shortLabelEn: 'S5 · Temp Address',
    shortLabelEs: 'P5 · Dir. temporal',
    titleEn: 'Inbound Flow: One-Time Temporary Visit Address',
    titleEs: 'Flujo Inbound: Dirección Temporal (Solo Esta Visita)',
    segments: [
      {
        kind: 'spoken',
        text: 'Thank you for verifying your information. Yes, we can note a temporary address for this one visit only—such as a neighbor’s or family member’s home—as long as it is a safe, private space within our service area.\n\nThis is strictly a one-time visit note and will not change your official Clover Health mailing address. Your Clover mail will continue going to your regular home address.\n',
      },
      {
        kind: 'instruction',
        text: 'Capture the temporary address clearly in appointment notes below (and confirm parking/pets at that location). Explicitly confirm their official Clover mailing address stays unchanged.',
      },
    ],
    memorizeText:
      'Yes, we can note a temporary address for this one visit only as long as it is a safe, private space in our service area. This is strictly a one-time visit note and will not change your official Clover Health mailing address.',
    keyTokens: [
      'temporary address',
      'one visit only',
      'safe, private space',
      'will not change your official Clover Health mailing address',
    ],
    complianceEs:
      'Deja clarísimo que es una nota de dirección temporal SOLO para esta visita y que su correo de Clover Health seguirá llegando a su casa habitual.',
    complianceEn:
      'Reassure clearly that the temporary address is for this ONE visit only and will NOT change their official Clover Health mailing address.',
    choices: [
      {
        id: 'c-inb-tmp-inhome',
        labelEn: 'Update visit & parking notes → Step 7 In-Home',
        labelEs: 'Confirmar visita y notas → Paso 7 In-Home',
        hintEn: 'Review date/block, pets & parking at the temporary location',
        hintEs: 'Confirmar horario, mascotas y parqueo en el lugar temporal',
        targetNodeId: 'n7-schedule-inhome',
        tone: 'primary',
      },
      {
        id: 'c-inb-tmp-virtual',
        labelEn: 'Switch to Virtual Visit instead → Step 6 Virtual',
        labelEs: 'Cambiar mejor a Visita Virtual → Paso 6 Virtual',
        hintEn: 'Avoid home remodeling altogether via video',
        hintEs: 'Evitar la remodelación haciendo la visita por video',
        targetNodeId: 'n6-virtual',
        tone: 'neutral',
      },
      {
        id: 'c-inb-tmp-acw',
        labelEn: 'Temp address noted on existing appt → Step 9 ACW',
        labelEs: 'Dirección temporal anotada → Paso 9 ACW',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'neutral',
      },
      {
        id: 'c-inb-tmp-cancel',
        labelEn: 'Prefers to cancel/move until remodel ends',
        labelEs: 'Prefiere cancelar o mover tras la remodelación',
        targetNodeId: 'n5-inb-cancel',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n5-inb-missed-visit',
    stepNumber: 5,
    shortLabelEn: 'S5 · Missed Visit',
    shortLabelEs: 'P5 · Cita perdida',
    titleEn: 'Inbound Flow: Missed Appointment (No-Show) & Supervisor',
    titleEs: 'Flujo Inbound: Cita Perdida (No-Show) y Supervisor',
    isCritical: true,
    segments: [
      {
        kind: 'spoken',
        text: 'Thank you for verifying your information. I am truly sorry that no one arrived for your scheduled visit, and I completely understand how frustrating it is to wait.\n\nI cannot issue or promise the $150 reward without a completed eligible visit, because it is only credited after an eligible visit is completed. However, I can file a formal grievance right now so this is investigated, connect you with a supervisor following our escalation protocol, and help you reschedule a new visit whenever you are ready.\n',
      },
      {
        kind: 'instruction',
        text: 'CRITICAL: Stay calm and empathetic. Open Reports → Grievance to log the formal complaint immediately, follow supervisor escalation protocol, and NEVER promise the $150 reward for lost time or an uncompleted visit.',
      },
    ],
    memorizeText:
      'I am truly sorry that no one arrived for your scheduled visit, and I understand how frustrating it is to wait. I cannot issue or promise the $150 reward without a completed eligible visit, but I can file a formal grievance right now so this is investigated, connect you with a supervisor following our protocol, and help reschedule a new visit whenever you are ready.',
    keyTokens: [
      'truly sorry',
      'cannot issue or promise the $150 reward',
      'completed eligible visit',
      'formal grievance',
      'supervisor',
      'reschedule',
    ],
    complianceEs:
      'CRÍTICO: Abre Reportes → Queja (Grievance), sigue el protocolo de supervisor y NUNCA prometas el bono de $150 por una cita no completada.',
    complianceEn:
      'CRITICAL: Open Reports → Grievance, follow supervisor escalation protocol, and NEVER promise the $150 reward for a missed/uncompleted visit.',
    choices: [
      {
        id: 'c-inb-miss-resched',
        labelEn: 'Member agrees to reschedule → Step 6 Visit Type',
        labelEs: 'Acepta agendar nueva visita → Paso 6 Tipo de visita',
        hintEn: 'Choose Virtual or In-Home visit',
        hintEs: 'Elegir visita Virtual o In-Home',
        targetNodeId: 'n6-select',
        tone: 'primary',
      },
      {
        id: 'c-inb-miss-acw',
        labelEn: 'Grievance logged / Escalated to Supervisor → Step 9 ACW',
        labelEs: 'Queja registrada / Escalado a Supervisor → Paso 9 ACW',
        hintEn: 'Auto-flags Grievance in CRM & Reports checklist',
        hintEs: 'Activa bandera de Queja automáticamente en CRM/Reportes',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'danger',
      },
      {
        id: 'c-inb-miss-faq',
        labelEn: 'Open Missed Visit / Reward FAQs',
        labelEs: 'Abrir FAQs de Cita Perdida y Recompensa',
        openRightTab: 'objections',
        tone: 'caution',
      },
      {
        id: 'c-inb-miss-cancel',
        labelEn: 'Wants to cancel any pending visit → Cancel Flow',
        labelEs: 'Quiere cancelar cita pendiente → Flujo Cancelar',
        targetNodeId: 'n5-inb-cancel',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n5-inb-rewards-benefits',
    stepNumber: 5,
    shortLabelEn: 'S5 · PCP / Benefits',
    shortLabelEs: 'P5 · PCP / Beneficios',
    titleEn: 'Inbound Flow: PCP Alignment, 90-Day Reward & Plan Benefits',
    titleEs: 'Flujo Inbound: PCP, Recompensa 90 Días y Beneficios',
    segments: [
      { kind: 'branch', text: '[PCP / Clover Assistant — Physical with own doctor] ' },
      {
        kind: 'spoken',
        text: 'You do not have to change doctors—you can keep seeing your primary care doctor. For a physical with your doctor to count for the Live Healthy Reward, your doctor must be aligned with Clover Assistant, which I can check for you. Otherwise, completing a no-charge Clover Care Visit with us is another eligible way to earn the $150 reward without replacing your doctor.\n\n',
      },
      { kind: 'branch', text: '[Missing Reward / 90-Day Window] ' },
      {
        kind: 'spoken',
        text: 'Once your visit is completed, providers have up to 90 days to submit the claim so Clover can verify it and credit the $150 reward to your LiveHealthy card. If more than 90 days have passed, we can escalate it, and I can transfer you to Member Services / Rewards for other ways to earn rewards.\n\n',
      },
      { kind: 'branch', text: '[Dental / Other Plan Benefits] ' },
      {
        kind: 'spoken',
        text: 'Your Clover Care Visit is optional and your Clover benefits stay active either way. Once we answer your CCV questions, I can warm-transfer you to Member Services for exact dental or plan benefit details.\n\n',
      },
      { kind: 'branch', text: '[Ongoing Caregiver / Home Aide / Meals / Housekeeping / Rides] ' },
      {
        kind: 'spoken',
        text: 'Our department handles the annual ~30-minute Clover Care Visit—not ongoing home health aide, caregiver visits every few days, housekeeping, meal, or ride services. What ongoing support is available depends on your plan benefits and the provider’s medical evaluation during your wellness visit. I can help schedule your Clover Care Visit now, and I can also warm-transfer you to Member Services or Care Management to check what support programs your plan offers.\n',
      },
      {
        kind: 'instruction',
        text: 'Read only the matching branch above. If the member also wants to book their no-charge CCV, explain the visit in Step 2 or go straight to Step 6 before transferring to Member Services / Care Management.',
      },
    ],
    memorizeText:
      'You never have to change doctors; PCP physicals count only if Clover Assistant aligned. Providers have up to 90 days to submit claims for the $150 LiveHealthy reward. CCV is voluntary and is an annual ~30-minute wellness check-in, not ongoing home aide/meals/rides. Warm-transfer to Member Services or Care Management for dental, extra benefits, or other reward activities.',
    keyTokens: [
      'do not have to change doctors',
      'Clover Assistant',
      'up to 90 days',
      'warm-transfer',
      'Member Services',
      'Care Management',
    ],
    complianceEs:
      'Lee solo la rama que corresponda. Nunca digas "cash", aclara que no debe cambiar de doctor ni necesita la CCV para mantener beneficios, y transfiere a Member Services / Care Management para beneficios externos.',
    complianceEn:
      'Read only the matching branch. Never say "cash", confirm they keep their PCP and benefits regardless, and warm-transfer to Member Services / Care Management for non-CCV benefits.',
    choices: [
      {
        id: 'c-inb-rb-schedule',
        labelEn: 'Wants to book CCV → Step 6 Visit Type',
        labelEs: 'Quiere agendar CCV → Paso 6 Tipo de visita',
        hintEn: 'Choose Virtual or In-Home directly',
        hintEs: 'Elegir visita Virtual o In-Home directo',
        targetNodeId: 'n6-select',
        tone: 'primary',
      },
      {
        id: 'c-inb-rb-explain',
        labelEn: 'Asks what the CCV is → Step 2 (Explain CCV)',
        labelEs: 'Pregunta qué es la visita → Paso 2 (Amarillo)',
        hintEn: 'Read the exact yellow mandatory explanation first',
        hintEs: 'Leer primero la explicación obligatoria en amarillo',
        targetNodeId: 'n2-pitch-inbound',
        tone: 'neutral',
      },
      {
        id: 'c-inb-rb-acw',
        labelEn: 'Transferred to Member Services / Care Mgmt → Step 9 ACW',
        labelEs: 'Transferido a Member Services / Care Mgmt → Paso 9 ACW',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'neutral',
      },
      {
        id: 'c-inb-rb-faq',
        labelEn: 'Open Full FAQs (Dental, 90 days, CA PCP, Home Aide)',
        labelEs: 'Abrir FAQs completas (Dental, 90 días, CA PCP, Hogar)',
        openRightTab: 'objections',
        tone: 'neutral',
      },
    ],
  },

  // STEP 6
  {
    id: 'n6-select',
    stepNumber: 6,
    shortLabelEn: 'S6 · Choose Rec.',
    shortLabelEs: 'P6 · Tipo recomendado',
    titleEn: 'Step 6: Recommend the Visit Type',
    titleEs: 'Paso 6: Recomendar el Tipo de Visita',
    segments: [
      {
        kind: 'instruction',
        text: 'Begin with the visit type Clover recommends for the member or campaign. Do not start by asking the member to choose among every available type. Do not promise an option until eligibility and availability are confirmed.',
      },
    ],
    memorizeText:
      'Begin with the visit type Clover recommends for the member or campaign. Do not start by asking the member to choose among every available type. Do not promise an option until eligibility and availability are confirmed.',
    keyTokens: ['visit type Clover recommends', 'not start by asking', 'eligibility and availability'],
    complianceEs: 'Regla clave del Paso 6: Comienza siempre con el tipo recomendado por Clover (Virtual o In-Home). No ofrezcas una opción sin confirmar elegibilidad y disponibilidad.',
    complianceEn: 'Key Step 6 rule: Lead with Clover’s recommended visit type (Virtual or In-Home). Do not promise an option until eligibility and availability are confirmed.',
    choices: [
      {
        id: 'c-6s-virtual',
        labelEn: 'Virtual (Video) Visit Recommended',
        labelEs: 'Visita Virtual (Video) recomendada',
        hintEn: 'Smartphone, tablet, or computer (+ NJ/GA iPad delivery)',
        hintEs: 'Teléfono, tableta o computadora (+ entrega iPad en NJ/GA)',
        targetNodeId: 'n6-virtual',
        tone: 'primary',
      },
      {
        id: 'c-6s-inhome',
        labelEn: 'In-Home (In-Person) Visit Recommended',
        labelEs: 'Visita En Persona (In-Home) recomendada',
        hintEn: 'Clover care team comes directly to the member’s home',
        hintEs: 'El equipo médico de Clover acude directamente a su hogar',
        targetNodeId: 'n6-inhome',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n6-virtual',
    stepNumber: 6,
    shortLabelEn: 'S6 · Virtual Visit',
    shortLabelEs: 'P6 · Visita Virtual',
    titleEn: 'Step 6A: Virtual (Video) Visit Recommended',
    titleEs: 'Paso 6A: Visita Virtual (Video)',
    segments: [
      {
        kind: 'spoken',
        text: 'The visit option we recommend for you is a video visit. You can complete the whole visit from anywhere using a smartphone, tablet, or computer. You do not need to travel anywhere. Do you, or does anyone in the household, have a device you can use? You can use a device belonging to a relative, caretaker, or friend, if you don’t have your own.',
      },
    ],
    memorizeText:
      'The visit option we recommend for you is a video visit. You can complete the whole visit from anywhere using a smartphone, tablet, or computer. You do not need to travel anywhere. Do you, or does anyone in the household, have a device you can use? You can use a device belonging to a relative, caretaker, or friend, if you don’t have your own.',
    keyTokens: ['video visit', 'smartphone, tablet, or computer', 'relative, caretaker, or friend'],
    complianceEs: 'Pregunta si alguien en casa tiene dispositivo (o familiar/cuidador/amigo). Si dice Sí pasa directo a horario (Paso 7); si duda o dice No, indaga el motivo.',
    complianceEn: 'Check if anyone in the household has a device (or relative/caretaker/friend). If Yes go straight to Step 7 time preference; if reluctant or No, probe the reason.',
    choices: [
      {
        id: 'c-v-yes',
        labelEn: 'Yes, has device → Choose time (Step 7)',
        labelEs: 'Sí tiene dispositivo → Elegir horario (Paso 7)',
        targetNodeId: 'n7-schedule-virtual',
        tone: 'primary',
      },
      {
        id: 'c-v-objection',
        labelEn: 'Does not want virtual / has concern → Probe reason',
        labelEs: 'No desea virtual / tiene duda → Indagar motivo',
        targetNodeId: 'n6-virtual-objection',
        tone: 'caution',
      },
      {
        id: 'c-v-njga',
        labelEn: 'NJ & GA Only — No device (iPad Delivery)',
        labelEs: 'Solo NJ y GA — Sin dispositivo (Entrega iPad)',
        hintEn: 'Disinfected iPad delivered & picked up',
        hintEs: 'Entrega y recolección de iPad desinfectado',
        targetNodeId: 'n6-ipad-nj-ga',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n6-virtual-objection',
    stepNumber: 6,
    shortLabelEn: 'S6 · Virtual Objection',
    shortLabelEs: 'P6 · Objeción Virtual',
    titleEn: 'Step 6A: Member Does Not Want Virtual',
    titleEs: 'Paso 6A: Objeción a Visita Virtual',
    segments: [
      {
        kind: 'spoken',
        text: 'I understand. Can I ask what about a video visit would not work for you? Is it using the technology, not having a device, or wanting someone there with you?\n\n',
      },
      {
        kind: 'note',
        text: 'Note: A friend or family member (son, daughter, grandson, granddaughter, neighbor) can help with technology.',
      },
    ],
    memorizeText:
      'I understand. Can I ask what about a video visit would not work for you? Is it using the technology, not having a device, or wanting someone there with you?',
    keyTokens: ['using the technology', 'not having a device', 'wanting someone there with you', 'friend or family member'],
    complianceEs: 'Identifica la causa real: tecnología (puede ayudar un familiar/vecino), sin dispositivo (iPad en NJ/GA), o preferencia presencial (In-Home).',
    complianceEn: 'Identify the real barrier: tech help (family/friend/neighbor), no device (NJ/GA iPad delivery), or wanting someone in person (In-Home).',
    choices: [
      {
        id: 'c-vo-help-virtual',
        labelEn: 'Family/friend can help → Schedule Virtual (Step 7)',
        labelEs: 'Familiar o amigo ayuda → Agendar Virtual (Paso 7)',
        targetNodeId: 'n7-schedule-virtual',
        tone: 'primary',
      },
      {
        id: 'c-vo-ipad',
        labelEn: 'No device (NJ & GA Only) → iPad Delivery',
        labelEs: 'Sin dispositivo (Solo NJ y GA) → Entrega de iPad',
        targetNodeId: 'n6-ipad-nj-ga',
        tone: 'caution',
      },
      {
        id: 'c-vo-inhome',
        labelEn: 'Wants in-person provider at home → Offer In-Home',
        labelEs: 'Quiere proveedor en casa → Ofrecer In-Home',
        targetNodeId: 'n6-inhome',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n6-ipad-nj-ga',
    stepNumber: 6,
    shortLabelEn: 'S6 · NJ/GA iPad',
    shortLabelEs: 'P6 · iPad NJ/GA',
    titleEn: 'New Jersey & Georgia Only — Device Delivery',
    titleEs: 'Solo Nueva Jersey y Georgia — Entrega de iPad',
    isCritical: true,
    segments: [
      { kind: 'branch', text: '[New Jersey & Georgia only - does not have a device] ' },
      {
        kind: 'spoken',
        text: 'No problem. We also offer a service where someone can deliver an iPad that has been disinfected and connect you with the nurse practitioner. They will pick up the device after the visit. Does this sound OK to you?\n\n',
      },
      {
        kind: 'instruction',
        text: 'If the member cannot do virtual, even with device delivery, check availability for an In-Home visit.',
      },
    ],
    memorizeText:
      'No problem. We also offer a service where someone can deliver an iPad that has been disinfected and connect you with the nurse practitioner. They will pick up the device after the visit. Does this sound OK to you?',
    keyTokens: ['deliver an iPad', 'disinfected', 'nurse practitioner', 'pick up the device'],
    complianceEs: 'Aplica ÚNICAMENTE a miembros en New Jersey y Georgia. Recuerda que también requiere el Consentimiento Verbatim en Paso 7.',
    complianceEn: 'Available for New Jersey & Georgia ONLY. Still requires Verbatim Telehealth Consent in Step 7.',
    choices: [
      {
        id: 'c-ipad-ok',
        labelEn: 'Sounds OK → Choose time (Step 7)',
        labelEs: 'Acepta → Elegir horario (Paso 7)',
        targetNodeId: 'n7-schedule-delivery',
        tone: 'primary',
      },
      {
        id: 'c-ipad-fallback',
        labelEn: 'Still cannot do virtual → Offer In-Home',
        labelEs: 'Aun así no puede virtual → Ofrecer In-Home',
        targetNodeId: 'n6-inhome',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n6-vow',
    stepNumber: 6,
    shortLabelEn: 'S6 · Video on Wheels',
    shortLabelEs: 'P6 · Video on Wheels',
    titleEn: 'Step 6B: Video on Wheels Recommended',
    titleEs: 'Paso 6B: Video on Wheels',
    isHighlightedReview: true,
    reviewNoteEs: 'Tachado en azul / en revisión en el PDF del 8 sept 2026 — confirma elegibilidad y capacidad local antes de ofrecerlo.',
    reviewNoteEn: 'Struck through in cyan / under review in the Sep 8, 2026 PDF — confirm local eligibility and capacity before offering.',
    segments: [
      {
        kind: 'spoken',
        text: 'The visit option we recommend is a Video on Wheels visit. For this visit, a medical assistant will come to your home and may also connect to another care provider over video while they are in your house. You do not need your own device, and you do not need to travel.',
      },
    ],
    memorizeText:
      'The visit option we recommend is a Video on Wheels visit. For this visit, a medical assistant will come to your home and may also connect to another care provider over video while they are in your house. You do not need your own device, and you do not need to travel.',
    keyTokens: ['Video on Wheels', 'medical assistant', 'connect to another care provider over video', 'not need your own device', 'not need to travel'],
    complianceEs: 'Si acepta pasa directo al Paso 7 (mañana/tarde). Si tiene objeciones, presiona No desea para indagar el motivo. Requiere Consentimiento Verbatim.',
    complianceEn: 'If member agrees, go straight to Step 7 (morning/afternoon). If hesitant, tap Does not want to probe the concern. Requires Verbatim Consent.',
    choices: [
      {
        id: 'c-vow-ok',
        labelEn: 'Yes, agrees → Choose time (Step 7)',
        labelEs: 'Sí acepta Video on Wheels → Elegir horario (Paso 7)',
        targetNodeId: 'n7-schedule-vow',
        tone: 'primary',
      },
      {
        id: 'c-vow-objection',
        labelEn: 'Does not want Video on Wheels → Probe reason',
        labelEs: 'No desea Video on Wheels → Indagar motivo',
        targetNodeId: 'n6-vow-objection',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n6-vow-objection',
    stepNumber: 6,
    shortLabelEn: 'S6 · VoW Objection',
    shortLabelEs: 'P6 · Objeción VoW',
    titleEn: 'Step 6B: Member Does Not Want Video on Wheels',
    titleEs: 'Paso 6B: Objeción a Video on Wheels',
    segments: [
      {
        kind: 'spoken',
        text: 'I understand. Can I ask what about that type of visit would not work for you?\n',
      },
      {
        kind: 'instruction',
        text: 'Listen for concerns about having someone in the home, pets, privacy, timing, or wanting a fully in-person provider. Concern with virtual part → offer In-Home. Concern with people in house → offer Virtual.',
      },
    ],
    memorizeText:
      'I understand. Can I ask what about that type of visit would not work for you?',
    keyTokens: ['what about that type of visit', 'virtual part → In-Home', 'people in house → Virtual'],
    complianceEs: 'Respaldo exacto: problema con el video → ofrece In-Home; problema con alguien en casa → ofrece Virtual.',
    complianceEn: 'Exact fallback: dislikes video → offer In-Home; dislikes person in home → offer Virtual.',
    choices: [
      {
        id: 'c-vowo-ok',
        labelEn: 'Concern resolved → Schedule Video on Wheels (Step 7)',
        labelEs: 'Se resolvió la duda → Agendar Video on Wheels (Paso 7)',
        targetNodeId: 'n7-schedule-vow',
        tone: 'primary',
      },
      {
        id: 'c-vowo-inhome',
        labelEn: 'Dislikes video part → Offer In-Home',
        labelEs: 'No quiere la parte de video → Ofrecer In-Home',
        targetNodeId: 'n6-inhome',
        tone: 'caution',
      },
      {
        id: 'c-vowo-virtual',
        labelEn: 'Does not want person in home → Offer Virtual',
        labelEs: 'No quiere personas en casa → Ofrecer Virtual',
        targetNodeId: 'n6-virtual',
        tone: 'neutral',
      },
    ],
  },
  {
    id: 'n6-inhome',
    stepNumber: 6,
    shortLabelEn: 'S6 · In-Home',
    shortLabelEs: 'P6 · In-Home',
    titleEn: 'Step 6C: In-Home Visit Recommended',
    titleEs: 'Paso 6C: Visita In-Home (a domicilio)',
    segments: [
      {
        kind: 'spoken',
        text: 'The visit option we recommend for you is an in-person visit. A member of the care team will come to you. You can complete the visit in a place that is comfortable for you, and you do not need to travel.',
      },
    ],
    memorizeText:
      'The visit option we recommend for you is an in-person visit. A member of the care team will come to you. You can complete the visit in a place that is comfortable for you, and you do not need to travel.',
    keyTokens: ['in-person visit', 'care team will come to you', 'comfortable for you', 'not need to travel'],
    complianceEs: 'Si acepta pasa directo al Paso 7 (mañana/tarde). Si no quiere visitas en casa o duda, presiona No desea para indagar sin presionar.',
    complianceEn: 'If member agrees, go straight to Step 7 (morning/afternoon). If hesitant about home entry, tap Does not want to probe gently.',
    choices: [
      {
        id: 'c-ih-ok',
        labelEn: 'Yes, agrees → Choose time (Step 7)',
        labelEs: 'Sí acepta In-Home → Elegir horario (Paso 7)',
        targetNodeId: 'n7-schedule-inhome',
        tone: 'primary',
      },
      {
        id: 'c-ih-objection',
        labelEn: 'Does not want someone in home → Probe reason',
        labelEs: 'No desea a alguien en casa → Indagar motivo',
        targetNodeId: 'n6-inhome-objection',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n6-inhome-objection',
    stepNumber: 6,
    shortLabelEn: 'S6 · In-Home Objection',
    shortLabelEs: 'P6 · Objeción In-Home',
    titleEn: 'Step 6C: Member Does Not Want In-Home',
    titleEs: 'Paso 6C: Objeción a Visita In-Home',
    segments: [
      {
        kind: 'spoken',
        text: 'I understand. Can I ask what makes an in-person visit difficult for you?\n',
      },
      {
        kind: 'instruction',
        text: 'See whether the concern can be managed. If not, offer a virtual visit. If the concern is timing, offer another date or time. Do not pressure the member to explain.',
      },
    ],
    memorizeText:
      'I understand. Can I ask what makes an in-person visit difficult for you?',
    keyTokens: ['in-person visit difficult', 'offer a virtual visit', 'Do not pressure'],
    complianceEs: 'No presiones al miembro a explicarse. Si no quiere visitas en casa o tiene mascotas que no puede separar → ofrece Virtual.',
    complianceEn: 'Never pressure the member to explain. If home entry or pets are an issue → offer a Virtual visit.',
    choices: [
      {
        id: 'c-iho-ok',
        labelEn: 'Concern managed / timing issue → Schedule In-Home (Step 7)',
        labelEs: 'Se gestionó / era tema de horario → Agendar In-Home (Paso 7)',
        targetNodeId: 'n7-schedule-inhome',
        tone: 'primary',
      },
      {
        id: 'c-iho-virtual',
        labelEn: 'Does not want anyone in home → Offer Virtual',
        labelEs: 'No quiere nadie en casa → Ofrecer Visita Virtual',
        targetNodeId: 'n6-virtual',
        tone: 'caution',
      },
      {
        id: 'c-iho-decline',
        labelEn: 'Declines visit altogether → Go to Decline (Step 4)',
        labelEs: 'Rechaza la visita por completo → Ir a Declinar (Paso 4)',
        targetNodeId: 'n4-decline',
        tone: 'neutral',
      },
    ],
  },

  // STEP 7
  {
    id: 'n7-schedule-virtual',
    stepNumber: 7,
    shortLabelEn: 'S7 · Slot (Virtual)',
    shortLabelEs: 'P7 · Cita Virtual',
    titleEn: 'Step 7: Schedule Virtual Visit & Link Method',
    titleEs: 'Paso 7: Agendar Visita Virtual y enlace',
    segments: [
      { kind: 'spoken', text: 'Which is usually easier for you: morning or afternoon?\n' },
      { kind: 'instruction', text: 'Offer two specific appointments (Mon–Fri blocks, or weekend if available) after the member answers.\n' },
      { kind: 'spoken', text: 'I have ' },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
      { kind: 'spoken', text: ' or ' },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
      { kind: 'spoken', text: '. Which works better for you?\n' },
      {
        kind: 'instruction',
        text: 'Discreet real-time notice (optional): "Since our schedule updates in real time, I’ll lock that spot in for you right away as soon as you pick one."\n',
      },
      { kind: 'branch', text: '[Neither works] ' },
      { kind: 'spoken', text: 'No problem. What day of the week usually works best?\n\n' },
      { kind: 'note', text: 'Additional for virtual:\n' },
      {
        kind: 'spoken',
        text: 'We will send you a link by text or email. Which would you prefer?\nWhat phone number or email address should we use?\n',
      },
      { kind: 'instruction', text: 'Let the member know the care team can help with connection problems.' },
    ],
    memorizeText:
      'Which is usually easier for you: morning or afternoon? I have <Day, Date, Time Window> or <Day, Date, Time Window>. Which works better for you? No problem. What day of the week usually works best? We will send you a link by text or email. Which would you prefer? What phone number or email address should we use?',
    keyTokens: ['morning or afternoon', 'works better for you', 'day of the week', 'link by text or email', 'phone number or email address'],
    complianceEs: 'Ofrece siempre 2 citas específicas. Confirma text o email y recuerda que el equipo ayuda con problemas de conexión. Siguiente obligatorio: Consentimiento Verbatim.',
    complianceEn: 'Always offer 2 specific slots, confirm text vs. email, and mention connection help. Mandatory next: Verbatim Consent.',
    choices: [
      {
        id: 'c-s7v-consent',
        labelEn: 'Slot picked → MANDATORY Read Verbatim Consent',
        labelEs: 'Horario elegido → OBLIGATORIO Consentimiento Verbatim',
        targetNodeId: 'n7-consent-verbatim',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n7-schedule-delivery',
    stepNumber: 7,
    shortLabelEn: 'S7 · Slot (iPad)',
    shortLabelEs: 'P7 · Cita iPad',
    titleEn: 'Step 7: Schedule Device Delivery Visit',
    titleEs: 'Paso 7: Agendar con entrega de tableta',
    segments: [
      { kind: 'spoken', text: 'Which is usually easier for you: morning or afternoon?\n' },
      { kind: 'instruction', text: 'Offer two specific appointments (Mon–Fri blocks, or weekend if available) after the member answers.\n' },
      { kind: 'spoken', text: 'I have ' },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
      { kind: 'spoken', text: ' or ' },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
      { kind: 'spoken', text: '. Which works better for you?\n' },
      {
        kind: 'instruction',
        text: 'Discreet real-time notice (optional): "Since our schedule updates in real time, I’ll lock that spot in for you right away as soon as you pick one."\n',
      },
      { kind: 'branch', text: '[Neither works] ' },
      { kind: 'spoken', text: 'No problem. What day of the week usually works best?\n\n' },
      { kind: 'note', text: 'Additional for device delivery:\n' },
      {
        kind: 'spoken',
        text: 'A member of our team will bring a tablet and help you connect. The care provider will join the visit by video.',
      },
    ],
    memorizeText:
      'Which is usually easier for you: morning or afternoon? I have <Day, Date, Time Window> or <Day, Date, Time Window>. Which works better for you? A member of our team will bring a tablet and help you connect. The care provider will join the visit by video.',
    keyTokens: ['morning or afternoon', 'bring a tablet', 'help you connect', 'join the visit by video'],
    complianceEs: 'Confirma que un miembro del equipo llevará la tableta y ayudará a conectar. Siguiente obligatorio: Consentimiento Verbatim.',
    complianceEn: 'Confirm our team brings the tablet and helps connect. Mandatory next: Verbatim Telehealth Consent.',
    choices: [
      {
        id: 'c-s7d-consent',
        labelEn: 'Slot picked → MANDATORY Read Verbatim Consent',
        labelEs: 'Horario elegido → OBLIGATORIO Consentimiento Verbatim',
        targetNodeId: 'n7-consent-verbatim',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n7-schedule-vow',
    stepNumber: 7,
    shortLabelEn: 'S7 · Slot (VoW)',
    shortLabelEs: 'P7 · Cita VoW',
    titleEn: 'Step 7: Schedule Video on Wheels Visit',
    titleEs: 'Paso 7: Agendar Video on Wheels',
    segments: [
      { kind: 'spoken', text: 'Which is usually easier for you: morning or afternoon?\n' },
      { kind: 'instruction', text: 'Offer two specific appointments (Mon–Fri blocks, or weekend if available) after the member answers.\n' },
      { kind: 'spoken', text: 'I have ' },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
      { kind: 'spoken', text: ' or ' },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
      { kind: 'spoken', text: '. Which works better for you?\n' },
      {
        kind: 'instruction',
        text: 'Discreet real-time notice (optional): "Since our schedule updates in real time, I’ll lock that spot in for you right away as soon as you pick one."\n',
      },
      { kind: 'branch', text: '[Neither works] ' },
      { kind: 'spoken', text: 'No problem. What day of the week usually works best?' },
    ],
    memorizeText:
      'Which is usually easier for you: morning or afternoon? I have <Day, Date, Time Window> or <Day, Date, Time Window>. Which works better for you? No problem. What day of the week usually works best?',
    keyTokens: ['morning or afternoon', 'works better for you', 'day of the week'],
    complianceEs: 'Video on Wheels SIEMPRE requiere leer el Consentimiento de Telesalud palabra por palabra.',
    complianceEn: 'Video on Wheels ALWAYS requires reading the Verbatim Telehealth Consent Statement.',
    choices: [
      {
        id: 'c-s7w-consent',
        labelEn: 'Slot picked → MANDATORY Read Verbatim Consent',
        labelEs: 'Horario elegido → OBLIGATORIO Consentimiento Verbatim',
        targetNodeId: 'n7-consent-verbatim',
        tone: 'caution',
      },
    ],
  },
  {
    id: 'n7-schedule-inhome',
    stepNumber: 7,
    shortLabelEn: 'S7 · Slot (In-Home)',
    shortLabelEs: 'P7 · Cita In-Home',
    titleEn: 'Step 7: Schedule In-Home Visit',
    titleEs: 'Paso 7: Agendar Visita In-Home',
    segments: [
      { kind: 'spoken', text: 'Which is usually easier for you: morning or afternoon?\n' },
      { kind: 'instruction', text: 'Offer two specific appointments (Mon–Fri blocks, or weekend if available) after the member answers.\n' },
      { kind: 'spoken', text: 'I have ' },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
      { kind: 'spoken', text: ' or ' },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
      { kind: 'spoken', text: '. Which works better for you?\n' },
      {
        kind: 'instruction',
        text: 'Discreet real-time notice (optional): "Since our schedule updates in real time, I’ll lock that spot in for you right away as soon as you pick one."\n',
      },
      { kind: 'branch', text: '[Neither works] ' },
      { kind: 'spoken', text: 'No problem. What day of the week usually works best?\n\n' },
      { kind: 'instruction', text: 'Telehealth Consent Statement applies to Virtual visits ONLY — proceed to Step 8 for In-Home.' },
    ],
    memorizeText:
      'Which is usually easier for you: morning or afternoon? I have <Day, Date, Time Window> or <Day, Date, Time Window>. Which works better for you? No problem. What day of the week usually works best?',
    keyTokens: ['morning or afternoon', 'works better for you', 'day of the week'],
    complianceEs: 'Para In-Home puro no se lee el consentimiento de telesalud; pasa directo a Confirmar y Cerrar (con aviso de mascotas y llamada previa).',
    complianceEn: 'Pure In-Home does not require Telehealth Consent; proceed to Step 8 (with call-before-arriving and pet safety instructions).',
    choices: [
      {
        id: 'c-s7ih-step8',
        labelEn: 'Slot confirmed → Step 8 Confirm (In-Home)',
        labelEs: 'Horario confirmado → Paso 8 Confirmar (In-Home)',
        targetNodeId: 'n8-recap-inhome',
        tone: 'primary',
      },
    ],
  },
  {
    id: 'n7-consent-verbatim',
    stepNumber: 7,
    shortLabelEn: 'S7 · VERBATIM Consent',
    shortLabelEs: 'P7 · Consentimiento',
    titleEn: 'Consent Statement — Virtual Visits Only (READ VERBATIM)',
    titleEs: 'Consentimiento de Telesalud — Solo Virtual (LECTURA LITERAL)',
    isVerbatim: true,
    isCritical: true,
    segments: [
      {
        kind: 'spoken',
        text: 'READ VERBATIM: All Clover Health members have access to our Clover Care Visit program. During the Clover Care Visit, a Nurse Practitioner will review and discuss your medical history, based on the information available.\n\nYour Clover Care Visit will occur via telehealth or telemedicine, which means they’ll be using telephone or video calls to support clinical care. While there are many benefits to telehealth, including ease of access to medical care, there are some potential risks.\n\nTo help prevent a breach of privacy of personal medical information, please try to choose a private location. This will reduce the risk of privacy concerns if there are no persons nearby that may overhear you.\n\nDo you authorize Clover Health to share your medical information with your doctors, as appropriate, to coordinate your care?',
        highlight: true,
      },
    ],
    memorizeText:
      'All Clover Health members have access to our Clover Care Visit program. During the Clover Care Visit, a Nurse Practitioner will review and discuss your medical history, based on the information available. Your Clover Care Visit will occur via telehealth or telemedicine, which means they\'ll be using telephone or video calls to support clinical care. While there are many benefits to telehealth, including ease of access to medical care, there are some potential risks. To help prevent a breach of privacy of personal medical information, please try to choose a private location. This will reduce the risk of privacy concerns if there are no persons nearby that may overhear you. Do you authorize Clover Health to share your medical information with your doctors, as appropriate, to coordinate your care?',
    keyTokens: [
      'Nurse Practitioner',
      'medical history',
      'telehealth or telemedicine',
      'telephone or video calls',
      'potential risks',
      'breach of privacy',
      'private location',
      'overhear you',
      'authorize Clover Health',
      'share your medical information',
      'coordinate your care',
    ],
    complianceEs: 'OBLIGATORIO LEER PALABRA POR PALABRA sin resumir ni omitir riesgos de privacidad ni la pregunta final de autorización.',
    complianceEn: 'MUST BE READ WORD FOR WORD. Do not summarize risks, private location advice, or the authorization question.',
    choices: [
      {
        id: 'c-cons-yes-auto',
        labelEn: '[Yes] Authorizes → Step 8 Confirm Visit',
        labelEs: '[Sí] Autoriza → Paso 8 Confirmar Visita',
        hintEn: 'Continue to Step 8 Video Visit confirmation & prep',
        hintEs: 'Ir a Paso 8 Confirmación y preparación de Video',
        targetNodeId: 'n8-recap-virtual',
        tone: 'primary',
      },
      {
        id: 'c-cons-no',
        labelEn: '[No] Member hesitates or says No',
        labelEs: '[No] Duda o dice que no autoriza',
        hintEn: 'Clarify permission is required and ask once more',
        hintEs: 'Aclarar que se requiere permiso y repetir una vez',
        targetNodeId: 'n7-consent-retry',
        tone: 'danger',
      },
    ],
  },
  {
    id: 'n7-consent-retry',
    stepNumber: 7,
    shortLabelEn: 'S7 · Consent [No]',
    shortLabelEs: 'P7 · Cons. [No]',
    titleEn: 'If Member Says [No] to Consent (Ask Once More)',
    titleEs: 'Si dice [No] al consentimiento (preguntar 1 vez más)',
    isCritical: true,
    segments: [
      { kind: 'branch', text: '[No] ' },
      {
        kind: 'spoken',
        text: 'I understand. We do need your permission to schedule this type of visit. Do you authorize Clover Health to share your medical information with your doctors, as appropriate, to coordinate your care?',
      },
    ],
    memorizeText:
      'I understand. We do need your permission to schedule this type of visit. Do you authorize Clover Health to share your medical information with your doctors, as appropriate, to coordinate your care?',
    keyTokens: ['need your permission', 'authorize Clover Health', 'coordinate your care'],
    complianceEs: 'Aclara con respeto que necesitamos ese permiso para agendar esta modalidad y repite la pregunta una sola vez.',
    complianceEn: 'Calmly clarify permission is required for this visit type and ask once more.',
    choices: [
      {
        id: 'c-cr-yes',
        labelEn: '[Yes] Now authorizes → Step 8 Confirm',
        labelEs: '[Sí] Ahora autoriza → Paso 8 Confirmar',
        targetNodeId: 'n8-recap-virtual',
        tone: 'primary',
      },
      {
        id: 'c-cr-stillno',
        labelEn: '[If still no] Cannot schedule',
        labelEs: '[Si sigue diciendo No] No se puede agendar',
        targetNodeId: 'n7-consent-denied',
        tone: 'danger',
      },
    ],
  },
  {
    id: 'n7-consent-denied',
    stepNumber: 7,
    shortLabelEn: 'S7 · Still No',
    shortLabelEs: 'P7 · Cons. Rechazado',
    titleEn: 'If Still No — Cannot Schedule Without Permission',
    titleEs: 'Si sigue diciendo No — Cierre sin agendar',
    isCritical: true,
    segments: [
      { kind: 'branch', text: '[If still no] ' },
      {
        kind: 'spoken',
        text: 'I understand. Unfortunately, we cannot schedule this type of visit without this permission. If you change your mind, please call us back at 1-888-778-1478 (TTY 711) or the number on the back of your Clover member ID card, on Monday to Friday from 8 am to 6 pm Eastern time. Thank you for choosing Clover Health.',
      },
    ],
    memorizeText:
      'I understand. Unfortunately, we cannot schedule this type of visit without this permission. If you change your mind, please call us back at 1-888-778-1478 (TTY 711) or the number on the back of your Clover member ID card, on Monday to Friday from 8 am to 6 pm Eastern time. Thank you for choosing Clover Health.',
    keyTokens: ['cannot schedule', 'without this permission', '1-888-778-1478', 'TTY 711', '8 am to 6 pm Eastern time'],
    complianceEs: 'No agendes la visita. Entrega el teléfono 1-888-778-1478 (TTY 711), horario ET y documenta en ACW.',
    complianceEn: 'Do not schedule. Provide 1-888-778-1478 (TTY 711), Eastern hours, and document in ACW.',
    choices: [
      {
        id: 'c-cd-acw',
        labelEn: 'Log Consent Declined in Step 9 ACW',
        labelEs: 'Documentar en Paso 9 ACW',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'primary',
      },
    ],
  },
  {
    id: 'n7-slot-taken',
    stepNumber: 7,
    shortLabelEn: 'S7 · Slot Taken',
    shortLabelEs: 'P7 · Cita tomada',
    titleEn: 'Slot Taken Recovery — Offer Closest Alternatives',
    titleEs: 'Recuperación rápida — Cita tomada en tiempo real',
    isCritical: true,
    segments: [
      {
        kind: 'spoken',
        text: 'I’m so sorry about that, ',
      },
      { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
      {
        kind: 'spoken',
        text: '. Because our schedule updates in real time across our team, another representative just reserved that exact spot a moment ago.\n\nLet’s grab the closest opening right away so we don’t lose it. I currently have ',
      },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
      { kind: 'spoken', text: ' or ' },
      { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
      { kind: 'spoken', text: ' open right now. Which of those works better for you?\n' },
      {
        kind: 'instruction',
        text: 'Pick and confirm the replacement slot below. If telehealth consent was already obtained (or this is In-Home), you will go straight back to Step 8 without repeating consent.',
      },
    ],
    memorizeText:
      'I\'m so sorry about that, <Preferred Name>. Because our schedule updates in real time across our team, another representative just reserved that exact spot a moment ago. Let\'s grab the closest opening right away so we don\'t lose it. I currently have <Slot 1> or <Slot 2> open right now. Which of those works better for you?',
    keyTokens: ['updates in real time', 'closest opening', '<Slot 1>', '<Slot 2>'],
    complianceEs: 'Mantén la calma y ofrece 2 horarios cercanos al instante. Al confirmar el reemplazo, la app detecta si ya dio consentimiento para volver directo al Paso 8 sin repetirlo.',
    complianceEn: 'Stay calm and offer 2 close openings right away. Confirming automatically returns to Step 8 if consent was already given (or In-Home), otherwise to Verbatim Consent.',
    choices: [
      {
        id: 'c-st-continue',
        labelEn: 'New slot confirmed → Continue flow',
        labelEs: 'Nueva cita confirmada → Continuar flujo',
        hintEn: 'Auto-routes to Step 8 Recap (if consent done / In-Home) or Verbatim Consent',
        hintEs: 'Va directo a Paso 8 (si ya dio consentimiento / In-Home) o a Consentimiento',
        targetNodeId: 'n8-recap-virtual',
        tone: 'primary',
      },
      {
        id: 'c-st-callback',
        labelEn: 'No other time works → Ask for Callback',
        labelEs: 'Ningún horario sirve → Pedir Callback',
        targetNodeId: 'n1-callback',
        tone: 'caution',
      },
    ],
  },

  // STEP 8
  {
    id: 'n8-recap-virtual',
    stepNumber: 8,
    shortLabelEn: 'S8 · Recap (Video)',
    shortLabelEs: 'P8 · Resumen Video',
    titleEn: 'Step 8: Confirm Details & Video Prep',
    titleEs: 'Paso 8: Confirmar cita y preparación (Video)',
    segments: [
      {
        kind: 'spoken',
        text: 'Great. Your Clover Care Visit is scheduled. Do you have a pen and paper handy to take note of your appointment details?\n• Date: ',
      },
      { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
      { kind: 'spoken', text: '\n• Time: ' },
      { kind: 'variable', text: '<Time or Time Window>', varKey: '<Time or Time Window>' },
      { kind: 'spoken', text: '\n• Visit type: ' },
      { kind: 'variable', text: '<Video / In-home / Virtual>', varKey: '<Video / In-home / Video on Wheels / Virtual>' },
      { kind: 'spoken', text: '\n• Location or contact method: ' },
      { kind: 'variable', text: '<Confirmed Address / Phone / Email>', varKey: '<Confirmed Address / Phone / Email>' },
      {
        kind: 'spoken',
        text: '\n\nThe visit will take about 30 minutes. Please have your medicine bottles or an up-to-date medicine list ready. Please also write down any questions you want to ask.\n\n',
      },
      { kind: 'note', text: 'For a video visit:\n' },
      {
        kind: 'spoken',
        text: 'Please charge your phone or tablet before the visit. Our nurse will call you about 15 minutes before to tell you when to join the video visit.',
      },
    ],
    memorizeText:
      'Great. Your Clover Care Visit is scheduled. Do you have a pen and paper handy to take note of your appointment details? The visit will take about 30 minutes. Please have your medicine bottles or an up-to-date medicine list ready. Please also write down any questions you want to ask. Please charge your phone or tablet before the visit. Our nurse will call you about 15 minutes before to tell you when to join the video visit.',
    keyTokens: ['pen and paper', '30 minutes', 'medicine bottles', 'up-to-date medicine list', 'write down any questions', 'charge your phone or tablet', '15 minutes before'],
    complianceEs: 'Pide que tome nota, recapitula los 4 datos de la cita, pide medicinas + preguntas, indica cargar el dispositivo y avisa la llamada 15 minutos antes.',
    complianceEn: 'Ask member to take note, recap all 4 appointment fields, medicine bottles/list + questions, charge device, and nurse call 15 minutes before.',
    choices: [
      {
        id: 'c-s8v-close',
        labelEn: 'Continue to Reminder, Teach-Back & Close',
        labelEs: 'Seguir a Recordatorio, Teach-Back y Cierre',
        targetNodeId: 'n8-close',
        tone: 'primary',
      },
    ],
  },
  {
    id: 'n8-recap-inhome',
    stepNumber: 8,
    shortLabelEn: 'S8 · Recap (Home)',
    shortLabelEs: 'P8 · Resumen Casa',
    titleEn: 'Step 8: Confirm Details & In-Home Prep',
    titleEs: 'Paso 8: Confirmar cita y preparación (In-Home)',
    segments: [
      {
        kind: 'spoken',
        text: 'Great. Your Clover Care Visit is scheduled. Do you have a pen and paper handy to take note of your appointment details?\n• Date: ',
      },
      { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
      { kind: 'spoken', text: '\n• Time: ' },
      { kind: 'variable', text: '<Time or Time Window>', varKey: '<Time or Time Window>' },
      { kind: 'spoken', text: '\n• Visit type: ' },
      { kind: 'variable', text: '<Video / In-home / Virtual>', varKey: '<Video / In-home / Video on Wheels / Virtual>' },
      { kind: 'spoken', text: '\n• Location or contact method: ' },
      { kind: 'variable', text: '<Confirmed Address / Phone / Email>', varKey: '<Confirmed Address / Phone / Email>' },
      {
        kind: 'spoken',
        text: '\n\nThe visit will take about 30 minutes. Please have your medicine bottles or an up-to-date medicine list ready. Please also write down any questions you want to ask.\n\n',
      },
      { kind: 'note', text: 'For an in-home visit:\n' },
      {
        kind: 'spoken',
        text: 'A medical professional from our care team will call before arriving.',
      },
    ],
    memorizeText:
      'Great. Your Clover Care Visit is scheduled. Do you have a pen and paper handy to take note of your appointment details? The visit will take about 30 minutes. Please have your medicine bottles or an up-to-date medicine list ready. Please also write down any questions you want to ask. A medical professional from our care team will call before arriving.',
    keyTokens: ['pen and paper', '30 minutes', 'medicine bottles', 'up-to-date medicine list', 'call before arriving'],
    complianceEs: 'Pide que tome nota, recapitula los 4 datos, pide medicinas + preguntas y avisa la llamada antes de llegar (mascotas y parking ya se cubrieron en el Paso 7).',
    complianceEn: 'Ask member to take note, recap all 4 fields, medicine bottles/list + questions, and advise the care team will call before arriving (pets & parking already covered in Step 7).',
    choices: [
      {
        id: 'c-s8ih-close',
        labelEn: 'Continue to Reminder, Teach-Back & Close',
        labelEs: 'Seguir a Recordatorio, Teach-Back y Cierre',
        targetNodeId: 'n8-close',
        tone: 'primary',
      },
    ],
  },
  {
    id: 'n8-close',
    stepNumber: 8,
    shortLabelEn: 'S8 · Teach-Back & Close',
    shortLabelEs: 'P8 · Cierre y Teach-Back',
    titleEn: 'Step 8: Reminder Numbers, Teach-Back & Goodbye',
    titleEs: 'Paso 8: Teléfonos, Teach-Back y Despedida',
    isCritical: true,
    segments: [
      {
        kind: 'spoken',
        text: 'You will receive a reminder call the day before your appointment. If you need to change the appointment, call 1-888-778-1478 (TTY 711) or the number on the back of your Clover ID card.\n\nJust to make sure I explained everything clearly, can you tell me the day and type of visit we scheduled?\n',
      },
      { kind: 'instruction', text: 'Correct any misunderstanding and confirm again.\n\n' },
      { kind: 'spoken', text: 'Thank you for taking the time to schedule your visit, ' },
      { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
      {
        kind: 'spoken',
        text: '. We look forward to speaking with you. Before we finish, is there anything else you need help with from Clover?\n',
      },
      { kind: 'instruction', text: 'Answer the question or offer an approved warm transfer.\n' },
      { kind: 'spoken', text: 'Thank you for being a Clover member. Have a good day.' },
    ],
    memorizeText:
      'You will receive a reminder call the day before your appointment. If you need to change the appointment, call 1-888-778-1478 (TTY 711) or the number on the back of your Clover ID card. Just to make sure I explained everything clearly, can you tell me the day and type of visit we scheduled? Thank you for taking the time to schedule your visit, <Preferred Name>. We look forward to speaking with you. Before we finish, is there anything else you need help with from Clover? Thank you for being a Clover member. Have a good day.',
    keyTokens: ['reminder call the day before', '1-888-778-1478', 'TTY 711', 'day and type of visit', 'anything else you need help with'],
    complianceEs: 'Cambios/cancelaciones = 1-888-778-1478 (TTY 711) o el número detrás de la tarjeta Clover. Haz siempre el teach-back antes de despedirte.',
    complianceEn: 'Reschedule/Cancel = 1-888-778-1478 (TTY 711) or back of Clover ID card. Always run teach-back before goodbye.',
    choices: [
      {
        id: 'c-s8-acw',
        labelEn: 'Call Complete → Step 9 After-Call Work',
        labelEs: 'Llamada finalizada → Paso 9 ACW',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'primary',
      },
    ],
  },

  // STEP 9
  {
    id: 'n9-acw',
    stepNumber: 9,
    shortLabelEn: 'S9 · ACW (15 items)',
    shortLabelEs: 'P9 · ACW (15 ítems)',
    titleEn: 'Step 9: After-Call Work (15 Documentation Fields)',
    titleEs: 'Paso 9: Trabajo Post-Llamada (15 campos)',
    segments: [
      {
        kind: 'instruction',
        text: 'Document all 15 official items in the ACW panel on the right before placing your next call:\n1. Verification completed (Yes/No) · 2. Visit scheduled (Yes/No) · 3. Visit type · 4. Appointment date & time · 5. Address or virtual contact confirmed · 6. Consent obtained (when required) · 7. Language or accessibility needs · 8. Caregiver involvement requested · 9. Member’s stated concern or goal · 10. Medicines-ready instruction provided · 11. Reminder process explained · 12. Callback scheduled · 13. Decline reason · 14. Do-not-call request · 15. Additional member need & disposition.',
      },
    ],
    memorizeText:
      'Verification completed, Visit scheduled, Visit type, Appointment date and time, Address or virtual contact confirmed, Consent obtained when required, Language or accessibility needs, Caregiver involvement requested, Member stated concern or goal, Medicines-ready instruction provided, Reminder process explained, Callback scheduled, Decline reason, Do-not-call request, Additional member need and disposition.',
    keyTokens: ['Verification completed', 'Visit type', 'Consent obtained', 'Language or accessibility', 'Caregiver involvement', 'Medicines-ready', 'Reminder process', 'Do-not-call', 'disposition'],
    complianceEs: 'Completa la lista interactiva de 15 puntos en el panel derecho (pestaña ACW) para cerrar la disposición sin omisiones.',
    complianceEn: 'Check off all applicable fields in the Right Dock ACW tab before starting your next call.',
    choices: [
      {
        id: 'c-s9-open-acw',
        labelEn: 'Open 15-Item ACW Checklist on Right Dock',
        labelEs: 'Abrir checklist ACW en el panel derecho',
        openRightTab: 'acw',
        tone: 'neutral',
      },
      {
        id: 'c-s9-restart',
        labelEn: 'Start Another Call Flow from Step 1',
        labelEs: 'Iniciar nuevo recorrido desde Paso 1',
        targetNodeId: 'n1-entry',
        tone: 'primary',
      },
    ],
  },

  // VOICEMAIL
  {
    id: 'n-voicemail',
    stepNumber: 0,
    shortLabelEn: 'Voicemail',
    shortLabelEs: 'Buzón de voz',
    titleEn: 'Approved Outbound Voicemail Script',
    titleEs: 'Guion Oficial de Buzón de Voz',
    isVerbatim: true,
    isCritical: true,
    segments: [
      { kind: 'spoken', text: 'Hello. This message is for ' },
      { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
      { kind: 'spoken', text: '.\n\nMy name is ' },
      { kind: 'variable', text: '<Agent Name>', varKey: '<Agent Name>' },
      {
        kind: 'spoken',
        text: ', and I’m calling from Clover Health about a no-cost benefit available to Clover members. These services may make you eligible to receive up to $150 reward dollars.\n\nPlease call us back at your earliest convenience at 1-888-778-1478 (TTY 711). We are available Monday through Friday from 8:00 am to 6 pm Eastern Time. You may also call the number on the back of your Clover member ID card and ask about a Clover Care Visit. Have a wonderful day!',
      },
    ],
    memorizeText:
      'Hello. This message is for <Preferred Name>. My name is <Agent Name>, and I\'m calling from Clover Health about a no-cost benefit available to Clover members. These services may make you eligible to receive up to $150 reward dollars. Please call us back at your earliest convenience at 1-888-778-1478 (TTY 711). We are available Monday through Friday from 8:00 am to 6 pm Eastern Time. You may also call the number on the back of your Clover member ID card and ask about a Clover Care Visit. Have a wonderful day!',
    keyTokens: [
      '<Preferred Name>',
      '<Agent Name>',
      'Clover Health',
      'no-cost benefit',
      'up to $150 reward dollars',
      '1-888-778-1478',
      'TTY 711',
      'Monday through Friday',
      '8:00 am to 6 pm Eastern Time',
      'Clover Care Visit',
    ],
    complianceEs: 'Deja el mensaje completo despacio y sin mencionar condiciones de salud ni visitas previas (HIPAA).',
    complianceEn: 'Deliver slowly and verbatim without mentioning any personal medical info (HIPAA safe).',
    choices: [
      {
        id: 'c-vm-acw',
        labelEn: 'Message Left → Step 9 ACW',
        labelEs: 'Mensaje dejado → Paso 9 ACW',
        targetNodeId: 'n9-acw',
        openRightTab: 'acw',
        tone: 'primary',
      },
      {
        id: 'c-vm-back',
        labelEn: 'Back to Step 1',
        labelEs: 'Volver a Paso 1',
        targetNodeId: 'n1-entry',
        tone: 'neutral',
      },
    ],
  },
];

export function getNodeById(id: string): DecisionNode {
  return DECISION_NODES.find((n) => n.id === id) ?? DECISION_NODES[0];
}
