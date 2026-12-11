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
      text: 'Hable despacio. Use oraciones cortas. Escuche antes de responder. No diga que es enfermero a menos que sea enfermero y esté autorizado a identificarse de esa manera. No explique el motivo de la llamada a otra persona.',
    },
  ],
  'n1-inbound': [
    { kind: 'spoken', text: 'Gracias por llamar a Clover Health, mi nombre es ' },
    { kind: 'variable', text: '<Agent Name>', varKey: '<Agent Name>' },
    {
      kind: 'spoken',
      text: '.\n\nEsta llamada puede ser grabada con fines de calidad y capacitación. ¿En qué le puedo ayudar hoy?\n',
    },
    {
      kind: 'instruction',
      text: 'Hable despacio. Use oraciones cortas. Escuche antes de responder. No mencione visitas previas, médicos ni información de salud antes de completar la verificación de 3 puntos en el Paso 5. No diga que es enfermero a menos que esté autorizado.',
    },
  ],
  'n1-someone-else': [
    {
      kind: 'instruction',
      text: 'No explique el motivo de la llamada a otra persona.\n',
    },
    { kind: 'branch', text: '[Si la respuesta es negativa] ' },
    { kind: 'spoken', text: '¿' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    { kind: 'spoken', text: ' está disponible?' },
  ],
  'n1-third-party-consent': [
    {
      kind: 'instruction',
      text: 'No explique el motivo de la llamada a otra persona antes de que el miembro dé su permiso verbal. Pida escuchar brevemente al miembro en la línea o en altavoz.\n',
    },
    { kind: 'branch', text: '[A quien respondió] ' },
    {
      kind: 'spoken',
      text: 'Antes de compartir cualquier detalle, ¿podría escuchar brevemente a ',
    },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    {
      kind: 'spoken',
      text: ' para que confirme su nombre y nos dé su permiso verbal para que usted atienda esta llamada en su nombre?\n\n',
    },
    { kind: 'branch', text: '[Al miembro] ' },
    { kind: 'spoken', text: 'Hola, ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    { kind: 'spoken', text: '. Mi nombre es ' },
    { kind: 'variable', text: '<Agent Name>', varKey: '<Agent Name>' },
    {
      kind: 'spoken',
      text: ' y llamo del consultorio del Dr. Mark Spektor, el director médico de Clover Health, su plan de salud de Medicare Advantage. Esta llamada puede ser grabada con fines de calidad y capacitación.\n\n¿Cuento con su permiso verbal para hablar con ',
    },
    { kind: 'variable', text: '<Authorized Rep>', varKey: '<Authorized Rep>' },
    {
      kind: 'spoken',
      text: ' y programar su Clover Care Visit en su nombre hoy?',
    },
  ],
  'n1-member': [
    { kind: 'spoken', text: 'Hola, ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    { kind: 'spoken', text: '. Mi nombre es ' },
    { kind: 'variable', text: '<Agent Name>', varKey: '<Agent Name>' },
    {
      kind: 'spoken',
      text: ' y llamo del consultorio del Dr. Mark Spektor, el director médico de Clover Health, su plan de salud de Medicare Advantage.\n',
    },
    { kind: 'branch', text: '[Si sabemos cuándo se inscribió en Clover] ' },
    { kind: 'spoken', text: 'Gracias por ser miembro de Clover desde ' },
    { kind: 'variable', text: '<Year>', varKey: '<Year>' },
    {
      kind: 'spoken',
      text: '.\n\nEsta llamada puede ser grabada con fines de calidad y capacitación. ¿Ahora es un buen momento para hablar?',
    },
  ],
  'n1-callback': [
    { kind: 'branch', text: '[Si la respuesta es negativa] ' },
    { kind: 'spoken', text: '¿Cuándo sería un buen momento para volver a llamar?' },
  ],
  'n2-pitch': [
    {
      kind: 'spoken',
      text: 'Me estoy comunicando para ver si desea programar su visita de bienestar sin cargo que forma parte de sus beneficios de Clover.\n\nUn proveedor de atención de Clover pasará unos 30 minutos con usted en la comodidad de su propio hogar, para que no tenga que viajar. Puede revisar sus medicamentos, responder sus preguntas y ayudarlo con cualquier atención o apoyo que usted pueda necesitar.\n\nLa visita es una gran oportunidad para controlar su salud general y permitir que nuestros proveedores lo ayuden con cualquier necesidad que pueda tener.\n\nNo tiene costo para usted y los miembros que realicen una visita elegible pueden obtener una recompensa de $150. ¿Le gustaría que lo ayudara a buscar un horario que le convenga?',
    },
  ],
  'n2-pitch-inbound': [
    {
      kind: 'spoken',
      text: 'Con mucho gusto le explico su visita de bienestar sin cargo que forma parte de sus beneficios de Clover.\n\nUn proveedor de atención de Clover pasará unos 30 minutos con usted en la comodidad de su propio hogar, para que no tenga que viajar. Puede revisar sus medicamentos, responder sus preguntas y ayudarlo con cualquier atención o apoyo que usted pueda necesitar.\n\nLa visita es una gran oportunidad para controlar su salud general y permitir que nuestros proveedores lo ayuden con cualquier necesidad que pueda tener.\n\nNo tiene costo para usted y los miembros que realicen una visita elegible pueden obtener una recompensa de $150. ¿Le gustaría que lo ayudara a buscar un horario que le convenga?',
    },
  ],
  'n3-fork': [
    { kind: 'branch', text: '[Si está interesado] ' },
    {
      kind: 'spoken',
      text: 'Genial. Puedo ayudarlo a ver los horarios de visitas disponibles. Antes de abrir su información y programar la visita, debo asegurarme de que estoy hablando con la persona correcta.\n\n',
    },
    { kind: 'branch', text: '[Si no está seguro/no está interesado] ' },
    {
      kind: 'spoken',
      text: 'Está bien. ¿Puedo preguntar qué no le parece útil o qué podría dificultar la visita?\n',
    },
    {
      kind: 'instruction',
      text: 'Escuche la inquietud real. No repita el tono original de inmediato.',
    },
  ],
  'n3-interested': [
    { kind: 'branch', text: '[Si está interesado] ' },
    {
      kind: 'spoken',
      text: 'Genial. Puedo ayudarlo a ver los horarios de visitas disponibles. Antes de abrir su información y programar la visita, debo asegurarme de que estoy hablando con la persona correcta.',
    },
  ],
  'n3-unsure': [
    { kind: 'branch', text: '[Si no está seguro/no está interesado] ' },
    {
      kind: 'spoken',
      text: 'Está bien. ¿Puedo preguntar qué no le parece útil o qué podría dificultar la visita?\n',
    },
    {
      kind: 'instruction',
      text: 'Escuche la inquietud real. No repita el tono original de inmediato.',
    },
  ],
  'n4-concern': [
    {
      kind: 'spoken',
      text: '¿Puede decirme un poco más sobre lo que lo hace dudar?\n\n',
    },
    {
      kind: 'instruction',
      text: 'Reconozca la inquietud, formule una pregunta útil, ofrezca una solución relevante y pregunte una vez si esa solución funcionaría. Consulte la sección Preguntas frecuentes en la parte posterior para obtener respuestas.\n\n',
    },
    { kind: 'spoken', text: '¿Le gustaría que consultara los horarios disponibles?\n' },
    { kind: 'branch', text: '[Sí] ' },
    {
      kind: 'spoken',
      text: 'Genial. Antes de programar la visita, necesito verificar que estoy hablando con la persona correcta.',
    },
  ],
  'n4-decline': [
    { kind: 'branch', text: '[No] ' },
    {
      kind: 'spoken',
      text: 'Comprendo. Gracias por tomarse el tiempo de hablar conmigo. Si cambia de opinión, puede llamar al 1-888-778-1478 (TTY 711) o al número que figura en el reverso de su tarjeta de id. de miembro de Clover, de lunes a viernes, de 8 a. m. a 6 p. m., hora del Este.',
    },
  ],
  'n5-verify': [
    {
      kind: 'spoken',
      text: 'Para programar la visita y proteger su privacidad, ¿puede verificar su domicilio y fecha de nacimiento, O los últimos 4 dígitos de su número de id. del miembro de Clover Health de su tarjeta de id. de Clover?\n\n',
    },
    {
      kind: 'instruction',
      text: 'Solicite 3 puntos de identificación del miembro: identificación del plan de Clover (CPID), domicilio, nombre completo, fecha de nacimiento y número de teléfono. No mencione las visitas previas, los médicos, las afecciones de salud u otra información personal hasta que se complete la verificación. No informe al miembro las respuestas y pídale que esté de acuerdo.',
    },
  ],
  'n5-worried': [
    { kind: 'branch', text: '[El miembro está preocupado por la verificación.] ' },
    {
      kind: 'spoken',
      text: 'Comprendo. Siempre es conveniente tener cuidado.\n\nNunca pediré su número de Seguro Social, información bancaria o número de tarjeta de crédito. Usamos estas preguntas para proteger su información y asegurarnos de programar a la persona correcta.\n\nSi prefiere llamar a Clover usted mismo, puede llamar al número que figura en el reverso de su tarjeta de id. de miembro de Clover y preguntar por una Clover Care Visit. ¿Le gustaría continuar ahora o prefiere llamarnos?',
    },
  ],
  'n5-refused': [
    { kind: 'branch', text: '[El miembro no verifica su identidad.] ' },
    {
      kind: 'spoken',
      text: 'Está bien. No podemos discutir su información ni programar la visita sin verificar quién es usted. Puede llamar al número que figura en el reverso de su tarjeta de id. de miembro de Clover y preguntar por una Clover Care Visit. Gracias por su tiempo.\n',
    },
    { kind: 'instruction', text: 'Finalice la llamada.' },
  ],
  'n5-verified': [
    { kind: 'spoken', text: 'Gracias. Y gracias por ser miembro de Clover desde ' },
    { kind: 'variable', text: '<Year>', varKey: '<Year>' },
    { kind: 'spoken', text: '.\n' },
    { kind: 'branch', text: '[CCV anterior] ' },
    { kind: 'spoken', text: 'Veo que tuvo una Clover Care Visit en ' },
    { kind: 'variable', text: '<Month/Year>', varKey: '<Month/Year>' },
    { kind: 'spoken', text: '. Esta visita será similar.\n' },
    {
      kind: 'instruction',
      text: 'Utilice el Trust Builder solo si está aprobado. No nombre a los médicos del miembro a menos que exista un motivo claro relacionado con la atención para hacerlo.',
    },
  ],
  'n6-select': [
    {
      kind: 'instruction',
      text: 'Comience con el tipo de visita que Clover recomienda para el miembro o la campaña. No comience pidiéndole al miembro que elija entre todos los tipos disponibles. No prometa una opción hasta que se confirme la elegibilidad y disponibilidad.',
    },
  ],
  'n6-virtual': [
    {
      kind: 'spoken',
      text: 'La opción de visita que le recomendamos es una visita por video. Puede realizar toda la visita desde su hogar con un teléfono inteligente, una tableta o una computadora. No necesita viajar a ningún lugar. ¿Usted o alguien de la familia tiene un dispositivo que pueda usar? Puede usar el dispositivo de un familiar, cuidador o amigo si no tiene uno propio.',
    },
  ],
  'n6-virtual-objection': [
    {
      kind: 'spoken',
      text: 'Comprendo. ¿Puedo preguntarle qué es lo que no le convence de una visita por video? ¿Es el uso de la tecnología, el hecho de no tener un dispositivo o que desea que haya alguien con usted?\n\n',
    },
    {
      kind: 'note',
      text: 'Nota: Un amigo o familiar (hijo, hija, nieto, nieta, vecino) puede ayudar con la tecnología.',
    },
  ],
  'n6-ipad-nj-ga': [
    { kind: 'branch', text: '[Solo en New Jersey y Georgia: si no tiene un dispositivo] ' },
    {
      kind: 'spoken',
      text: 'No hay problema. También ofrecemos un servicio en el que alguien le entrega un iPad que ha sido desinfectado y lo conecta con el enfermero profesional. Recogerán el dispositivo después de la visita. ¿Esto le parece bien?\n\n',
    },
    {
      kind: 'instruction',
      text: 'Si el miembro no puede realizar una visita virtual, incluso con la entrega a domicilio del dispositivo, pase al servicio de Video on Wheels.',
    },
  ],
  'n6-vow': [
    {
      kind: 'spoken',
      text: 'La opción de visita que recomendamos es una visita con Video on Wheels. Para esta visita, un asistente médico irá a su hogar y también puede ponerse en contacto con otro proveedor de atención a través de un video mientras está en su casa. No necesita su propio dispositivo y no necesita viajar.',
    },
  ],
  'n6-vow-objection': [
    {
      kind: 'spoken',
      text: 'Comprendo. ¿Puedo preguntarle qué es lo que no le convence de este tipo de visita?\n',
    },
    {
      kind: 'instruction',
      text: 'Escuche las inquietudes relacionadas con tener a alguien en el hogar, las mascotas, la privacidad, el horario o el deseo de ver a un proveedor de manera presencial. Si estas inquietudes no se pueden resolver, ofrezca la alternativa más relevante, siempre y cuando exista la disponibilidad — si el miembro tiene inquietudes con la parte virtual, ofrezca un servicio domiciliario. Si el miembro tiene inquietudes respecto a personas ingresando a su hogar, ofrezca un servicio virtual.',
    },
  ],
  'n6-inhome': [
    {
      kind: 'spoken',
      text: 'La opción de visita que le recomendamos es una visita domiciliaria. Un miembro del equipo de atención irá a su hogar. Puede realizar la visita en un lugar que le resulte cómodo y no necesita viajar.',
    },
  ],
  'n6-inhome-objection': [
    {
      kind: 'spoken',
      text: 'Comprendo. ¿Puedo preguntarle qué es lo que le resulta difícil de una visita domiciliaria?\n',
    },
    {
      kind: 'instruction',
      text: 'Compruebe si la inquietud se puede gestionar. Si no es así, ofrezca la opción de una visita virtual. Si la inquietud está relacionada con el horario, ofrezca otra fecha u hora. No presione al miembro para que le explique.',
    },
  ],
  'n7-schedule-virtual': [
    {
      kind: 'spoken',
      text: '¿Cuándo suele ser más fácil para usted: por la mañana o por la tarde?\n',
    },
    {
      kind: 'instruction',
      text: 'Ofrezca dos citas específicas después de que el miembro responda.\n',
    },
    { kind: 'spoken', text: 'Tengo ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál funciona mejor para usted?\n' },
    { kind: 'branch', text: '[Ninguna funciona.] ' },
    { kind: 'spoken', text: 'Ningún problema. ¿Qué día de la semana suele funcionar mejor?\n\n' },
    { kind: 'note', text: 'Información adicional sobre la cita virtual:\n' },
    {
      kind: 'spoken',
      text: 'Le enviaremos un enlace por mensaje de texto o correo electrónico. ¿Cuál preferiría?\n¿Qué número de teléfono o dirección de correo electrónico debemos utilizar?\n',
    },
    {
      kind: 'instruction',
      text: 'Informe al miembro que el equipo de atención puede ayudarlo con los problemas de conexión.',
    },
  ],
  'n7-schedule-delivery': [
    {
      kind: 'spoken',
      text: '¿Cuándo suele ser más fácil para usted: por la mañana o por la tarde?\n',
    },
    {
      kind: 'instruction',
      text: 'Ofrezca dos citas específicas después de que el miembro responda.\n',
    },
    { kind: 'spoken', text: 'Tengo ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál funciona mejor para usted?\n' },
    { kind: 'branch', text: '[Ninguna funciona.] ' },
    { kind: 'spoken', text: 'Ningún problema. ¿Qué día de la semana suele funcionar mejor?\n\n' },
    { kind: 'note', text: 'Información adicional sobre la entrega a domicilio del dispositivo\n' },
    {
      kind: 'spoken',
      text: 'Un miembro de nuestro equipo le llevará una tableta y le ayudará a conectarse. El proveedor de atención se unirá a la visita por video.',
    },
  ],
  'n7-schedule-vow': [
    {
      kind: 'spoken',
      text: '¿Cuándo suele ser más fácil para usted: por la mañana o por la tarde?\n',
    },
    {
      kind: 'instruction',
      text: 'Ofrezca dos citas específicas después de que el miembro responda.\n',
    },
    { kind: 'spoken', text: 'Tengo ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál funciona mejor para usted?\n' },
    { kind: 'branch', text: '[Ninguna funciona.] ' },
    { kind: 'spoken', text: 'Ningún problema. ¿Qué día de la semana suele funcionar mejor?' },
  ],
  'n7-schedule-inhome': [
    {
      kind: 'spoken',
      text: '¿Cuándo suele ser más fácil para usted: por la mañana o por la tarde?\n',
    },
    {
      kind: 'instruction',
      text: 'Ofrezca dos citas específicas después de que el miembro responda.\n',
    },
    { kind: 'spoken', text: 'Tengo ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál funciona mejor para usted?\n' },
    { kind: 'branch', text: '[Ninguna funciona.] ' },
    { kind: 'spoken', text: 'Ningún problema. ¿Qué día de la semana suele funcionar mejor?\n\n' },
    {
      kind: 'instruction',
      text: 'Declaración de consentimiento: solo para visitas virtuales y con Video on Wheels — pase directo al Paso 8 para visitas domiciliarias.',
    },
  ],
  'n7-consent-verbatim': [
    {
      kind: 'spoken',
      text: 'SE DEBE LEER TEXTUALMENTE: Todos los miembros de Clover Health tienen acceso a nuestro Programa Clover Care Visit. Durante la Clover Care Visit, un enfermero profesional revisará y analizará sus antecedentes médicos en función de la información disponible.\n\nLa Clover Care Visit se realizará mediante telesalud o telemedicina, lo que significa que se utilizarán llamadas telefónicas o por video para apoyar la atención clínica. Si bien hay muchos beneficios con la telesalud, incluida la facilidad de acceso a la atención médica, existen algunos riesgos potenciales.\n\nPara ayudar a prevenir una violación de la privacidad de la información médica personal, trate de elegir un lugar privado. Esto reducirá el riesgo de inquietudes sobre la privacidad si no hay personas cercanas que puedan oírlo.\n\n¿Autoriza a Clover Health a compartir su información médica con sus médicos, según corresponda, para coordinar su atención?',
    },
  ],
  'n7-consent-retry': [
    { kind: 'branch', text: '[No] ' },
    {
      kind: 'spoken',
      text: 'Comprendo. Necesitamos su permiso para programar este tipo de visita. ¿Autoriza a Clover Health a compartir su información médica con sus médicos, según corresponda, para coordinar su atención?',
    },
  ],
  'n7-consent-denied': [
    { kind: 'branch', text: '[Si la respuesta sigue siendo no] ' },
    {
      kind: 'spoken',
      text: 'Comprendo. Desafortunadamente, no podemos programar este tipo de visita sin este permiso. Si cambia de opinión, llámenos al 1-888-778-1478 (TTY 711) o al número que figura en el reverso de su tarjeta de id. de miembro de Clover, de lunes a viernes, de 8 a. m. a 6 p. m., hora del Este. Gracias por elegir a Clover Health.',
    },
  ],
  'n7-slot-taken': [
    { kind: 'spoken', text: 'Le pido mil disculpas, ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    {
      kind: 'spoken',
      text: '. Como nuestro calendario se actualiza en tiempo real para todo el equipo, otro representante acaba de tomar ese horario exacto hace unos segundos.\n\nApartemos de inmediato el espacio más cercano para no perderlo. Tengo ',
    },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 1>' },
    { kind: 'spoken', text: ' o ' },
    { kind: 'variable', text: '<Day, Date, Time Window>', varKey: '<Slot 2>' },
    { kind: 'spoken', text: '. ¿Cuál funciona mejor para usted?\n' },
    {
      kind: 'instruction',
      text: 'Elija y confirme abajo el nuevo horario. Si ya dio su consentimiento textual (o es visita domiciliaria), regresará directo al Paso 8 sin repetir el consentimiento.',
    },
  ],
  'n8-recap-virtual': [
    { kind: 'spoken', text: 'Genial. Su Clover Care Visit está programada.\n• Fecha: ' },
    { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
    { kind: 'spoken', text: '\n• Hora: ' },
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
      text: '\n\nLa visita durará unos 30 minutos. Tenga a mano los frascos de medicamentos o una lista actualizada de medicamentos. También anote cualquier pregunta que desee hacer.\n\n',
    },
    { kind: 'note', text: 'Para una visita por video\n' },
    {
      kind: 'spoken',
      text: 'Cargue su teléfono o tableta antes de la visita. Nuestro enfermero lo llamará unos 15 minutos antes para informarle cuándo unirse a la visita por video.',
    },
  ],
  'n8-recap-inhome': [
    { kind: 'spoken', text: 'Genial. Su Clover Care Visit está programada.\n• Fecha: ' },
    { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
    { kind: 'spoken', text: '\n• Hora: ' },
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
      text: '\n\nLa visita durará unos 30 minutos. Tenga a mano los frascos de medicamentos o una lista actualizada de medicamentos. También anote cualquier pregunta que desee hacer.\n\n',
    },
    { kind: 'note', text: 'Para una visita domiciliaria o con Video on Wheels\n' },
    {
      kind: 'spoken',
      text: 'Un profesional médico de nuestro equipo de atención llamará antes de llegar. Para la seguridad de nuestras enfermeras, si tiene mascotas, por favor manténgalas en otra habitación o en un área segura durante la visita. Además, avísenos si hay algo especial que nuestra enfermera deba saber sobre el estacionamiento o el acceso a su casa.',
    },
  ],
  'n8-close': [
    {
      kind: 'spoken',
      text: 'Recibirá una llamada recordatoria un día antes de su cita.\n\nSi necesita cambiar la cita, llame al 1-888-778-1478 (TTY 711) o al número que figura en el reverso de su tarjeta de id. de Clover.\n\nSolo para asegurarme de que lo expliqué todo con claridad, ¿puede decirme el día y el tipo de visita que programamos?\n',
    },
    { kind: 'instruction', text: 'Corrija cualquier malentendido y confirme nuevamente.\n\n' },
    { kind: 'spoken', text: 'Gracias por tomarse el tiempo de programar su visita, ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    {
      kind: 'spoken',
      text: '. Esperamos hablar con usted. Antes de que terminemos, ¿hay algo más con lo que necesite ayuda de Clover?\n',
    },
    {
      kind: 'instruction',
      text: 'Responda la pregunta u ofrezca una transferencia amable aprobada.\n',
    },
    { kind: 'spoken', text: 'Gracias por ser miembro de Clover. Que tenga un buen día.' },
  ],
  'n-voicemail': [
    { kind: 'spoken', text: 'Hola. Este mensaje es para ' },
    { kind: 'variable', text: '<Preferred Name>', varKey: '<Preferred Name>' },
    { kind: 'spoken', text: '.\n\nMi nombre es ' },
    { kind: 'variable', text: '<Agent Name>', varKey: '<Agent Name>' },
    {
      kind: 'spoken',
      text: ' y llamo de Clover Health sobre un beneficio gratuito disponible para los miembros de Clover. A través de estos servicios, puede ser elegible para recibir hasta $150 en recompensas.\n\nDevuélvanos la llamada a la mayor brevedad posible al 1-888-778-1478 (TTY 711). Nuestro horario de atención es de lunes a viernes, de 8 a. m. a 6 p. m., hora del Este. También puede llamar al número que figura en el reverso de su tarjeta de id. de miembro de Clover y preguntar por una Clover Care Visit. ¡Que tenga un día maravilloso!',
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
    questionEs: '¿Qué es una Clover Care Visit?',
    answerEs:
      'Es un control de salud adicional ofrecido por Clover. Puede hacer preguntas, revisar los medicamentos y hablar sobre cualquier atención o apoyo que pueda necesitar.',
  },
  'faq-how-know-provider': {
    questionEs: '¿Cómo sabré que la persona que viene es un proveedor de Clover?',
    answerEs:
      'El proveedor de atención médica llevará la indumentaria de Clover y llevará consigo una id. de Clover.',
  },
  'faq-why-have-visit': {
    questionEs: '¿Por qué debería realizar esta visita?',
    answerEs:
      'La visita le da más tiempo para hablar sobre su salud. Puede ayudarle a entender los medicamentos, obtener respuestas a preguntas y buscar la atención o el apoyo que pueda necesitar.',
  },
  'faq-replace-doctor': {
    questionEs: '¿La visita reemplaza a mi médico habitual?',
    answerEs:
      'No. Debe acudir al médico habitual. La Clover Care Visit es un control adicional que apoya la atención que ya recibe.',
  },
  'faq-feel-fine': {
    questionEs: 'Me siento bien. ¿Por qué la necesito?',
    answerEs:
      'Me alegra que se sienta bien. La visita sigue siendo un buen momento para revisar los medicamentos, hacer preguntas y asegurarse de que utiliza los beneficios de Clover disponibles para usted.',
  },
  'faq-already-doctor': {
    questionEs: 'Ya veo a mi médico con regularidad. ¿Por qué debería realizar esta visita?',
    answerEs:
      'Eso es bueno y debe continuar consultando a su médico. Esta visita le da tiempo adicional para revisar su salud y sus medicamentos. La información útil de la visita también se puede compartir con su médico cuando corresponda.',
  },
  'faq-where-happen': {
    questionEs: '¿Dónde ocurre la visita?',
    answerEs:
      'Puede realizar la visita desde la comodidad de su hogar. Según el tipo de visita, el proveedor puede acudir a su hogar o reunirse con usted por video. No necesita viajar a un consultorio.',
  },
  'faq-how-long': {
    questionEs: '¿Cuánto dura la visita?',
    answerEs: 'Por lo general, la visita dura unos 30 minutos.',
  },
  'faq-is-cost': {
    questionEs: '¿Tiene algún costo?',
    answerEs: 'No. No hay costo para usted.',
  },
  'faq-who-meet': {
    questionEs: '¿Con quién me reuniré?',
    answerEs:
      'La respuesta depende del tipo de visita programada. Virtual: se reunirá con un enfermero profesional de nuestro equipo de atención. Video on Wheels: un asistente médico de nuestro equipo de atención irá a su hogar y también lo ayudará a ponerse en contacto con un enfermero profesional. Domiciliaria: un enfermero profesional y un asistente médico de nuestro equipo de atención irá a su hogar.',
    instructionEs: 'Utilice para la visita solo la descripción aprobada por el personal.',
  },
  'faq-why-recommend-type': {
    questionEs: '¿Por qué recomienda este tipo de visita?',
    answerEs:
      'Según las opciones de visita disponibles para usted, esta es la opción que Clover recomienda. Le permite realizar la visita en su casa sin viajar. Si esta opción no le resulta conveniente, puedo verificar si hay alguna otra disponible.',
  },
  'faq-how-video-work': {
    questionEs: '¿Cómo funciona una visita por video?',
    answerEs:
      'Le enviamos un enlace por mensaje de texto o correo electrónico. A la hora de la cita, abre el enlace en su teléfono inteligente, tableta o computadora. El proveedor de atención se reunirá con usted por video.',
  },
  'faq-not-know-video': {
    questionEs: '¿Qué sucede si no sé cómo unirme por video?',
    answerEs:
      'Está bien. Podemos explicarle qué hacer. También podemos enviar a alguien con una tableta para que lo ayude a conectarse.',
  },
  'faq-no-device': {
    questionEs: '¿Qué sucede si no tengo un teléfono inteligente, una tableta o una computadora?',
    answerEs:
      'Es posible que podamos ofrecer el servicio de Video on Wheels o entregar una tableta para la visita. Permítame verificar lo que está disponible para usted.',
  },
  'faq-what-is-vow': {
    questionEs: '¿Qué es Video on Wheels?',
    answerEs:
      'Un asistente médico va a su casa con una tableta y lo ayuda a conectarse con el proveedor de atención por video. No necesita su propio dispositivo y no necesita viajar.',
    instructionEs:
      'Tachado en el guion oficial (8 de sept. de 2026) — verifique disponibilidad en su campaña antes de ofrecerlo.',
  },
  'faq-why-not-in-person': {
    questionEs: '¿Por qué el proveedor no puede venir en persona?',
    answerEs:
      'El tipo de visita recomendado se basa en la disponibilidad del proveedor y en los servicios ofrecidos en su área. Si la opción recomendada no funciona para usted, puedo verificar si hay otra opción disponible.',
  },
  'faq-no-one-in-home': {
    questionEs: 'No deseo a alguien en mi casa.',
    answerEs:
      'Comprendo. Una visita por video puede ser una mejor opción. Puede reunirse con el proveedor de atención a través de su propio teléfono, tableta o computadora.',
  },
  'faq-pets': {
    questionEs: 'Tengo un perro u otra mascota.',
    answerEs:
      'Gracias por informarnos. Por la seguridad de todos, las mascotas deben estar en otra habitación o en un área segura durante una visita domiciliaria. Si eso no es posible, podemos analizar la opción de una visita por video.',
  },
  'faq-caregiver': {
    questionEs: '¿Mi cuidador o familiar pueden unirse?',
    answerEs:
      'Sí, si quiere que se una y se cumplen los requisitos de privacidad de Clover. Indique a quién desea incluir.',
  },
  'faq-accessibility': {
    questionEs: '¿Puedo recibir ayuda lingüística o de accesibilidad?',
    answerEs:
      'Sí. Podemos ayudar a organizar el apoyo lingüístico o de accesibilidad. Indique qué facilitaría la visita.',
  },
  'faq-why-verify': {
    questionEs: '¿Por qué necesita verificar mi información?',
    answerEs:
      'Deseamos proteger su privacidad. La verificación nos ayuda a asegurarnos de que estamos hablando con la persona correcta antes de acceder a su información o programar la atención.',
  },
  'faq-really-clover': {
    questionEs: '¿Cómo sé que esta llamada es realmente de Clover?',
    answerEs:
      'Siempre es conveniente tener cuidado. No le pediremos su número de Seguro Social, información bancaria o número de tarjeta de crédito. Puede llamar al número que figura en el reverso de su tarjeta de id. de miembro de Clover y consultar sobre la programación de una Clover Care Visit.',
  },
  'faq-prepare': {
    questionEs: '¿Tengo que preparar algo?',
    answerEs:
      'Tenga a mano los frascos de medicamentos o una lista actualizada de medicamentos. También puede anotar cualquier pregunta o inquietud de salud sobre la que desee hablar.',
  },
  'faq-what-happens': {
    questionEs: '¿Qué sucede durante la visita?',
    answerEs:
      'El proveedor de atención le preguntará cómo está, revisará sus antecedentes de salud y sus medicamentos, y responderá sus preguntas. Según el tipo de visita, el equipo también puede controlar cosas como la presión arterial.',
    instructionEs: 'Solo describa las pruebas o los servicios incluidos en el tipo de visita programada.',
  },
  'faq-share-doctor': {
    questionEs: '¿Se compartirá información con mi médico?',
    answerEs:
      'Se puede compartir información útil con su médico cuando corresponda para apoyar su atención. Para algunos tipos de visitas, es posible que Clover deba solicitar primero su permiso.',
  },
  'faq-reward-receive': {
    questionEs: '¿Recibo una recompensa?',
    answerEs:
      'Los miembros que realicen una Clover Care Visit elegible pueden obtener una recompensa de $150 una vez al año en la tarjeta de LiveHealthy.',
    instructionEs:
      'Utilice únicamente el texto aprobado de elegibilidad y recompensa. No describa la recompensa como dinero en efectivo.',
  },
  'faq-reward-when': {
    questionEs: '¿Cuándo recibiré la recompensa?',
    answerEs:
      'Una vez finalizada la visita, Clover debe recibir y verificar la información de la visita. Los proveedores tienen hasta 90 días después de la visita para presentar el reclamo.',
  },
  'faq-reward-where': {
    questionEs: '¿Dónde puedo usar la recompensa?',
    answerEs:
      'La recompensa se puede utilizar para artículos y servicios aprobados. La mayoría de los artículos son elegibles, como los comestibles. Aplican algunas restricciones, como alcohol, tabaco y armas de fuego.',
  },
  'faq-reward-missing': {
    questionEs: '¿Por qué no he recibido mi recompensa?',
    answerEs:
      'Puedo ayudarlo a verificar el estado o comunicarlo con el equipo que gestiona las recompensas.',
    instructionEs: 'Siga el proceso aprobado de escalación o quejas para recompensas.',
  },
  'faq-reward-already': {
    questionEs: '¿Qué sucede si ya realicé una visita este año?',
    answerEs:
      'Permítame verificar su información una vez que completemos la verificación. Los miembros pueden obtener solo una recompensa al año.',
  },
  'faq-change-cancel': {
    questionEs: '¿Qué hago si necesito cambiar o cancelar la visita?',
    answerEs:
      'Llámenos al 1-888-778-1478 (TTY 711). También puede llamar al número que figura en el reverso de su tarjeta de id. de miembro de Clover.',
  },
  'faq-miss-visit': {
    questionEs: '¿Qué sucede si falto a la visita?',
    answerEs: 'Llame al 1-888-778-1478 (TTY 711) y lo ayudaremos a buscar otro horario.',
  },
  'faq-why-calling': {
    questionEs: '¿Por qué me llaman ahora?',
    answerEs:
      'Deseamos asegurarnos de que tenga la oportunidad de utilizar este beneficio de Clover durante el año en curso.',
  },
  'faq-have-to': {
    questionEs: '¿Tengo que realizar la visita?',
    answerEs:
      'No. La decisión es suya. Nuestro trabajo es explicarle la visita, responder sus preguntas y ayudarlo a programarla si está interesado.',
  },
};
