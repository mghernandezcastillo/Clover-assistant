import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { PWAInstallState } from '../../hooks/usePWAInstall';
import { Lang } from '../../types';

interface InstallGuideModalProps {
  open: boolean;
  isIOS: boolean;
  lang: Lang;
  onClose: () => void;
}

function InstallGuideModal({
  open,
  isIOS,
  lang,
  onClose,
}: InstallGuideModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-guide-title"
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-2xl border-t border-[#24332D] bg-[#111816] px-4 pb-6 pt-4 shadow-2xl pb-safe sm:max-w-sm sm:rounded-2xl sm:border sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#2B3E37] sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Clover CCV"
              className="h-11 w-11 shrink-0 rounded-xl border border-[#24332D]"
            />
            <div>
              <h3
                id="pwa-install-guide-title"
                className="font-display text-sm font-bold text-[#F3F7F5]"
              >
                {isIOS
                  ? lang === 'es'
                    ? 'Instalar en iPhone / iPad'
                    : 'Install on iPhone / iPad'
                  : lang === 'es'
                    ? 'Instalar Clover CCV'
                    : 'Install Clover CCV'}
              </h3>
              <p className="text-[11px] text-[#8FA49C]">
                {lang === 'es'
                  ? 'Acceso directo como app real'
                  : 'Home screen shortcut like a native app'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'es' ? 'Cerrar' : 'Close'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8FA49C] hover:bg-[#1C2925] hover:text-[#F3F7F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isIOS ? (
          <ol className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#D1DDD8]">
            <li className="flex items-start gap-2.5 rounded-xl border border-[#212E29] bg-[#0B0F0E] p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#162822] font-mono text-[11px] font-bold text-[#34D399]">
                1
              </span>
              <span>
                {lang === 'es' ? (
                  <>
                    Toca el botón{' '}
                    <strong className="inline-flex items-center gap-1 text-[#F3F7F5]">
                      <Share className="h-3.5 w-3.5 text-[#34D399]" />
                      Compartir
                    </strong>{' '}
                    en la barra inferior de Safari.
                  </>
                ) : (
                  <>
                    Tap the{' '}
                    <strong className="inline-flex items-center gap-1 text-[#F3F7F5]">
                      <Share className="h-3.5 w-3.5 text-[#34D399]" />
                      Share
                    </strong>{' '}
                    button in Safari’s toolbar.
                  </>
                )}
              </span>
            </li>
            <li className="flex items-start gap-2.5 rounded-xl border border-[#212E29] bg-[#0B0F0E] p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#162822] font-mono text-[11px] font-bold text-[#34D399]">
                2
              </span>
              <span>
                {lang === 'es' ? (
                  <>
                    Desliza y selecciona{' '}
                    <strong className="text-[#F3F7F5]">
                      Agregar a inicio
                    </strong>{' '}
                    y luego pulsa <strong className="text-[#34D399]">Agregar</strong>.
                  </>
                ) : (
                  <>
                    Scroll down and tap{' '}
                    <strong className="text-[#F3F7F5]">
                      Add to Home Screen
                    </strong>
                    , then tap <strong className="text-[#34D399]">Add</strong>.
                  </>
                )}
              </span>
            </li>
          </ol>
        ) : (
          <ol className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#D1DDD8]">
            <li className="flex items-start gap-2.5 rounded-xl border border-[#212E29] bg-[#0B0F0E] p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#162822] font-mono text-[11px] font-bold text-[#34D399]">
                1
              </span>
              <span>
                {lang === 'es' ? (
                  <>
                    En <strong className="text-[#F3F7F5]">Android (Chrome)</strong>, toca el menú{' '}
                    <strong className="text-[#F3F7F5]">⋮</strong> arriba a la derecha y elige{' '}
                    <strong className="text-[#34D399]">Instalar aplicación</strong> o{' '}
                    <strong className="text-[#34D399]">Agregar a pantalla de inicio</strong>.
                  </>
                ) : (
                  <>
                    On <strong className="text-[#F3F7F5]">Android (Chrome)</strong>, tap the{' '}
                    <strong className="text-[#F3F7F5]">⋮</strong> menu and select{' '}
                    <strong className="text-[#34D399]">Install app</strong> or{' '}
                    <strong className="text-[#34D399]">Add to Home screen</strong>.
                  </>
                )}
              </span>
            </li>
            <li className="flex items-start gap-2.5 rounded-xl border border-[#212E29] bg-[#0B0F0E] p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#162822] font-mono text-[11px] font-bold text-[#34D399]">
                2
              </span>
              <span>
                {lang === 'es' ? (
                  <>
                    En <strong className="text-[#F3F7F5]">PC (Chrome / Edge)</strong>, haz clic en el icono de{' '}
                    <strong className="text-[#34D399]">Instalar</strong> al lado derecho de la barra de direcciones.
                  </>
                ) : (
                  <>
                    On <strong className="text-[#F3F7F5]">Desktop (Chrome / Edge)</strong>, click the{' '}
                    <strong className="text-[#34D399]">Install</strong> icon on the right side of the address bar.
                  </>
                )}
              </span>
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#10B981] text-xs font-semibold text-[#051B14] transition-colors hover:bg-[#34D399]"
        >
          {lang === 'es' ? 'Entendido' : 'Got it'}
        </button>
      </div>
    </div>
  );
}

interface PWAInstallHeaderButtonProps {
  pwa: PWAInstallState;
  lang: Lang;
}

export function PWAInstallHeaderButton({
  pwa,
  lang,
}: PWAInstallHeaderButtonProps) {
  const [guideOpen, setGuideOpen] = useState(false);

  if (pwa.isInstalled) return null;
  if (!pwa.isInstallable && !pwa.isIOS) return null;

  const handleClick = async () => {
    if (pwa.isInstallable) {
      await pwa.install();
      return;
    }
    setGuideOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          void handleClick();
        }}
        title={
          lang === 'es'
            ? 'Instalar Clover CCV en tu dispositivo'
            : 'Install Clover CCV on your device'
        }
        aria-label={lang === 'es' ? 'Instalar aplicación' : 'Install app'}
        className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#10B981]/45 bg-[#12261F] px-2 text-xs font-semibold text-[#34D399] whitespace-nowrap transition-colors hover:border-[#10B981] hover:bg-[#163329] lg:h-9 lg:px-2.5"
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden sm:inline">
          {lang === 'es' ? 'Instalar' : 'Install'}
        </span>
      </button>

      <InstallGuideModal
        open={guideOpen}
        isIOS={pwa.isIOS}
        lang={lang}
        onClose={() => setGuideOpen(false)}
      />
    </>
  );
}

interface PWAInstallSettingsCardProps {
  pwa: PWAInstallState;
  lang: Lang;
}

export function PWAInstallSettingsCard({
  pwa,
  lang,
}: PWAInstallSettingsCardProps) {
  const [guideOpen, setGuideOpen] = useState(false);

  const handleAction = async () => {
    if (pwa.isInstallable) {
      await pwa.install();
      return;
    }
    setGuideOpen(true);
  };

  return (
    <>
      <div className="rounded-xl border border-[#24332D] bg-[#0B0F0E] p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/pwa-192x192.png"
              alt="Clover CCV"
              className="h-11 w-11 shrink-0 rounded-xl border border-[#24332D]"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F3F7F5]">
                <Smartphone className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                <span className="truncate">
                  {lang === 'es'
                    ? 'Instalar app (Clover CCV)'
                    : 'Install App (Clover CCV)'}
                </span>
              </div>
              {pwa.isInstalled ? (
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#34D399]">
                  <CheckCircle2 className="h-3 w-3 shrink-0" />
                  <span>
                    {lang === 'es'
                      ? 'Instalada en este dispositivo'
                      : 'Installed on this device'}
                  </span>
                </p>
              ) : (
                <p className="mt-0.5 text-[11px] leading-snug text-[#8FA49C]">
                  {lang === 'es'
                    ? 'Guárdala en tu pantalla de inicio con icono propio y soporte offline.'
                    : 'Save to your home screen with its own icon and offline access.'}
                </p>
              )}
            </div>
          </div>

          {!pwa.isInstalled && (
            <button
              type="button"
              onClick={() => {
                void handleAction();
              }}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                pwa.isInstallable
                  ? 'bg-[#10B981] text-[#051B14] hover:bg-[#34D399]'
                  : 'border border-[#24332D] bg-[#111816] text-[#D1DDD8] hover:border-[#10B981]/50 hover:text-[#34D399]'
              }`}
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span>
                {pwa.isInstallable
                  ? lang === 'es'
                    ? 'Instalar'
                    : 'Install'
                  : lang === 'es'
                    ? 'Cómo instalar'
                    : 'How to install'}
              </span>
            </button>
          )}
        </div>
      </div>

      <InstallGuideModal
        open={guideOpen}
        isIOS={pwa.isIOS}
        lang={lang}
        onClose={() => setGuideOpen(false)}
      />
    </>
  );
}

interface OfflineIndicatorProps {
  lang: Lang;
}

export function OfflineIndicator({ lang }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 left-3 z-40 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-[#21190B]/95 px-3 py-1.5 text-xs font-medium text-[#FEF3C7] shadow-lg backdrop-blur-sm lg:bottom-4 lg:left-4"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
      <span>
        {lang === 'es'
          ? 'Sin conexión — Guiones y FAQs activos desde caché'
          : 'Offline — Scripts & FAQs running from local cache'}
      </span>
    </div>
  );
}
