import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  Activity,
  ClipboardList,
  FileText,
  Flag,
  GitBranch,
  Laptop,
  Maximize2,
  MessageSquareText,
  PanelLeft,
  PanelRight,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import {
  AgentSettingsModal,
  CloudSyncState,
  CloudUserProfile,
} from './components/cockpit/AgentSettingsModal';
import { CareLinkQuickRefModal } from './components/cockpit/CareLinkGuideComponents';
import {
  ComplianceReportsModal,
  NewCallComplianceGuardModal,
} from './components/cockpit/ComplianceReportsModal';
import { LeftRouteRail } from './components/cockpit/LeftRouteRail';
import { LiveCallStage } from './components/cockpit/LiveCallStage';
import {
  OfflineIndicator,
  PWAInstallHeaderButton,
} from './components/cockpit/PWAInstallControls';
import { RightDockTab, RightQuickDock } from './components/cockpit/RightQuickDock';
import {
  VisitInfoModal,
  VisitInfoTab,
} from './components/cockpit/VisitInfoModal';
import {
  ComplianceReportTab,
  getCallComplianceSummary,
} from './data/complianceReports';
import {
  DecisionChoice,
  getInboundIntentTargetNode,
  getNodeById,
} from './data/decisionGraph';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  bootstrapAndSubscribeUserCloudData,
  deleteCustomScriptFromCloud,
  resetAllCustomScriptsInCloud,
  sanitizeSettingsForCloud,
  saveCustomScriptToCloud,
  saveUserSettingsToCloud,
  serializeCloudSettings,
} from './services/firebasePrefsSync';
import {
  AgentPrefs,
  CallDirection,
  InboundIntent,
  KahunaScenarioId,
  Lang,
  LiveCallState,
  MobileModule,
  MobileTextScale,
  VisitTypeOption,
} from './types';
import { getCustomScriptKey } from './utils/scriptCustomization';
import {
  createHouseholdMemberState,
  createInitialCallState,
  loadAgentPrefs,
  saveAgentPrefs,
} from './utils/storage';
import { getMissingStepChecks } from './utils/stepCheckGuard';

function inferVisitTypeFromNode(nodeId: string): VisitTypeOption | null {
  switch (nodeId) {
    case 'n6-virtual':
    case 'n6-virtual-objection':
    case 'n7-schedule-virtual':
      return 'Virtual (Video)';
    case 'n6-ipad-nj-ga':
    case 'n7-schedule-delivery':
      return 'Virtual (iPad Delivery - NJ/GA)';
    case 'n6-vow':
    case 'n6-vow-objection':
    case 'n7-schedule-vow':
      return 'Video on Wheels';
    case 'n6-inhome':
    case 'n6-inhome-objection':
    case 'n7-schedule-inhome':
      return 'In-Home';
    default:
      return null;
  }
}

export default function App() {
  const [prefs, setPrefs] = useState<AgentPrefs>(() => loadAgentPrefs());
  const pwa = usePWAInstall();
  const [members, setMembers] = useState<LiveCallState[]>(() => [
    createInitialCallState(loadAgentPrefs().callDirection),
  ]);
  const [activeMemberIndex, setActiveMemberIndex] = useState(0);
  const [rightDockTab, setRightDockTab] = useState<RightDockTab>('verify');
  const [mobileModule, setMobileModule] = useState<MobileModule>('script');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [careLinkGuideOpen, setCareLinkGuideOpen] = useState(false);
  const [reportsModalOpen, setReportsModalOpen] = useState(false);
  const [reportsModalTab, setReportsModalTab] =
    useState<ComplianceReportTab>('kahuna');
  const [newCallGuardOpen, setNewCallGuardOpen] = useState(false);
  const [visitInfoOpen, setVisitInfoOpen] = useState(false);
  const [visitInfoTab, setVisitInfoTab] = useState<VisitInfoTab>('explain');
  const [faqQuery, setFaqQuery] = useState('');
  const [pendingGuardChoice, setPendingGuardChoice] =
    useState<DecisionChoice | null>(null);
  const [guardPromptTick, setGuardPromptTick] = useState(0);

  // Opt-in Small-Laptop Sidekick Mode (stored strictly per-device, never affects mobile or cloud prefs)
  const [laptopMode, setLaptopMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('clover_ccv_laptop_mode_v1') === '1';
    } catch {
      return false;
    }
  });
  const [laptopTextScale, setLaptopTextScale] = useState<MobileTextScale>(() => {
    if (typeof window === 'undefined') return 'normal';
    try {
      const saved = window.localStorage.getItem('clover_ccv_laptop_text_scale_v1');
      if (saved === 'compact' || saved === 'normal' || saved === 'large') {
        return saved;
      }
      return 'normal';
    } catch {
      return 'normal';
    }
  });
  const [laptopLeftOpen, setLaptopLeftOpen] = useState(true);
  const [laptopRightOpen, setLaptopRightOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );

  const [cloudUser, setCloudUser] = useState<CloudUserProfile | null>(null);
  const [cloudSyncState, setCloudSyncState] = useState<CloudSyncState>('signed_out');
  const [cloudAuthBusy, setCloudAuthBusy] = useState(false);
  const [cloudAuthError, setCloudAuthError] = useState<string | null>(null);

  const memberInputRef = useRef<HTMLInputElement | null>(null);
  const faqSearchRef = useRef<HTMLInputElement | null>(null);
  const prefsRef = useRef<AgentPrefs>(prefs);
  prefsRef.current = prefs;

  const cloudHydratedRef = useRef(false);
  const lastCloudSettingsSigRef = useRef<string | null>(null);
  const cloudSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveAgentPrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        'clover_ccv_laptop_mode_v1',
        laptopMode ? '1' : '0'
      );
    } catch {
      // Ignore storage errors
    }
  }, [laptopMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        'clover_ccv_laptop_text_scale_v1',
        laptopTextScale
      );
    } catch {
      // Ignore storage errors
    }
  }, [laptopTextScale]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const requestAppFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        void document.documentElement.requestFullscreen().catch(() => {
          // Ignore browser/iframe fullscreen restrictions gracefully
        });
      }
    } catch {
      // Ignore fullscreen errors
    }
  }, []);

  const exitAppFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {
          // Ignore fullscreen exit errors
        });
      }
    } catch {
      // Ignore fullscreen errors
    }
  }, []);

  const handleToggleLaptopMode = useCallback(() => {
    setLaptopMode((prev) => {
      const next = !prev;
      if (next) {
        setLaptopLeftOpen(true);
        setLaptopRightOpen(true);
        requestAppFullscreen();
      } else {
        exitAppFullscreen();
      }
      return next;
    });
  }, [exitAppFullscreen, requestAppFullscreen]);

  const handleCycleLaptopTextScale = useCallback(() => {
    setLaptopTextScale((prev) => {
      const order: MobileTextScale[] = ['compact', 'normal', 'large'];
      return order[(order.indexOf(prev) + 1) % order.length];
    });
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCloudUser({
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
        });
        setCloudAuthError(null);
      } else {
        cloudHydratedRef.current = false;
        lastCloudSettingsSigRef.current = null;
        if (cloudSaveTimerRef.current !== null) {
          window.clearTimeout(cloudSaveTimerRef.current);
          cloudSaveTimerRef.current = null;
        }
        setCloudUser(null);
        setCloudSyncState('signed_out');
      }
    });
    return () => unsubscribe();
  }, []);

  // Bootstrap & subscribe to Firestore user settings + custom scripts when authenticated
  useEffect(() => {
    if (!cloudUser) return;

    let cancelled = false;
    let unsubscribeSnapshot: (() => void) | null = null;
    cloudHydratedRef.current = false;
    setCloudSyncState('syncing');

    void bootstrapAndSubscribeUserCloudData(cloudUser.uid, prefsRef.current, {
      onSettingsSnapshot: (cloudSettings) => {
        if (cancelled) return;
        lastCloudSettingsSigRef.current = serializeCloudSettings(cloudSettings);
        setPrefs((prev) => ({
          ...prev,
          ...cloudSettings,
        }));
      },
      onCustomScriptsSnapshot: (scriptsMap) => {
        if (cancelled) return;
        setPrefs((prev) => ({
          ...prev,
          customScripts: scriptsMap,
        }));
      },
      onSyncReady: () => {
        if (cancelled) return;
        cloudHydratedRef.current = true;
        setCloudSyncState('synced');
      },
      onSyncError: () => {
        if (cancelled) return;
        setCloudSyncState('error');
      },
    })
      .then((unsub) => {
        if (cancelled) {
          unsub();
        } else {
          unsubscribeSnapshot = unsub;
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCloudSyncState('error');
          setCloudAuthError(
            prefsRef.current.lang === 'es'
              ? 'No se pudo sincronizar con Google Firebase. Tus cambios siguen guardados localmente.'
              : 'Could not sync with Google Firebase. Your changes remain saved locally.'
          );
        }
      });

    return () => {
      cancelled = true;
      cloudHydratedRef.current = false;
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [cloudUser]);

  const flushCloudSettingsSave = useCallback(() => {
    if (cloudSaveTimerRef.current !== null) {
      window.clearTimeout(cloudSaveTimerRef.current);
      cloudSaveTimerRef.current = null;
    }
    if (!cloudUser || !cloudHydratedRef.current) return;

    const current = prefsRef.current;
    const sanitized = sanitizeSettingsForCloud(current);
    const sig = serializeCloudSettings(sanitized);
    if (sig === lastCloudSettingsSigRef.current) return;

    lastCloudSettingsSigRef.current = sig;
    setCloudSyncState('syncing');
    void saveUserSettingsToCloud(cloudUser.uid, current)
      .then((saved) => {
        lastCloudSettingsSigRef.current = serializeCloudSettings(saved);
        setCloudSyncState('synced');
        setCloudAuthError(null);
      })
      .catch(() => {
        setCloudSyncState('error');
      });
  }, [cloudUser]);

  // Debounced cloud persistence for UserSettings changes (quota-friendly)
  const settingsSignature = serializeCloudSettings(sanitizeSettingsForCloud(prefs));
  useEffect(() => {
    if (!cloudUser || !cloudHydratedRef.current) return;
    if (settingsSignature === lastCloudSettingsSigRef.current) return;

    if (cloudSaveTimerRef.current !== null) {
      window.clearTimeout(cloudSaveTimerRef.current);
    }

    cloudSaveTimerRef.current = window.setTimeout(() => {
      cloudSaveTimerRef.current = null;
      flushCloudSettingsSave();
    }, 1200);

    return () => {
      if (cloudSaveTimerRef.current !== null) {
        window.clearTimeout(cloudSaveTimerRef.current);
        cloudSaveTimerRef.current = null;
      }
    };
  }, [cloudUser, settingsSignature, flushCloudSettingsSave]);

  const handleSignInGoogle = useCallback(async () => {
    setCloudAuthBusy(true);
    setCloudAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setCloudAuthError(
          prefsRef.current.lang === 'es'
            ? 'No se pudo iniciar sesión con Google. Permite las ventanas emergentes e intenta de nuevo.'
            : 'Google sign-in failed. Please allow popups and try again.'
        );
      }
    } finally {
      setCloudAuthBusy(false);
    }
  }, []);

  const handleSignOutGoogle = useCallback(async () => {
    flushCloudSettingsSave();
    setCloudAuthBusy(true);
    setCloudAuthError(null);
    try {
      await signOutUser();
    } catch {
      setCloudAuthError(
        prefsRef.current.lang === 'es'
          ? 'No se pudo cerrar sesión. Intenta de nuevo.'
          : 'Could not sign out. Please try again.'
      );
    } finally {
      setCloudAuthBusy(false);
    }
  }, [flushCloudSettingsSave]);

  const safeMemberIndex = Math.min(activeMemberIndex, Math.max(0, members.length - 1));
  const call = members[safeMemberIndex] ?? members[0];
  const lang: Lang = prefs.lang;
  const activeNode = getNodeById(call.activeNodeId);
  const compliance = useMemo(
    () => getCallComplianceSummary(members),
    [members]
  );

  const missingStepChecks = useMemo(
    () =>
      pendingGuardChoice
        ? getMissingStepChecks(
            call.activeNodeId,
            pendingGuardChoice.id,
            call,
            prefs.callDirection
          )
        : [],
    [call, pendingGuardChoice, prefs.callDirection]
  );

  useEffect(() => {
    setPendingGuardChoice(null);
  }, [call.activeNodeId, call.id]);

  useEffect(() => {
    if (pendingGuardChoice && missingStepChecks.length === 0) {
      setPendingGuardChoice(null);
    }
  }, [pendingGuardChoice, missingStepChecks.length]);

  const updateActiveMember = useCallback(
    (updater: (prev: LiveCallState) => LiveCallState) => {
      setMembers((prevMembers) =>
        prevMembers.map((m, idx) => (idx === safeMemberIndex ? updater(m) : m))
      );
    },
    [safeMemberIndex]
  );

  const handleUpdatePrefs = useCallback((patch: Partial<AgentPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSaveCustomScript = useCallback(
    (nodeId: string, text: string) => {
      const scriptLang = prefsRef.current.scriptLang;
      setPrefs((prev) => {
        const key = getCustomScriptKey(nodeId, prev.scriptLang);
        const trimmed = text.trim();
        const nextMap = { ...prev.customScripts };
        if (!trimmed) {
          delete nextMap[key];
          if (prev.scriptLang === 'en') {
            delete nextMap[nodeId];
          }
        } else {
          nextMap[key] = text;
        }
        return { ...prev, customScripts: nextMap };
      });

      if (cloudUser) {
        setCloudSyncState('syncing');
        void saveCustomScriptToCloud(cloudUser.uid, nodeId, scriptLang, text)
          .then(() => setCloudSyncState('synced'))
          .catch(() => setCloudSyncState('error'));
      }
    },
    [cloudUser]
  );

  const handleResetCustomScript = useCallback(
    (nodeId: string) => {
      const scriptLang = prefsRef.current.scriptLang;
      setPrefs((prev) => {
        const key = getCustomScriptKey(nodeId, prev.scriptLang);
        const nextMap = { ...prev.customScripts };
        delete nextMap[key];
        if (prev.scriptLang === 'en') {
          delete nextMap[nodeId];
        }
        return { ...prev, customScripts: nextMap };
      });

      if (cloudUser) {
        setCloudSyncState('syncing');
        void deleteCustomScriptFromCloud(cloudUser.uid, nodeId, scriptLang)
          .then(() => setCloudSyncState('synced'))
          .catch(() => setCloudSyncState('error'));
      }
    },
    [cloudUser]
  );

  const handleResetAllCustomScripts = useCallback(() => {
    setPrefs((prev) => ({ ...prev, customScripts: {} }));
    if (cloudUser) {
      setCloudSyncState('syncing');
      void resetAllCustomScriptsInCloud(cloudUser.uid)
        .then(() => setCloudSyncState('synced'))
        .catch(() => setCloudSyncState('error'));
    }
  }, [cloudUser]);

  const handleUpdateCall = useCallback(
    (patch: Partial<LiveCallState>) => {
      updateActiveMember((prev) => ({ ...prev, ...patch }));
    },
    [updateActiveMember]
  );

  const handleAddHouseholdMember = useCallback(() => {
    const source = members[safeMemberIndex] ?? members[0];
    const nextMember = createHouseholdMemberState(source);
    const nextIndex = members.length;
    setMembers((prev) => [...prev, nextMember]);
    setActiveMemberIndex(nextIndex);
    setMobileModule('script');
    setRightDockTab('verify');
    if (window.innerWidth >= 1024) {
      window.setTimeout(() => {
        memberInputRef.current?.focus();
      }, 40);
    }
  }, [members, safeMemberIndex]);

  const handleSelectHouseholdMember = useCallback((idx: number) => {
    setActiveMemberIndex(idx);
  }, []);

  const handleRemoveHouseholdMember = useCallback((idx: number) => {
    setMembers((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== idx);
    });
    setActiveMemberIndex((prevIdx) => {
      if (idx < prevIdx) return prevIdx - 1;
      if (idx === prevIdx) return Math.max(0, prevIdx - 1);
      return prevIdx;
    });
  }, []);

  const handleSelectMobileModule = useCallback((nextModule: MobileModule) => {
    setMobileModule(nextModule);
    if (nextModule === 'verify') {
      setRightDockTab('verify');
    } else if (nextModule === 'faqs') {
      setRightDockTab('objections');
    } else if (nextModule === 'crm') {
      setRightDockTab('crm');
    }
  }, []);

  const handleChangeRightDockTab = useCallback((tab: RightDockTab) => {
    setRightDockTab(tab);
    if (tab === 'verify') {
      setMobileModule((prev) => (prev === 'script' || prev === 'flow' ? prev : 'verify'));
    } else if (tab === 'objections') {
      setMobileModule((prev) => (prev === 'script' || prev === 'flow' ? prev : 'faqs'));
    } else if (tab === 'crm') {
      setMobileModule((prev) => (prev === 'script' || prev === 'flow' ? prev : 'crm'));
    }
  }, []);

  const handleCycleMobileTextScale = useCallback(() => {
    setPrefs((prev) => {
      const order: MobileTextScale[] = ['compact', 'normal', 'large'];
      const next = order[(order.indexOf(prev.mobileTextScale) + 1) % order.length];
      return { ...prev, mobileTextScale: next };
    });
  }, []);

  const handleChangeCallDirection = useCallback(
    (direction: CallDirection) => {
      setPrefs((prev) => ({ ...prev, callDirection: direction }));
      const nextEntryNodeId = direction === 'inbound' ? 'n1-inbound' : 'n1-entry';
      const nextStep2NodeId =
        direction === 'inbound' ? 'n2-pitch-inbound' : 'n2-pitch';
      updateActiveMember((prev) => {
        const clearedIntent = direction === 'outbound' ? '' : prev.inboundIntent;
        const currentStep = getNodeById(prev.activeNodeId).stepNumber;
        if (currentStep === 2 && (prev.activeNodeId === 'n2-pitch' || prev.activeNodeId === 'n2-pitch-inbound')) {
          return {
            ...prev,
            inboundIntent: clearedIntent,
            activeNodeId: nextStep2NodeId,
            trail:
              prev.trail.length <= 1
                ? [nextStep2NodeId]
                : [...prev.trail.slice(0, -1), nextStep2NodeId],
          };
        }
        if (currentStep !== 1) {
          return clearedIntent !== prev.inboundIntent
            ? { ...prev, inboundIntent: clearedIntent }
            : prev;
        }
        if (
          prev.activeNodeId === 'n1-entry' ||
          prev.activeNodeId === 'n1-inbound' ||
          prev.activeNodeId === 'n1-inbound-other' ||
          prev.activeNodeId === 'n1-someone-else' ||
          prev.activeNodeId === 'n1-member'
        ) {
          return {
            ...prev,
            inboundIntent: clearedIntent,
            activeNodeId: nextEntryNodeId,
            trail:
              prev.trail.length <= 1
                ? [nextEntryNodeId]
                : [...prev.trail.slice(0, -1), nextEntryNodeId],
          };
        }
        return clearedIntent !== prev.inboundIntent
          ? { ...prev, inboundIntent: clearedIntent }
          : prev;
      });
    },
    [updateActiveMember]
  );

  const handleSelectInboundIntent = useCallback(
    (intent: InboundIntent, jumpDirectIfVerified = false) => {
      const directTarget =
        jumpDirectIfVerified && intent
          ? getInboundIntentTargetNode(intent)
          : undefined;
      const targetId = directTarget ?? 'n5-verify';

      updateActiveMember((prev) => ({
        ...prev,
        inboundIntent: intent,
        activeNodeId: targetId,
        trail:
          prev.trail[prev.trail.length - 1] === targetId
            ? prev.trail
            : [...prev.trail, targetId].slice(-16),
      }));

      setPendingGuardChoice(null);
      setMobileModule('script');
      if (!directTarget) {
        setRightDockTab('verify');
      }
    },
    [updateActiveMember]
  );

  const executeNewCall = useCallback(() => {
    setNewCallGuardOpen(false);
    setReportsModalOpen(false);
    setMembers([createInitialCallState(prefsRef.current.callDirection)]);
    setActiveMemberIndex(0);
    setFaqQuery('');
    setRightDockTab('verify');
    setMobileModule('script');
    if (window.innerWidth >= 1024) {
      window.setTimeout(() => {
        memberInputRef.current?.focus();
      }, 30);
    }
  }, []);

  const handleNewCall = useCallback(() => {
    if (compliance.pendingCount > 0) {
      setNewCallGuardOpen(true);
      return;
    }
    executeNewCall();
  }, [compliance.pendingCount, executeNewCall]);

  const handleOpenVisitInfo = useCallback((tab: VisitInfoTab = 'explain') => {
    setVisitInfoTab(tab);
    setVisitInfoOpen(true);
  }, []);

  const handleOpenReports = useCallback(
    (preferredTab?: ComplianceReportTab) => {
      const autoTab: ComplianceReportTab =
        preferredTab ??
        compliance.pendingItems[0]?.targetTab ??
        (compliance.grievanceFlagged ? 'grievance' : 'kahuna');
      setReportsModalTab(autoTab);
      setNewCallGuardOpen(false);
      setReportsModalOpen(true);
    },
    [compliance.grievanceFlagged, compliance.pendingItems]
  );

  const handleToggleKahunaScenario = useCallback(
    (scenarioId: KahunaScenarioId) => {
      setMembers((prevMembers) => {
        const exists = prevMembers.some((m) =>
          (m.kahunaScenarios ?? []).includes(scenarioId)
        );
        return prevMembers.map((m) => {
          const current = m.kahunaScenarios ?? [];
          const next = exists
            ? current.filter((id) => id !== scenarioId)
            : current.includes(scenarioId)
              ? current
              : [...current, scenarioId];
          return {
            ...m,
            kahunaScenarios: next,
            kahunaCompleted: exists ? m.kahunaCompleted : false,
          };
        });
      });
    },
    []
  );

  const handleSetKahunaCompleted = useCallback((done: boolean) => {
    setMembers((prev) => prev.map((m) => ({ ...m, kahunaCompleted: done })));
  }, []);

  const handleSetEnrollmentEmailSent = useCallback((sent: boolean) => {
    setMembers((prev) =>
      prev.map((m) => ({ ...m, kahunaEnrollmentEmailSent: sent }))
    );
  }, []);

  const handleSetGrievanceFlagged = useCallback((flagged: boolean) => {
    setMembers((prev) =>
      prev.map((m) => ({
        ...m,
        grievanceFlagged: flagged,
        grievanceEmailSent: flagged ? m.grievanceEmailSent : false,
      }))
    );
  }, []);

  const handleSetGrievanceEmailSent = useCallback((sent: boolean) => {
    setMembers((prev) =>
      prev.map((m) => ({
        ...m,
        grievanceEmailSent: sent,
      }))
    );
  }, []);

  const handleToggleVerifyPoint = useCallback(
    (point: string) => {
      updateActiveMember((prev) => {
        const exists = prev.verifiedPoints.includes(point);
        const nextPoints = exists
          ? prev.verifiedPoints.filter((p) => p !== point)
          : [...prev.verifiedPoints, point];
        return { ...prev, verifiedPoints: nextPoints };
      });
    },
    [updateActiveMember]
  );

  const handleClearVerifyPoints = useCallback(() => {
    updateActiveMember((prev) => ({ ...prev, verifiedPoints: [] }));
  }, [updateActiveMember]);

  const handleJumpNode = useCallback(
    (nodeId: string) => {
      updateActiveMember((prev) => {
        const inferredVisit = inferVisitTypeFromNode(nodeId);
        const patch: Partial<LiveCallState> = {
          activeNodeId: nodeId,
          trail:
            prev.trail[prev.trail.length - 1] === nodeId
              ? prev.trail
              : [...prev.trail, nodeId].slice(-16),
        };
        if (inferredVisit) {
          patch.visitType = inferredVisit;
          if (inferredVisit === 'In-Home') {
            patch.consentStatus = 'N/A';
          }
        }
        if (nodeId === 'n-voicemail') {
          patch.outcome = 'voicemail_left';
        }
        return { ...prev, ...patch };
      });

      setMobileModule('script');

      if (nodeId === 'n5-verify' || nodeId === 'n5-verified') {
        setRightDockTab('verify');
      } else if (nodeId === 'n4-concern') {
        setRightDockTab('objections');
      } else if (nodeId === 'n9-acw') {
        setRightDockTab('crm');
      }
    },
    [updateActiveMember]
  );

  const handleChoice = useCallback(
    (choice: DecisionChoice, options?: { bypassGuard?: boolean }) => {
      if (choice.id === 'c-s9-restart') {
        handleNewCall();
        return;
      }

      if (!options?.bypassGuard) {
        const missing = getMissingStepChecks(
          call.activeNodeId,
          choice.id,
          call,
          prefsRef.current.callDirection
        );
        if (missing.length > 0) {
          setPendingGuardChoice(choice);
          setGuardPromptTick((prev) => prev + 1);
          return;
        }
      }
      setPendingGuardChoice(null);

      if (choice.openRightTab) {
        const mappedTab: RightDockTab =
          choice.openRightTab === 'acw' ? 'crm' : choice.openRightTab;
        setRightDockTab(mappedTab);

        if (!choice.targetNodeId) {
          if (mappedTab === 'objections') {
            setMobileModule('faqs');
            if (window.innerWidth >= 1024) {
              window.setTimeout(() => faqSearchRef.current?.focus(), 40);
            }
          } else if (mappedTab === 'verify') {
            setMobileModule('verify');
          } else if (mappedTab === 'crm') {
            setMobileModule('crm');
          }
        } else if (mappedTab === 'objections' && window.innerWidth >= 1024) {
          setLaptopRightOpen(true);
          window.setTimeout(() => faqSearchRef.current?.focus(), 40);
        }
        if (window.innerWidth >= 1024 && !choice.targetNodeId) {
          setLaptopRightOpen(true);
        }
      }

      if (!choice.targetNodeId) return;

      updateActiveMember((prev) => {
        let targetId = choice.targetNodeId!;
        const patch: Partial<LiveCallState> = {};

        // Set or clear Inbound intent directly from Step 1 Inbound & Other screens
        if (
          choice.id === 'c-inb-schedule' ||
          choice.id === 'c-inb-oth-explain' ||
          choice.id === 'c-inb-oth-verify' ||
          choice.id === 'c-inb-verify' ||
          choice.id === 'c-inb-explain'
        ) {
          patch.inboundIntent = '';
        } else if (choice.id === 'c-inb-reschedule') {
          patch.inboundIntent = 'reschedule';
        } else if (choice.id === 'c-inb-cancel') {
          patch.inboundIntent = 'cancel';
        }

        // Clean post-HIPAA routing:
        // - Outbound goes straight to Step 6 (Visit Type)
        // - Inbound with a saved Mock Call intent goes straight to that flow
        // - Inbound coming from Step 2 (Explain CCV) goes straight to Step 6 (Visit Type)
        // - Inbound coming directly from Step 1 goes to the clean Post-HIPAA Inbound Menu (n5-verified)
        if (choice.id === 'c-s5-verified' || choice.id === 'c-s5w-yes') {
          if (prefsRef.current.callDirection === 'outbound') {
            targetId = 'n6-select';
          } else if (prev.inboundIntent) {
            const intentTarget = getInboundIntentTargetNode(prev.inboundIntent);
            if (intentTarget) {
              targetId = intentTarget;
            }
          } else if (prev.trail.includes('n2-pitch-inbound')) {
            targetId = 'n6-select';
          } else {
            targetId = 'n5-verified';
          }
        }

        // Third-party verbal consent granted (Inbound goes strictly to HIPAA Step 5 first!)
        if (choice.id === 'c-tp-continue') {
          if (!options?.bypassGuard) {
            patch.thirdPartyVerbalConsent = true;
          }
          if (prefsRef.current.callDirection === 'inbound') {
            targetId = 'n5-verify';
          }
        }

        // Smart routing after Slot Taken recovery
        if (choice.id === 'c-st-continue') {
          if (prev.consentStatus === 'Yes' || prev.visitType === 'In-Home') {
            patch.outcome = 'scheduled';
            targetId =
              prev.visitType === 'In-Home' || prev.visitType === 'Video on Wheels'
                ? 'n8-recap-inhome'
                : 'n8-recap-virtual';
          } else {
            targetId = 'n7-consent-verbatim';
          }
        }

        // Smart routing after Verbatim Consent [Yes]
        if (choice.id === 'c-cons-yes-auto' || choice.id === 'c-cr-yes') {
          patch.consentStatus = 'Yes';
          patch.outcome = 'scheduled';
          targetId =
            prev.visitType === 'Video on Wheels'
              ? 'n8-recap-inhome'
              : 'n8-recap-virtual';
        }

        if (choice.id === 'c-s7ih-step8') {
          patch.consentStatus = 'N/A';
          patch.outcome = 'scheduled';
        }

        if (choice.id === 'c-cr-stillno') {
          patch.consentStatus = 'No';
          patch.outcome = 'declined';
          if (!prev.declineReason.trim()) {
            patch.declineReason = 'Declined telehealth consent';
          }
        }

        if (choice.id === 'c-inb-can-acw') {
          patch.outcome = 'declined';
          if (!prev.kahunaScenarios.includes('cancellation')) {
            patch.kahunaScenarios = [...prev.kahunaScenarios, 'cancellation'];
          }
          if (!prev.additionalNotes.trim()) {
            patch.additionalNotes =
              'Inbound cancellation completed (no penalty; member remains eligible for $150 reward upon completing an eligible visit this year).';
          }
        } else if (choice.id === 'c-inb-miss-acw') {
          patch.grievanceFlagged = true;
          if (!prev.additionalNotes.trim()) {
            patch.additionalNotes =
              'Missed appointment (no-show) reported. Formal grievance logged; supervisor protocol followed; no reward promised without completed eligible visit.';
          }
        } else if (
          choice.id === 'c-inb-conf-acw' ||
          choice.id === 'c-inb-tmp-acw'
        ) {
          patch.outcome = 'scheduled';
        } else if (choice.id === 'c-voicemail') {
          patch.outcome = 'voicemail_left';
        } else if (choice.id === 'c-not-available') {
          patch.outcome = 'not_available';
        } else if (
          choice.id === 'c-bad-time' ||
          choice.id === 'c-tp-callback' ||
          choice.id === 'c-st-callback'
        ) {
          patch.outcome = 'callback';
        } else if (choice.id === 'c-s4-no') {
          patch.outcome = 'declined';
        } else if (choice.id === 'c-s5-refused' || choice.id === 'c-s5w-no') {
          patch.outcome = 'ended_unverified';
        } else if (choice.id === 'c-s8v-close' || choice.id === 'c-s8ih-close') {
          patch.outcome = 'scheduled';
          if (!options?.bypassGuard) {
            patch.medicinesReadyProvided = true;
          }
        } else if (choice.id === 'c-s8-acw') {
          patch.outcome = 'scheduled';
          if (!options?.bypassGuard) {
            patch.reminderExplained = true;
            patch.teachBackConfirmed = true;
          }
        }

        const inferredVisit = inferVisitTypeFromNode(targetId);
        if (inferredVisit) {
          patch.visitType = inferredVisit;
          if (inferredVisit === 'In-Home') {
            patch.consentStatus = 'N/A';
          }
        }

        return {
          ...prev,
          ...patch,
          activeNodeId: targetId,
          trail:
            prev.trail[prev.trail.length - 1] === targetId
              ? prev.trail
              : [...prev.trail, targetId].slice(-16),
        };
      });

      setMobileModule('script');

      if (
        choice.targetNodeId === 'n9-acw'
      ) {
        setRightDockTab('crm');
      } else if (
        choice.id === 'c-tp-continue' &&
        prefsRef.current.callDirection === 'inbound'
      ) {
        setRightDockTab('verify');
      }
    },
    [call, handleNewCall, updateActiveMember]
  );

  const handleBypassStepGuard = useCallback(() => {
    if (pendingGuardChoice) {
      handleChoice(pendingGuardChoice, { bypassGuard: true });
    }
  }, [handleChoice, pendingGuardChoice]);

  const handleGoBack = useCallback(() => {
    updateActiveMember((prev) => {
      if (prev.trail.length <= 1) return prev;
      const nextTrail = prev.trail.slice(0, -1);
      return {
        ...prev,
        trail: nextTrail,
        activeNodeId: nextTrail[nextTrail.length - 1],
      };
    });
  }, [updateActiveMember]);

  const handleJumpTrailIndex = useCallback(
    (index: number) => {
      updateActiveMember((prev) => {
        const nextTrail = prev.trail.slice(0, index + 1);
        return {
          ...prev,
          trail: nextTrail,
          activeNodeId: nextTrail[nextTrail.length - 1],
        };
      });
      setMobileModule('script');
    },
    [updateActiveMember]
  );

  // Global live-call keyboard shortcuts (1-4 branch select, Alt+Left/Backspace back, / objections search)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        settingsOpen ||
        reportsModalOpen ||
        newCallGuardOpen ||
        visitInfoOpen
      )
        return;

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        setRightDockTab('objections');
        setLaptopRightOpen(true);
        setMobileModule('faqs');
        window.setTimeout(() => faqSearchRef.current?.focus(), 20);
        return;
      }

      if ((e.altKey && e.key === 'ArrowLeft') || e.key === 'Backspace') {
        if (call.trail.length > 1) {
          e.preventDefault();
          handleGoBack();
        }
        return;
      }

      if (!e.altKey && call.activeNodeId !== 'n9-acw') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= 4) {
          const choice = activeNode.choices[digit - 1];
          if (choice) {
            e.preventDefault();
            handleChoice(choice);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeNode,
    call.activeNodeId,
    call.trail.length,
    handleChoice,
    handleGoBack,
    newCallGuardOpen,
    prefs.callDirection,
    reportsModalOpen,
    settingsOpen,
    visitInfoOpen,
  ]);

  const navShortcuts: Array<{
    id: string;
    labelEs: string;
    labelEn: string;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'step1',
      labelEs: 'Paso 1',
      labelEn: 'Step 1',
      active: activeNode.stepNumber === 1,
      onClick: () =>
        handleJumpNode(prefs.callDirection === 'inbound' ? 'n1-inbound' : 'n1-entry'),
    },
    {
      id: 'verify',
      labelEs: 'Verificar',
      labelEn: 'Verify',
      active: activeNode.stepNumber === 5,
      onClick: () => handleJumpNode('n5-verify'),
    },
    {
      id: 'visit-info',
      labelEs: 'Visita CCV',
      labelEn: 'Visit Info',
      active: visitInfoOpen,
      onClick: () => handleOpenVisitInfo('explain'),
    },
    {
      id: 'objections',
      labelEs: 'Objeciones',
      labelEn: 'Objections',
      active: rightDockTab === 'objections',
      onClick: () => {
        setRightDockTab('objections');
        setLaptopRightOpen(true);
        setMobileModule('faqs');
        window.setTimeout(() => faqSearchRef.current?.focus(), 20);
      },
    },
    {
      id: 'voicemail',
      labelEs: 'Buzón',
      labelEn: 'Voicemail',
      active: activeNode.stepNumber === 0,
      onClick: () => handleJumpNode('n-voicemail'),
    },
    {
      id: 'crm',
      labelEs: 'Resumen CRM',
      labelEn: 'CRM Summary',
      active: activeNode.id === 'n9-acw',
      onClick: () => handleJumpNode('n9-acw'),
    },
  ];

  const verifiedCount = call.verifiedPoints.length;
  const isVerified = verifiedCount >= 3;
  const compactStepCode =
    activeNode.stepNumber === 0
      ? lang === 'es'
        ? 'Buzón'
        : 'VM'
      : `${lang === 'es' ? 'P' : 'S'}${activeNode.stepNumber}`;

  const needsAgentName = !prefs.agentName.trim();

  const mobileTabs: Array<{
    id: MobileModule;
    label: string;
    icon: typeof FileText;
    accent?: 'emerald' | 'amber';
  }> = [
    {
      id: 'script',
      label: lang === 'es' ? 'Guion' : 'Script',
      icon: FileText,
    },
    {
      id: 'flow',
      label: lang === 'es' ? 'Flujo' : 'Flow',
      icon: GitBranch,
    },
    {
      id: 'verify',
      label: `${lang === 'es' ? 'Verif' : 'Verify'} ${verifiedCount}/3`,
      icon: ShieldCheck,
      accent: isVerified ? 'emerald' : 'amber',
    },
    {
      id: 'faqs',
      label: 'FAQs',
      icon: MessageSquareText,
    },
    {
      id: 'crm',
      label: members.length > 1 ? `CRM (${members.length})` : 'CRM',
      icon: ClipboardList,
    },
  ];

  return (
    <div className="flex h-[100dvh] w-full max-w-full flex-col overflow-hidden bg-[#0B0F0E] text-[#F3F7F5]">
      {/* Strict 3-Zone Top Navigation Bar (Compact 44px on mobile & Laptop Mode, 56px on standard desktop) */}
      <header
        className={`flex h-11 w-full min-w-0 shrink-0 items-center justify-between gap-2 overflow-hidden border-b border-[#212E29] bg-[#0E1412] px-3 sm:px-5 ${
          laptopMode
            ? 'lg:h-11 lg:gap-3 lg:px-4'
            : 'lg:h-14 lg:gap-8 lg:px-6'
        }`}
      >
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() =>
            handleJumpNode(
              prefs.callDirection === 'inbound' ? 'n1-inbound' : 'n1-entry'
            )
          }
          className={`font-display text-sm font-bold tracking-tight text-[#F3F7F5] whitespace-nowrap shrink-0 ${
            laptopMode ? 'lg:text-sm' : 'lg:text-base'
          }`}
        >
          Clover CCV Live
        </button>

        {/* Zone 2 (Mobile): Quiet Unboxed Live Call Step, Verify & Script Lang Readout */}
        <div className="flex min-w-0 items-center gap-1.5 overflow-hidden font-mono text-[11px] tabular-nums text-[#8FA49C] lg:hidden">
          <span className="font-semibold text-[#34D399]">{compactStepCode}</span>
          <span aria-hidden="true" className="text-[#4D615A]">
            ·
          </span>
          <span className={isVerified ? 'text-[#34D399]' : 'text-[#FBBF24]'}>
            {verifiedCount}/3
          </span>
          {prefs.scriptLang === 'es' && (
            <>
              <span aria-hidden="true" className="text-[#4D615A]">
                ·
              </span>
              <span className="font-semibold text-[#34D399]">ES</span>
            </>
          )}
          {call.visitType && (
            <>
              <span aria-hidden="true" className="hidden text-[#4D615A] sm:inline">
                ·
              </span>
              <span className="hidden max-w-[110px] truncate text-[#D1DDD8] sm:inline">
                {call.visitType}
              </span>
            </>
          )}
        </div>

        {/* Zone 2 (Desktop): 5 Concise Single-Line Live Jump Links */}
        <nav
          aria-label="Live call shortcuts"
          className={`hidden lg:flex items-center font-medium ${
            laptopMode ? 'gap-3.5 text-xs' : 'gap-6 text-sm'
          }`}
        >
          {navShortcuts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                item.active
                  ? 'border-b-2 border-[#10B981] font-semibold text-[#F3F7F5]'
                  : 'text-[#8FA49C] hover:text-[#F3F7F5]'
              }`}
            >
              {lang === 'es' ? item.labelEs : item.labelEn}
            </button>
          ))}
        </nav>

        {/* Zone 3: Laptop Mode Controls + Reports + PWA Install + Settings + Primary Action CTA */}
        <div className={`flex shrink-0 items-center gap-1.5 ${laptopMode ? 'lg:gap-1.5' : 'lg:gap-2'}`}>
          {/* Dedicated Small-Laptop Sidekick Mode Controls (Desktop/Laptop only) */}
          {laptopMode && (
            <div className="hidden items-center gap-1 lg:flex">
              <button
                type="button"
                onClick={() => setLaptopLeftOpen((prev) => !prev)}
                aria-label={
                  lang === 'es'
                    ? 'Mostrar u ocultar panel izquierdo'
                    : 'Toggle left flow panel'
                }
                title={
                  lang === 'es'
                    ? laptopLeftOpen
                      ? 'Ocultar flujo izquierdo'
                      : 'Mostrar flujo izquierdo'
                    : laptopLeftOpen
                      ? 'Hide left flow panel'
                      : 'Show left flow panel'
                }
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                  laptopLeftOpen
                    ? 'border-[#10B981]/50 bg-[#132921] text-[#34D399]'
                    : 'border-[#24332D] bg-[#111816] text-[#8FA49C] hover:text-[#F3F7F5]'
                }`}
              >
                <PanelLeft className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setLaptopRightOpen((prev) => !prev)}
                aria-label={
                  lang === 'es'
                    ? 'Mostrar u ocultar panel derecho'
                    : 'Toggle right dock panel'
                }
                title={
                  lang === 'es'
                    ? laptopRightOpen
                      ? 'Ocultar panel derecho (Verif/FAQs/CRM)'
                      : 'Mostrar panel derecho (Verif/FAQs/CRM)'
                    : laptopRightOpen
                      ? 'Hide right dock (Verify/FAQs/CRM)'
                      : 'Show right dock (Verify/FAQs/CRM)'
                }
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                  laptopRightOpen
                    ? 'border-[#10B981]/50 bg-[#132921] text-[#34D399]'
                    : 'border-[#24332D] bg-[#111816] text-[#8FA49C] hover:text-[#F3F7F5]'
                }`}
              >
                <PanelRight className="h-3.5 w-3.5" />
              </button>

              {!isFullscreen && (
                <button
                  type="button"
                  onClick={requestAppFullscreen}
                  aria-label={
                    lang === 'es'
                      ? 'Entrar en pantalla completa'
                      : 'Enter fullscreen'
                  }
                  title={
                    lang === 'es'
                      ? 'Pantalla completa'
                      : 'Enter fullscreen'
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#24332D] bg-[#111816] text-[#D1DDD8] transition-colors hover:border-[#10B981]/50 hover:text-[#34D399]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleLaptopMode}
            aria-pressed={laptopMode}
            title={
              laptopMode
                ? lang === 'es'
                  ? 'Salir del Modo Portátil (volver a vista normal)'
                  : 'Exit Small-Laptop Mode'
                : lang === 'es'
                  ? 'Activar Modo Portátil (pantalla completa y botones siempre visibles abajo)'
                  : 'Enable Small-Laptop Mode (fullscreen + pinned bottom controls)'
            }
            className={`hidden items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold whitespace-nowrap transition-colors lg:inline-flex ${
              laptopMode
                ? 'h-8 border-[#10B981]/60 bg-[#132921] text-[#34D399] hover:bg-[#19352B]'
                : 'h-9 border-[#24332D] bg-[#111816] px-2.5 text-[#D1DDD8] hover:border-[#10B981]/50 hover:text-[#34D399]'
            }`}
          >
            <Laptop className="h-3.5 w-3.5 shrink-0" />
            <span>{lang === 'es' ? 'Portátil' : 'Laptop'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenVisitInfo('explain')}
            aria-label={
              lang === 'es'
                ? '¿De qué trata la Clover Care Visit? Vitales y pruebas'
                : 'What is the Clover Care Visit? Vitals & in-home tests'
            }
            title={
              lang === 'es'
                ? '¿De qué trata la visita? · Vitales y pruebas'
                : 'Explain Visit · Vitals & In-Home Tests'
            }
            className={`inline-flex h-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold whitespace-nowrap transition-colors lg:hidden ${
              visitInfoOpen
                ? 'border-[#10B981]/60 bg-[#132921] text-[#34D399]'
                : 'border-[#24332D] bg-[#111816] text-[#34D399] hover:bg-[#1C2925]'
            }`}
          >
            <Activity className="h-3.5 w-3.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => handleOpenReports()}
            aria-label={
              lang === 'es'
                ? 'Reportes: Big Kahuna 2.0 y Quejas'
                : 'Reports: Big Kahuna 2.0 & Grievances'
            }
            title={
              compliance.pendingCount > 0
                ? lang === 'es'
                  ? `Reportes pendientes (${compliance.pendingCount}): Kahuna 2.0 / Quejas`
                  : `Pending reports (${compliance.pendingCount}): Kahuna 2.0 / Grievances`
                : lang === 'es'
                  ? 'Big Kahuna 2.0 y Quejas (Grievances)'
                  : 'Big Kahuna 2.0 & Grievances'
            }
            className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              laptopMode ? 'lg:h-8 lg:px-2' : 'lg:h-9 lg:px-2.5'
            } ${
              compliance.pendingCount > 0
                ? 'border-amber-500/60 bg-[#21190B] text-[#FBBF24] hover:bg-[#2B210E]'
                : 'border-[#24332D] bg-[#111816] text-[#D1DDD8] hover:bg-[#1C2925]'
            }`}
          >
            <Flag className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">
              {lang === 'es' ? 'Reportes' : 'Reports'}
            </span>
            {compliance.pendingCount > 0 && (
              <span className="font-mono text-[11px] font-bold tabular-nums">
                {compliance.pendingCount}
              </span>
            )}
          </button>

          <PWAInstallHeaderButton pwa={pwa} lang={lang} />
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label={
              lang === 'es'
                ? 'Configuración del agente, idioma del guion y teléfonos'
                : 'Agent, script language & Clover settings'
            }
            title={
              needsAgentName
                ? lang === 'es'
                  ? 'Configura tu nombre de agente'
                  : 'Set your agent name'
                : lang === 'es'
                  ? 'Configuración'
                  : 'Settings'
            }
            className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium whitespace-nowrap transition-colors ${
              laptopMode ? 'lg:h-8 lg:px-2' : 'lg:h-9 lg:px-2.5'
            } ${
              needsAgentName
                ? 'border-amber-500/50 bg-[#21190B] text-[#FBBF24] hover:bg-[#2A200E]'
                : 'border-[#24332D] bg-[#111816] text-[#D1DDD8] hover:bg-[#1C2925]'
            }`}
          >
            <Settings className="h-3.5 w-3.5 shrink-0" />
            <span
              className={`hidden truncate sm:inline ${
                laptopMode ? 'max-w-[72px]' : 'max-w-[96px]'
              }`}
            >
              {prefs.agentName.trim() || (lang === 'es' ? 'Ajustes' : 'Settings')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleNewCall}
            className={`h-8 rounded-lg bg-[#10B981] px-3 text-xs font-semibold text-[#051B14] whitespace-nowrap shrink-0 transition-colors hover:bg-[#34D399] active:scale-[0.98] ${
              laptopMode ? 'lg:h-8 lg:px-3' : 'lg:h-9 lg:px-4'
            }`}
          >
            {lang === 'es' ? 'Nueva' : 'New Call'}
            {!laptopMode && (
              <span className="hidden lg:inline">
                {lang === 'es' ? ' llamada' : ''}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Modular Single-Viewport Workspace (1 active module on mobile, 3 columns on desktop) */}
      <div className="flex min-h-0 min-w-0 w-full flex-1 overflow-hidden lg:flex-row">
        {/* Column 1 / Mobile Module: Call Flow & Persistent Shift Config */}
        <div
          className={`${
            mobileModule === 'flow'
              ? 'flex min-h-0 min-w-0 w-full flex-1 flex-col overflow-hidden'
              : 'hidden'
          } ${
            laptopMode
              ? laptopLeftOpen
                ? 'lg:flex lg:h-full lg:w-[196px] lg:shrink-0'
                : 'lg:hidden'
              : 'lg:flex lg:h-full lg:w-[252px] lg:shrink-0'
          }`}
        >
          <LeftRouteRail
            lang={lang}
            scriptLang={prefs.scriptLang}
            callDirection={prefs.callDirection}
            agentName={prefs.agentName}
            call={call}
            laptopMode={laptopMode}
            onChangeLang={(nextLang) => handleUpdatePrefs({ lang: nextLang })}
            onChangeScriptLang={(nextScriptLang) =>
              handleUpdatePrefs({ scriptLang: nextScriptLang })
            }
            onChangeCallDirection={handleChangeCallDirection}
            onChangeAgentName={(nextName) =>
              handleUpdatePrefs({ agentName: nextName })
            }
            onSelectStepNode={handleJumpNode}
            onJumpTrailIndex={handleJumpTrailIndex}
            onNewCall={handleNewCall}
          />
        </div>

        {/* Column 2 / Mobile Default Module: Live Teleprompter Stage */}
        <main
          className={`${
            mobileModule === 'script'
              ? 'flex min-h-0 min-w-0 w-full flex-1 flex-col overflow-hidden'
              : 'hidden'
          } bg-[#0B0F0E] lg:flex lg:h-full lg:min-w-0 lg:flex-1 lg:overflow-hidden`}
        >
          <LiveCallStage
            prefs={prefs}
            call={call}
            members={members}
            activeMemberIndex={safeMemberIndex}
            compliance={compliance}
            node={activeNode}
            canGoBack={call.trail.length > 1}
            memberInputRef={memberInputRef}
            laptopMode={laptopMode}
            laptopTextScale={laptopTextScale}
            onCycleLaptopTextScale={handleCycleLaptopTextScale}
            missingStepChecks={missingStepChecks}
            guardPromptTick={guardPromptTick}
            onBypassStepGuard={handleBypassStepGuard}
            onCycleMobileTextScale={handleCycleMobileTextScale}
            onChangeCallDirection={handleChangeCallDirection}
            onSelectInboundIntent={handleSelectInboundIntent}
            onSaveCustomScript={handleSaveCustomScript}
            onResetCustomScript={handleResetCustomScript}
            onAddHouseholdMember={handleAddHouseholdMember}
            onSelectHouseholdMember={handleSelectHouseholdMember}
            onRemoveHouseholdMember={handleRemoveHouseholdMember}
            onUpdateCall={handleUpdateCall}
            onSetKahunaCompleted={handleSetKahunaCompleted}
            onSetEnrollmentEmailSent={handleSetEnrollmentEmailSent}
            onSetGrievanceFlagged={handleSetGrievanceFlagged}
            onSetGrievanceEmailSent={handleSetGrievanceEmailSent}
            onOpenReports={handleOpenReports}
            onToggleVerifyPoint={handleToggleVerifyPoint}
            onChoose={handleChoice}
            onGoBack={handleGoBack}
            onJumpNode={handleJumpNode}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenCareLinkGuide={() => setCareLinkGuideOpen(true)}
            onNewCall={handleNewCall}
          />
        </main>

        {/* Column 3 / Mobile Modules (Verify, FAQs, CRM): Quick Support Dock */}
        <div
          className={`${
            mobileModule === 'verify' ||
            mobileModule === 'faqs' ||
            mobileModule === 'crm'
              ? 'flex min-h-0 min-w-0 w-full flex-1 flex-col overflow-hidden'
              : 'hidden'
          } ${
            laptopMode
              ? laptopRightOpen
                ? 'lg:flex lg:h-full lg:w-[304px] lg:shrink-0'
                : 'lg:hidden'
              : 'lg:flex lg:h-full lg:w-[356px] lg:shrink-0'
          }`}
        >
          <RightQuickDock
            prefs={prefs}
            call={call}
            members={members}
            activeMemberIndex={safeMemberIndex}
            compliance={compliance}
            activeTab={rightDockTab}
            faqQuery={faqQuery}
            faqSearchRef={faqSearchRef}
            laptopMode={laptopMode}
            onChangeTab={handleChangeRightDockTab}
            onChangeFaqQuery={setFaqQuery}
            onToggleVerifyPoint={handleToggleVerifyPoint}
            onClearVerifyPoints={handleClearVerifyPoints}
            onUpdateCall={handleUpdateCall}
            onSetKahunaCompleted={handleSetKahunaCompleted}
            onSetEnrollmentEmailSent={handleSetEnrollmentEmailSent}
            onSetGrievanceFlagged={handleSetGrievanceFlagged}
            onSetGrievanceEmailSent={handleSetGrievanceEmailSent}
            onOpenReports={handleOpenReports}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenCareLinkGuide={() => setCareLinkGuideOpen(true)}
            onNewCall={handleNewCall}
          />
        </div>
      </div>

      {/* Mobile Bottom 5-Module Thumb Navigation Dock (<= 52px + safe area) */}
      <nav
        aria-label={lang === 'es' ? 'Módulos de llamada' : 'Call modules'}
        className="shrink-0 border-t border-[#212E29] bg-[#0E1412]/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid h-[52px] grid-cols-5 items-stretch">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = mobileModule === tab.id;
            const iconColor = isActive
              ? 'text-[#34D399]'
              : tab.accent === 'emerald'
                ? 'text-[#34D399]/80'
                : tab.accent === 'amber'
                  ? 'text-[#FBBF24]/80'
                  : 'text-[#8FA49C]';

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectMobileModule(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-1 transition-colors active:bg-[#16201D] ${
                  isActive
                    ? 'bg-[#12221C] text-[#ECFDF5]'
                    : 'text-[#8FA49C] hover:text-[#E2ECE7]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 top-0 h-[2px] rounded-full bg-[#10B981]"
                  />
                )}
                <Icon className={`h-[18px] w-[18px] shrink-0 ${iconColor}`} />
                <span className="max-w-full truncate text-[10px] font-semibold leading-none tracking-tight tabular-nums whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Always-Accessible Agent & Clover Numbers Settings Modal/Sheet */}
      <AgentSettingsModal
        open={settingsOpen}
        prefs={prefs}
        pwa={pwa}
        cloudUser={cloudUser}
        cloudSyncState={cloudSyncState}
        cloudAuthBusy={cloudAuthBusy}
        cloudAuthError={cloudAuthError}
        onUpdatePrefs={handleUpdatePrefs}
        onResetAllCustomScripts={handleResetAllCustomScripts}
        onSignInGoogle={handleSignInGoogle}
        onSignOutGoogle={handleSignOutGoogle}
        onFlushCloudSave={flushCloudSettingsSave}
        onClose={() => setSettingsOpen(false)}
      />

      <CareLinkQuickRefModal
        open={careLinkGuideOpen}
        lang={lang}
        activeState={call.memberState}
        activeVisitType={call.visitType}
        onClose={() => setCareLinkGuideOpen(false)}
      />

      <VisitInfoModal
        open={visitInfoOpen}
        initialTab={visitInfoTab}
        lang={lang}
        scriptLang={prefs.scriptLang}
        callDirection={prefs.callDirection}
        onClose={() => setVisitInfoOpen(false)}
      />

      <ComplianceReportsModal
        open={reportsModalOpen}
        initialTab={reportsModalTab}
        lang={lang}
        compliance={compliance}
        onToggleKahunaScenario={handleToggleKahunaScenario}
        onSetKahunaCompleted={handleSetKahunaCompleted}
        onSetEnrollmentEmailSent={handleSetEnrollmentEmailSent}
        onSetGrievanceFlagged={handleSetGrievanceFlagged}
        onSetGrievanceEmailSent={handleSetGrievanceEmailSent}
        onClose={() => setReportsModalOpen(false)}
      />

      <NewCallComplianceGuardModal
        open={newCallGuardOpen}
        lang={lang}
        compliance={compliance}
        onOpenReports={(tab) => handleOpenReports(tab)}
        onConfirmNewCall={executeNewCall}
        onCancel={() => setNewCallGuardOpen(false)}
      />

      <OfflineIndicator lang={lang} />
    </div>
  );
}
