import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  CopyCheck,
  LogOut,
  Phone,
  RotateCcw,
  Settings2,
  User,
  X,
} from 'lucide-react';
import { PWAInstallState } from '../../hooks/usePWAInstall';
import { AgentPrefs, Lang, MobileTextScale } from '../../types';
import {
  OFFICIAL_CLOVER_CALLBACK_PHONE,
  OFFICIAL_CLOVER_HOURS,
  OFFICIAL_CLOVER_REMINDER_PHONE,
} from '../../utils/storage';
import { PWAInstallSettingsCard } from './PWAInstallControls';

export interface CloudUserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
}

export type CloudSyncState = 'signed_out' | 'syncing' | 'synced' | 'error';

interface AgentSettingsModalProps {
  open: boolean;
  prefs: AgentPrefs;
  pwa: PWAInstallState;
  cloudUser: CloudUserProfile | null;
  cloudSyncState: CloudSyncState;
  cloudAuthBusy: boolean;
  cloudAuthError: string | null;
  onUpdatePrefs: (patch: Partial<AgentPrefs>) => void;
  onResetAllCustomScripts: () => void;
  onSignInGoogle: () => Promise<void>;
  onSignOutGoogle: () => Promise<void>;
  onFlushCloudSave: () => void;
  onClose: () => void;
}

export function AgentSettingsModal({
  open,
  prefs,
  pwa,
  cloudUser,
  cloudSyncState,
  cloudAuthBusy,
  cloudAuthError,
  onUpdatePrefs,
  onResetAllCustomScripts,
  onSignInGoogle,
  onSignOutGoogle,
  onFlushCloudSave,
  onClose,
}: AgentSettingsModalProps) {
  const [tab, setTab] = useState<'agent' | 'clover'>('agent');
  const [appliedAllFeedback, setAppliedAllFeedback] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lang: Lang = prefs.lang;

  const handleClose = () => {
    onFlushCloudSave();
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onFlushCloudSave();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const timer = window.setTimeout(() => {
      if (tab === 'agent' && !prefs.agentName.trim()) {
        inputRef.current?.focus();
      }
    }, 60);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
    };
  }, [open, tab, prefs.agentName, onClose, onFlushCloudSave]);

  if (!open) return null;

  const previewName = prefs.agentName.trim() || '<Agent Name>';
  const customizedCount = Object.keys(prefs.customScripts).length;
  const hasCustomNumbers =
    prefs.cloverCallbackPhone !== OFFICIAL_CLOVER_CALLBACK_PHONE ||
    prefs.phoneDeclineCallback !== OFFICIAL_CLOVER_CALLBACK_PHONE ||
    prefs.phoneConsentDeclined !== OFFICIAL_CLOVER_CALLBACK_PHONE ||
    prefs.phoneReschedule !== OFFICIAL_CLOVER_CALLBACK_PHONE ||
    prefs.phoneVoicemail !== OFFICIAL_CLOVER_CALLBACK_PHONE ||
    prefs.cloverReminderPhone !== OFFICIAL_CLOVER_REMINDER_PHONE ||
    prefs.cloverHours !== OFFICIAL_CLOVER_HOURS;

  const handleApplyDeclineToAllFour = () => {
    const value = prefs.phoneDeclineCallback.trim() || OFFICIAL_CLOVER_CALLBACK_PHONE;
    onUpdatePrefs({
      cloverCallbackPhone: value,
      phoneDeclineCallback: value,
      phoneConsentDeclined: value,
      phoneReschedule: value,
      phoneVoicemail: value,
    });
    setAppliedAllFeedback(true);
    window.setTimeout(() => setAppliedAllFeedback(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-settings-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm lg:items-center lg:p-4"
      onClick={handleClose}
    >
      <div
        className="cockpit-scroll max-h-[90dvh] w-full overflow-y-auto overflow-x-hidden rounded-t-2xl border-t border-[#24332D] bg-[#111816] px-4 pb-5 pt-3 shadow-2xl pb-safe lg:max-w-lg lg:rounded-2xl lg:border lg:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#2B3E37] lg:hidden" />

        <div className="flex items-center justify-between gap-2 border-b border-[#212E29] pb-3">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-[#34D399]" />
            <h2
              id="agent-settings-title"
              className="font-display text-sm font-bold text-[#F3F7F5] lg:text-base"
            >
              {lang === 'es' ? 'Configuración' : 'Settings'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={lang === 'es' ? 'Cerrar' : 'Close'}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#8FA49C] transition-colors hover:bg-[#1C2925] hover:text-[#F3F7F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2-Tab Switcher: Agent Profile vs Clover Numbers */}
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg border border-[#212E29] bg-[#0B0F0E] p-1 text-xs">
          <button
            type="button"
            onClick={() => setTab('agent')}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-md font-semibold transition-colors ${
              tab === 'agent'
                ? 'bg-[#162822] text-[#34D399]'
                : 'text-[#8FA49C] hover:text-[#F3F7F5]'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>{lang === 'es' ? 'Mi perfil' : 'Agent Profile'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('clover')}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-md font-semibold transition-colors ${
              tab === 'clover'
                ? 'bg-[#162822] text-[#34D399]'
                : 'text-[#8FA49C] hover:text-[#F3F7F5]'
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            <span>{lang === 'es' ? 'Teléfonos Clover' : 'Clover Numbers'}</span>
          </button>
        </div>

        {tab === 'agent' ? (
          <div className="mt-4 space-y-3.5">
            {/* Install App (PWA) Card */}
            <PWAInstallSettingsCard pwa={pwa} lang={lang} />

            {/* Permanent Google Cloud Sync Card */}
            <div className="rounded-xl border border-[#24332D] bg-[#0B0F0E] p-3">
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F3F7F5]">
                    {cloudUser ? (
                      <Cloud className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                    ) : (
                      <CloudOff className="h-3.5 w-3.5 shrink-0 text-[#8FA49C]" />
                    )}
                    <span className="truncate">
                      {lang === 'es'
                        ? 'Respaldo permanente en Google'
                        : 'Permanent Google Cloud Sync'}
                    </span>
                  </div>
                  {cloudUser ? (
                    <div className="mt-1 space-y-0.5">
                      <p className="truncate text-xs text-[#D1DDD8]">
                        {cloudUser.email || cloudUser.displayName}
                      </p>
                      <p className="text-[11px] text-[#34D399]">
                        {cloudSyncState === 'syncing'
                          ? lang === 'es'
                            ? 'Sincronizando ajustes y guiones…'
                            : 'Syncing settings & scripts…'
                          : cloudSyncState === 'error'
                            ? lang === 'es'
                              ? 'Error temporal al sincronizar'
                              : 'Temporary sync issue'
                            : lang === 'es'
                              ? 'Ajustes, teléfonos y guiones guardados en tu cuenta'
                              : 'Settings, numbers & scripts saved to your account'}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-1 text-[11px] leading-snug text-[#8FA49C]">
                      {lang === 'es'
                        ? 'Conecta tu cuenta de Google para guardar permanentemente tu perfil, teléfonos y guiones editados en cualquier dispositivo.'
                        : 'Sign in with Google to permanently save your profile, phone numbers, and edited scripts across devices.'}
                    </p>
                  )}
                </div>

                {cloudUser ? (
                  <button
                    type="button"
                    disabled={cloudAuthBusy}
                    onClick={() => {
                      void onSignOutGoogle();
                    }}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#24332D] bg-[#111816] px-2.5 text-[11px] font-semibold text-[#D1DDD8] transition-colors hover:border-[#3A4F47] hover:text-[#F3F7F5] disabled:opacity-50"
                  >
                    <LogOut className="h-3 w-3" />
                    <span>{lang === 'es' ? 'Salir' : 'Sign out'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={cloudAuthBusy}
                    onClick={() => {
                      void onSignInGoogle();
                    }}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#10B981] px-3 text-xs font-semibold text-[#051B14] transition-colors hover:bg-[#34D399] disabled:opacity-50"
                  >
                    <Cloud className="h-3.5 w-3.5" />
                    <span>
                      {cloudAuthBusy
                        ? lang === 'es'
                          ? 'Conectando…'
                          : 'Signing in…'
                        : lang === 'es'
                          ? 'Conectar Google'
                          : 'Sign in Google'}
                    </span>
                  </button>
                )}
              </div>

              {cloudAuthError && (
                <p className="mt-2 rounded-lg border border-amber-500/30 bg-[#21190B] px-2.5 py-1.5 text-[11px] text-[#FBBF24]">
                  {cloudAuthError}
                </p>
              )}
            </div>

            {/* Agent Name */}
            <div>
              <label
                htmlFor="settings-agent-name"
                className="block text-xs font-semibold text-[#E2ECE7]"
              >
                {lang === 'es'
                  ? 'Tu nombre de agente (<Agent Name>)'
                  : 'Your agent name (<Agent Name>)'}
              </label>
              <div className="relative mt-1.5">
                <input
                  ref={inputRef}
                  id="settings-agent-name"
                  type="text"
                  maxLength={80}
                  autoComplete="given-name"
                  value={prefs.agentName}
                  onChange={(e) => onUpdatePrefs({ agentName: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleClose();
                  }}
                  placeholder={
                    lang === 'es' ? 'Ej. María, Carlos, Alex...' : 'e.g. Maria, Alex...'
                  }
                  className="h-11 w-full rounded-xl border border-[#24332D] bg-[#0B0F0E] pl-3.5 pr-9 text-sm font-medium text-[#F3F7F5] placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
                />
                {prefs.agentName && (
                  <button
                    type="button"
                    onClick={() => onUpdatePrefs({ agentName: '' })}
                    aria-label={lang === 'es' ? 'Borrar nombre' : 'Clear name'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#6E857C] hover:text-[#F3F7F5]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <p className="mt-2 rounded-lg border border-[#212E29] bg-[#0B0F0E] px-3 py-2 text-xs leading-relaxed text-[#8FA49C]">
                {prefs.scriptLang === 'es' ? (
                  <>
                    “Mi nombre es{' '}
                    <span
                      className={
                        prefs.agentName.trim()
                          ? 'font-semibold text-[#34D399]'
                          : 'font-semibold text-[#E879F9]'
                      }
                    >
                      {previewName}
                    </span>
                    {' '}y llamo del consultorio del Dr. Mark Spektor…”
                  </>
                ) : (
                  <>
                    “My name is{' '}
                    <span
                      className={
                        prefs.agentName.trim()
                          ? 'font-semibold text-[#34D399]'
                          : 'font-semibold text-[#E879F9]'
                      }
                    >
                      {previewName}
                    </span>
                    , and I’m calling from Dr. Mark Spektor’s office…”
                  </>
                )}
              </p>
            </div>

            {/* Spoken Call Script Language (EN Official vs ES Spanish Call) */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#212E29] pt-3">
              <div className="min-w-0 flex-1">
                <span className="block text-xs font-semibold text-[#E2ECE7]">
                  {lang === 'es'
                    ? 'Idioma del guion hablado'
                    : 'Spoken call script language'}
                </span>
                <span className="text-[11px] text-[#8FA49C]">
                  {prefs.scriptLang === 'en'
                    ? lang === 'es'
                      ? 'EN oficial intacto (guion original)'
                      : 'Official EN script untouched'
                    : lang === 'es'
                      ? 'Guiones, fechas y FAQs en español'
                      : 'Scripts, dates & FAQs in Spanish'}
                </span>
              </div>
              <div className="flex shrink-0 rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5">
                <button
                  type="button"
                  onClick={() => onUpdatePrefs({ scriptLang: 'en' })}
                  className={`min-h-[36px] rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    prefs.scriptLang === 'en'
                      ? 'bg-[#10B981] text-[#051B14]'
                      : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  EN {lang === 'es' ? 'Oficial' : 'Official'}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePrefs({ scriptLang: 'es' })}
                  className={`min-h-[36px] rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    prefs.scriptLang === 'es'
                      ? 'bg-[#10B981] text-[#051B14]'
                      : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  ES {lang === 'es' ? 'Español' : 'Spanish'}
                </button>
              </div>
            </div>

            {/* Guide / App Interface Language */}
            <div className="flex items-center justify-between gap-3 border-t border-[#212E29] pt-3">
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-[#E2ECE7]">
                  {lang === 'es' ? 'Idioma de la app (guía)' : 'App & guide language'}
                </span>
                <span className="text-[11px] text-[#8FA49C]">
                  {lang === 'es'
                    ? 'Botones, reglas y tips del panel'
                    : 'Buttons, rules & coaching tips'}
                </span>
              </div>
              <div className="flex shrink-0 rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5">
                <button
                  type="button"
                  onClick={() => onUpdatePrefs({ lang: 'es' })}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors ${
                    lang === 'es'
                      ? 'bg-[#10B981] text-[#051B14]'
                      : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  ES
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePrefs({ lang: 'en' })}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors ${
                    lang === 'en'
                      ? 'bg-[#10B981] text-[#051B14]'
                      : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            {/* Mobile Script Size */}
            <div className="flex items-center justify-between gap-3 border-t border-[#212E29] pt-3 lg:hidden">
              <div>
                <span className="block text-xs font-semibold text-[#E2ECE7]">
                  {lang === 'es' ? 'Tamaño del guion móvil' : 'Mobile script size'}
                </span>
                <span className="text-[11px] text-[#8FA49C]">
                  {lang === 'es' ? 'Compacto evita scroll' : 'Compact avoids scrolling'}
                </span>
              </div>
              <div className="flex shrink-0 rounded-lg border border-[#24332D] bg-[#0B0F0E] p-0.5">
                {(
                  [
                    ['compact', 'S'],
                    ['normal', 'M'],
                    ['large', 'L'],
                  ] as Array<[MobileTextScale, string]>
                ).map(([scale, label]) => (
                  <button
                    key={scale}
                    type="button"
                    onClick={() => onUpdatePrefs({ mobileTextScale: scale })}
                    className={`min-h-[36px] rounded-md px-2.5 font-mono text-xs font-semibold transition-colors ${
                      prefs.mobileTextScale === scale
                        ? 'bg-[#10B981] text-[#051B14]'
                        : 'text-[#8FA49C] hover:text-[#F3F7F5]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Customized Scripts Summary */}
            {customizedCount > 0 && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#212E29] bg-[#0B0F0E] px-3 py-2 text-xs">
                <span className="text-[#D1DDD8]">
                  {lang === 'es'
                    ? `${customizedCount} guion(es) editado(s) manualmente`
                    : `${customizedCount} manually edited script(s)`}
                </span>
                <button
                  type="button"
                  onClick={onResetAllCustomScripts}
                  className="inline-flex items-center gap-1 font-semibold text-[#FBBF24] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{lang === 'es' ? 'Restaurar todos' : 'Reset all'}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-[11px] leading-snug text-[#8FA49C]">
              {lang === 'es'
                ? 'Edita individualmente el teléfono para cada momento de la llamada. Cada cambio se refleja al instante en ese guion y en el panel de Números.'
                : 'Customize each phone number individually by call context. Changes update immediately in that script and in the Numbers panel.'}
            </p>

            {/* 1. Step 4 Decline / Change of Mind */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="settings-phone-decline"
                  className="block text-[11px] font-semibold text-[#E2ECE7]"
                >
                  {lang === 'es'
                    ? '1. Declinación / Cambio de opinión (Paso 4 [No])'
                    : '1. Decline / Change of Mind (Step 4 [No])'}
                </label>
                <button
                  type="button"
                  onClick={handleApplyDeclineToAllFour}
                  className="inline-flex items-center gap-1 rounded-md border border-[#24332D] bg-[#0B0F0E] px-2 py-0.5 text-[10px] font-semibold text-[#34D399] transition-colors hover:border-[#10B981]/60 hover:bg-[#162822]"
                >
                  <CopyCheck className="h-3 w-3" />
                  <span>
                    {appliedAllFeedback
                      ? lang === 'es'
                        ? 'Aplicado a los 4'
                        : 'Applied to all 4'
                      : lang === 'es'
                        ? 'Aplicar a los 4'
                        : 'Apply to all 4'}
                  </span>
                </button>
              </div>
              <input
                id="settings-phone-decline"
                type="tel"
                inputMode="tel"
                maxLength={40}
                value={prefs.phoneDeclineCallback}
                onChange={(e) =>
                  onUpdatePrefs({ phoneDeclineCallback: e.target.value })
                }
                placeholder={OFFICIAL_CLOVER_CALLBACK_PHONE}
                className="mt-1 h-10 w-full rounded-xl border border-[#24332D] bg-[#0B0F0E] px-3 font-mono text-xs text-[#F3F7F5] tabular-nums focus:border-[#10B981] focus:outline-none"
              />
            </div>

            {/* 2. Step 7 Consent Declined */}
            <div>
              <label
                htmlFor="settings-phone-consent"
                className="block text-[11px] font-semibold text-[#E2ECE7]"
              >
                {lang === 'es'
                  ? '2. Consentimiento rechazado (Paso 7 [If still no])'
                  : '2. Consent Declined (Step 7 [If still no])'}
              </label>
              <input
                id="settings-phone-consent"
                type="tel"
                inputMode="tel"
                maxLength={40}
                value={prefs.phoneConsentDeclined}
                onChange={(e) =>
                  onUpdatePrefs({ phoneConsentDeclined: e.target.value })
                }
                placeholder={OFFICIAL_CLOVER_CALLBACK_PHONE}
                className="mt-1 h-10 w-full rounded-xl border border-[#24332D] bg-[#0B0F0E] px-3 font-mono text-xs text-[#F3F7F5] tabular-nums focus:border-[#10B981] focus:outline-none"
              />
            </div>

            {/* 3. Step 8 + FAQs Reschedule / Cancel / Missed Visit */}
            <div>
              <label
                htmlFor="settings-phone-reschedule"
                className="block text-[11px] font-semibold text-[#E2ECE7]"
              >
                {lang === 'es'
                  ? '3. Cambios, cancelaciones y cita perdida (Paso 8 + FAQs)'
                  : '3. Changes, Cancellations & Missed Visit (Step 8 + FAQs)'}
              </label>
              <input
                id="settings-phone-reschedule"
                type="tel"
                inputMode="tel"
                maxLength={40}
                value={prefs.phoneReschedule}
                onChange={(e) =>
                  onUpdatePrefs({
                    phoneReschedule: e.target.value,
                    cloverCallbackPhone: e.target.value,
                  })
                }
                placeholder={OFFICIAL_CLOVER_CALLBACK_PHONE}
                className="mt-1 h-10 w-full rounded-xl border border-[#24332D] bg-[#0B0F0E] px-3 font-mono text-xs text-[#F3F7F5] tabular-nums focus:border-[#10B981] focus:outline-none"
              />
            </div>

            {/* 4. Voicemail Script */}
            <div>
              <label
                htmlFor="settings-phone-voicemail"
                className="block text-[11px] font-semibold text-[#E2ECE7]"
              >
                {lang === 'es'
                  ? '4. Buzón de voz (Voicemail Script)'
                  : '4. Voicemail Callback (Voicemail Script)'}
              </label>
              <input
                id="settings-phone-voicemail"
                type="tel"
                inputMode="tel"
                maxLength={40}
                value={prefs.phoneVoicemail}
                onChange={(e) =>
                  onUpdatePrefs({ phoneVoicemail: e.target.value })
                }
                placeholder={OFFICIAL_CLOVER_CALLBACK_PHONE}
                className="mt-1 h-10 w-full rounded-xl border border-[#24332D] bg-[#0B0F0E] px-3 font-mono text-xs text-[#F3F7F5] tabular-nums focus:border-[#10B981] focus:outline-none"
              />
            </div>

            {/* 5. Optional Day-Before Reminder Phone */}
            <div className="border-t border-[#212E29] pt-2.5">
              <label
                htmlFor="settings-reminder-phone"
                className="block text-[11px] font-semibold text-[#E2ECE7]"
              >
                {lang === 'es'
                  ? '5. Recordatorio día anterior (Opcional — Paso 8 / CRM)'
                  : '5. Day-Before Reminder Phone (Optional — Step 8 / CRM)'}
              </label>
              <p className="mt-0.5 text-[10px] leading-snug text-[#8FA49C]">
                {lang === 'es'
                  ? 'Déjalo vacío para seguir el guion oficial sin número de recordatorio, o agrega uno si cambia tu campaña.'
                  : 'Leave blank to match the official script with no reminder number, or enter one if your campaign requires it.'}
              </p>
              <input
                id="settings-reminder-phone"
                type="tel"
                inputMode="tel"
                maxLength={40}
                value={prefs.cloverReminderPhone}
                onChange={(e) =>
                  onUpdatePrefs({ cloverReminderPhone: e.target.value })
                }
                placeholder={
                  lang === 'es'
                    ? 'Opcional (ej. 1-888-254-7488)'
                    : 'Optional (e.g. 1-888-254-7488)'
                }
                className="mt-1 h-10 w-full rounded-xl border border-[#24332D] bg-[#0B0F0E] px-3 font-mono text-xs text-[#F3F7F5] tabular-nums placeholder:text-[#5B7068] focus:border-[#10B981] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="settings-clover-hours"
                className="block text-[11px] font-semibold text-[#E2ECE7]"
              >
                {lang === 'es'
                  ? 'Horario de atención (panel Números)'
                  : 'Support Hours (Numbers panel)'}
              </label>
              <input
                id="settings-clover-hours"
                type="text"
                maxLength={80}
                value={prefs.cloverHours}
                onChange={(e) => onUpdatePrefs({ cloverHours: e.target.value })}
                placeholder={OFFICIAL_CLOVER_HOURS}
                className="mt-1 h-10 w-full rounded-xl border border-[#24332D] bg-[#0B0F0E] px-3 font-mono text-xs text-[#F3F7F5] tabular-nums focus:border-[#10B981] focus:outline-none"
              />
            </div>

            {hasCustomNumbers && (
              <button
                type="button"
                onClick={() =>
                  onUpdatePrefs({
                    cloverCallbackPhone: OFFICIAL_CLOVER_CALLBACK_PHONE,
                    phoneDeclineCallback: OFFICIAL_CLOVER_CALLBACK_PHONE,
                    phoneConsentDeclined: OFFICIAL_CLOVER_CALLBACK_PHONE,
                    phoneReschedule: OFFICIAL_CLOVER_CALLBACK_PHONE,
                    phoneVoicemail: OFFICIAL_CLOVER_CALLBACK_PHONE,
                    cloverReminderPhone: OFFICIAL_CLOVER_REMINDER_PHONE,
                    cloverHours: OFFICIAL_CLOVER_HOURS,
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FBBF24] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {lang === 'es'
                    ? `Restaurar números oficiales (${OFFICIAL_CLOVER_CALLBACK_PHONE})`
                    : `Reset official numbers (${OFFICIAL_CLOVER_CALLBACK_PHONE})`}
                </span>
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleClose}
          className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] text-sm font-semibold text-[#051B14] transition-colors hover:bg-[#34D399] active:scale-[0.99]"
        >
          <Check className="h-4 w-4" />
          <span>{lang === 'es' ? 'Guardar y continuar' : 'Save & Continue'}</span>
        </button>
      </div>
    </div>
  );
}
