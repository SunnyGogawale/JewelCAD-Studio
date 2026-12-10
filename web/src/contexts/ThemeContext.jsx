import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';

import { useDispatch, useSelector, useStore } from 'react-redux';

import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';

import CssBaseline from '@mui/material/CssBaseline';

import appConfig from '../config/appConfig.js';

import {
  THEME_MODES,
  DEFAULT_THEME_MODE,
  SUPPORTED_THEME_MODES,
  normalizeThemeMode,
  resolveThemeMode,
  getSystemThemeMode,
} from '../theme/palette.js';

import {
  getTheme,
  getThemeMetadata,
  getThemeCssVariables,
  getWorkspaceStyles,
  getApplicationStyles,
  getDashboardStyles,
} from '../theme/index.js';

import { normalizeFontScale } from '../theme/typography.js';

import * as applicationStore from '../store/index.js';

import {
  appActions,
  selectPreferences,
  selectThemePreferences,
  selectAccessibilityPreferences,
  selectCurrentUserId,
  selectCurrentOrganizationId,
  selectSessionGeneration,
  selectIsAuthenticated,
} from '../store/slices/appSlice.js';

import localStorageService from '../services/storage/localStorageService.js';

/* =========================================================
   JEWELCAD STUDIO
   CENTRALIZED THEME CONTEXT
========================================================= */

export const THEME_CONTEXT_VERSION = '1.0.0';

export const THEME_CONTEXT_NAME = 'JewelCADThemeContext';

export const THEME_COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export const THEME_REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const THEME_HIGH_CONTRAST_QUERY = '(prefers-contrast: more)';

export const THEME_FORCED_COLORS_QUERY = '(forced-colors: active)';

/* =========================================================
   CENTRALIZED THEME CONFIGURATION
========================================================= */

const themeConfig = appConfig.theme;

export const THEME_CONTEXT_CONFIG = Object.freeze({
  version: THEME_CONTEXT_VERSION,

  defaultMode: DEFAULT_THEME_MODE,

  supportedModes: Object.freeze([...SUPPORTED_THEME_MODES]),

  themeSwitcherEnabled: themeConfig.enableThemeSwitcher !== false,

  persistenceEnabled:
    themeConfig.persistTheme !== false && appConfig.storage?.localPreferences !== false,

  responsiveTypography: themeConfig.responsive !== false,

  animationsEnabled: themeConfig.animations?.enabled !== false,

  respectReducedMotion: themeConfig.animations?.respectReducedMotion !== false,

  minimumFontScale: 0.85,

  maximumFontScale: 1.5,

  defaultFontScale: 1,

  fontScaleStep: 0.1,

  cssBaselineEnabled: true,

  systemThemeEnabled: true,

  highContrastEnabled: true,

  crossTabSynchronizationEnabled: true,

  persistenceOwner: 'redux-store',

  preferenceStateOwner: 'redux-app-slice',

  geometryStateOwner: 'zustand',
});

/* =========================================================
   DEFAULT THEME PREFERENCES
========================================================= */

export const DEFAULT_THEME_CONTEXT_PREFERENCES = Object.freeze({
  mode: DEFAULT_THEME_MODE,

  systemMode: THEME_MODES.LIGHT,

  reducedMotion: false,

  animationsEnabled: THEME_CONTEXT_CONFIG.animationsEnabled,

  highContrast: false,

  fontScale: THEME_CONTEXT_CONFIG.defaultFontScale,

  direction: 'ltr',
});

/* =========================================================
   THEME CONTEXT
========================================================= */

export const ThemeContext = createContext(undefined);

ThemeContext.displayName = THEME_CONTEXT_NAME;

/* =========================================================
   VALIDATION HELPERS
========================================================= */

export function isSupportedThemeMode(mode) {
  return SUPPORTED_THEME_MODES.includes(mode);
}

export function isResolvedThemeMode(mode) {
  return mode === THEME_MODES.LIGHT || mode === THEME_MODES.DARK;
}

export function normalizeBoolean(value, fallback = false) {
  return typeof value === 'boolean' ? value : fallback;
}

export function normalizeThemeDirection(direction) {
  return direction === 'rtl' ? 'rtl' : 'ltr';
}

export function normalizeThemeFontScale(value) {
  return normalizeFontScale(value ?? THEME_CONTEXT_CONFIG.defaultFontScale);
}

/* =========================================================
   BROWSER ENVIRONMENT
========================================================= */

export function isBrowserEnvironment() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

export function supportsMediaQueries() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function';
}

/* =========================================================
   MEDIA QUERY SUBSCRIPTION
========================================================= */

export function subscribeToMediaQuery(
  query,
  listener,
  browserWindow = typeof window !== 'undefined' ? window : undefined,
) {
  if (typeof query !== 'string' || typeof listener !== 'function') {
    throw new TypeError('A media query and listener are required.');
  }

  if (!browserWindow || typeof browserWindow.matchMedia !== 'function') {
    return () => {};
  }

  const mediaQuery = browserWindow.matchMedia(query);

  const handleChange = () => {
    listener();
  };

  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }

  mediaQuery.addListener?.(handleChange);

  return () => {
    mediaQuery.removeListener?.(handleChange);
  };
}

/* =========================================================
   MEDIA QUERY SNAPSHOT
========================================================= */

export function getMediaQuerySnapshot(
  query,
  fallback = false,
  browserWindow = typeof window !== 'undefined' ? window : undefined,
) {
  if (!browserWindow || typeof browserWindow.matchMedia !== 'function') {
    return fallback;
  }

  try {
    return browserWindow.matchMedia(query).matches;
  } catch {
    return fallback;
  }
}

export function getSystemReducedMotion(
  browserWindow = typeof window !== 'undefined' ? window : undefined,
) {
  return getMediaQuerySnapshot(
    THEME_REDUCED_MOTION_QUERY,
    false,
    browserWindow,
  );
}

export function resolveReducedMotion(preference, systemReducedMotion = false) {
  return (
    preference === true ||
    preference === "always" ||
    preference === "reduce" ||
    systemReducedMotion === true
  );
}

/* =========================================================
   MEDIA QUERY HOOK
========================================================= */

export function useSystemMediaQuery(query, serverFallback = false) {
  const subscribe = useCallback((listener) => subscribeToMediaQuery(query, listener), [query]);

  const getSnapshot = useCallback(
    () => getMediaQuerySnapshot(query, serverFallback),
    [query, serverFallback],
  );

  const getServerSnapshot = useCallback(() => serverFallback, [serverFallback]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/* =========================================================
   SYSTEM COLOR SCHEME HOOK
========================================================= */

export function useSystemColorScheme() {
  const prefersDark = useSystemMediaQuery(THEME_COLOR_SCHEME_QUERY, false);

  return prefersDark ? THEME_MODES.DARK : THEME_MODES.LIGHT;
}

/* =========================================================
   SYSTEM REDUCED MOTION HOOK
========================================================= */

export function useSystemReducedMotion() {
  return useSystemMediaQuery(THEME_REDUCED_MOTION_QUERY, false);
}

/* =========================================================
   SYSTEM HIGH CONTRAST HOOK
========================================================= */

export function useSystemHighContrast() {
  return useSystemMediaQuery(THEME_HIGH_CONTRAST_QUERY, false);
}

/* =========================================================
   SYSTEM FORCED COLORS HOOK
========================================================= */

export function useSystemForcedColors() {
  return useSystemMediaQuery(THEME_FORCED_COLORS_QUERY, false);
}

/* =========================================================
   SYSTEM THEME SNAPSHOT
========================================================= */

export function getSystemThemeSnapshot() {
  return {
    mode: getSystemThemeMode(),

    reducedMotion: getSystemReducedMotion(),

    highContrast: getMediaQuerySnapshot(THEME_HIGH_CONTRAST_QUERY),

    forcedColors: getMediaQuerySnapshot(THEME_FORCED_COLORS_QUERY),
  };
}

/* =========================================================
   THEME PREFERENCE NORMALIZATION
========================================================= */

export function normalizeThemePreferences(themePreferences = {}, accessibilityPreferences = {}) {
  return {
    mode: normalizeThemeMode(themePreferences.mode ?? DEFAULT_THEME_MODE),

    systemMode: isResolvedThemeMode(themePreferences.systemMode)
      ? themePreferences.systemMode
      : THEME_MODES.LIGHT,

    reducedMotion: normalizeBoolean(themePreferences.reducedMotion, false),

    animationsEnabled:
      THEME_CONTEXT_CONFIG.animationsEnabled &&
      normalizeBoolean(themePreferences.animationsEnabled, true),

    highContrast: normalizeBoolean(accessibilityPreferences.highContrast, false),

    fontScale: normalizeThemeFontScale(
      accessibilityPreferences.fontScale ?? themePreferences.fontScale,
    ),

    direction: normalizeThemeDirection(themePreferences.direction),
  };
}

/* =========================================================
   THEME MODE RESOLUTION
========================================================= */

export function resolveContextThemeMode(mode, systemMode) {
  const normalizedMode = normalizeThemeMode(mode);

  const normalizedSystemMode = isResolvedThemeMode(systemMode) ? systemMode : THEME_MODES.LIGHT;

  return resolveThemeMode(normalizedMode, normalizedSystemMode);
}

/* =========================================================
   ACCESSIBILITY PREFERENCE RESOLUTION
========================================================= */

export function resolveThemeAccessibility({
  preferences = {},
  systemReducedMotion = false,
  systemHighContrast = false,
  systemForcedColors = false,
} = {}) {
  const reducedMotion =
    preferences.animationsEnabled === false ||
    resolveReducedMotion(preferences.reducedMotion ?? false, systemReducedMotion);

  const highContrast =
    preferences.highContrast === true || systemHighContrast === true || systemForcedColors === true;

  return {
    reducedMotion,

    highContrast,

    forcedColors: systemForcedColors === true,

    fontScale: normalizeThemeFontScale(preferences.fontScale),

    animationsEnabled:
      THEME_CONTEXT_CONFIG.animationsEnabled &&
      preferences.animationsEnabled !== false &&
      !reducedMotion,
  };
}

/* =========================================================
   THEME PERSISTENCE SCOPE

   This context does not write browser storage directly.
   The Redux persistence service owns all storage writes,
   hydration, scope isolation and logout cleanup.
========================================================= */

export function createThemePreferenceScope({
  userId = null,
  organizationId = null,
  generation = 0,
  authenticated = false,
} = {}) {
  const isAuthenticated = authenticated === true && typeof userId === 'string' && userId.length > 0;

  return Object.freeze({
    type: isAuthenticated ? 'user' : 'anonymous',

    userId: isAuthenticated ? userId : null,

    organizationId: isAuthenticated ? organizationId : null,

    generation: Number.isSafeInteger(generation) && generation >= 0 ? generation : 0,

    authenticated: isAuthenticated,
  });
}

export function isSameThemePreferenceScope(first, second) {
  return (
    first?.type === second?.type &&
    first?.userId === second?.userId &&
    first?.organizationId === second?.organizationId &&
    first?.generation === second?.generation &&
    first?.authenticated === second?.authenticated
  );
}

/* =========================================================
   REDUX SCOPE SELECTOR
========================================================= */

export function selectThemePreferenceScope(state) {
  return createThemePreferenceScope({
    userId: selectCurrentUserId(state),

    organizationId: selectCurrentOrganizationId(state),

    generation: selectSessionGeneration(state),

    authenticated: selectIsAuthenticated(state),
  });
}

/* =========================================================
   REDUX PREFERENCE UPDATE HELPERS
========================================================= */

function dispatchAccessibilityUpdate(store, patch) {
  const current = selectAccessibilityPreferences(store.getState());

  store.dispatch(
    appActions.setAccessibilityPreferences({
      ...current,
      ...patch,
    }),
  );
}

/* =========================================================
   FONT SCALE REDUX COMPATIBILITY

   Earlier appSlice versions may not preserve fontScale.
   Do not create a second preference state or independently
   persist the value to work around a missing reducer field.
========================================================= */

export function supportsFontScalePreference(state) {
  const accessibility = selectAccessibilityPreferences(state);

  return Object.hasOwn(accessibility ?? {}, 'fontScale');
}

/* =========================================================
   THEME PREFERENCE CONTROLLER
========================================================= */

export function createThemePreferenceController({
  store,

  getScope = () => selectThemePreferenceScope(store.getState()),
} = {}) {
  if (!store || typeof store.getState !== 'function' || typeof store.dispatch !== 'function') {
    throw new TypeError('A valid Redux store is required.');
  }

  const initialScope = getScope();

  const isCurrentScope = () => isSameThemePreferenceScope(initialScope, getScope());

  const canUpdate = () => isCurrentScope() && THEME_CONTEXT_CONFIG.themeSwitcherEnabled;

  const getPreferences = () => {
    const state = store.getState();

    return normalizeThemePreferences(
      selectThemePreferences(state),
      selectAccessibilityPreferences(state),
    );
  };

  const setMode = (mode) => {
    if (!canUpdate() || !isSupportedThemeMode(mode)) {
      return false;
    }

    const current = getPreferences();

    if (current.mode === mode) {
      return true;
    }

    store.dispatch(appActions.setThemeMode(mode));

    return selectThemePreferences(store.getState()).mode === mode;
  };

  const setLightMode = () => setMode(THEME_MODES.LIGHT);

  const setDarkMode = () => setMode(THEME_MODES.DARK);

  const setSystemMode = () => setMode(THEME_MODES.SYSTEM);

  const toggleMode = () => {
    const current = getPreferences();

    const resolved = resolveContextThemeMode(current.mode, current.systemMode);

    return setMode(resolved === THEME_MODES.DARK ? THEME_MODES.LIGHT : THEME_MODES.DARK);
  };

  const cycleMode = () => {
    const current = getPreferences();

    const modes = [THEME_MODES.LIGHT, THEME_MODES.DARK, THEME_MODES.SYSTEM];

    const index = modes.indexOf(current.mode);

    return setMode(modes[(index + 1) % modes.length]);
  };

  const setHighContrast = (enabled) => {
    if (!isCurrentScope() || typeof enabled !== 'boolean') {
      return false;
    }

    dispatchAccessibilityUpdate(store, {
      highContrast: enabled,
    });

    return selectAccessibilityPreferences(store.getState()).highContrast === enabled;
  };

  const toggleHighContrast = () => setHighContrast(!getPreferences().highContrast);

  const setAnimationsEnabled = (enabled) => {
    if (!isCurrentScope() || typeof enabled !== 'boolean') {
      return false;
    }

    const normalized = THEME_CONTEXT_CONFIG.animationsEnabled && enabled;

    store.dispatch(appActions.setAnimationsEnabled(normalized));

    return selectThemePreferences(store.getState()).animationsEnabled === normalized;
  };

  const toggleAnimations = () => setAnimationsEnabled(!getPreferences().animationsEnabled);

  const setFontScale = (value) => {
    if (
      !isCurrentScope() ||
      !Number.isFinite(value) ||
      !supportsFontScalePreference(store.getState())
    ) {
      return false;
    }

    const normalized = normalizeThemeFontScale(value);

    dispatchAccessibilityUpdate(store, {
      fontScale: normalized,
    });

    return selectAccessibilityPreferences(store.getState()).fontScale === normalized;
  };

  const increaseFontScale = () =>
    setFontScale(getPreferences().fontScale + THEME_CONTEXT_CONFIG.fontScaleStep);

  const decreaseFontScale = () =>
    setFontScale(getPreferences().fontScale - THEME_CONTEXT_CONFIG.fontScaleStep);

  const resetFontScale = () => setFontScale(THEME_CONTEXT_CONFIG.defaultFontScale);

  const resetThemePreferences = () => {
    if (!isCurrentScope()) {
      return false;
    }

    const modeReset = setMode(DEFAULT_THEME_MODE);

    const contrastReset = setHighContrast(false);

    const animationReset = setAnimationsEnabled(THEME_CONTEXT_CONFIG.animationsEnabled);

    const fontScaleReset = supportsFontScalePreference(store.getState()) ? resetFontScale() : true;

    return modeReset && contrastReset && animationReset && fontScaleReset;
  };

  return Object.freeze({
    getPreferences,

    isCurrentScope,

    setMode,

    setLightMode,

    setDarkMode,

    setSystemMode,

    toggleMode,

    cycleMode,

    setHighContrast,

    toggleHighContrast,

    setAnimationsEnabled,

    toggleAnimations,

    setFontScale,

    increaseFontScale,

    decreaseFontScale,

    resetFontScale,

    resetThemePreferences,
  });
}

/* =========================================================
   SYSTEM PREFERENCE SYNCHRONIZATION

   System preferences are runtime values, not independent
   user preferences. The Redux persistence adapter must
   exclude them from persisted preference records.
========================================================= */

export function useSystemPreferenceSynchronization({
  enabled = true,
  systemMode,
  systemReducedMotion,
}) {
  const dispatch = useDispatch();

  const store = useStore();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const preferences = selectThemePreferences(store.getState());

    if (isResolvedThemeMode(systemMode) && preferences.systemMode !== systemMode) {
      dispatch(appActions.setSystemTheme(systemMode));
    }

    const reducedMotion = THEME_CONTEXT_CONFIG.respectReducedMotion && systemReducedMotion;

    if (preferences.reducedMotion !== reducedMotion) {
      dispatch(appActions.setReducedMotion(reducedMotion));
    }
  }, [dispatch, store, enabled, systemMode, systemReducedMotion]);
}

/* =========================================================
   PERSISTENCE INTEGRATION

   Existing store/index.js and localStorageService.js own:

   - Initial preference hydration.
   - User and organization scoped storage keys.
   - Versioned storage records.
   - Cross-tab storage subscriptions.
   - Session generation validation.
   - Logout cleanup.

   No duplicate storage listener, storage write, or
   service registration is created by ThemeContext.
========================================================= */

export function getThemePersistenceIntegration() {
  return Object.freeze({
    enabled: THEME_CONTEXT_CONFIG.persistenceEnabled,

    owner: THEME_CONTEXT_CONFIG.persistenceOwner,

    storageServiceAvailable: Boolean(localStorageService),

    externalChangeSubscriptionAvailable:
      typeof localStorageService?.subscribeToExternalChanges === 'function',

    reduxModuleAvailable: typeof applicationStore === 'object',

    directStorageWrites: false,

    directStorageSubscriptions: false,

    userScoped: true,

    organizationScoped: true,

    sessionGenerationScoped: true,

    requiresRegisteredPreferenceService: true,
  });
}

/* =========================================================
   DOCUMENT THEME ATTRIBUTES
========================================================= */

const DOCUMENT_THEME_ATTRIBUTES = Object.freeze([
  'data-theme',
  'data-theme-mode',
  'data-color-scheme',
  'data-high-contrast',
  'data-reduced-motion',
  'data-forced-colors',
  'data-font-scale',
  'data-theme-version',
]);

/* =========================================================
   DOCUMENT THEME SNAPSHOT
========================================================= */

export function captureDocumentTheme(rootElement) {
  if (!rootElement) {
    return null;
  }

  const attributes = {};

  for (const attribute of DOCUMENT_THEME_ATTRIBUTES) {
    attributes[attribute] = rootElement.getAttribute(attribute);
  }

  return {
    attributes,

    colorScheme: rootElement.style.getPropertyValue('color-scheme'),

    colorSchemePriority: rootElement.style.getPropertyPriority('color-scheme'),

    fontScale: rootElement.style.getPropertyValue('--jc-font-scale'),

    fontScalePriority: rootElement.style.getPropertyPriority('--jc-font-scale'),
  };
}

/* =========================================================
   APPLY DOCUMENT THEME
========================================================= */

export function applyDocumentTheme(rootElement, preferences) {
  if (!rootElement || !preferences || !isResolvedThemeMode(preferences.resolvedMode)) {
    return false;
  }

  rootElement.setAttribute('data-theme', preferences.resolvedMode);

  rootElement.setAttribute('data-theme-mode', preferences.mode);

  rootElement.setAttribute('data-color-scheme', preferences.resolvedMode);

  rootElement.setAttribute('data-high-contrast', String(preferences.highContrast === true));

  rootElement.setAttribute('data-reduced-motion', String(preferences.reducedMotion === true));

  rootElement.setAttribute('data-forced-colors', String(preferences.forcedColors === true));

  rootElement.setAttribute(
    'data-font-scale',
    String(normalizeThemeFontScale(preferences.fontScale)),
  );

  rootElement.setAttribute('data-theme-version', THEME_CONTEXT_VERSION);

  rootElement.style.setProperty('color-scheme', preferences.resolvedMode);

  rootElement.style.setProperty(
    '--jc-font-scale',
    String(normalizeThemeFontScale(preferences.fontScale)),
  );

  return true;
}

/* =========================================================
   RESTORE DOCUMENT THEME
========================================================= */

export function restoreDocumentTheme(rootElement, snapshot) {
  if (!rootElement || !snapshot) {
    return;
  }

  for (const attribute of DOCUMENT_THEME_ATTRIBUTES) {
    const value = snapshot.attributes[attribute];

    if (value === null) {
      rootElement.removeAttribute(attribute);
    } else {
      rootElement.setAttribute(attribute, value);
    }
  }

  if (snapshot.colorScheme) {
    rootElement.style.setProperty(
      'color-scheme',
      snapshot.colorScheme,
      snapshot.colorSchemePriority,
    );
  } else {
    rootElement.style.removeProperty('color-scheme');
  }

  if (snapshot.fontScale) {
    rootElement.style.setProperty(
      '--jc-font-scale',
      snapshot.fontScale,
      snapshot.fontScalePriority,
    );
  } else {
    rootElement.style.removeProperty('--jc-font-scale');
  }
}

/* =========================================================
   DOCUMENT THEME SYNCHRONIZATION HOOK
========================================================= */

export function useDocumentTheme(preferences, enabled = true) {
  const { mode, resolvedMode, highContrast, reducedMotion, forcedColors, fontScale } = preferences;

  useEffect(() => {
    if (!enabled || !isBrowserEnvironment()) {
      return undefined;
    }

    const root = document.documentElement;

    const snapshot = captureDocumentTheme(root);

    applyDocumentTheme(root, {
      mode,
      resolvedMode,
      highContrast,
      reducedMotion,
      forcedColors,
      fontScale,
    });

    return () => {
      restoreDocumentTheme(root, snapshot);
    };
  }, [enabled, mode, resolvedMode, highContrast, reducedMotion, forcedColors, fontScale]);
}

/* =========================================================
   THEME COLOR META TAG

   Only an existing theme-color meta element is updated.
   The provider does not insert duplicate metadata.
========================================================= */

export function useThemeColorMeta(color, enabled = true) {
  useEffect(() => {
    if (!enabled || !isBrowserEnvironment() || typeof color !== 'string') {
      return undefined;
    }

    const meta = document.querySelector('meta[name="theme-color"]:not([media])');

    if (!meta) {
      return undefined;
    }

    const previous = meta.getAttribute('content');

    meta.setAttribute('content', color);

    return () => {
      if (meta.getAttribute('content') !== color) {
        return;
      }

      if (previous === null) {
        meta.removeAttribute('content');
      } else {
        meta.setAttribute('content', previous);
      }
    };
  }, [color, enabled]);
}

/* =========================================================
   MEMOIZED THEME INSTANCE HOOK
========================================================= */

export function useJewelCadThemeInstance({
  mode,
  systemMode,
  reducedMotion,
  highContrast,
  fontScale,
  responsiveTypography = THEME_CONTEXT_CONFIG.responsiveTypography,
  direction = 'ltr',
}) {
  return useMemo(
    () =>
      getTheme({
        mode,

        systemMode,

        systemReducedMotion: reducedMotion,

        reducedMotion,

        highContrast,

        fontScale,

        responsiveTypography,

        direction,
      }),
    [mode, systemMode, reducedMotion, highContrast, fontScale, responsiveTypography, direction],
  );
}

/* =========================================================
   THEME CAPABILITIES
========================================================= */

export function createThemeCapabilities({ fontScaleSupported = false } = {}) {
  return Object.freeze({
    lightMode: true,

    darkMode: true,

    systemMode: THEME_CONTEXT_CONFIG.systemThemeEnabled,

    themeSwitcher: THEME_CONTEXT_CONFIG.themeSwitcherEnabled,

    highContrast: THEME_CONTEXT_CONFIG.highContrastEnabled,

    reducedMotion: true,

    fontScaling: fontScaleSupported,

    responsiveTypography: THEME_CONTEXT_CONFIG.responsiveTypography,

    preferencePersistence: THEME_CONTEXT_CONFIG.persistenceEnabled,

    crossTabSynchronization: THEME_CONTEXT_CONFIG.crossTabSynchronizationEnabled,

    cssVariables: true,

    cadWorkspaceStyling: true,
  });
}

/* =========================================================
   THEME CONTEXT VALUE FACTORY
========================================================= */

export function createThemeContextValue({
  theme,
  preferences,
  accessibility,
  system,
  scope,
  controller,
  capabilities,
  persistence,
}) {
  const resolvedMode = theme.palette.mode;

  return {
    version: THEME_CONTEXT_VERSION,

    theme,

    palette: theme.palette,

    tokens: theme.jewelcad.tokens,

    metadata: getThemeMetadata(theme),

    cssVariables: getThemeCssVariables(theme),

    mode: preferences.mode,

    themeMode: preferences.mode,

    resolvedMode,

    resolvedThemeMode: resolvedMode,

    systemMode: system.mode,

    isDarkMode: resolvedMode === THEME_MODES.DARK,

    isLightMode: resolvedMode === THEME_MODES.LIGHT,

    isSystemMode: preferences.mode === THEME_MODES.SYSTEM,

    supportedModes: THEME_CONTEXT_CONFIG.supportedModes,

    preferences,

    accessibility,

    system,

    scope,

    capabilities,

    persistence,

    highContrast: accessibility.highContrast,

    highContrastPreference: preferences.highContrast,

    reducedMotion: accessibility.reducedMotion,

    forcedColors: accessibility.forcedColors,

    animationsEnabled: accessibility.animationsEnabled,

    animationsPreference: preferences.animationsEnabled,

    fontScale: accessibility.fontScale,

    direction: preferences.direction,

    isThemeSwitcherEnabled: capabilities.themeSwitcher,

    isPersistenceEnabled: persistence.enabled,

    isFontScalingSupported: capabilities.fontScaling,

    setMode: controller.setMode,

    setThemeMode: controller.setMode,

    setLightMode: controller.setLightMode,

    setDarkMode: controller.setDarkMode,

    setSystemMode: controller.setSystemMode,

    toggleMode: controller.toggleMode,

    toggleTheme: controller.toggleMode,

    cycleMode: controller.cycleMode,

    setHighContrast: controller.setHighContrast,

    toggleHighContrast: controller.toggleHighContrast,

    setAnimationsEnabled: controller.setAnimationsEnabled,

    toggleAnimations: controller.toggleAnimations,

    setFontScale: controller.setFontScale,

    increaseFontScale: controller.increaseFontScale,

    decreaseFontScale: controller.decreaseFontScale,

    resetFontScale: controller.resetFontScale,

    resetThemePreferences: controller.resetThemePreferences,
  };
}

/* =========================================================
   REDUX THEME PREFERENCE HOOK
========================================================= */

export function useReduxThemePreferences() {
  const themePreferences = useSelector(selectThemePreferences);

  const accessibilityPreferences = useSelector(selectAccessibilityPreferences);

  return useMemo(
    () => normalizeThemePreferences(themePreferences, accessibilityPreferences),
    [themePreferences, accessibilityPreferences],
  );
}

/* =========================================================
   THEME SESSION SCOPE HOOK
========================================================= */

export function useThemeSessionScope() {
  const userId = useSelector(selectCurrentUserId);

  const organizationId = useSelector(selectCurrentOrganizationId);

  const generation = useSelector(selectSessionGeneration);

  const authenticated = useSelector(selectIsAuthenticated);

  return useMemo(
    () =>
      createThemePreferenceScope({
        userId,
        organizationId,
        generation,
        authenticated,
      }),
    [userId, organizationId, generation, authenticated],
  );
}

/* =========================================================
   THEME CONTROLLER HOOK

   Controllers are recreated when session identity changes.
   Previously retained callbacks cannot modify the next
   user's theme preferences.
========================================================= */

export function useThemePreferenceController() {
  const store = useStore();

  const scope = useThemeSessionScope();

  return useMemo(
    () =>
      createThemePreferenceController({
        store,

        getScope: () => selectThemePreferenceScope(store.getState()),
      }),
    [store, scope],
  );
}

/* =========================================================
   CENTRALIZED THEME PROVIDER

   Must be mounted inside the React Redux Provider.
   Must not be mounted more than once at application root.
========================================================= */

/**
 * @param {Object} props
 * @param {import('react').ReactNode} props.children
 * @param {boolean} [props.enableCssBaseline]
 * @param {boolean} [props.synchronizeDocument]
 * @param {boolean} [props.synchronizeSystemPreferences]
 * @param {boolean} [props.synchronizeThemeColor]
 * @param {boolean} [props.responsiveTypography]
 * @param {'ltr'|'rtl'} [props.direction]
 * @param {Object} [props.systemOverrides]
 * @returns {import('react').ReactElement}
 */

export function JewelCadThemeProvider({
  children,

  enableCssBaseline = THEME_CONTEXT_CONFIG.cssBaselineEnabled,

  synchronizeDocument = true,

  synchronizeSystemPreferences = true,

  synchronizeThemeColor = true,

  responsiveTypography = THEME_CONTEXT_CONFIG.responsiveTypography,

  direction = 'ltr',

  systemOverrides,
}) {
  const preferences = useReduxThemePreferences();

  const scope = useThemeSessionScope();

  const controller = useThemePreferenceController();

  const fontScaleSupported = useSelector(supportsFontScalePreference);

  const detectedSystemMode = useSystemColorScheme();

  const detectedReducedMotion = useSystemReducedMotion();

  const detectedHighContrast = useSystemHighContrast();

  const detectedForcedColors = useSystemForcedColors();

  const systemMode = isResolvedThemeMode(systemOverrides?.mode)
    ? systemOverrides.mode
    : detectedSystemMode;

  const systemReducedMotion = normalizeBoolean(
    systemOverrides?.reducedMotion,
    detectedReducedMotion,
  );

  const systemHighContrast = normalizeBoolean(systemOverrides?.highContrast, detectedHighContrast);

  const systemForcedColors = normalizeBoolean(systemOverrides?.forcedColors, detectedForcedColors);

  const system = useMemo(
    () => ({
      mode: systemMode,

      reducedMotion: systemReducedMotion,

      highContrast: systemHighContrast,

      forcedColors: systemForcedColors,
    }),
    [systemMode, systemReducedMotion, systemHighContrast, systemForcedColors],
  );

  useSystemPreferenceSynchronization({
    enabled: synchronizeSystemPreferences,

    systemMode,

    systemReducedMotion,
  });

  const resolvedPreferences = useMemo(
    () => ({
      ...preferences,

      systemMode,

      /*
       * Use the live system snapshot rather than a stale
       * Redux value while synchronization is pending.
       */

      reducedMotion: THEME_CONTEXT_CONFIG.respectReducedMotion && systemReducedMotion,

      direction: normalizeThemeDirection(direction),
    }),
    [preferences, systemMode, systemReducedMotion, direction],
  );

  const accessibility = useMemo(
    () =>
      resolveThemeAccessibility({
        preferences: resolvedPreferences,

        systemReducedMotion,

        systemHighContrast,

        systemForcedColors,
      }),
    [resolvedPreferences, systemReducedMotion, systemHighContrast, systemForcedColors],
  );

  const theme = useJewelCadThemeInstance({
    mode: resolvedPreferences.mode,

    systemMode,

    reducedMotion: accessibility.reducedMotion,

    highContrast: accessibility.highContrast,

    fontScale: accessibility.fontScale,

    responsiveTypography,

    direction: resolvedPreferences.direction,
  });

  const capabilities = useMemo(
    () =>
      createThemeCapabilities({
        fontScaleSupported,
      }),
    [fontScaleSupported],
  );

  const persistence = useMemo(() => getThemePersistenceIntegration(), []);

  const documentPreferences = useMemo(
    () => ({
      mode: resolvedPreferences.mode,

      resolvedMode: theme.palette.mode,

      highContrast: accessibility.highContrast,

      reducedMotion: accessibility.reducedMotion,

      forcedColors: accessibility.forcedColors,

      fontScale: accessibility.fontScale,
    }),
    [
      resolvedPreferences.mode,
      theme.palette.mode,
      accessibility.highContrast,
      accessibility.reducedMotion,
      accessibility.forcedColors,
      accessibility.fontScale,
    ],
  );

  useDocumentTheme(documentPreferences, synchronizeDocument);

  useThemeColorMeta(theme.palette.background.default, synchronizeThemeColor);

  const contextValue = useMemo(
    () =>
      createThemeContextValue({
        theme,

        preferences: resolvedPreferences,

        accessibility,

        system,

        scope,

        controller,

        capabilities,

        persistence,
      }),
    [
      theme,
      resolvedPreferences,
      accessibility,
      system,
      scope,
      controller,
      capabilities,
      persistence,
    ],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <MuiThemeProvider theme={theme}>
        {enableCssBaseline && <CssBaseline enableColorScheme />}

        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}

/* =========================================================
   PRIMARY THEME CONTEXT HOOK
========================================================= */

export function useThemeContext() {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error('useThemeContext must be used inside ' + 'JewelCadThemeProvider.');
  }

  return context;
}

/* =========================================================
   OPTIONAL THEME CONTEXT HOOK
========================================================= */

export function useOptionalThemeContext() {
  return useContext(ThemeContext) ?? null;
}

/* =========================================================
   PUBLIC THEME HOOK
========================================================= */

export function useJewelCadTheme() {
  return useThemeContext();
}

/* =========================================================
   MATERIAL UI THEME INSTANCE HOOK
========================================================= */

export function useJewelCadMuiTheme() {
  return useThemeContext().theme;
}

/* =========================================================
   THEME MODE HOOK
========================================================= */

export function useThemeMode() {
  const {
    mode,
    resolvedMode,
    systemMode,
    isDarkMode,
    isLightMode,
    isSystemMode,
    supportedModes,
    isThemeSwitcherEnabled,
    setMode,
    setLightMode,
    setDarkMode,
    setSystemMode,
    toggleMode,
    cycleMode,
  } = useThemeContext();

  return useMemo(
    () => ({
      mode,

      resolvedMode,

      systemMode,

      isDarkMode,

      isLightMode,

      isSystemMode,

      supportedModes,

      isThemeSwitcherEnabled,

      setMode,

      setLightMode,

      setDarkMode,

      setSystemMode,

      toggleMode,

      cycleMode,
    }),
    [
      mode,
      resolvedMode,
      systemMode,
      isDarkMode,
      isLightMode,
      isSystemMode,
      supportedModes,
      isThemeSwitcherEnabled,
      setMode,
      setLightMode,
      setDarkMode,
      setSystemMode,
      toggleMode,
      cycleMode,
    ],
  );
}

/* =========================================================
   THEME ACCESSIBILITY HOOK
========================================================= */

export function useThemeAccessibility() {
  const {
    accessibility,
    highContrastPreference,
    animationsPreference,
    isFontScalingSupported,
    setHighContrast,
    toggleHighContrast,
    setAnimationsEnabled,
    toggleAnimations,
    setFontScale,
    increaseFontScale,
    decreaseFontScale,
    resetFontScale,
  } = useThemeContext();

  return useMemo(
    () => ({
      ...accessibility,

      highContrastPreference,

      animationsPreference,

      isFontScalingSupported,

      setHighContrast,

      toggleHighContrast,

      setAnimationsEnabled,

      toggleAnimations,

      setFontScale,

      increaseFontScale,

      decreaseFontScale,

      resetFontScale,
    }),
    [
      accessibility,
      highContrastPreference,
      animationsPreference,
      isFontScalingSupported,
      setHighContrast,
      toggleHighContrast,
      setAnimationsEnabled,
      toggleAnimations,
      setFontScale,
      increaseFontScale,
      decreaseFontScale,
      resetFontScale,
    ],
  );
}

/* =========================================================
   THEME PREFERENCES HOOK
========================================================= */

export function useThemePreferences() {
  return useThemeContext().preferences;
}

/* =========================================================
   COMPLETE APPLICATION PREFERENCES HOOK
========================================================= */

export function useApplicationPreferences() {
  return useSelector(selectPreferences);
}

/* =========================================================
   THEME PALETTE HOOK
========================================================= */

export function useThemePalette() {
  return useThemeContext().palette;
}

/* =========================================================
   DESIGN TOKENS HOOK
========================================================= */

export function useThemeTokens() {
  return useThemeContext().tokens;
}

/* =========================================================
   THEME METADATA HOOK
========================================================= */

export function useThemeMetadata() {
  return useThemeContext().metadata;
}

/* =========================================================
   THEME CSS VARIABLES HOOK
========================================================= */

export function useThemeCssVariables() {
  return useThemeContext().cssVariables;
}

/* =========================================================
   THEME PERSISTENCE STATUS HOOK
========================================================= */

export function useThemePersistence() {
  const { persistence, scope } = useThemeContext();

  return useMemo(
    () => ({
      ...persistence,
      scope,
    }),
    [persistence, scope],
  );
}

/* =========================================================
   CAD WORKSPACE THEME HOOK
========================================================= */

export function useCadWorkspaceTheme() {
  const { theme, palette, reducedMotion, highContrast, fontScale } = useThemeContext();

  return useMemo(
    () => ({
      theme,

      palette: palette.cad,

      styles: getWorkspaceStyles(theme),

      viewport: palette.cad.viewport,

      grid: palette.cad.grid,

      axes: palette.cad.axes,

      geometry: palette.cad.geometry,

      measurement: palette.cad.measurement,

      manufacturing: palette.manufacturing,

      reducedMotion,

      highContrast,

      fontScale,
    }),
    [theme, palette, reducedMotion, highContrast, fontScale],
  );
}

/* =========================================================
   APPLICATION SHELL THEME HOOK
========================================================= */

export function useApplicationShellTheme() {
  const { theme, palette, tokens } = useThemeContext();

  return useMemo(
    () => ({
      theme,

      palette,

      tokens,

      styles: getApplicationStyles(theme),

      layout: theme.jewelcad.layout,
    }),
    [theme, palette, tokens],
  );
}

/* =========================================================
   DASHBOARD THEME HOOK
========================================================= */

export function useDashboardTheme() {
  const { theme, palette } = useThemeContext();

  return useMemo(
    () => ({
      theme,

      palette,

      styles: getDashboardStyles(theme),
    }),
    [theme, palette],
  );
}

/* =========================================================
   REDUCED MOTION ACCESSOR
========================================================= */

export function useReducedMotion() {
  return useThemeContext().reducedMotion;
}

/* =========================================================
   HIGH CONTRAST ACCESSOR
========================================================= */

export function useHighContrast() {
  return useThemeContext().highContrast;
}

/* =========================================================
   FONT SCALE ACCESSOR
========================================================= */

export function useThemeFontScale() {
  return useThemeContext().fontScale;
}

/* =========================================================
   THEME RESET ACCESSOR
========================================================= */

export function useResetThemePreferences() {
  return useThemeContext().resetThemePreferences;
}

/* =========================================================
   THEME TESTING DEFAULTS
========================================================= */

export const DEFAULT_TEST_SYSTEM_PREFERENCES = Object.freeze({
  mode: THEME_MODES.LIGHT,

  reducedMotion: false,

  highContrast: false,

  forcedColors: false,
});

/* =========================================================
   ISOLATED THEME TEST PROVIDER

   Wrap this provider with a Redux Provider using an
   isolated store instance created by store/index.js.
========================================================= */

export function TestThemeProvider({
  children,

  systemOverrides = DEFAULT_TEST_SYSTEM_PREFERENCES,

  enableCssBaseline = false,

  responsiveTypography = false,

  direction = 'ltr',
}) {
  return (
    <JewelCadThemeProvider
      enableCssBaseline={enableCssBaseline}
      synchronizeDocument={false}
      synchronizeThemeColor={false}
      synchronizeSystemPreferences={false}
      responsiveTypography={responsiveTypography}
      direction={direction}
      systemOverrides={systemOverrides}
    >
      {children}
    </JewelCadThemeProvider>
  );
}

/* =========================================================
   THEME TEST INSTANCE FACTORY
========================================================= */

export function createTestTheme({
  mode = THEME_MODES.LIGHT,

  systemMode = THEME_MODES.LIGHT,

  reducedMotion = false,

  highContrast = false,

  fontScale = 1,

  responsiveTypography = false,

  direction = 'ltr',
} = {}) {
  return getTheme({
    mode,

    systemMode,

    systemReducedMotion: reducedMotion,

    reducedMotion,

    highContrast,

    fontScale,

    responsiveTypography,

    direction,
  });
}

/* =========================================================
   THEME CONTEXT VALIDATION
========================================================= */

export function validateThemeContextValue(value) {
  const errors = [];

  if (!value || typeof value !== 'object') {
    return {
      valid: false,

      errors: ['Theme context value must be an object.'],
    };
  }

  if (!value.theme?.palette) {
    errors.push('Material UI theme is missing.');
  }

  if (!isSupportedThemeMode(value.mode)) {
    errors.push('Unsupported theme preference mode.');
  }

  if (!isResolvedThemeMode(value.resolvedMode)) {
    errors.push('Invalid resolved theme mode.');
  }

  if (value.theme?.palette?.mode !== value.resolvedMode) {
    errors.push('Theme mode and palette mode differ.');
  }

  if (value.isDarkMode !== (value.resolvedMode === THEME_MODES.DARK)) {
    errors.push('Dark mode state is inconsistent.');
  }

  if (
    !Number.isFinite(value.fontScale) ||
    value.fontScale < THEME_CONTEXT_CONFIG.minimumFontScale ||
    value.fontScale > THEME_CONTEXT_CONFIG.maximumFontScale
  ) {
    errors.push('Invalid theme font scale.');
  }

  if (value.reducedMotion && value.animationsEnabled) {
    errors.push('Animations must be disabled when reduced motion is active.');
  }

  if (typeof value.setThemeMode !== 'function') {
    errors.push('Theme mode action is missing.');
  }

  if (typeof value.toggleTheme !== 'function') {
    errors.push('Theme toggle action is missing.');
  }

  if (value.persistence?.directStorageWrites) {
    errors.push('Theme context must not write preferences directly.');
  }

  if (value.persistence?.directStorageSubscriptions) {
    errors.push('Theme context must not duplicate storage subscriptions.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/* =========================================================
   THEME CONTEXT SERVICE
========================================================= */

export const themeContextService = Object.freeze({
  version: THEME_CONTEXT_VERSION,

  config: THEME_CONTEXT_CONFIG,

  isSupportedThemeMode,

  isResolvedThemeMode,

  normalizeThemePreferences,

  normalizeThemeFontScale,

  normalizeThemeDirection,

  resolveContextThemeMode,

  resolveThemeAccessibility,

  getSystemThemeSnapshot,

  getMediaQuerySnapshot,

  subscribeToMediaQuery,

  createThemePreferenceScope,

  isSameThemePreferenceScope,

  selectThemePreferenceScope,

  supportsFontScalePreference,

  createThemePreferenceController,

  getThemePersistenceIntegration,

  createThemeCapabilities,

  createThemeContextValue,

  captureDocumentTheme,

  applyDocumentTheme,

  restoreDocumentTheme,

  createTestTheme,

  validateThemeContextValue,
});

/* =========================================================
   PUBLIC PROVIDER ALIASES
========================================================= */

export { JewelCadThemeProvider as ThemeProvider, JewelCadThemeProvider as AppThemeProvider };

/* =========================================================
   PUBLIC THEME CONSTANTS
========================================================= */

export { THEME_MODES, DEFAULT_THEME_MODE, SUPPORTED_THEME_MODES };

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default JewelCadThemeProvider;

/* =========================================================
   IMPLEMENTATION NOTES AND INTEGRATION LIMITATIONS

   1. Redux remains the single authoritative source for
      user theme preferences. React Context exposes derived
      values and preference actions only.

   2. No independent React useState preference store is
      created.

   3. Persistence, cross-tab hydration and logout cleanup
      are delegated to the existing Redux storage service.
      Its registration must be completed before mounting
      this provider. Availability checks do not prove that
      the service has been registered.

   4. Existing appSlice.js versions may not contain a
      fontScale field in accessibility preferences.
      Font scaling actions return false when unsupported.
      Full persistent font scaling requires that Redux
      field and its reducer, hydration and persistence
      schemas to support it.

   5. The earlier Redux reducedMotion field is treated as
      runtime system metadata. Users can disable animations
      through the existing setAnimationsEnabled action.

   6. The provider does not reset all application
      preferences when resetting theme preferences.

   7. User identity, organization identity and session
      generation are checked before controller mutations.

   8. Cached Material UI theme instances are reused through
      the existing bounded theme cache.

   9. System high contrast and forced colors preferences
      are applied without overwriting user preferences.

   10. Document attributes and theme-color metadata are
       restored when the provider unmounts.

   11. The selected font scale range is 0.85 to 1.5,
       matching the existing theme/index.js implementation.

   12. CAD geometry, OpenCascade handles, mesh buffers and
       modelling history remain outside React Context.

   13. Three.js camera animation and viewport components
       must consume reducedMotion independently.

   14. RTL direction metadata is supported. Full RTL CSS
       transformation requires an appropriate Emotion
       cache configuration in a later integration step.

   15. All previous source files remain unchanged.

   16. Source code has not been executed against the local
       repository. Exact prior storage registration
       contracts, reducer compatibility, cross-tab
       synchronization and browser rendering remain
       subject to integration verification.
========================================================= */
