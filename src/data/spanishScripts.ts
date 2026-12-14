import { ScriptSegment } from '../types';

export interface ClinicalExampleGroup {
  id: 'vitals' | 'physical' | 'inhome';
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
    id: 'inhome',
    titleEn: 'In-Home Testing Examples',
    titleEs: 'Ejemplos de pruebas en casa (In-Home testing)',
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
    {
      kind: 'spoken',
      text: 'Gracias por llamar al consultorio del Dr. Mark Spektor, el director médico de Clover Health, su plan de salud de Medicare Advantage. Mi nombre es ',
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
      text: ' ¿En qué le puedo ayudar hoy?\n\nEsta llamada puede ser grabada con fines de calidad y capacitación. ¿Es un buen momento para hablar?\n',
    },
    {
      kind: 'instruction',
      text: 'Hable despacio. Use oraciones cortas. Escuche el motivo de la llamada. No mencione visitas previas, médicos ni información de salud antes de completar la verificación de 3 puntos en el Paso 5.',
    },
  ],
  'n1-inbound-other': [
    {
      kind: 'spoken',
      text: 'Con mucho gusto le ayudo. Nuestro departamento se encarga específicamente de su Clover Care Visit anual, una visita de bienestar sin costo con un proveedor de atención de Clover.\n\nSi busca un cuidador en casa de forma continua u otros beneficios del plan, el apoyo disponible depende de los beneficios de su plan y de la evaluación médica del proveedor durante la visita de bienestar; además, puedo comunicarle con Servicios al Miembro (Member Services) o Gestión de Cuidados (Care Management).\n\n¿Le gustaría que le explique la Clover Care Visit para agendarla, o prefiere que verifiquemos su cuenta para ayudarle con su solicitud?\n',
    },
    {
      kind: 'instruction',
      text: 'Guía previa a HIPAA: No comparta datos de la cuenta todavía. Elija el caso exacto abajo para verificar en el Paso 5 y entrar directo al flujo, o pase primero al Paso 2 para explicar la Clover Care Visit.',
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
    { kind: 'spoken', text: '. ' },
    { kind: 'spoken', text: 'Mi nombre es ', highlight: true },
    {
      kind: 'variable',
      text: '<Agent Name>',
      varKey: '<Agent Name>',
      highlight: true,
    },
    {
      kind: 'spoken',
      text: ' y llamo del consultorio del Dr. Mark Spektor, el director médico de Clover Health, su plan de salud de Medicare Advantage.',
      highlight: true,
    },
    {
      kind: 'spoken',
      text: ' Esta llamada puede ser grabada con fines de calidad y capacitación.\n\n¿Cuento con su permiso verbal para hablar con ',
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
    { kind: 'spoken', text: '. ' },
    { kind: 'spoken', text: 'Mi nombre es ', highlight: true },
    {
      kind: 'variable',
      text: '<Agent Name>',
      varKey: '<Agent Name>',
      highlight: true,
    },
    {
      kind: 'spoken',
      text: ' y llamo del consultorio del Dr. Mark Spektor, el director médico de Clover Health, su plan de salud de Medicare Advantage.',
      highlight: true,
    },
    { kind: 'spoken', text: '\n' },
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
      text: 'Me estoy comunicando para ver si desea programar su visita de bienestar sin cargo que forma parte de sus beneficios de Clover.\n\n',
    },
    {
      kind: 'spoken',
      text: 'Un proveedor de atención de Clover pasará unos 30 minutos con usted en la comodidad de su propio hogar, para que no tenga que viajar. Puede revisar sus medicamentos, responder sus preguntas y ayudarlo con cualquier atención o apoyo que usted pueda necesitar.',
      highlight: true,
    },
    { kind: 'spoken', text: '\n\n' },
    {
      kind: 'spoken',
      text: 'La visita es una gran oportunidad para controlar su salud general y permitir que nuestros proveedores lo ayuden con cualquier necesidad que pueda tener.',
      highlight: true,
    },
    {
      kind: 'spoken',
      text: '\n\nNo tiene costo para usted y los miembros que realicen una visita elegible pueden obtener una recompensa de $150. ¿Le gustaría que lo ayudara a buscar un horario que le convenga?',
    },
  ],
  'n2-pitch-inbound': [
    {
      kind: 'spoken',
      text: 'Con mucho gusto le explico su visita de bienestar sin cargo que forma parte de sus beneficios de Clover.\n\n',
    },
    {
      kind: 'spoken',
      text: 'Un proveedor de atención de Clover pasará unos 30 minutos con usted en la comodidad de su propio hogar, para que no tenga que viajar. Puede revisar sus medicamentos, responder sus preguntas y ayudarlo con cualquier atención o apoyo que usted pueda necesitar.',
      highlight: true,
    },
    { kind: 'spoken', text: '\n\n' },
    {
      kind: 'spoken',
      text: 'La visita es una gran oportunidad para controlar su salud general y permitir que nuestros proveedores lo ayuden con cualquier necesidad que pueda tener.',
      highlight: true,
    },
    {
      kind: 'spoken',
      text: '\n\nNo tiene costo para usted y los miembros que realicen una visita elegible pueden obtener una recompensa de $150. ¿Le gustaría que lo ayudara a buscar un horario que le convenga?',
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
      text: 'Para poder agendar su cita y proteger su privacidad, ¿podría verificar algunos datos conmigo?\n\n',
    },
    {
      kind: 'instruction',
      text: 'Frase flexible (sin amarillo). Pida cualquiera de los 3 puntos mínimos: Nombre completo, Fecha de nacimiento (DOB), Domicilio, CPID (últimos 4) o Teléfono. No mencione visitas previas, médicos ni datos de salud hasta verificar. Nunca dicte los datos al miembro.',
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
    {
      kind: 'spoken',
      text: 'Muchas gracias por verificar su información. ¿En qué le puedo ayudar con su visita hoy?\n',
    },
    {
      kind: 'instruction',
      text: 'PHI desbloqueado (3/3). Elija abajo el motivo de la llamada o continúe al Paso 6 para agendar una nueva visita.',
    },
  ],
  'n5-inb-cancel': [
    {
      kind: 'spoken',
      text: 'Muchas gracias por verificar su información. Con mucho gusto puedo ayudarle a cancelar su próxima Clover Care Visit.\n\nNo hay ningún cargo ni penalización por cancelar, y usted sigue siendo elegible para la recompensa de $150 en su tarjeta LiveHealthy siempre que complete una visita elegible durante este año.\n\n¿Le gustaría que la reprogramemos para otro día o para el próximo mes, o prefiere solo cancelarla por ahora?\n',
    },
    {
      kind: 'instruction',
      text: 'Cancele la cita en CareLink. Si el miembro viaja o está ocupado ahora, ofrezca reagendar para el próximo mes. Recuerde registrar la Cancelación en Reportes (Big Kahuna) si corresponde.',
    },
  ],
  'n5-inb-reschedule': [
    {
      kind: 'spoken',
      text: 'Muchas gracias por verificar su información. Con mucho gusto puedo mover su cita a un horario que le funcione mejor.\n\nNo hay ningún costo adicional por cambiar la fecha o el bloque de horario.\n\nAntes de revisar los nuevos horarios disponibles, ¿hay alguna nota sobre la disponibilidad de su cuidador o instrucciones de estacionamiento que quiera que le dejemos a la enfermera?\n',
    },
    {
      kind: 'instruction',
      text: 'Anote abajo la disponibilidad del cuidador (ej. solo tardes) y las indicaciones de estacionamiento/acceso antes de elegir el nuevo bloque en el Paso 7.',
    },
  ],
  'n5-inb-confirm': [
    {
      kind: 'spoken',
      text: 'Muchas gracias por verificar su información. Veo que su próxima Clover Care Visit está confirmada para el ',
    },
    { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
    { kind: 'spoken', text: ' en el bloque de ' },
    { kind: 'variable', text: '<Time or Time Window>', varKey: '<Time or Time Window>' },
    {
      kind: 'spoken',
      text: '.\n\nComo las rutas se asignan el mismo día de la visita, no podemos compartir por adelantado el nombre de la enfermera ni una hora exacta de llegada. Sin embargo, la enfermera le llamará cuando vaya en camino y llegará vestida con ropa de Clover Health y su credencial oficial de identificación de Clover.\n',
    },
    {
      kind: 'instruction',
      text: 'Confirme solo el día y bloque horario (nunca prometa una hora exacta). Asegure al miembro sobre la llamada previa en camino, ropa de Clover y credencial oficial.',
    },
  ],
  'n5-inb-temp-address': [
    {
      kind: 'spoken',
      text: 'Muchas gracias por verificar su información. Sí, podemos anotar una dirección temporal únicamente para esta visita —como la casa de un vecino o familiar— siempre que sea un lugar seguro, privado y dentro de nuestra área de cobertura.\n\nEsto es estrictamente una nota para esta única visita y no cambiará su dirección postal oficial con Clover Health. Su correo de Clover seguirá llegando a su domicilio habitual.\n',
    },
    {
      kind: 'instruction',
      text: 'Registre claramente la dirección temporal en las notas abajo (y confirme mascotas/estacionamiento en ese lugar). Confirme explícitamente que su dirección postal oficial de Clover no cambia.',
    },
  ],
  'n5-inb-missed-visit': [
    {
      kind: 'spoken',
      text: 'Muchas gracias por verificar su información. Lamento sinceramente que nadie haya llegado a su visita programada y entiendo perfectamente lo frustrante que es esperar.\n\nNo puedo otorgar ni prometer la recompensa de $150 sin una visita elegible completada, ya que solo se acredita una vez que se completa la visita. Sin embargo, puedo registrar formalmente su queja ahora mismo para que se investigue, comunicarlo con un supervisor siguiendo nuestro protocolo de escalación y ayudarle a programar una nueva visita cuando usted esté listo.\n',
    },
    {
      kind: 'instruction',
      text: 'CRÍTICO: Mantenga la calma y empatía. Abra Reportes → Queja (Grievance) para documentar el reclamo de inmediato, siga el protocolo de supervisor y NUNCA prometa la recompensa de $150 por tiempo perdido o cita no completada.',
    },
  ],
  'n5-inb-rewards-benefits': [
    { kind: 'branch', text: '[PCP / Clover Assistant — Examen físico con su médico] ' },
    {
      kind: 'spoken',
      text: 'No tiene que cambiar de médico; puede seguir viendo a su médico de cabecera. Para que un examen físico con su doctor cuente para el Live Healthy Reward, su doctor debe estar alineado con Clover Assistant, lo cual puedo verificarle ahora. De lo contrario, completar una Clover Care Visit sin costo con nosotros es otra forma elegible de ganar la recompensa de $150 sin reemplazar a su médico.\n\n',
    },
    { kind: 'branch', text: '[Recompensa pendiente / Plazo de 90 días] ' },
    {
      kind: 'spoken',
      text: 'Una vez completada su visita, los proveedores tienen hasta 90 días para enviar el reclamo y que Clover verifique y acredite la recompensa de $150 a su tarjeta LiveHealthy. Si ya pasaron más de 90 días, podemos escalarlo, y también puedo transferirlo con Servicios al Miembro / Recompensas para ver otras formas de ganar recompensas.\n\n',
    },
    { kind: 'branch', text: '[Dental / Otros beneficios del plan] ' },
    {
      kind: 'spoken',
      text: 'Su Clover Care Visit es opcional y sus beneficios de Clover permanecen activos en cualquier caso. Al terminar con sus preguntas sobre la visita, puedo transferirlo en caliente con Servicios al Miembro para los detalles exactos de dental u otros beneficios.\n\n',
    },
    { kind: 'branch', text: '[Cuidador continuo / Ayuda en casa / Comidas / Limpieza / Transporte] ' },
    {
      kind: 'spoken',
      text: 'Nuestro departamento atiende la Clover Care Visit anual de unos 30 minutos; no es un servicio continuo de cuidador cada ciertos días, asistente del hogar, comidas ni transporte. El apoyo continuo disponible depende de los beneficios de su plan y de la evaluación médica durante su visita de bienestar. Puedo agendarle su Clover Care Visit ahora y también transferirlo en caliente con Servicios al Miembro o Gestión de Cuidados (Care Management) para revisar qué programas ofrece su plan.\n',
    },
    {
      kind: 'instruction',
      text: 'Lea únicamente la rama que corresponda. Si el miembro también desea agendar su CCV sin costo, explique la visita en Paso 2 o pase directo al Paso 6 antes de transferir a Servicios al Miembro / Care Management.',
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
      text: 'Si el miembro no puede realizar una visita virtual, incluso con la entrega a domicilio del dispositivo, verifique disponibilidad de visita domiciliaria (In-Home).',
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
      text: 'Declaración de consentimiento: solo para visitas virtuales — pase directo al Paso 8 para visitas domiciliarias.',
    },
  ],
  'n7-consent-verbatim': [
    {
      kind: 'spoken',
      text: 'SE DEBE LEER TEXTUALMENTE: Todos los miembros de Clover Health tienen acceso a nuestro Programa Clover Care Visit. Durante la Clover Care Visit, un enfermero profesional revisará y analizará sus antecedentes médicos en función de la información disponible.\n\nLa Clover Care Visit se realizará mediante telesalud o telemedicina, lo que significa que se utilizarán llamadas telefónicas o por video para apoyar la atención clínica. Si bien hay muchos beneficios con la telesalud, incluida la facilidad de acceso a la atención médica, existen algunos riesgos potenciales.\n\nPara ayudar a prevenir una violación de la privacidad de la información médica personal, trate de elegir un lugar privado. Esto reducirá el riesgo de inquietudes sobre la privacidad si no hay personas cercanas que puedan oírlo.\n\n¿Autoriza a Clover Health a compartir su información médica con sus médicos, según corresponda, para coordinar su atención?',
      highlight: true,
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
    {
      kind: 'spoken',
      text: 'Genial. Su Clover Care Visit está programada. ¿Tiene lápiz y papel a la mano para tomar nota de los detalles de su cita?\n• Fecha: ',
    },
    { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
    { kind: 'spoken', text: '\n• Hora: ' },
    { kind: 'variable', text: '<Time or Time Window>', varKey: '<Time or Time Window>' },
    { kind: 'spoken', text: '\n• Tipo de visita: ' },
    {
      kind: 'variable',
      text: '<Video / In-home / Virtual>',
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
    {
      kind: 'spoken',
      text: 'Genial. Su Clover Care Visit está programada. ¿Tiene lápiz y papel a la mano para tomar nota de los detalles de su cita?\n• Fecha: ',
    },
    { kind: 'variable', text: '<Day of week, Date>', varKey: '<Day of week, Date>' },
    { kind: 'spoken', text: '\n• Hora: ' },
    { kind: 'variable', text: '<Time or Time Window>', varKey: '<Time or Time Window>' },
    { kind: 'spoken', text: '\n• Tipo de visita: ' },
    {
      kind: 'variable',
      text: '<Video / In-home / Virtual>',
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
    { kind: 'note', text: 'Para una visita domiciliaria\n' },
    {
      kind: 'spoken',
      text: 'Un profesional médico de nuestro equipo de atención le llamará antes de llegar.',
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
      'La respuesta depende del tipo de visita programada. Virtual: se reunirá con un enfermero profesional de nuestro equipo de atención. Domiciliaria (In-Home): un enfermero profesional y un asistente médico de nuestro equipo de atención irán a su hogar.',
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
      'Está bien. Podemos explicarle qué hacer. También podemos enviar a alguien con una tableta para que lo ayude a conectarse, o un amigo o familiar puede ayudarle con la tecnología.',
  },
  'faq-no-device': {
    questionEs: '¿Qué sucede si no tengo un teléfono inteligente, una tableta o una computadora?',
    answerEs:
      'Es posible que podamos entregarle una tableta para la visita o revisar si hay una visita domiciliaria disponible. Permítame verificar lo que está disponible para usted.',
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
      'Se puede compartir información útil con su médico cuando corresponda para apoyar su atención. Para algunos tipos de visitas, es posible que Clover deba solicitar primero su permiso. Compartimos un resumen posterior a la visita (after visit summary) con su médico de cabecera (PCP).',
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
  'faq-cancel-reschedule-reward': {
    questionEs: 'Si cancelo o cambio mi cita, ¿hay cargo extra o pierdo la recompensa de $150?',
    answerEs:
      'No hay ningún cargo adicional ni penalización por cancelar o reprogramar su visita. Usted sigue siendo elegible para la recompensa de $150 en su tarjeta LiveHealthy siempre que complete una Clover Care Visit elegible durante el año en curso. Con gusto puedo ayudarle a reagendarla cuando le convenga.',
    instructionEs:
      'Si el miembro cambia el horario por un cuidador o viaje, ofrezca reagendar y anote cualquier instrucción de estacionamiento o acceso en el Paso 7.',
  },
  'faq-benefits-inperson': {
    questionEs: '¿Cuáles son los beneficios de una visita presencial con enfermera (ej. diabetes)?',
    answerEs:
      'Durante una visita domiciliaria presencial, un proveedor de atención de Clover llega directamente a su hogar sin necesidad de viajar. Además de revisar su historial de salud y medicamentos, puede tomar signos vitales como presión arterial y pulso, realizar un examen físico y, cuando aplique, hacer pruebas en casa como análisis de laboratorio o revisión de pie diabético.',
    instructionEs:
      'Describa únicamente las pruebas aplicables al tipo de visita que se vaya a programar y aclare que no reemplaza a su médico de cabecera.',
  },
  'faq-keep-benefits-active': {
    questionEs: '¿Necesito programar esta visita para mantener activos mis beneficios de Clover?',
    answerEs:
      'No. La Clover Care Visit es completamente voluntaria y sus beneficios de Clover Health permanecen activos tanto si decide programarla como si no. Nuestro trabajo es explicarle este beneficio sin costo y ayudarle a agendarlo si desea aprovecharlo.',
  },
  'faq-spouse-both-reward': {
    questionEs: '¿Podemos agendar juntos (back-to-back) mi cónyuge y yo, y ambos recibimos los $150?',
    answerEs:
      'Sí, podemos programar dos citas consecutivas (back-to-back) el mismo día, sujeto a disponibilidad, para que cada uno tenga su propia visita individual. Cada miembro de Clover elegible que complete su propia Clover Care Visit puede recibir una recompensa de $150 una vez al año en su tarjeta LiveHealthy.',
    instructionEs:
      'Verifique a cada miembro por separado (3 puntos HIPAA cada uno) y asegúrese de que el cónyuge esté en la línea o cuente con AOR/permiso verbal.',
  },
  'faq-aor-not-on-account': {
    questionEs: 'Llamo por mi esposo/esposa y no soy AOR: ¿por qué debemos estar ambos en la línea y cómo me agrego a su cuenta?',
    answerEs:
      'Por las normas de privacidad HIPAA, no podemos acceder a la información médica ni programar la visita de otro miembro sin su autorización directa. Por eso necesitamos que ambos estén en la línea para que su cónyuge nos dé permiso verbal para esta llamada. Si desea quedar autorizada de forma permanente como Representante Autorizado (AOR), puedo comunicarle con Servicios al Miembro o puede solicitar el formulario AOR llamando al número en el reverso de la tarjeta de Clover.',
    instructionEs:
      'Nunca comparta información de la cuenta ni agende sin permiso verbal directo del miembro o AOR confirmado en el sistema.',
  },
  'faq-missed-no-show-supervisor': {
    questionEs: 'Nadie llegó a mi cita (no-show) / Quiero hablar con un supervisor / Denme la recompensa por mi tiempo perdido.',
    answerEs:
      'Lamento sinceramente que nadie haya llegado a su cita y entiendo lo frustrante que fue esperar. No puedo otorgar ni prometer la recompensa sin una visita elegible completada, pero puedo registrar formalmente su queja ahora mismo para que sea investigada, comunicarlo con un supervisor según el protocolo y ayudarle a programar una nueva cita prioritaria cuando usted lo desee.',
    instructionEs:
      'Mantenga la calma y empatía. Registre una Queja (Grievance) en el botón de Reportes, siga el protocolo de escalación a supervisor y NUNCA prometa la recompensa por una cita no completada.',
  },
  'faq-pcp-livehealthy-reward': {
    questionEs: 'Ya tuve mi examen físico con mi médico de cabecera (PCP) — ¿cuenta para el Live Healthy Reward o tengo que cambiar de doctor?',
    answerEs:
      'No tiene que cambiar de médico de cabecera; puede seguir viendo al doctor con el que lleva años. Para que un examen físico con su médico cuente para el Live Healthy Reward, su doctor debe estar alineado con Clover Assistant; con gusto verifico si su médico está en el programa. De lo contrario, completar una Clover Care Visit sin costo con nosotros es otra forma elegible de ganar la recompensa de $150 sin reemplazar a su doctor.',
    instructionEs:
      'Verifique en el sistema si el PCP mencionado está alineado con Clover Assistant (CA PCP) y confirme siempre que la CCV es un apoyo adicional y no obliga a cambiar de médico.',
  },
  'faq-one-time-address': {
    questionEs: 'Estoy remodelando mi casa: ¿pueden visitarme en casa de un vecino y cambiará eso mi dirección postal de Clover?',
    answerEs:
      'Sí, podemos registrar una dirección temporal únicamente para esta visita, siempre que sea un lugar seguro y privado dentro de nuestra área de cobertura. Esto es solo para esta cita y no cambiará su dirección postal oficial con Clover Health, así que seguirá recibiendo su correo en su domicilio habitual.',
    instructionEs:
      'Registre la dirección temporal en las notas de la cita y confirme explícitamente que la dirección de correo oficial de Clover permanece intacta.',
  },
  'faq-nurse-name-exact-time': {
    questionEs: 'Quiero confirmar mi cita: ¿cuál es el nombre de la enfermera, la hora exacta y cómo sé que es de Clover?',
    answerEs:
      'Puedo confirmar el día y el bloque de horario de su cita (mañana, tarde o noche). Como las rutas se asignan el mismo día, no tenemos por adelantado el nombre de la enfermera ni una hora exacta de llegada, pero la enfermera le llamará cuando vaya en camino. Además, llegará vestida con ropa de Clover Health y portará su credencial oficial de identificación de Clover.',
    instructionEs:
      'Nunca prometa una hora exacta; ofrezca anotar una nota de preferencia horaria si ayuda y confirme que la enfermera siempre llama antes de llegar.',
  },
  'faq-dental-other-benefits': {
    questionEs: 'Tengo preguntas sobre cobertura dental, visión u otros beneficios de mi plan.',
    answerEs:
      'Con gusto puedo ayudarle a explicar o programar su Clover Care Visit sin costo y resolver dudas sobre esa visita. Para detalles específicos sobre cobertura dental u otros beneficios de su plan, puedo transferirlo directamente con nuestro equipo de Servicios al Miembro al finalizar para que le den la información exacta de su cobertura.',
    instructionEs:
      'Responda lo relacionado con CCV / recompensa de $150 si el miembro también desea agendar, y luego realice transferencia en caliente (warm transfer) a Member Services.',
  },
  'faq-not-home-health-aide': {
    questionEs: 'Necesito una enfermera cada dos días, ayuda con comidas, limpieza o transporte — ¿eso no es atención en casa de Clover?',
    answerEs:
      'Entiendo lo importante que es contar con ese apoyo. La Clover Care Visit es una visita anual de bienestar de unos 30 minutos para revisar su salud general y medicamentos, pero no es un servicio continuo de enfermería, asistente del hogar, comidas ni transporte. Con gusto puedo transferirlo con Servicios al Miembro o Gestión de Cuidados (Care Management) para revisar qué beneficios o programas de apoyo de su plan pueden ayudarle.',
    instructionEs:
      'Aclare con calidez la diferencia entre CCV (chequeo anual de bienestar) y servicios continuos de hogar/transporte, y ofrezca transferencia a Member Services / Care Management.',
  },
  'faq-reward-after-90-days': {
    questionEs: 'Tuve mi visita ayer y aún no veo mi recompensa — ¿por qué tarda hasta 90 días, qué pasa después y qué más da recompensas?',
    answerEs:
      'Una vez completada la visita, Clover debe recibir y verificar el reclamo del proveedor, y los proveedores tienen hasta 90 días después de la visita para enviarlo. Una vez procesado, la recompensa de $150 se acredita automáticamente a su tarjeta LiveHealthy. Si han pasado más de 90 días sin recibirla, podemos escalar el caso para investigarlo; y para conocer otras actividades elegibles para ganar recompensas de LiveHealthy, puedo transferirlo con el equipo de Servicios al Miembro / Recompensas.',
    instructionEs:
      'Siga el proceso de escalación solo si ya pasaron más de 90 días; para consultar otras actividades de LiveHealthy Rewards, transfiera a Member Services / Rewards.',
  },
};
