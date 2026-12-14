import { useEffect, useState } from 'react';
import { Activity, BookOpen, X } from 'lucide-react';
import { VISIT_EXAM_EXAMPLES } from '../../data/spanishScripts';
import { CallDirection, Lang } from '../../types';

export type VisitInfoTab = 'explain' | 'clinical';

interface VisitInfoModalProps {
  open: boolean;
  initialTab?: VisitInfoTab;
  lang: Lang;
  scriptLang: Lang;
  callDirection: CallDirection;
  onClose: () => void;
}

const EXPLAIN_SCRIPTS: Record<
  CallDirection,
  Record<Lang, string[]>
> = {
  inbound: {
    en: [
      'I’d be happy to explain your no-charge wellness visit that is part of your Clover benefits.',
      'A Clover care provider will spend about 30 minutes with you in the comfort of your own home, so you do not need to travel. They can review your medicines, answer your questions, and help with any care or support you may need.',
      'The visit is a great opportunity to check in on your overall health and allow our providers to help you in any way you may need.',
      'There is no cost to you, and members who complete an eligible visit can earn a $150 reward. Would you like me to help you find a time that works?',
    ],
    es: [
      'Con mucho gusto le explico su visita de bienestar sin cargo que forma parte de sus beneficios de Clover.',
      'Un proveedor de atención de Clover pasará unos 30 minutos con usted en la comodidad de su propio hogar, para que no tenga que viajar. Puede revisar sus medicamentos, responder sus preguntas y ayudarlo con cualquier atención o apoyo que usted pueda necesitar.',
      'La visita es una gran oportunidad para controlar su salud general y permitir que nuestros proveedores lo ayuden con cualquier necesidad que pueda tener.',
      'No tiene costo para usted y los miembros que realicen una visita elegible pueden obtener una recompensa de $150. ¿Le gustaría que lo ayudara a buscar un horario que le convenga?',
    ],
  },
  outbound: {
    en: [
      'I’m reaching out to see if you would like to schedule your no-charge wellness visit that is part of your Clover benefits.',
      'A Clover care provider will spend about 30 minutes with you in the comfort of your own home, so you do not need to travel. They can review your medicines, answer your questions, and help with any care or support you may need.',
      'The visit is a great opportunity to check in on your overall health and allow our providers to help you in any way you may need.',
      'There is no cost to you, and members who complete an eligible visit can earn a $150 reward. Would you like me to help you find a time that works?',
    ],
    es: [
      'Me estoy comunicando para ver si desea programar su visita de bienestar sin cargo que forma parte de sus beneficios de Clover.',
      'Un proveedor de atención de Clover pasará unos 30 minutos con usted en la comodidad de su propio hogar, para que no tenga que viajar. Puede revisar sus medicamentos, responder sus preguntas y ayudarlo con cualquier atención o apoyo que usted pueda necesitar.',
      'La visita es una gran oportunidad para controlar su salud general y permitir que nuestros proveedores lo ayuden con cualquier necesidad que pueda tener.',
      'No tiene costo para usted y los miembros que realicen una visita elegible pueden obtener una recompensa de $150. ¿Le gustaría que lo ayudara a buscar un horario que le convenga?',
    ],
  },
};

export function VisitInfoModal({
  open,
  initialTab = 'explain',
  lang,
  scriptLang,
  callDirection,
  onClose,
}: VisitInfoModalProps) {
  const [activeTab, setActiveTab] = useState<VisitInfoTab>(initialTab);
  const [viewDirection, setViewDirection] =
    useState<CallDirection>(callDirection);
  const [viewLang, setViewLang] = useState<Lang>(scriptLang);

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    setViewDirection(callDirection);
    setViewLang(scriptLang);
  }, [open, initialTab, callDirection, scriptLang]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const paragraphs = EXPLAIN_SCRIPTS[viewDirection][viewLang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === 'es'
          ? 'Guía rápida: Qué es la visita, signos vitales y pruebas'
          : 'Quick Guide: Explain Visit, Vital Signs & In-Home Testing'
      }
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#24332D] bg-[#0E1412] text-[#F3F7F5] shadow-2xl sm:max-h-[86dvh] sm:rounded-2xl">
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-[#2A3B34]" />
        </div>

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#212E29] px-4 py-2.5 sm:px-5 sm:py-3.5">
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-bold text-[#F3F7F5] sm:text-base">
              {lang === 'es'
                ? '¿De qué trata la Clover Care Visit?'
                : 'About the Clover Care Visit'}
            </h2>
            <p className="mt-0.5 text-[11px] text-[#8FA49C]">
              {lang === 'es'
                ? 'Guion para explicar la visita, signos vitales, examen físico y pruebas en casa.'
                : 'Script to explain the visit, vital signs, physical exam, and in-home testing.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'es' ? 'Cerrar guía' : 'Close guide'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#24332D] bg-[#111816] text-[#8FA49C] transition-colors hover:text-[#F3F7F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2-Tab Switcher (Mobile Thumb Friendly) */}
        <div className="shrink-0 border-b border-[#212E29] bg-[#0B0F0E] px-4 py-2 sm:px-5">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#212E29] bg-[#111816] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('explain')}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'explain'
                  ? 'bg-[#162822] text-[#34D399]'
                  : 'text-[#8FA49C] hover:text-[#F3F7F5]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>
                {lang === 'es' ? 'Explicar visita' : 'Explain Visit'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('clinical')}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'clinical'
                  ? 'bg-[#162822] text-[#34D399]'
                  : 'text-[#8FA49C] hover:text-[#F3F7F5]'
              }`}
            >
              <Activity className="h-3.5 w-3.5 shrink-0" />
              <span>
                {lang === 'es' ? 'Vitales y pruebas' : 'Vitals & Testing'}
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="cockpit-scroll min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4">
          {activeTab === 'explain' ? (
            <>
              {/* Quick Inbound/Outbound & EN/ES Switchers */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-grid grid-cols-2 gap-1 rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setViewDirection('inbound')}
                    className={`min-h-[34px] rounded-md px-3 font-semibold whitespace-nowrap transition-colors ${
                      viewDirection === 'inbound'
                        ? 'bg-[#10B981] text-[#051B14]'
                        : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    Inbound
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewDirection('outbound')}
                    className={`min-h-[34px] rounded-md px-3 font-semibold whitespace-nowrap transition-colors ${
                      viewDirection === 'outbound'
                        ? 'bg-[#10B981] text-[#051B14]'
                        : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    Outbound
                  </button>
                </div>

                <div className="inline-grid grid-cols-2 gap-1 rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setViewLang('en')}
                    className={`min-h-[34px] rounded-md px-3 font-semibold whitespace-nowrap transition-colors ${
                      viewLang === 'en'
                        ? 'bg-[#162822] text-[#34D399]'
                        : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    EN Oficial
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewLang('es')}
                    className={`min-h-[34px] rounded-md px-3 font-semibold whitespace-nowrap transition-colors ${
                      viewLang === 'es'
                        ? 'bg-[#162822] text-[#34D399]'
                        : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    Español
                  </button>
                </div>
              </div>

              {/* Official Spoken Script Teleprompter Card (Inline Yellow ONLY on Mandatory Sentences) */}
              <div className="space-y-3 rounded-2xl border border-[#212E29] bg-[#111816] p-4 text-[15px] leading-[1.65] text-[#F3F7F5]">
                <div className="flex items-center justify-between gap-2 border-b border-[#212E29] pb-2">
                  <span className="font-mono text-[11px] font-semibold tracking-wide text-[#FDE047]">
                    {lang === 'es'
                      ? 'AMARILLO = LECTURA OBLIGATORIA'
                      : 'YELLOW = MANDATORY VERBATIM'}
                  </span>
                </div>
                {paragraphs.map((p, idx) => {
                  const isMandatory = idx === 1 || idx === 2;
                  return (
                    <p key={idx}>
                      {isMandatory ? (
                        <span className="rounded-[4px] bg-[#FACC15]/22 px-1 py-0.5 text-[#FEF08A] ring-1 ring-inset ring-[#FACC15]/35 [box-decoration-break:clone]">
                          {p}
                        </span>
                      ) : (
                        p
                      )}
                    </p>
                  );
                })}
              </div>

              {/* Key Talking Points Summary */}
              <div className="space-y-1.5 rounded-xl border border-[#212E29] bg-[#0B0F0E] px-3.5 py-3 text-xs leading-relaxed text-[#D1DDD8]">
                <p className="font-semibold text-[#34D399]">
                  {lang === 'es'
                    ? 'Puntos clave para recordar'
                    : 'Key points to highlight'}
                </p>
                <p>
                  {lang === 'es'
                    ? 'Duración: ~30 min · Costo: $0 (sin cargo) · Sin viajar (llevamos la atención hasta casa o por video).'
                    : 'Duration: ~30 min · Cost: $0 (no charge) · No travel needed (care brought to them or by video).'}
                </p>
                <p>
                  {lang === 'es'
                    ? 'Incluye: revisión de medicamentos, responder preguntas, chequeo general de salud y apoyo adicional.'
                    : 'Includes: medication review, answering questions, overall health check-in, and care support.'}
                </p>
                <p>
                  <strong className="text-[#34D399]">$150 Reward: </strong>
                  {lang === 'es'
                    ? 'En LiveHealthycard por visita elegible (1 vez/año · 90 días para reclamar). '
                    : 'On LiveHealthycard for an eligible visit (once/year · 90 days to claim). '}
                  <strong className="text-[#FCA5A5]">
                    {lang === 'es' ? 'NUNCA decir "cash".' : 'NEVER say "cash".'}
                  </strong>
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Vital Signs, Physical Exam & In-Home Testing Examples */}
              <div className="space-y-2.5">
                {VISIT_EXAM_EXAMPLES.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-xl border border-[#212E29] bg-[#111816] p-3.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-1">
                      <h3 className="text-xs font-bold text-[#34D399] sm:text-[13px]">
                        {group.titleEn}
                      </h3>
                      {lang === 'es' && (
                        <span className="text-[11px] text-[#8FA49C]">
                          {group.titleEs}
                        </span>
                      )}
                    </div>
                    <ul className="mt-2 grid grid-cols-1 gap-1.5 text-[13px] text-[#E2ECE7] sm:grid-cols-2">
                      {(viewLang === 'es' ? group.itemsEs : group.itemsEn).map(
                        (item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#34D399]"
                            />
                            <span>{item}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                ))}
              </div>

              <p className="rounded-xl border border-[#212E29] bg-[#0B0F0E] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#7CC7A8]">
                {lang === 'es'
                  ? 'Nota: Describe únicamente las pruebas aplicables al tipo de visita agendado (el examen físico y las pruebas en casa aplican a visitas presenciales; en visitas virtuales se realiza revisión de salud, medicamentos y preguntas por video).'
                  : 'Note: Only describe checks included in the scheduled visit type (physical exam and in-home testing apply to in-person visits; virtual visits cover health review, medications, and questions over video).'}
              </p>
            </>
          )}
        </div>

        {/* Sticky Bottom Close Action (Mobile Thumb Zone) */}
        <div className="shrink-0 border-t border-[#212E29] bg-[#0B0F0E] px-4 py-3 pb-safe sm:px-5">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-[#051B14] transition-colors hover:bg-[#34D399] active:scale-[0.99]"
          >
            {lang === 'es' ? 'Cerrar guía' : 'Close Guide'}
          </button>
        </div>
      </div>
    </div>
  );
}
