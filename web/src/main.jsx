// web/src/main.jsx

/* eslint-disable react-refresh/only-export-components -- This bootstrap module intentionally exports startup utilities, test helpers, and React components. */

import { StrictMode, useLayoutEffect } from 'react';

import { createRoot } from 'react-dom/client';

import './styles/global.css';

/**
 * JewelCAD Studio
 * Phase 1 — Step 1.7.7
 *
 * Bootstrap responsibilities:
 *
 * - Validate the browser environment.
 * - Resolve the existing React root element.
 * - Create exactly one managed React root.
 * - Render App inside React.StrictMode.
 * - Remove the static HTML bootstrap loader after React commits.
 * - Handle fatal startup failures.
 * - Sanitize production error messages.
 * - Support Vite HMR cleanup.
 *
 * Ownership:
 *
 * App.jsx owns application composition.
 * AppProviders.jsx owns Redux, QueryClient, ThemeContext,
 * initialization, session synchronization and runtime services.
 * AppRoutes.jsx owns routing, Suspense and route error boundaries.
 *
 * No additional providers, routers, CAD workers or application
 * initialization services are created here.
 *
 * Verification limitations:
 *
 * - The static loader selectors must match the existing index.html.
 * - Browser integration and automated tests have not been executed.
 * - React.StrictMode may repeat development effect lifecycles.
 *   Runtime services must remain idempotent.
 * - Bootstrap compatibility checks do not verify WebGL2,
 *   OpenCascade, native geometry or manufacturing capabilities.
 * - Fatal module-loading failures before this entry module executes
 *   require recovery support in index.html or the hosting layer.
 */

/* =========================================================
 * Bootstrap version
 * ======================================================= */

export const BOOTSTRAP_VERSION = '1.0.0';

const IS_DEVELOPMENT = import.meta.env?.DEV === true;

const IS_PRODUCTION = import.meta.env?.PROD === true;

const IS_TEST = import.meta.env?.MODE === 'test';

/* =========================================================
 * Bootstrap configuration
 * ======================================================= */

export const BOOTSTRAP_CONFIG = Object.freeze({
  version: BOOTSTRAP_VERSION,

  applicationName: 'JewelCAD Studio',

  rootElementId: 'root',

  failureElementId: 'jewelcad-bootstrap-error',

  staticLoaderSelectors: Object.freeze([
    '#bootstrap-loader',
    '#app-bootstrap-loader',
    '#initial-loader',
    '#jewelcad-bootstrap-loader',
    '[data-jewelcad-bootstrap-loader]',
  ]),

  strictModeEnabled: true,

  removeStaticLoaderOnCommit: true,

  enableDevelopmentDiagnostics: IS_DEVELOPMENT && !IS_PRODUCTION,

  enableHotModuleReplacement: IS_DEVELOPMENT && Boolean(import.meta.hot),

  autoStart: !IS_TEST,

  startupTimeoutMs: 30000,

  maximumDiagnosticMessageLength: 500,

  initializeCadKernel: false,

  createAdditionalProviders: false,

  createAdditionalRouter: false,
});

/* =========================================================
 * Bootstrap lifecycle states
 * ======================================================= */

export const BOOTSTRAP_STATUS = Object.freeze({
  IDLE: 'idle',

  VALIDATING: 'validating',

  LOADING: 'loading',

  MOUNTING: 'mounting',

  MOUNTED: 'mounted',

  FAILED: 'failed',

  DISPOSING: 'disposing',

  DISPOSED: 'disposed',
});

/* =========================================================
 * Bootstrap error codes
 * ======================================================= */

export const BOOTSTRAP_ERROR_CODES = Object.freeze({
  BROWSER_UNAVAILABLE: 'BROWSER_UNAVAILABLE',

  UNSUPPORTED_BROWSER: 'UNSUPPORTED_BROWSER',

  ROOT_NOT_FOUND: 'ROOT_NOT_FOUND',

  INVALID_ROOT_ELEMENT: 'INVALID_ROOT_ELEMENT',

  DUPLICATE_ROOT_ELEMENT: 'DUPLICATE_ROOT_ELEMENT',

  ROOT_ALREADY_MANAGED: 'ROOT_ALREADY_MANAGED',

  APPLICATION_LOAD_FAILED: 'APPLICATION_LOAD_FAILED',

  INVALID_APPLICATION_COMPONENT: 'INVALID_APPLICATION_COMPONENT',

  ROOT_CREATION_FAILED: 'ROOT_CREATION_FAILED',

  APPLICATION_RENDER_FAILED: 'APPLICATION_RENDER_FAILED',

  STARTUP_TIMEOUT: 'STARTUP_TIMEOUT',

  RECOVERABLE_RENDER_ERROR: 'RECOVERABLE_RENDER_ERROR',

  DISPOSED: 'DISPOSED',

  UNKNOWN: 'UNKNOWN',
});

/* =========================================================
 * Safe public error messages
 * ======================================================= */

const PUBLIC_ERROR_MESSAGES = Object.freeze({
  BROWSER_UNAVAILABLE: 'A supported browser environment is required.',

  UNSUPPORTED_BROWSER: 'Your browser does not support the required application features.',

  ROOT_NOT_FOUND: 'The application container could not be located.',

  INVALID_ROOT_ELEMENT: 'The application container is invalid.',

  DUPLICATE_ROOT_ELEMENT: 'The application contains conflicting startup containers.',

  ROOT_ALREADY_MANAGED: 'The application container is already in use.',

  APPLICATION_LOAD_FAILED: 'The application files could not be loaded.',

  INVALID_APPLICATION_COMPONENT: 'The application could not be initialized.',

  ROOT_CREATION_FAILED: 'The application display could not be initialized.',

  APPLICATION_RENDER_FAILED: 'An unexpected error prevented the application from starting.',

  STARTUP_TIMEOUT: 'The application took too long to start.',

  RECOVERABLE_RENDER_ERROR: 'The application encountered a recoverable display error.',

  DISPOSED: 'The application startup process was stopped.',

  UNKNOWN: 'An unexpected application startup error occurred.',
});

function isValidApplicationComponent(component) {
  if (typeof component === 'function') {
    return true;
  }

  return (
    typeof component === 'object' &&
    component !== null &&
    typeof component.$$typeof === 'symbol'
  );
}

/* =========================================================
 * Managed React root registry
 *
 * WeakMap prevents detached DOM containers from being
 * retained solely by the bootstrap registry.
 *
 * The registry is preserved across Vite HMR updates.
 * ======================================================= */

const managedRoots = import.meta.hot?.data?.managedRoots ?? new WeakMap();

/* =========================================================
 * Structured bootstrap error
 * ======================================================= */

export class BootstrapError extends Error {
  constructor(code = BOOTSTRAP_ERROR_CODES.UNKNOWN, { cause, diagnosticMessage } = {}) {
    const normalizedCode = Object.values(BOOTSTRAP_ERROR_CODES).includes(code)
      ? code
      : BOOTSTRAP_ERROR_CODES.UNKNOWN;

    super(PUBLIC_ERROR_MESSAGES[normalizedCode], cause === undefined ? undefined : { cause });

    this.name = 'BootstrapError';

    this.code = normalizedCode;

    this.diagnosticMessage = typeof diagnosticMessage === 'string' ? diagnosticMessage : null;
  }
}

/* =========================================================
 * Error normalization
 * ======================================================= */

export function normalizeBootstrapError(error, fallbackCode = BOOTSTRAP_ERROR_CODES.UNKNOWN) {
  if (error instanceof BootstrapError) {
    return error;
  }

  return new BootstrapError(fallbackCode, {
    cause: error,
  });
}

/* =========================================================
 * Development diagnostic sanitization
 *
 * Raw error objects, stack traces, URLs and arbitrary
 * exception messages are not exposed by this module.
 * ======================================================= */

export function sanitizeDiagnosticMessage(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return replaceBootstrapControlCharacters(value)
    .replace(/\b(?:https?|wss?|file|blob|data):[^\s]+/gi, '[REDACTED_URL]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED_EMAIL]')
    .replace(/\bBearer\s+[^\s]+/gi, 'Bearer [REDACTED]')
    .replace(
      /\b(token|password|secret|authorization|api[_-]?key)\s*[:=]\s*[^\s,;]+/gi,
      '$1=[REDACTED]',
    )
    .slice(0, BOOTSTRAP_CONFIG.maximumDiagnosticMessageLength);
}

function replaceBootstrapControlCharacters(value) {
  let result = '';

  for (const character of value) {
    const codePoint = character.codePointAt(0);
    result += codePoint <= 0x1f || codePoint === 0x7f ? ' ' : character;
  }

  return result;
}

/* =========================================================
 * Safe error presentation
 * ======================================================= */

export function getBootstrapErrorDetails(error) {
  const normalized = normalizeBootstrapError(error);

  return Object.freeze({
    name: 'BootstrapError',

    code: normalized.code,

    message: PUBLIC_ERROR_MESSAGES[normalized.code] ?? PUBLIC_ERROR_MESSAGES.UNKNOWN,
  });
}

/* =========================================================
 * Development logger
 *
 * Only fixed event names and structured public error
 * codes are emitted. Arbitrary exception content is
 * deliberately excluded.
 * ======================================================= */

const DIAGNOSTIC_EVENTS = Object.freeze([
  'bootstrap-started',

  'environment-validated',

  'application-loaded',

  'root-created',

  'application-mounted',

  'bootstrap-failed',

  'recoverable-render-error',

  'bootstrap-disposed',

  'hmr-disposed',
]);

export function logBootstrapDiagnostic(event, error = null) {
  if (!BOOTSTRAP_CONFIG.enableDevelopmentDiagnostics || !DIAGNOSTIC_EVENTS.includes(event)) {
    return;
  }

  const details = {
    event,

    bootstrapVersion: BOOTSTRAP_VERSION,

    ...(error
      ? {
          error: getBootstrapErrorDetails(error),
        }
      : {}),
  };

  if (event === 'bootstrap-failed') {
    console.error('[JewelCAD Bootstrap]', details);

    return;
  }

  if (event === 'recoverable-render-error') {
    console.warn('[JewelCAD Bootstrap]', details);

    return;
  }

  console.info('[JewelCAD Bootstrap]', details);
}

/* =========================================================
 * Browser environment resolution
 * ======================================================= */

export function getBrowserEnvironment() {
  return {
    window: typeof window !== 'undefined' ? window : null,

    document: typeof document !== 'undefined' ? document : null,

    navigator: typeof navigator !== 'undefined' ? navigator : null,

    Promise: typeof Promise !== 'undefined' ? Promise : null,

    Map: typeof Map !== 'undefined' ? Map : null,

    Set: typeof Set !== 'undefined' ? Set : null,

    WeakMap: typeof WeakMap !== 'undefined' ? WeakMap : null,

    URL: typeof URL !== 'undefined' ? URL : null,

    AbortController: typeof AbortController !== 'undefined' ? AbortController : null,

    WebAssembly: typeof WebAssembly !== 'undefined' ? WebAssembly : null,

    Worker: typeof Worker !== 'undefined' ? Worker : null,

    ResizeObserver: typeof ResizeObserver !== 'undefined' ? ResizeObserver : null,

    indexedDB: typeof window !== 'undefined' && 'indexedDB' in window,

    requestAnimationFrame:
      typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null,
  };
}

/* =========================================================
 * Browser compatibility checks
 *
 * Required capabilities affect application bootstrap.
 * Optional CAD capabilities are reported independently.
 *
 * WebGL2 is deliberately not probed here.
 * ViewportProbe.jsx owns actual WebGL2 feasibility checks.
 * ======================================================= */

export function inspectBrowserCompatibility(environment = getBrowserEnvironment()) {
  const required = {
    browser: Boolean(environment.window && environment.document),

    dom:
      typeof environment.document?.getElementById === 'function' &&
      typeof environment.document?.createElement === 'function',

    promise: typeof environment.Promise === 'function',

    map: typeof environment.Map === 'function',

    set: typeof environment.Set === 'function',

    weakMap: typeof environment.WeakMap === 'function',

    url: typeof environment.URL === 'function',

    abortController: typeof environment.AbortController === 'function',

    animationFrame: typeof environment.requestAnimationFrame === 'function',
  };

  const optional = {
    webAssembly: typeof environment.WebAssembly?.instantiate === 'function',

    webWorkers: typeof environment.Worker === 'function',

    resizeObserver: typeof environment.ResizeObserver === 'function',

    indexedDBAvailable: environment.indexedDB === true,
  };

  const missingRequired = Object.entries(required)
    .filter(([, supported]) => !supported)
    .map(([name]) => name);

  const missingOptional = Object.entries(optional)
    .filter(([, supported]) => !supported)
    .map(([name]) => name);

  return {
    supported: missingRequired.length === 0,

    required,

    optional,

    missingRequired,

    missingOptional,

    webgl2Verified: false,

    nativeCadVerified: false,

    indexedDBAccessVerified: false,

    manufacturingCertified: false,
  };
}

/* =========================================================
 * Browser environment validation
 * ======================================================= */

export function assertBrowserCompatibility(environment = getBrowserEnvironment()) {
  if (!environment.window || !environment.document) {
    throw new BootstrapError(BOOTSTRAP_ERROR_CODES.BROWSER_UNAVAILABLE);
  }

  const compatibility = inspectBrowserCompatibility(environment);

  if (!compatibility.supported) {
    throw new BootstrapError(BOOTSTRAP_ERROR_CODES.UNSUPPORTED_BROWSER);
  }

  return compatibility;
}

/* =========================================================
 * React root validation
 * ======================================================= */

export function validateRootElement(element, documentRef) {
  if (!element) {
    throw new BootstrapError(BOOTSTRAP_ERROR_CODES.ROOT_NOT_FOUND);
  }

  const valid =
    element.nodeType === 1 &&
    element.ownerDocument === documentRef &&
    element.isConnected === true &&
    typeof element.appendChild === 'function' &&
    element !== documentRef.body &&
    element !== documentRef.documentElement &&
    element.namespaceURI === 'http://www.w3.org/1999/xhtml' &&
    element.tagName === 'DIV';

  if (!valid) {
    throw new BootstrapError(BOOTSTRAP_ERROR_CODES.INVALID_ROOT_ELEMENT);
  }

  return element;
}

/* =========================================================
 * Resolve existing root container
 *
 * Does not silently create a missing React root.
 * A missing or duplicate root indicates invalid HTML.
 * ======================================================= */

export function resolveRootElement({
  documentRef = typeof document !== 'undefined' ? document : null,

  rootElementId = BOOTSTRAP_CONFIG.rootElementId,
} = {}) {
  if (!documentRef) {
    throw new BootstrapError(BOOTSTRAP_ERROR_CODES.BROWSER_UNAVAILABLE);
  }

  if (typeof rootElementId !== 'string' || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(rootElementId)) {
    throw new BootstrapError(BOOTSTRAP_ERROR_CODES.INVALID_ROOT_ELEMENT);
  }

  const matchingElements = documentRef.querySelectorAll(`[id="${rootElementId}"]`);

  if (matchingElements.length > 1) {
    throw new BootstrapError(BOOTSTRAP_ERROR_CODES.DUPLICATE_ROOT_ELEMENT);
  }

  return validateRootElement(documentRef.getElementById(rootElementId), documentRef);
}

/* =========================================================
 * Static bootstrap loader discovery
 * ======================================================= */

export function findStaticBootstrapLoaders({
  documentRef = typeof document !== 'undefined' ? document : null,

  selectors = BOOTSTRAP_CONFIG.staticLoaderSelectors,

  rootElement = null,
} = {}) {
  if (!documentRef) {
    return [];
  }

  const elements = new Set();

  for (const selector of selectors) {
    if (typeof selector !== 'string') {
      continue;
    }

    for (const element of documentRef.querySelectorAll(selector)) {
      if (
        element === rootElement ||
        element === documentRef.body ||
        element === documentRef.documentElement ||
        (rootElement && element.contains(rootElement))
      ) {
        continue;
      }

      // Once React owns its root, do not remove React-managed
      // descendants through direct DOM manipulation.
      if (rootElement?.contains(element)) {
        continue;
      }

      elements.add(element);
    }
  }

  return [...elements];
}

/* =========================================================
 * Static bootstrap loader removal
 *
 * Only removes recognized static HTML loader elements.
 * React-owned loading components remain untouched.
 * ======================================================= */

export function removeStaticBootstrapLoaders(options = {}) {
  const loaders = findStaticBootstrapLoaders(options);

  let removed = 0;

  for (const loader of loaders) {
    if (!loader.isConnected) {
      continue;
    }

    loader.remove();

    removed += 1;
  }

  return removed;
}

/* =========================================================
 * Bootstrap document state
 *
 * Theme attributes remain owned by ThemeContext.jsx.
 * Document titles remain owned by AppRoutes.jsx.
 * ======================================================= */

export function setBootstrapDocumentStatus(documentRef, status) {
  if (!documentRef?.documentElement || !Object.values(BOOTSTRAP_STATUS).includes(status)) {
    return false;
  }

  documentRef.documentElement.setAttribute('data-jewelcad-bootstrap-status', status);

  return true;
}

/* =========================================================
 * Remove previous startup failure presentation
 * ======================================================= */

export function removeBootstrapFailureView(documentRef) {
  const element = documentRef?.getElementById(BOOTSTRAP_CONFIG.failureElementId);

  if (element?.getAttribute('data-jewelcad-bootstrap-error') !== 'true') {
    return false;
  }

  element.remove();

  return true;
}

/* =========================================================
 * Safe DOM element creation
 *
 * No innerHTML, HTML injection or external scripts.
 * ======================================================= */

function createDomElement(documentRef, tagName, { text, attributes = {}, styles = {} } = {}) {
  const element = documentRef.createElement(tagName);

  if (typeof text === 'string') {
    element.textContent = text;
  }

  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, String(value));
  }

  Object.assign(element.style, styles);

  return element;
}

/* =========================================================
 * Bootstrap failure theme
 *
 * Uses centralized theme CSS variables when available.
 * Falls back to the browser color-scheme preference.
 *
 * Material UI cannot be required for fatal startup UI
 * because its own module initialization may have failed.
 * ======================================================= */

export function resolveBootstrapFailureColors(environment = getBrowserEnvironment()) {
  const documentMode = environment.document?.documentElement?.getAttribute('data-theme');

  const systemDark =
    environment.window?.matchMedia?.('(prefers-color-scheme: dark)')?.matches === true;

  const dark = documentMode === 'dark' || (documentMode !== 'light' && systemDark);

  return {
    mode: dark ? 'dark' : 'light',

    background: dark ? '#111827' : '#F8FAFC',

    surface: dark ? '#1F2937' : '#FFFFFF',

    text: dark ? '#F3F4F6' : '#111827',

    secondaryText: dark ? '#CBD5E1' : '#475569',

    border: dark ? '#374151' : '#CBD5E1',

    primary: dark ? '#5EEAD4' : '#0F766E',

    buttonBackground: '#0F766E',

    buttonText: '#FFFFFF',
  };
}

/* =========================================================
 * Fatal startup recovery UI
 *
 * This is an emergency pre-provider fallback.
 * It is not another React ErrorBoundary.
 * ======================================================= */

export function renderBootstrapFailure({
  error,

  environment = getBrowserEnvironment(),

  onRetry,
} = {}) {
  const documentRef = environment.document;

  if (!documentRef?.body) {
    return null;
  }

  removeBootstrapFailureView(documentRef);

  const details = getBootstrapErrorDetails(error);

  const colors = resolveBootstrapFailureColors(environment);

  const overlay = createDomElement(documentRef, 'section', {
    attributes: {
      id: BOOTSTRAP_CONFIG.failureElementId,

      role: 'alert',

      'aria-labelledby': 'jewelcad-bootstrap-error-title',

      'aria-describedby': 'jewelcad-bootstrap-error-message',

      'data-jewelcad-bootstrap-error': 'true',
    },

    styles: {
      position: 'fixed',

      inset: '0',

      zIndex: '2147483647',

      display: 'flex',

      alignItems: 'center',

      justifyContent: 'center',

      padding: '20px',

      overflowY: 'auto',

      boxSizing: 'border-box',

      backgroundColor: colors.background,

      color: colors.text,

      fontFamily: 'Inter, Arial, sans-serif',

      colorScheme: colors.mode,
    },
  });

  const panel = createDomElement(documentRef, 'div', {
    styles: {
      width: '100%',

      maxWidth: '480px',

      maxHeight: '100%',

      overflowY: 'auto',

      padding: 'clamp(20px, 5vw, 36px)',

      boxSizing: 'border-box',

      borderRadius: '16px',

      border: `1px solid ${colors.border}`,

      backgroundColor: colors.surface,

      textAlign: 'center',
    },
  });

  const brand = createDomElement(documentRef, 'p', {
    text: BOOTSTRAP_CONFIG.applicationName,

    styles: {
      margin: '0 0 24px',

      color: colors.primary,

      fontSize: '15px',

      fontWeight: '700',

      letterSpacing: '0.04em',
    },
  });

  const icon = createDomElement(documentRef, 'div', {
    text: '!',

    attributes: {
      'aria-hidden': 'true',
    },

    styles: {
      display: 'grid',

      placeItems: 'center',

      width: '56px',

      height: '56px',

      margin: '0 auto 20px',

      border: `1px solid ${colors.border}`,

      borderRadius: '16px',

      color: colors.primary,

      fontSize: '30px',

      fontWeight: '700',
    },
  });

  const heading = createDomElement(documentRef, 'h1', {
    text: 'Unable to start JewelCAD Studio',

    attributes: {
      id: 'jewelcad-bootstrap-error-title',

      tabindex: '-1',
    },

    styles: {
      margin: '0 0 12px',

      fontSize: 'clamp(20px, 5vw, 26px)',

      lineHeight: '1.35',

      fontWeight: '700',
    },
  });

  const message = createDomElement(documentRef, 'p', {
    text: details.message,

    attributes: {
      id: 'jewelcad-bootstrap-error-message',
    },

    styles: {
      margin: '0 0 20px',

      fontSize: '14px',

      lineHeight: '1.7',

      color: colors.secondaryText,

      overflowWrap: 'anywhere',
    },
  });

  const reference = createDomElement(documentRef, 'p', {
    text: `Error reference: ${details.code}`,

    styles: {
      margin: '0 0 24px',

      fontSize: '12px',

      color: colors.secondaryText,

      overflowWrap: 'anywhere',
    },
  });

  const retryButton = createDomElement(documentRef, 'button', {
    text: 'Reload application',

    attributes: {
      type: 'button',
    },

    styles: {
      width: '100%',

      minHeight: '46px',

      padding: '12px 20px',

      border: 'none',

      borderRadius: '8px',

      backgroundColor: colors.buttonBackground,

      color: colors.buttonText,

      fontSize: '14px',

      fontWeight: '600',

      cursor: 'pointer',
    },
  });

  retryButton.addEventListener('click', () => {
    retryButton.disabled = true;

    retryButton.textContent = 'Reloading application…';

    try {
      if (typeof onRetry === 'function') {
        onRetry();
      } else {
        environment.window?.location?.reload();
      }
    } catch {
      retryButton.disabled = false;

      retryButton.textContent = 'Reload application';
    }
  });

  const help = createDomElement(documentRef, 'p', {
    text: 'If the problem continues, contact your application administrator with the error reference above.',

    styles: {
      margin: '18px 0 0',

      fontSize: '12px',

      lineHeight: '1.6',

      color: colors.secondaryText,
    },
  });

  panel.append(brand, icon, heading, message, reference, retryButton, help);

  overlay.appendChild(panel);

  documentRef.body.appendChild(overlay);

  heading.focus({
    preventScroll: true,
  });

  return overlay;
}

/* =========================================================
 * React commit observer
 *
 * A layout effect executes after React commits DOM content.
 *
 * AppProviders may still be initializing at this point.
 * This is intentional: the static HTML loader hands over
 * to the existing provider-owned initialization loader.
 *
 * A React commit does not mean that the application,
 * authentication or CAD kernel is fully initialized.
 * ======================================================= */

export function BootstrapCommitObserver({
  children,

  onCommit,
}) {
  useLayoutEffect(() => {
    onCommit?.();
  }, [onCommit]);

  return children;
}

/* =========================================================
 * Application module loading
 *
 * Dynamic import allows failures in App.jsx and its
 * dependency graph to be handled by bootstrap recovery.
 * ======================================================= */

export async function loadApplicationComponent() {
  let applicationModule;

  try {
    applicationModule = await import('./App.jsx');
  } catch (error) {
    throw new BootstrapError(BOOTSTRAP_ERROR_CODES.APPLICATION_LOAD_FAILED, {
      cause: error,
    });
  }

  const Application = applicationModule.default;

  if (!isValidApplicationComponent(Application)) {
    throw new BootstrapError(BOOTSTRAP_ERROR_CODES.INVALID_APPLICATION_COMPONENT);
  }

  return Application;
}

/* =========================================================
 * Bootstrap React element
 *
 * StrictMode is applied exactly once by this entry point.
 * ======================================================= */

export function createApplicationElement({
  Application,

  applicationProps = {},

  onCommit,

  strictMode = BOOTSTRAP_CONFIG.strictModeEnabled,
}) {
  const content = (
    <BootstrapCommitObserver onCommit={onCommit}>
      <Application {...applicationProps} />
    </BootstrapCommitObserver>
  );

  if (!strictMode) {
    return content;
  }

  return <StrictMode>{content}</StrictMode>;
}

/* =========================================================
 * Bootstrap controller
 *
 * Supports:
 *
 * - Idempotent start calls.
 * - Concurrent start deduplication.
 * - Startup timeout.
 * - Stale asynchronous result rejection.
 * - React 19 root error callbacks.
 * - Explicit root disposal.
 * - HMR-safe root ownership.
 * - Dependency injection for isolated testing.
 * ======================================================= */

// The controller owns startup, disposal and recovery state in one closure.
// eslint-disable-next-line max-lines-per-function
export function createBootstrapController({
  environment = getBrowserEnvironment(),

  config = {},

  rootFactory = createRoot,

  applicationLoader = loadApplicationComponent,

  rootRegistry = managedRoots,

  failureRenderer = renderBootstrapFailure,

  diagnosticLogger = logBootstrapDiagnostic,

  timers = {
    setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
    clearTimeout: (timerId) => globalThis.clearTimeout(timerId),
  },

  clock = () => Date.now(),
} = {}) {
  const settings = {
    ...BOOTSTRAP_CONFIG,

    ...config,
  };

  let status = BOOTSTRAP_STATUS.IDLE;

  let root = null;

  let rootElement = null;

  let startPromise = null;

  let startupTimer = null;

  let settleStartup = null;

  let generation = 0;

  let startedAt = null;

  let mountedAt = null;

  let lastError = null;

  let compatibility = null;

  let disposed = false;

  let recoverableErrorCount = 0;

  let staticLoadersRemoved = 0;

  const subscribers = new Set();

  function getSnapshot() {
    return {
      version: BOOTSTRAP_VERSION,

      status,

      generation,

      mounted: status === BOOTSTRAP_STATUS.MOUNTED,

      disposed,

      startedAt,

      mountedAt,

      startupDurationMs:
        startedAt !== null && mountedAt !== null ? Math.max(0, mountedAt - startedAt) : null,

      recoverableErrorCount,

      staticLoadersRemoved,

      compatibility,

      error: lastError ? getBootstrapErrorDetails(lastError) : null,

      reactRootCreated: root !== null,

      strictModeEnabled: settings.strictModeEnabled === true,

      applicationInitializationVerified: false,

      nativeCadVerified: false,
    };
  }

  function publish() {
    const snapshot = getSnapshot();

    for (const subscriber of subscribers) {
      try {
        subscriber(snapshot);
      } catch {
        // A diagnostic subscriber must not break startup.
      }
    }
  }

  function transition(nextStatus) {
    status = nextStatus;

    setBootstrapDocumentStatus(environment.document, nextStatus);

    publish();
  }

  function clearStartupTimer() {
    if (startupTimer !== null) {
      timers.clearTimeout(startupTimer);

      startupTimer = null;
    }
  }

  function finishStartup(result) {
    const resolve = settleStartup;

    settleStartup = null;

    resolve?.(result);
  }

  function releaseRoot() {
    const ownedRoot = root;

    const ownedElement = rootElement;

    root = null;

    if (!ownedRoot) {
      return;
    }

    try {
      ownedRoot.unmount();
    } finally {
      const registration = ownedElement ? rootRegistry.get(ownedElement) : null;

      if (registration?.root === ownedRoot) {
        rootRegistry.delete(ownedElement);
      }
    }
  }

  function removeStaticLoaders() {
    if (!settings.removeStaticLoaderOnCommit) {
      return;
    }

    staticLoadersRemoved += removeStaticBootstrapLoaders({
      documentRef: environment.document,

      selectors: settings.staticLoaderSelectors,

      rootElement,
    });
  }

  function fail(
    error,

    expectedGeneration,
  ) {
    if (disposed || expectedGeneration !== generation || status === BOOTSTRAP_STATUS.FAILED) {
      return;
    }

    lastError = normalizeBootstrapError(error);

    // Invalidate pending imports and React commit callbacks.
    generation += 1;

    clearStartupTimer();

    transition(BOOTSTRAP_STATUS.FAILED);

    try {
      releaseRoot();
    } catch {
      // Fatal recovery must remain available even if
      // React cleanup itself encounters an error.
    }

    removeStaticLoaders();

    diagnosticLogger('bootstrap-failed', lastError);

    try {
      failureRenderer({
        error: lastError,

        environment,
      });
    } finally {
      finishStartup({
        success: false,

        error: getBootstrapErrorDetails(lastError),

        snapshot: getSnapshot(),
      });
    }
  }

  function handleCommit(expectedGeneration) {
    if (disposed || expectedGeneration !== generation || status !== BOOTSTRAP_STATUS.MOUNTING) {
      return;
    }

    clearStartupTimer();

    mountedAt = clock();

    removeStaticLoaders();

    transition(BOOTSTRAP_STATUS.MOUNTED);

    diagnosticLogger('application-mounted');

    finishStartup({
      success: true,

      snapshot: getSnapshot(),
    });
  }

  function handleRecoverableError(expectedGeneration) {
    if (disposed || expectedGeneration !== generation) {
      return;
    }

    recoverableErrorCount += 1;

    diagnosticLogger(
      'recoverable-render-error',

      new BootstrapError(BOOTSTRAP_ERROR_CODES.RECOVERABLE_RENDER_ERROR),
    );

    publish();
  }

  function scheduleFatalRenderError(
    error,

    expectedGeneration,
  ) {
    // React root callbacks may execute during rendering.
    // Defer unmounting until React exits that execution.
    Promise.resolve().then(() => {
      fail(
        new BootstrapError(BOOTSTRAP_ERROR_CODES.APPLICATION_RENDER_FAILED, {
          cause: error,
        }),

        expectedGeneration,
      );
    });
  }

  async function performStartup(
    expectedGeneration,

    applicationProps,
  ) {
    try {
      transition(BOOTSTRAP_STATUS.VALIDATING);

      compatibility = assertBrowserCompatibility(environment);

      rootElement = resolveRootElement({
        documentRef: environment.document,

        rootElementId: settings.rootElementId,
      });

      if (rootRegistry.has(rootElement)) {
        throw new BootstrapError(BOOTSTRAP_ERROR_CODES.ROOT_ALREADY_MANAGED);
      }

      removeBootstrapFailureView(environment.document);

      diagnosticLogger('environment-validated');

      transition(BOOTSTRAP_STATUS.LOADING);

      const Application = await applicationLoader();

      if (disposed || expectedGeneration !== generation) {
        return;
      }

      if (!isValidApplicationComponent(Application)) {
        throw new BootstrapError(BOOTSTRAP_ERROR_CODES.INVALID_APPLICATION_COMPONENT);
      }

      diagnosticLogger('application-loaded');

      // Recheck ownership after asynchronous module loading.
      validateRootElement(rootElement, environment.document);

      if (rootRegistry.has(rootElement)) {
        throw new BootstrapError(BOOTSTRAP_ERROR_CODES.ROOT_ALREADY_MANAGED);
      }

      try {
        root = rootFactory(rootElement, {
          onUncaughtError(error) {
            scheduleFatalRenderError(error, expectedGeneration);
          },

          onRecoverableError() {
            handleRecoverableError(expectedGeneration);
          },

          // Errors caught by existing application boundaries
          // remain owned by those boundaries.
          // Do not register duplicate onCaughtError reporting.
        });
      } catch (error) {
        throw new BootstrapError(BOOTSTRAP_ERROR_CODES.ROOT_CREATION_FAILED, {
          cause: error,
        });
      }

      rootRegistry.set(rootElement, {
        root,

        generation: expectedGeneration,
      });

      diagnosticLogger('root-created');

      transition(BOOTSTRAP_STATUS.MOUNTING);

      const onCommit = () => {
        handleCommit(expectedGeneration);
      };

      try {
        root.render(
          createApplicationElement({
            Application,

            applicationProps,

            onCommit,

            strictMode: settings.strictModeEnabled,
          }),
        );
      } catch (error) {
        throw new BootstrapError(BOOTSTRAP_ERROR_CODES.APPLICATION_RENDER_FAILED, {
          cause: error,
        });
      }
    } catch (error) {
      fail(
        error,

        expectedGeneration,
      );
    }
  }

  function start(applicationProps = {}) {
    if (disposed) {
      return Promise.resolve({
        success: false,

        error: getBootstrapErrorDetails(new BootstrapError(BOOTSTRAP_ERROR_CODES.DISPOSED)),

        snapshot: getSnapshot(),
      });
    }

    if (startPromise) {
      return startPromise;
    }

    generation += 1;

    const expectedGeneration = generation;

    startedAt = clock();

    lastError = null;

    startPromise = new Promise((resolve) => {
      settleStartup = resolve;
    });

    const currentPromise = startPromise;

    const timeoutMs =
      Number.isFinite(settings.startupTimeoutMs) && settings.startupTimeoutMs > 0
        ? settings.startupTimeoutMs
        : BOOTSTRAP_CONFIG.startupTimeoutMs;

    startupTimer = timers.setTimeout(() => {
      fail(
        new BootstrapError(BOOTSTRAP_ERROR_CODES.STARTUP_TIMEOUT),

        expectedGeneration,
      );
    }, timeoutMs);

    diagnosticLogger('bootstrap-started');

    void performStartup(
      expectedGeneration,

      applicationProps,
    );

    return currentPromise;
  }

  function dispose() {
    if (disposed) {
      return false;
    }

    disposed = true;

    generation += 1;

    clearStartupTimer();

    transition(BOOTSTRAP_STATUS.DISPOSING);

    try {
      releaseRoot();
    } finally {
      rootElement = null;

      removeBootstrapFailureView(environment.document);

      transition(BOOTSTRAP_STATUS.DISPOSED);

      finishStartup({
        success: false,

        error: getBootstrapErrorDetails(new BootstrapError(BOOTSTRAP_ERROR_CODES.DISPOSED)),

        snapshot: getSnapshot(),
      });

      subscribers.clear();

      diagnosticLogger('bootstrap-disposed');
    }

    return true;
  }

  function subscribe(listener) {
    if (typeof listener !== 'function' || disposed) {
      return () => {};
    }

    subscribers.add(listener);

    return () => {
      subscribers.delete(listener);
    };
  }

  return {
    start,

    dispose,

    subscribe,

    getSnapshot,

    getStatus() {
      return status;
    },

    isMounted() {
      return status === BOOTSTRAP_STATUS.MOUNTED;
    },

    isDisposed() {
      return disposed;
    },
  };
}

/* =========================================================
 * Default application bootstrap controller
 *
 * Created lazily to prevent startup side effects
 * when this module is imported by automated tests.
 * ======================================================= */

let defaultBootstrapController = null;

export function getDefaultBootstrapController() {
  if (!defaultBootstrapController || defaultBootstrapController.isDisposed()) {
    defaultBootstrapController = createBootstrapController();
  }

  return defaultBootstrapController;
}

/* =========================================================
 * Public application bootstrap
 * ======================================================= */

export function bootstrapApplication(applicationProps = {}) {
  return getDefaultBootstrapController().start(applicationProps);
}

/* =========================================================
 * Public application disposal
 * ======================================================= */

export function disposeApplicationBootstrap() {
  if (!defaultBootstrapController) {
    return false;
  }

  const controller = defaultBootstrapController;

  defaultBootstrapController = null;

  return controller.dispose();
}

/* =========================================================
 * Bootstrap diagnostics
 *
 * No user data, credentials, raw error stacks,
 * URL parameters or project geometry are included.
 * ======================================================= */

export function getBootstrapDiagnostics() {
  return (
    defaultBootstrapController?.getSnapshot() ?? {
      version: BOOTSTRAP_VERSION,

      status: BOOTSTRAP_STATUS.IDLE,

      mounted: false,

      reactRootCreated: false,

      nativeCadVerified: false,
    }
  );
}

/* =========================================================
 * Isolated React root test factory
 *
 * Does not create a real React root.
 * Tests must explicitly trigger a commit.
 * ======================================================= */

export function createTestReactRootFactory({
  failCreation = false,

  failRender = false,
} = {}) {
  const roots = [];

  function factory(
    container,

    options = {},
  ) {
    if (failCreation) {
      throw new Error('Injected React root creation failure.');
    }

    let renderedElement = null;

    let unmounted = false;

    let renderCount = 0;

    let unmountCount = 0;

    const testRoot = {
      render(element) {
        if (unmounted || failRender) {
          throw new Error('Injected React rendering failure.');
        }

        renderedElement = element;

        renderCount += 1;
      },

      unmount() {
        unmounted = true;

        unmountCount += 1;
      },

      commit() {
        if (!renderedElement || unmounted) {
          return false;
        }

        const observer =
          renderedElement.type === StrictMode ? renderedElement.props.children : renderedElement;

        observer.props.onCommit?.();

        return true;
      },

      emitRecoverableError() {
        options.onRecoverableError?.(new Error('Injected recoverable error.'));
      },

      emitFatalError() {
        options.onUncaughtError?.(new Error('Injected fatal render error.'));
      },

      getSnapshot() {
        return {
          container,

          renderedElement,

          unmounted,

          renderCount,

          unmountCount,
        };
      },
    };

    roots.push(testRoot);

    return testRoot;
  }

  return {
    factory,

    getRoots() {
      return [...roots];
    },

    getLatestRoot() {
      return roots.at(-1) ?? null;
    },

    getRootCount() {
      return roots.length;
    },
  };
}

/* =========================================================
 * Isolated bootstrap test environment
 *
 * Requires a test DOM such as jsdom.
 * Uses a separate root registry and injected component.
 * ======================================================= */

export function createTestBootstrapController({
  environment = getBrowserEnvironment(),

  applicationLoader,

  rootFactoryOptions = {},

  config = {},

  timers,

  clock,
} = {}) {
  const testRoots = createTestReactRootFactory(rootFactoryOptions);

  const failures = [];

  const diagnosticEvents = [];

  const registry = new WeakMap();

  const controller = createBootstrapController({
    environment,

    config: {
      ...config,

      strictModeEnabled: config.strictModeEnabled ?? true,
    },

    rootFactory: testRoots.factory,

    applicationLoader:
      applicationLoader ??
      (async () => {
        function TestApplication() {
          return <div data-testid="bootstrap-test-app">JewelCAD Bootstrap Test</div>;
        }

        return TestApplication;
      }),

    rootRegistry: registry,

    failureRenderer({ error }) {
      failures.push(getBootstrapErrorDetails(error));
    },

    diagnosticLogger(
      event,

      error,
    ) {
      diagnosticEvents.push({
        event,

        error: error ? getBootstrapErrorDetails(error) : null,
      });
    },

    ...(timers ? { timers } : {}),

    ...(clock ? { clock } : {}),
  });

  return {
    controller,

    testRoots,

    registry,

    getFailures() {
      return failures.map((failure) => ({ ...failure }));
    },

    getDiagnosticEvents() {
      return diagnosticEvents.map((event) => ({
        ...event,

        error: event.error ? { ...event.error } : null,
      }));
    },

    dispose() {
      controller.dispose();
    },
  };
}

/* =========================================================
 * Bootstrap error fixtures
 * ======================================================= */

export const BOOTSTRAP_ERROR_TEST_FIXTURES = Object.freeze([
  Object.freeze({
    code: BOOTSTRAP_ERROR_CODES.ROOT_NOT_FOUND,

    expectedMessage: PUBLIC_ERROR_MESSAGES.ROOT_NOT_FOUND,
  }),

  Object.freeze({
    code: BOOTSTRAP_ERROR_CODES.UNSUPPORTED_BROWSER,

    expectedMessage: PUBLIC_ERROR_MESSAGES.UNSUPPORTED_BROWSER,
  }),

  Object.freeze({
    code: BOOTSTRAP_ERROR_CODES.APPLICATION_LOAD_FAILED,

    expectedMessage: PUBLIC_ERROR_MESSAGES.APPLICATION_LOAD_FAILED,
  }),

  Object.freeze({
    code: BOOTSTRAP_ERROR_CODES.STARTUP_TIMEOUT,

    expectedMessage: PUBLIC_ERROR_MESSAGES.STARTUP_TIMEOUT,
  }),
]);

/* =========================================================
 * Isolated bootstrap self-checks
 *
 * Explicitly executed by the test suite.
 * No browser or native CAD success is simulated.
 * ======================================================= */

export function runBootstrapSelfChecks() {
  const results = [];

  function record(
    name,

    passed,
  ) {
    results.push({
      name,

      passed: passed === true,
    });
  }

  record(
    'Bootstrap version is defined',

    typeof BOOTSTRAP_VERSION === 'string' && BOOTSTRAP_VERSION.length > 0,
  );

  record(
    'StrictMode is enabled by default',

    BOOTSTRAP_CONFIG.strictModeEnabled === true,
  );

  record(
    'Bootstrap does not create additional providers',

    BOOTSTRAP_CONFIG.createAdditionalProviders === false,
  );

  record(
    'Bootstrap does not create an additional router',

    BOOTSTRAP_CONFIG.createAdditionalRouter === false,
  );

  record(
    'CAD kernel is not initialized during bootstrap',

    BOOTSTRAP_CONFIG.initializeCadKernel === false,
  );

  record(
    'Known bootstrap errors use public messages',

    BOOTSTRAP_ERROR_TEST_FIXTURES.every((fixture) => {
      const error = new BootstrapError(fixture.code);

      return error.message === fixture.expectedMessage;
    }),
  );

  const unknownError = new BootstrapError('INVALID_PRIVATE_ERROR_CODE');

  record(
    'Unknown error codes are normalized',

    unknownError.code === BOOTSTRAP_ERROR_CODES.UNKNOWN,
  );

  const sensitiveError = normalizeBootstrapError(
    new Error('password=private-password token=private-token'),
  );

  const serializedError = JSON.stringify(getBootstrapErrorDetails(sensitiveError));

  record(
    'Public error details exclude private exception messages',

    !serializedError.includes('private-password') && !serializedError.includes('private-token'),
  );

  const unsupportedEnvironment = inspectBrowserCompatibility({});

  record(
    'Missing browser capabilities are detected',

    unsupportedEnvironment.supported === false && unsupportedEnvironment.missingRequired.length > 0,
  );

  record(
    'Browser checks do not claim native CAD verification',

    unsupportedEnvironment.nativeCadVerified === false &&
      unsupportedEnvironment.webgl2Verified === false,
  );

  const sanitizedMessage = sanitizeDiagnosticMessage('token=private-token');

  record(
    'Recognized diagnostic credentials are redacted',

    !sanitizedMessage.includes('private-token'),
  );

  const passed = results.filter((result) => result.passed).length;

  return {
    success: passed === results.length,

    total: results.length,

    passed,

    failed: results.length - passed,

    results,

    browserIntegrationVerified: false,

    nativeCadVerified: false,
  };
}

/* =========================================================
 * Public bootstrap service
 * ======================================================= */

export const bootstrapService = Object.freeze({
  version: BOOTSTRAP_VERSION,

  config: BOOTSTRAP_CONFIG,

  status: BOOTSTRAP_STATUS,

  errorCodes: BOOTSTRAP_ERROR_CODES,

  start: bootstrapApplication,

  dispose: disposeApplicationBootstrap,

  getDiagnostics: getBootstrapDiagnostics,

  createController: createBootstrapController,

  getBrowserEnvironment,

  inspectBrowserCompatibility,

  assertBrowserCompatibility,

  resolveRootElement,

  validateRootElement,

  normalizeError: normalizeBootstrapError,

  getErrorDetails: getBootstrapErrorDetails,

  findStaticLoaders: findStaticBootstrapLoaders,

  removeStaticLoaders: removeStaticBootstrapLoaders,

  createTestController: createTestBootstrapController,

  runSelfChecks: runBootstrapSelfChecks,
});

/* =========================================================
 * Vite Hot Module Replacement
 *
 * Entry-point changes dispose the existing React root.
 * AppProviders remains responsible for its own runtime
 * reference counting and service cleanup.
 *
 * Component-level Fast Refresh remains managed by Vite.
 * ======================================================= */

if (import.meta.hot) {
  import.meta.hot.dispose((data) => {
    data.managedRoots = managedRoots;

    try {
      disposeApplicationBootstrap();
    } finally {
      logBootstrapDiagnostic('hmr-disposed');
    }
  });
}

/* =========================================================
 * Application entry point
 *
 * Vite loads this module through index.html.
 *
 * The application is not automatically started when
 * imported in Vitest's test environment.
 * ======================================================= */

if (
  BOOTSTRAP_CONFIG.autoStart &&
  typeof window !== 'undefined' &&
  typeof document !== 'undefined'
) {
  void bootstrapApplication().catch((error) => {
    const normalized = normalizeBootstrapError(error);

    logBootstrapDiagnostic(
      'bootstrap-failed',

      normalized,
    );

    renderBootstrapFailure({
      error: normalized,
    });
  });
}

export default bootstrapService;
