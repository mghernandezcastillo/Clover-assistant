import { ScriptSegment } from '../types';

export interface ClinicalExampleGroup {
  id: 'vitals' | 'physical' | 'enhanced';
  titleEn: string;
  titleEs: string;
  itemsEn: string[];
  itemsEs: string[];
}

export const VISIT_EXAM_EXAMPLES: ClinicalExampleGroup[] = [
  {
    id: 'vitals',
    titleEn: 'Vital Signs Examples',
    titleEs: 'Ejemplos de signos vitales',
    itemsEn: [
      'Blood pressure',
      'Heart rate',
      'Pulse',
      'Body temperature',
      'Respiratory rate',
      'Oxygen level',
    ],
    itemsEs: [
      'Presión arterial (Blood pressure)',
      'Frecuencia cardíaca (Heart rate)',
      'Pulso (Pulse)',
      'Temperatura corporal (Body temperature)',
      'Frecuencia respiratoria (Respiratory rate)',
      'Nivel de oxígeno (Oxygen level)',
    ],
  },
  {
    id: 'physical',
    titleEn: 'Physical Exam Checks',
    titleEs: 'Revisión física (si aplica)',
    itemsEn: [
      'Listening to heart, lungs',
      'Checking throat, ears',
      'Reflexes',
      'Circulation',
    ],
    itemsEs: [
      'Escuchar corazón y pulmones (heart, lungs)',
      'Revisar garganta y oídos (throat, ears)',
      'Reflejos (Reflexes)',
      'Circulación (Circulation)',
    ],
  },
  {
    id: 'enhanced',
    titleEn: 'Enhanced Testing Examples',
    titleEs: 'Ejemplos de pruebas avanzadas (Enhanced testing)',
    itemsEn: ['Blood work', 'Lab tests', 'Diabetic foot check'],
    itemsEs: [
      'Análisis de sangre (Blood work)',
      'Pruebas de laboratorio (Lab tests)',
      'Revisión de pie diabético (Diabetic foot check)',
    ],
  },
];

export const SPANISH_NODE_SEGMENTS: Record<string, ScriptSegment[]> = {
  'n1-entry': [
    { kind: 'spoken', text: 'Hola. ¿Hablo con ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    { kind: 'spoken', text: '?\n' },
    {
      kind: 'instruction',
      text: 'Habla despacio con frases cortas. Escucha antes de responder. No expliques el motivo de la llamada a otra persona. Nunca digas que eres enfermero(a) a menos que estés autorizado(a).',
    },
  ],
  'n1-someone-else': [
    {
      kind: 'instruction',
      text: 'No expliques el motivo de la llamada ni información de salud a otra persona.\n',
    },
    { kind: 'branch', text: '[Si no es el miembro] ' },
    { kind: 'spoken', text: '¿Se encuentra disponible ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    { kind: 'spoken', text: '?' },
  ],
  'n1-third-party-consent': [
    {
      kind: 'instruction',
      text: 'NO compartas detalles médicos antes de que el miembro dé su permiso verbal. Pide escuchar brevemente al miembro en la línea o en altavoz.\n',
    },
    { kind: 'branch', text: '[A quien contestó] ' },
    {
      kind: 'spoken',
      text: 'Antes de compartir cualquier detalle, ¿podría escuchar brevemente a ',
    },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    {
      kind: 'spoken',
      text: ' para que confirme su nombre y nos dé su permiso verbal para que usted atienda esta llamada en su nombre?\n\n',
    },
    { kind: 'branch', text: '[Al Miembro] ' },
    { kind: 'spoken', text: 'Hola, ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    { kind: 'spoken', text: '. Mi nombre es ' },
    { kind: 'variable', text: '<Agent Name>', varKey: '<Agent Name>' },
    {
      kind: 'spoken',
      text: ', y le llamo de la oficina del Dr. Mark Spektor, director médico de Clover Health, su plan de salud Medicare Advantage. Esta llamada puede ser grabada con fines de calidad y capacitación.\n\n¿Cuento con su permiso verbal para hablar con ',
    },
    { kind: 'variable', text: '<Authorized Rep>', varKey: '<Authorized Rep>' },
    {
      kind: 'spoken',
      text: ' y agendar su Visita de Cuidado de Clover en su nombre el día de hoy?',
    },
  ],
  'n1-member': [
    { kind: 'spoken', text: 'Hola, ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    { kind: 'spoken', text: '. Mi nombre es ' },
    { kind: 'variable', text: '<Agent Name>', varKey: '<Agent Name>' },
    {
      kind: 'spoken',
      text: ', y le llamo de la oficina del Dr. Mark Spektor, director médico de Clover Health, su plan de salud Medicare Advantage.\n',
    },
    { kind: 'branch', text: '[Si sabemos desde cuándo es miembro] ' },
    { kind: 'spoken', text: 'Gracias por ser miembro de Clover desde ' },
    { kind: 'variable', text: '<Year>', varKey: '<Year>' },
    {
      kind: 'spoken',
      text: '.\n\nEsta llamada puede ser grabada con fines de calidad y capacitación. ¿Es un buen momento para hablar?',
    },
  ],
  'n1-callback': [
    { kind: 'branch', text: '[Si no es buen momento] ' },
    { kind: 'spoken', text: '¿En qué horario sería un buen momento para volver a llamarle?' },
  ],
  'n2-pitch': [
    {
      kind: 'spoken',
      text: 'Le llamo para ver si le gustaría agendar su visita de bienestar sin costo, que forma parte de sus beneficios de Clover.\n\nUn proveedor de atención de Clover pasará aproximadamente 30 minutos con usted en la comodidad de su hogar, así que no necesita desplazarse. Pueden revisar sus medicamentos, responder sus preguntas y ayudarle con cualquier cuidado o apoyo que necesite.\n\nEsta visita es una excelente oportunidad para revisar su salud en general y permitir que nuestros proveedores le ayuden en lo que necesite.\n\nNo tiene ningún costo para usted, y los miembros que completen una visita elegible pueden ganar una recompensa de $150. ¿Le gustaría que le ayude a encontrar un horario que le convenga?',
    },
  ],
  'n3-fork': [
    { kind: 'branch', text: '[Interesado] ' },
    {
      kind: 'spoken',
      text: 'Excelente. Puedo ayudarle a revisar los horarios disponibles. Antes de abrir su información y agendar la visita, necesito asegurarme de estar hablando con la persona correcta.\n\n',
    },
    { kind: 'branch', text: '[Dudoso / No interesado] ' },
    {
      kind: 'spoken',
      text: 'Está bien, lo entiendo. ¿Puedo preguntarle qué parte no le parece útil o qué le dificultaría hacer la visita?\n',
    },
    {
      kind: 'instruction',
      text: 'Escucha cuál es la preocupación real. No repitas inmediatamente el discurso inicial.',
    },
  ],
  'n3-interested': [
    { kind: 'branch', text: '[Interesado] ' },
    {
      kind: 'spoken',
      text: 'Excelente. Puedo ayudarle a revisar los horarios disponibles. Antes de abrir su información y agendar la visita, necesito asegurarme de estar hablando con la persona correcta.',
    },
  ],
  'n3-unsure': [
    { kind: 'branch', text: '[Dudoso / No interesado] ' },
    {
      kind: 'spoken',
      text: 'Está bien, lo entiendo. ¿Puedo preguntarle qué parte no le parece útil o qué le dificultaría hacer la visita?\n',
    },
    {
      kind: 'instruction',
      text: 'Escucha cuál es la preocupación real. No repitas inmediatamente el discurso inicial.',
    },
  ],
  'n4-concern': [
    {
      kind: 'spoken',
      text: '¿Podría contarme un poco más sobre qué le genera duda?\n\n',
    },
    {
      kind: 'instruction',
      text: 'Reconoce la preocupación, haz una pregunta útil, ofrece una solución relevante (usa el panel de Objeciones/FAQs) y pregunta una sola vez si esa solución le funcionaría.\n\n',
    },
    { kind: 'spoken', text: '¿Le gustaría que revisemos los horarios disponibles?\n' },
    { kind: 'branch', text: '[Sí] ' },
    {
      kind: 'spoken',
      text: 'Excelente. Antes de agendarla, necesito verificar que estoy hablando con la persona correcta.',
    },
  ],
  'n4-decline': [
    { kind: 'branch', text: '[No] ' },
    {
      kind: 'spoken',
      text: 'Entiendo perfectamente. Gracias por tomarse el tiempo de hablar conmigo. Si cambia de opinión, puede llamar al 201-620-9983 (TTY 711) o al número que aparece en la parte trasera de su tarjeta de miembro de Clover, de lunes a viernes de 8:00 am a 6:00 pm hora del Este.',
    },
  ],
  'n5-verify': [
    {
      kind: 'spoken',
      text: 'Para poder agendar su visita y proteger su privacidad, ¿podría por favor verificar su dirección y fecha de nacimiento, O los últimos 4 dígitos de su número de identificación de miembro de Clover Health que aparece en su tarjeta?\n\n',
    },
    {
      kind: 'instruction',
      text: 'Requiere 3 puntos de identificación: CPID, Dirección, Nombre completo, Fecha de nacimiento o Teléfono. No menciones visitas previas, doctores ni condiciones médicas hasta completar la verificación. Nunca le dictes los datos para que solo confirme.',
    },
  ],
  'n5-worried': [
    { kind: 'branch', text: '[Preocupado por verificación] ' },
    {
      kind: 'spoken',
      text: 'Entiendo perfectamente. Siempre es muy inteligente ser cuidadoso. Nunca le pediré su número de Seguro Social, información bancaria ni número de tarjeta de crédito. Usamos estas preguntas únicamente para proteger su información y asegurarnos de agendar a la persona correcta.\n\nSi prefiere llamar usted directamente a Clover, puede marcar el número que aparece detrás de su tarjeta de miembro de Clover y preguntar por una Visita de Cuidado de Clover (Clover Care Visit). ¿Le gustaría continuar ahora o prefiere llamarnos después?',
    },
  ],
  'n5-refused': [
    { kind: 'branch', text: '[No desea verificar] ' },
    {
      kind: 'spoken',
      text: 'Está bien, lo comprendo. No podemos revisar su información ni agendar la visita sin verificar su identidad. Puede llamar al número en la parte trasera de su tarjeta de miembro de Clover y preguntar por una Visita de Cuidado de Clover. Gracias por su tiempo.\n',
    },
    { kind: 'instruction', text: 'Finalizar la llamada cortésmente.' },
  ],
  'n5-verified': [
    { kind: 'branch', text: '[Verificado] ' },
    { kind: 'spoken', text: 'Muchas gracias.\n\n' },
    { kind: 'note', text: 'Generador opcional de confianza (post-verificación)\n' },
    {
      kind: 'instruction',
      text: 'Úsalo solo si está aprobado. No menciones el nombre de sus doctores salvo una razón clínica clara.\n',
    },
    { kind: 'spoken', text: 'Muchas gracias. Y gracias por ser miembro de Clover desde ' },
    { kind: 'variable', text: '<Year>', varKey: '<Year>' },
    { kind: 'spoken', text: '.\n' },
    { kind: 'branch', text: '[CCV previa] ' },
    { kind: 'spoken', text: 'Veo que tuvo una Visita de Cuidado de Clover en ' },
    { kind: 'variable', text: '<Month/Year>', varKey: '<Month/Year>' },
    { kind: 'spoken', text: '. Esta visita será muy similar.' },
  ],
  'n6-select': [
    {
      kind: 'instruction',
      text: 'Comienza siempre con el tipo de visita que Clover recomienda para este miembro o campaña. No pidas al principio que elija entre todos los tipos. No prometas una modalidad hasta confirmar elegibilidad y disponibilidad.',
    },
  ],
  'n6-virtual': [
    {
      kind: 'spoken',
      text: 'La opción de visita que recomendamos para usted es una visita por video. Puede completar toda la visita desde casa usando un teléfono inteligente, tableta o computadora, sin necesidad de viajar a ningún lugar. ¿Usted o alguien en su hogar tiene un dispositivo que pueda usar? También puede usar el dispositivo de un familiar, cuidador o amigo si no tiene uno propio.\n\n',
    },
    { kind: 'branch', text: '[Si responde que sí] ' },
    {
      kind: 'spoken',
      text: 'Puedo revisar los próximos horarios disponibles para usted. ¿Normalmente le conviene más en la mañana o en la tarde?\n\n',
    },
    { kind: 'branch', text: '[No quiere visita virtual] ' },
    {
      kind: 'spoken',
      text: 'Entiendo. ¿Puedo preguntarle qué parte de una visita por video no le funcionaría? ¿Es el uso de la tecnología, no tener un dispositivo o preferir tener a alguien ahí con usted?\n',
    },
    {
      kind: 'note',
      text: 'Nota: Un amigo o familiar (hijo, hija, nieto, nieta o vecino) puede ayudar con la tecnología.',
    },
  ],
  'n6-ipad-nj-ga': [
    { kind: 'branch', text: '[Solo Nueva Jersey y Georgia - sin dispositivo] ' },
    {
      kind: 'spoken',
      text: 'No hay problema. También ofrecemos un servicio donde alguien le lleva un iPad previamente desinfectado y le conecta con la enfermera especializada (nurse practitioner). Después de la visita pasan a recoger el dispositivo. ¿Le parece bien esta opción?\n\n',
    },
    {
      kind: 'instruction',
      text: 'Si el miembro no puede hacer la visita virtual ni con entrega de tableta, pasa a Video on Wheels.',
    },
  ],
  'n6-vow': [
    {
      kind: 'spoken',
      text: 'La opción que le recomendamos es una visita de Video on Wheels. Para esta visita, un asistente médico irá a su casa y también puede conectarle por video con otro proveedor de atención médica mientras está en su hogar. No necesita su propio dispositivo ni tiene que desplazarse.\n\nPuedo revisar los próximos horarios disponibles. ¿Por lo general prefiere en la mañana o en la tarde?\n\n',
    },
    { kind: 'branch', text: '[No desea Video on Wheels] ' },
    {
      kind: 'spoken',
      text: 'Comprendo. ¿Puedo preguntarle qué de este tipo de visita no le funcionaría?\n',
    },
    {
      kind: 'instruction',
      text: 'Escucha si la preocupación es recibir a alguien en casa, mascotas, privacidad, horario o querer un proveedor completamente en persona. Problema con el video → ofrece In-Home. Problema con visitas en casa → ofrece Virtual.',
    },
  ],
  'n6-inhome': [
    {
      kind: 'spoken',
      text: 'La opción de visita que recomendamos para usted es una visita a domicilio (In-Home). Un miembro de nuestro equipo de salud irá directamente a su hogar. Puede completar la visita en un lugar cómodo para usted y no necesita viajar.\n\nPuedo revisar los próximos horarios disponibles. ¿Normalmente prefiere en la mañana o en la tarde?\n\n',
    },
    { kind: 'branch', text: '[No quiere visitas en su casa] ' },
    {
      kind: 'spoken',
      text: 'Entiendo. ¿Puedo preguntarle qué dificulta tener una visita en su casa?\n',
    },
    {
      kind: 'instruction',
      text: 'Evalúa si la preocupación se puede manejar. Si no, ofrece una visita virtual. Si es tema de horario, ofrece otra fecha u hora. No presiones al miembro a explicarse.',
    },
  ],
  'n7-schedule-virtual': [
    {
      kind: 'spoken',
      text: '¿Qué horario suele ser más fácil para usted: mañana (8 a 12), tarde (12 a 4) o noche (4 a 8)?\n',
    },
    {
      kind: 'instruction',
      text: 'Ofrece dos citas específicas (bloques Lun–Vie o fin de semana si hay disponibilidad) después de que responda.\n',
    },
    { kind: 'spoken', text: 'Tengo disponible ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál le funciona mejor?\n' },
    {
      kind: 'instruction',
      text: 'Aviso discreto de agenda en vivo (opcional): "Como nuestro calendario se actualiza en tiempo real, apenas elija una opción se la reservo de inmediato."\n',
    },
    { kind: 'branch', text: '[Ninguna sirve] ' },
    { kind: 'spoken', text: 'No hay problema. ¿Qué día de la semana suele funcionarle mejor?\n\n' },
    { kind: 'note', text: 'Adicional para visita virtual:\n' },
    {
      kind: 'spoken',
      text: 'Le enviaremos un enlace por mensaje de texto o correo electrónico. ¿Cuál prefiere?\n¿Qué número de teléfono o dirección de correo electrónico debemos usar?\n',
    },
    {
      kind: 'instruction',
      text: 'Indica al miembro que el equipo de salud puede ayudarle si surge algún problema de conexión.',
    },
  ],
  'n7-schedule-delivery': [
    {
      kind: 'spoken',
      text: '¿Qué horario suele ser más fácil para usted: mañana (8 a 12), tarde (12 a 4) o noche (4 a 8)?\n',
    },
    {
      kind: 'instruction',
      text: 'Ofrece dos citas específicas (bloques Lun–Vie o fin de semana si hay disponibilidad) después de que responda.\n',
    },
    { kind: 'spoken', text: 'Tengo disponible ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál le funciona mejor?\n' },
    {
      kind: 'instruction',
      text: 'Aviso discreto de agenda en vivo (opcional): "Como nuestro calendario se actualiza en tiempo real, apenas elija una opción se la reservo de inmediato."\n',
    },
    { kind: 'branch', text: '[Ninguna sirve] ' },
    { kind: 'spoken', text: 'No hay problema. ¿Qué día de la semana suele funcionarle mejor?\n\n' },
    { kind: 'note', text: 'Adicional para entrega de tableta:\n' },
    {
      kind: 'spoken',
      text: 'Un miembro de nuestro equipo llevará una tableta y le ayudará a conectarse. El proveedor de atención médica se unirá a la visita por video.',
    },
  ],
  'n7-schedule-vow': [
    {
      kind: 'spoken',
      text: '¿Qué horario suele ser más fácil para usted: mañana (8 a 12), tarde (12 a 4) o noche (4 a 8)?\n',
    },
    {
      kind: 'instruction',
      text: 'Ofrece dos citas específicas (bloques Lun–Vie o fin de semana si hay disponibilidad) después de que responda.\n',
    },
    { kind: 'spoken', text: 'Tengo disponible ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál le funciona mejor?\n' },
    {
      kind: 'instruction',
      text: 'Aviso discreto de agenda en vivo (opcional): "Como nuestro calendario se actualiza en tiempo real, apenas elija una opción se la reservo de inmediato."\n',
    },
    { kind: 'branch', text: '[Ninguna sirve] ' },
    { kind: 'spoken', text: 'No hay problema. ¿Qué día de la semana suele funcionarle mejor?' },
  ],
  'n7-schedule-inhome': [
    {
      kind: 'spoken',
      text: '¿Qué horario suele ser más fácil para usted: mañana (8 a 12), tarde (12 a 4) o noche (4 a 8)?\n',
    },
    {
      kind: 'instruction',
      text: 'Ofrece dos citas específicas (bloques Lun–Vie o fin de semana si hay disponibilidad) después de que responda.\n',
    },
    { kind: 'spoken', text: 'Tengo disponible ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál le funciona mejor?\n' },
    {
      kind: 'instruction',
      text: 'Aviso discreto de agenda en vivo (opcional): "Como nuestro calendario se actualiza en tiempo real, apenas elija una opción se la reservo de inmediato."\n',
    },
    { kind: 'branch', text: '[Ninguna sirve] ' },
    { kind: 'spoken', text: 'No hay problema. ¿Qué día de la semana suele funcionarle mejor?\n\n' },
    {
      kind: 'instruction',
      text: 'El Consentimiento de Telesalud aplica SOLO a Virtual y Video on Wheels — pasa directo al Paso 8 para In-Home.',
    },
  ],
  'n7-consent-verbatim': [
    {
      kind: 'spoken',
      text: 'LEER LITERALMENTE: Todos los miembros de Clover Health tienen acceso a nuestro programa Clover Care Visit. Durante la Visita de Cuidado de Clover, una enfermera especializada (Nurse Practitioner) revisará y hablará con usted sobre su historial médico, con base en la información disponible.\n\nSu Visita de Cuidado de Clover se realizará mediante telesalud o telemedicina, lo que significa que utilizarán llamadas telefónicas o videollamadas para apoyar su atención clínica. Aunque la telesalud tiene muchos beneficios, incluida la facilidad de acceso a la atención médica, existen algunos riesgos potenciales.\n\nPara ayudar a prevenir una vulneración de la privacidad de su información médica personal, por favor trate de elegir un lugar privado. Esto reducirá el riesgo de problemas de privacidad si no hay personas cerca que puedan escucharle.\n\n¿Autoriza a Clover Health a compartir su información médica con sus médicos, según corresponda, para coordinar su atención?',
    },
  ],
  'n7-consent-retry': [
    { kind: 'branch', text: '[No] ' },
    {
      kind: 'spoken',
      text: 'Entiendo. Sí necesitamos su permiso para poder agendar este tipo de visita. ¿Autoriza a Clover Health a compartir su información médica con sus médicos, según corresponda, para coordinar su atención?',
    },
  ],
  'n7-consent-denied': [
    { kind: 'branch', text: '[Si sigue diciendo No] ' },
    {
      kind: 'spoken',
      text: 'Entiendo. Lamentablemente, no podemos agendar este tipo de visita sin este permiso. Si cambia de opinión, por favor vuelva a llamarnos al 201-620-9983 (TTY 711) o al número en la parte trasera de su tarjeta de miembro de Clover, de lunes a viernes de 8:00 am a 6:00 pm hora del Este. Gracias por elegir Clover Health.',
    },
  ],
  'n7-slot-taken': [
    { kind: 'spoken', text: 'Le pido mil disculpas, ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    {
      kind: 'spoken',
      text: '. Como nuestro calendario se actualiza en tiempo real para todo el equipo, otro representante acaba de tomar ese horario exacto hace unos segundos.\n\nApartemos de inmediato el espacio más cercano para no perderlo. Ahora mismo tengo disponible ',
    },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál de estos horarios le conviene más?\n' },
    {
      kind: 'instruction',
      text: 'Elige y confirma abajo el nuevo horario. Si ya dio su consentimiento verbatim (o es In-Home), regresarás directo al Paso 8 sin repetir el consentimiento.',
    },
  ],
  'n8-recap-virtual': [
    { kind: 'spoken', text: 'Excelente. Su Visita de Cuidado de Clover ha quedado agendada.\n• Fecha: ' },
    { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
    { kind: 'spoken', text: '\n• Horario: ' },
    { kind: 'variable', text: '<Time or Time Window>', varKey: '<Time or Time Window>' },
    { kind: 'spoken', text: '\n• Tipo de visita: ' },
    {
      kind: 'variable',
      text: '<Video / In-home / Video on Wheels / Virtual>',
      varKey: '<Video / In-home / Video on Wheels / Virtual>',
    },
    { kind: 'spoken', text: '\n• Ubicación o método de contacto: ' },
    {
      kind: 'variable',
      text: '<Confirmed Address / Phone / Email>',
      varKey: '<Confirmed Address / Phone / Email>',
    },
    {
      kind: 'spoken',
      text: '\n\nLa visita durará aproximadamente 30 minutos. Por favor tenga a mano sus frascos de medicamentos o una lista actualizada de sus medicinas, y anote cualquier pregunta que quiera hacer.\n\n',
    },
    { kind: 'note', text: 'Para una visita por video:\n' },
    {
      kind: 'spoken',
      text: 'Por favor cargue su teléfono o tableta antes de la visita. Nuestra enfermera le llamará unos 15 minutos antes para indicarle cuándo unirse a la videollamada.',
    },
  ],
  'n8-recap-inhome': [
    { kind: 'spoken', text: 'Excelente. Su Visita de Cuidado de Clover ha quedado agendada.\n• Fecha: ' },
    { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
    { kind: 'spoken', text: '\n• Horario: ' },
    { kind: 'variable', text: '<Time or Time Window>', varKey: '<Time or Time Window>' },
    { kind: 'spoken', text: '\n• Tipo de visita: ' },
    {
      kind: 'variable',
      text: '<Video / In-home / Video on Wheels / Virtual>',
      varKey: '<Video / In-home / Video on Wheels / Virtual>',
    },
    { kind: 'spoken', text: '\n• Ubicación o método de contacto: ' },
    {
      kind: 'variable',
      text: '<Confirmed Address / Phone / Email>',
      varKey: '<Confirmed Address / Phone / Email>',
    },
    {
      kind: 'spoken',
      text: '\n\nLa visita durará aproximadamente 30 minutos. Por favor tenga a mano sus frascos de medicamentos o una lista actualizada de sus medicinas, y anote cualquier pregunta que quiera hacer.\n\n',
    },
    { kind: 'note', text: 'Para una visita a domicilio (In-Home) o Video on Wheels:\n' },
    {
      kind: 'spoken',
      text: 'Un profesional médico de nuestro equipo le llamará antes de llegar. Si tiene mascotas, por favor manténgalas en otra habitación o en un área segura durante la visita.',
    },
  ],
  'n8-close': [
    {
      kind: 'spoken',
      text: 'Recibirá una llamada de recordatorio el día anterior desde el 1-888-254-7488. Le recomiendo guardar ese número en su teléfono. Si necesita cambiar su cita, llame al 201-620-9983 (TTY 711) o al número que aparece en la parte trasera de su tarjeta de Clover.\n\nSolo para asegurarme de que expliqué todo con claridad, ¿podría repetirme el día y el tipo de visita que agendamos?\n',
    },
    { kind: 'instruction', text: 'Corrige cualquier malentendido y confirma nuevamente.\n\n' },
    { kind: 'spoken', text: 'Muchas gracias por tomarse el tiempo de agendar su visita, ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    {
      kind: 'spoken',
      text: '. Esperamos conversar pronto con usted. Antes de terminar, ¿hay algo más en lo que Clover pueda ayudarle hoy?\n',
    },
    { kind: 'instruction', text: 'Responde la pregunta u ofrece una transferencia asistida aprobada.\n' },
    { kind: 'spoken', text: 'Gracias por ser miembro de Clover. Que tenga un excelente día.' },
  ],
  'n-voicemail': [
    { kind: 'spoken', text: 'Hola. Este mensaje es para ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    { kind: 'spoken', text: '.\n\nMi nombre es ' },
    { kind: 'variable', text: '<Agent Name>', varKey: '<Agent Name>' },
    {
      kind: 'spoken',
      text: ', y le llamo de Clover Health sobre un beneficio sin costo disponible para los miembros de Clover. Estos servicios podrían hacerle elegible para recibir hasta $150 en recompensas.\n\nPor favor devuélvanos la llamada cuando le sea más conveniente al 201-620-9983 (TTY 711). Estamos disponibles de lunes a viernes de 8:00 am a 6:00 pm hora del Este. También puede llamar al número detrás de su tarjeta de miembro de Clover y preguntar por una Visita de Cuidado de Clover. ¡Que tenga un maravilloso día!',
    },
  ],
};

export interface SpanishFaqTranslation {
  questionEs: string;
  answerEs: string;
  instructionEs?: string;
}

export const SPANISH_FAQ_TRANSLATIONS: Record<string, SpanishFaqTranslation> = {
  'faq-what-is-ccv': {
    questionEs: '¿Qué es una Visita de Cuidado de Clover (Clover Care Visit)?',
    answerEs:
      'Es una revisión adicional de salud ofrecida por Clover. Puede hacer preguntas, revisar sus medicamentos y hablar sobre cualquier cuidado o apoyo que pueda necesitar.',
  },
  'faq-how-know-provider': {
    questionEs: '¿Cómo sabré que la persona que viene es un proveedor de Clover?',
    answerEs:
      'El proveedor de atención médica llevará ropa identificada de Clover y portará su credencial oficial de identificación de Clover.',
  },
  'faq-why-have-visit': {
    questionEs: '¿Por qué debería tener esta visita?',
    answerEs:
      'La visita le da más tiempo para hablar sobre su salud. Puede ayudarle a entender sus medicamentos, resolver dudas y encontrar el cuidado o apoyo que necesite.',
  },
  'faq-replace-doctor': {
    questionEs: '¿Esta visita reemplaza a mi médico regular?',
    answerEs:
      'No. Debe seguir viendo a su médico regular. La Visita de Cuidado de Clover es una revisión adicional que apoya la atención que ya recibe.',
  },
  'faq-feel-fine': {
    questionEs: 'Me siento bien. ¿Por qué la necesito?',
    answerEs:
      'Me alegra mucho saber que se siente bien. Aun así, la visita es un excelente momento para revisar sus medicamentos, hacer preguntas y asegurarse de aprovechar todos los beneficios de Clover disponibles para usted.',
  },
  'faq-already-doctor': {
    questionEs: 'Ya veo a mi médico regularmente. ¿Por qué debería hacer esto?',
    answerEs:
      'Eso es excelente, y debe continuar viendo a su médico. Esta visita le ofrece tiempo adicional para revisar su salud y sus medicamentos, y la información útil puede compartirse con su médico cuando corresponda.',
  },
  'faq-where-happen': {
    questionEs: '¿Dónde se realiza la visita?',
    answerEs:
      'Puede completar la visita desde la comodidad de su hogar. Según el tipo de visita, el proveedor puede ir a su casa o conectarse con usted por video. No necesita viajar a un consultorio.',
  },
  'faq-how-long': {
    questionEs: '¿Cuánto dura la visita?',
    answerEs: 'La visita suele durar aproximadamente 30 minutos.',
  },
  'faq-is-cost': {
    questionEs: '¿Tiene algún costo?',
    answerEs: 'No. No tiene ningún costo para usted.',
  },
  'faq-who-meet': {
    questionEs: '¿Con quién me reuniré?',
    answerEs:
      'Depende del tipo de visita agendada. Virtual: se reunirá con una enfermera especializada (Nurse Practitioner) de nuestro equipo. Video on Wheels: un asistente médico irá a su casa y le conectará por video con una enfermera especializada. En casa (In-Home): una enfermera especializada y un asistente médico acudirán a su hogar.',
    instructionEs: 'Usa únicamente la descripción aprobada del personal según la modalidad.',
  },
  'faq-why-recommend-type': {
    questionEs: '¿Por qué recomiendan este tipo de visita?',
    answerEs:
      'Con base en las opciones disponibles para usted, esta es la modalidad que Clover recomienda. Le permite completar la visita desde casa sin viajar. Si no le funciona, puedo verificar si hay otra opción disponible.',
  },
  'faq-how-video-work': {
    questionEs: '¿Cómo funciona una visita por video?',
    answerEs:
      'Le enviamos un enlace por mensaje de texto o correo electrónico. A la hora de su cita, abre el enlace desde su teléfono inteligente, tableta o computadora, y el proveedor se unirá por video.',
  },
  'faq-not-know-video': {
    questionEs: '¿Qué pasa si no sé usar videollamadas?',
    answerEs:
      'No hay problema. Podemos explicarle paso a paso qué hacer. También podríamos enviar a alguien con una tableta para ayudarle a conectarse, o puede pedir ayuda a un amigo o familiar.',
  },
  'faq-no-device': {
    questionEs: '¿Qué pasa si no tengo teléfono inteligente, tableta ni computadora?',
    answerEs:
      'Es posible que podamos entregarle una tableta para la visita. Permítame revisar qué opciones están disponibles para usted.',
  },
  'faq-what-is-vow': {
    questionEs: '¿Qué es Video on Wheels?',
    answerEs:
      'Un asistente médico acude a su hogar con una tableta y le ayuda a conectarse por video con el proveedor de salud. No necesita su propio dispositivo ni tiene que desplazarse.',
  },
  'faq-why-not-in-person': {
    questionEs: '¿Por qué no puede venir el proveedor en persona?',
    answerEs:
      'El tipo de visita recomendado depende de la disponibilidad de proveedores y de los servicios ofrecidos en su área. Si la opción recomendada no le funciona, puedo revisar si existe otra disponible.',
  },
  'faq-no-one-in-home': {
    questionEs: 'No quiero que venga nadie a mi casa.',
    answerEs:
      'Entiendo perfectamente. Una visita por video puede ser una mejor opción. Puede reunirse con el proveedor usando su propio teléfono, tableta o computadora, o podemos llevarle una tableta si no tiene una.',
  },
  'faq-pets': {
    questionEs: 'Tengo un perro u otra mascota.',
    answerEs:
      'Gracias por avisarnos. Por la seguridad de todos, las mascotas deben mantenerse en otra habitación o en un área segura durante una visita en casa. Si eso no es posible, podemos ver la opción de una visita por video.',
  },
  'faq-caregiver': {
    questionEs: '¿Puede acompañarme mi cuidador o un familiar?',
    answerEs:
      'Sí, si usted desea que participe y se cumplen los requisitos de privacidad de Clover. Por favor díganos a quién le gustaría incluir.',
  },
  'faq-accessibility': {
    questionEs: '¿Puedo recibir ayuda de idioma o accesibilidad?',
    answerEs:
      'Sí. Podemos ayudarle a coordinar apoyo de idioma o accesibilidad. Dígame por favor qué haría la visita más cómoda para usted.',
  },
  'faq-why-verify': {
    questionEs: '¿Por qué necesitan verificar mi información?',
    answerEs:
      'Queremos proteger su privacidad. La verificación nos asegura que estamos hablando con la persona correcta antes de abrir su información o agendar atención médica.',
  },
  'faq-really-clover': {
    questionEs: '¿Cómo sé que esta llamada realmente es de Clover?',
    answerEs:
      'Siempre es muy inteligente tener precaución. Nunca le pediremos su número de Seguro Social, datos bancarios ni tarjeta de crédito. Puede llamar al número detrás de su tarjeta de miembro de Clover y preguntar por una Visita de Cuidado de Clover.',
  },
  'faq-prepare': {
    questionEs: '¿Debo preparar algo antes de la visita?',
    answerEs:
      'Por favor tenga listos sus frascos de medicamentos o una lista actualizada de sus medicinas. También puede anotar cualquier pregunta o inquietud de salud que quiera comentar.',
  },
  'faq-what-happens': {
    questionEs: '¿Qué sucede durante la visita?',
    answerEs:
      'El proveedor le preguntará cómo se siente, revisará su historial médico y sus medicamentos, y responderá sus dudas. Según el tipo de visita, el equipo también puede revisar signos vitales (como presión arterial, frecuencia cardíaca, pulso, temperatura, respiración u oxígeno), realizar revisión física (corazón, pulmones, garganta, oídos, reflejos, circulación) o pruebas adicionales si corresponden.',
    instructionEs: 'Describe únicamente las pruebas o servicios incluidos en la modalidad agendada.',
  },
  'faq-share-doctor': {
    questionEs: '¿Compartirán la información con mi médico?',
    answerEs:
      'La información útil puede compartirse con su médico cuando corresponda para apoyar su atención. Para algunos tipos de visita, Clover debe pedirle primero su permiso. Compartimos un resumen posterior a la visita con su médico de cabecera (PCP).',
  },
  'faq-reward-receive': {
    questionEs: '¿Recibo una recompensa?',
    answerEs:
      'Los miembros que completen una Visita de Cuidado de Clover elegible pueden ganar una recompensa de $150 una vez al año en su tarjeta LiveHealthycard.',
    instructionEs: 'Usa solo lenguaje aprobado. Nunca describas la recompensa como dinero en efectivo ("cash").',
  },
  'faq-reward-when': {
    questionEs: '¿Cuándo recibiré la recompensa?',
    answerEs:
      'Después de completar la visita, Clover debe recibir y verificar la información de la visita. Los proveedores tienen hasta 90 días después de la visita para enviar el reclamo.',
  },
  'faq-reward-where': {
    questionEs: '¿Dónde puedo usar la recompensa?',
    answerEs:
      'La recompensa se puede usar en artículos y servicios aprobados. La mayoría de los artículos califican, como alimentos y víveres (groceries). Aplican algunas restricciones, como alcohol, tabaco y armas de fuego.',
  },
  'faq-reward-missing': {
    questionEs: '¿Por qué no he recibido mi recompensa?',
    answerEs:
      'Puedo ayudarle a verificar el estado o conectarle con el equipo encargado de las recompensas.',
    instructionEs: 'Sigue el proceso aprobado de escalación o quejas para recompensas.',
  },
  'faq-reward-already': {
    questionEs: '¿Qué pasa si ya completé una visita este año?',
    answerEs:
      'Permítame revisar su información después de completar la verificación. Los miembros pueden ganar solo una recompensa por año.',
  },
  'faq-change-cancel': {
    questionEs: '¿Qué hago si necesito cambiar o cancelar la visita?',
    answerEs:
      'Llámenos al 201-620-9983 (TTY 711). También puede llamar al número que figura detrás de su tarjeta de miembro de Clover.',
  },
  'faq-miss-visit': {
    questionEs: '¿Qué pasa si pierdo la visita?',
    answerEs: 'Llame al 201-620-9983 (TTY 711) y le ayudaremos a encontrar otro horario.',
  },
  'faq-why-calling': {
    questionEs: '¿Por qué me llaman ahora?',
    answerEs:
      'Queremos asegurarnos de que tenga la oportunidad de aprovechar este beneficio de Clover durante el año en curso.',
  },
  'faq-have-to': {
    questionEs: '¿Estoy obligado(a) a completar la visita?',
    answerEs:
      'No. La decisión es totalmente suya. Nuestro trabajo es explicarle la visita, responder sus preguntas y ayudarle a agendarla si está interesado(a).',
  },
};
