// web/src/test/setup.js

import { beforeAll, beforeEach, afterEach, afterAll, vi } from 'vitest';

import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';

import { QueryClient } from '@tanstack/react-query';

import { configureStore } from '@reduxjs/toolkit';

import {
  IDBFactory,
  IDBKeyRange,
  IDBDatabase,
  IDBObjectStore,
  IDBIndex,
  IDBCursor,
  IDBCursorWithValue,
  IDBRequest,
  IDBOpenDBRequest,
  IDBTransaction,
  IDBVersionChangeEvent,
} from 'fake-indexeddb';

import { setupServer } from 'msw/node';

/**
 * JewelCAD Studio
 * Phase 1 — Step 1.8.2
 *
 * Centralized unit and integration test setup.
 *
 * Implementation decisions:
 * - Each test receives an independent IndexedDB factory.
 * - Network requests without MSW handlers are rejected.
 * - Geometry workers use explicitly supplied test responses.
 * - WebGL contexts are unavailable unless explicitly mocked.
 * - Redux, Zustand and QueryClient instances are isolated.
 * - Application runtime instances require explicit registration.
 * - Production singleton modules are not imported automatically.
 *
 * Verification limitations:
 * - Existing store and runtime factory signatures require
 *   verification against the local project.
 * - Native WebGL, WASM, browser workers and manufacturing
 *   capabilities are not verified by these mocks.
 * - This source has not been executed against the local project.
 * - Vitest remains responsible for detecting unhandled
 *   exceptions and rejected promises.
 */

/* =========================================================
 * Test configuration
 * ======================================================= */

export const TEST_SETUP_VERSION = '1.0.0';

export const TEST_CONFIG = Object.freeze({
  applicationName: 'JewelCAD Studio',

  baseURL: 'http://localhost:5173/',

  apiBaseURL: 'http://localhost:5000/api/v1',

  timezone: 'UTC',

  locale: 'en-IN',

  viewport: Object.freeze({
    width: 1440,
    height: 900,
    devicePixelRatio: 1,
  }),

  media: Object.freeze({
    darkMode: false,
    reducedMotion: false,
    highContrast: false,
    forcedColors: false,
    hover: true,
    pointer: 'fine',
  }),

  query: Object.freeze({
    retry: false,
    staleTime: 0,
    gcTime: Infinity,
  }),

  nativeCadVerified: false,

  webgl2Verified: false,

  manufacturingCertified: false,
});

export const IS_BROWSER_TEST = typeof window !== 'undefined' && typeof document !== 'undefined';

/* =========================================================
 * Test resource registries
 * ======================================================= */

const registeredQueryClients = new Set();

const registeredReduxStores = new Map();

const registeredZustandStores = new Map();

const registeredRuntimes = new Map();

const registeredWorkers = new Set();

const registeredDisposers = new Set();

const registeredIndexedDBConnections = new Set();

const registeredMediaQueries = new Set();

const registeredResizeObservers = new Set();

const registeredIntersectionObservers = new Set();

const registeredAnimationFrames = new Map();

const propertyRestorers = [];

let animationFrameSequence = 0;

let currentIndexedDB = null;

let networkViolations = [];

/* =========================================================
 * General test utilities
 * ======================================================= */

function assertFunction(value, name) {
  if (typeof value !== 'function') {
    throw new TypeError(`${name} must be a function.`);
  }

  return value;
}

function assertObject(value, name) {
  if (!value || typeof value !== 'object') {
    throw new TypeError(`${name} must be an object.`);
  }

  return value;
}

export function cloneTestValue(value) {
  if (typeof structuredClone !== 'function') {
    throw new Error('The test environment requires structuredClone.');
  }

  return structuredClone(value);
}

export function createDeferred() {
  let resolve;
  let reject;

  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });

  return {
    promise,
    resolve,
    reject,
  };
}

export async function flushMicrotasks(iterations = 3) {
  for (let index = 0; index < iterations; index += 1) {
    await Promise.resolve();
  }
}

/* =========================================================
 * Safe property replacement
 * ======================================================= */

function replaceProperty(target, key, value) {
  if (!target) {
    return;
  }

  const descriptor = Object.getOwnPropertyDescriptor(target, key);

  Object.defineProperty(target, key, {
    configurable: true,
    writable: true,
    enumerable: descriptor?.enumerable ?? true,
    value,
  });

  propertyRestorers.push(() => {
    if (descriptor) {
      Object.defineProperty(target, key, descriptor);
    } else {
      Reflect.deleteProperty(target, key);
    }
  });
}

function installGlobal(name, value) {
  replaceProperty(globalThis, name, value);

  if (IS_BROWSER_TEST && window !== globalThis && window[name] !== value) {
    replaceProperty(window, name, value);
  }
}

function restoreProperties() {
  const errors = [];

  while (propertyRestorers.length > 0) {
    const restore = propertyRestorers.pop();

    try {
      restore();
    } catch (error) {
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    throw new AggregateError(errors, 'Test property restoration failed.');
  }
}

/* =========================================================
 * Deterministic viewport state
 * ======================================================= */

let viewportState = {
  ...TEST_CONFIG.viewport,
};

let mediaState = {
  ...TEST_CONFIG.media,
};

export function getTestViewport() {
  return {
    ...viewportState,
  };
}

export function getTestMediaPreferences() {
  return {
    ...mediaState,
  };
}

function validateViewportDimension(value, name) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be positive.`);
  }
}

export function setTestViewport({
  width = viewportState.width,
  height = viewportState.height,
  devicePixelRatio = viewportState.devicePixelRatio,
} = {}) {
  validateViewportDimension(width, 'Viewport width');
  validateViewportDimension(height, 'Viewport height');
  validateViewportDimension(devicePixelRatio, 'Device pixel ratio');

  viewportState = {
    width,
    height,
    devicePixelRatio,
  };

  if (IS_BROWSER_TEST) {
    window.innerWidth = width;
    window.innerHeight = height;
    window.devicePixelRatio = devicePixelRatio;

    refreshMediaQueries();

    window.dispatchEvent(new Event('resize'));
  }

  return getTestViewport();
}

export function setTestMediaPreferences(preferences = {}) {
  const nextState = {
    ...mediaState,
    ...preferences,
  };

  for (const key of ['darkMode', 'reducedMotion', 'highContrast', 'forcedColors', 'hover']) {
    if (typeof nextState[key] !== 'boolean') {
      throw new TypeError(`${key} must be boolean.`);
    }
  }

  if (!['fine', 'coarse', 'none'].includes(nextState.pointer)) {
    throw new TypeError('Invalid pointer preference.');
  }

  mediaState = nextState;

  refreshMediaQueries();

  return getTestMediaPreferences();
}

/* =========================================================
 * Media query evaluation
 *
 * Supports the viewport and accessibility queries used
 * by Material UI and the JewelCAD theme.
 *
 * Unsupported queries return false.
 * ======================================================= */

function evaluateMediaCondition(condition) {
  const normalized = condition.trim().toLowerCase();

  const dimension = normalized.match(/^\((min|max)-(width|height):\s*(\d+(?:\.\d+)?)px\)$/);

  if (dimension) {
    const [, comparison, axis, rawValue] = dimension;

    const actual = viewportState[axis];
    const expected = Number(rawValue);

    return comparison === 'min' ? actual >= expected : actual <= expected;
  }

  switch (normalized) {
    case 'all':
    case 'screen':
      return true;

    case '(prefers-color-scheme: dark)':
      return mediaState.darkMode;

    case '(prefers-color-scheme: light)':
      return !mediaState.darkMode;

    case '(prefers-reduced-motion: reduce)':
      return mediaState.reducedMotion;

    case '(prefers-reduced-motion: no-preference)':
      return !mediaState.reducedMotion;

    case '(prefers-contrast: more)':
      return mediaState.highContrast;

    case '(prefers-contrast: no-preference)':
      return !mediaState.highContrast;

    case '(forced-colors: active)':
      return mediaState.forcedColors;

    case '(forced-colors: none)':
      return !mediaState.forcedColors;

    case '(hover: hover)':
      return mediaState.hover;

    case '(hover: none)':
      return !mediaState.hover;

    case '(pointer: fine)':
      return mediaState.pointer === 'fine';

    case '(pointer: coarse)':
      return mediaState.pointer === 'coarse';

    case '(pointer: none)':
      return mediaState.pointer === 'none';

    case '(orientation: landscape)':
      return viewportState.width > viewportState.height;

    case '(orientation: portrait)':
      return viewportState.height >= viewportState.width;

    default:
      return false;
  }
}

export function evaluateMediaQuery(query) {
  return String(query)
    .toLowerCase()
    .split(',')
    .some((group) => {
      const conditions = group
        .trim()
        .replace(/^only\s+/, '')
        .split(/\s+and\s+/);

      return conditions.every(evaluateMediaCondition);
    });
}

/* =========================================================
 * matchMedia mock
 * ======================================================= */

export class TestMediaQueryList extends EventTarget {
  constructor(query) {
    super();

    this.media = String(query);
    this.matches = evaluateMediaQuery(query);
    this.onchange = null;

    registeredMediaQueries.add(this);
  }

  addListener(listener) {
    this.addEventListener('change', listener);
  }

  removeListener(listener) {
    this.removeEventListener('change', listener);
  }

  refresh() {
    const matches = evaluateMediaQuery(this.media);

    if (matches === this.matches) {
      return;
    }

    this.matches = matches;

    const event = new Event('change');

    Object.defineProperties(event, {
      matches: {
        value: matches,
      },

      media: {
        value: this.media,
      },
    });

    this.dispatchEvent(event);

    if (typeof this.onchange === 'function') {
      this.onchange(event);
    }
  }
}

export function refreshMediaQueries() {
  for (const mediaQuery of registeredMediaQueries) {
    mediaQuery.refresh();
  }
}

export function createMatchMediaMock() {
  return vi.fn((query) => new TestMediaQueryList(query));
}

/* =========================================================
 * DOM rectangle fixtures
 * ======================================================= */

export function createTestDOMRect({ x = 0, y = 0, width = 0, height = 0 } = {}) {
  return {
    x,
    y,
    width,
    height,

    top: y,
    left: x,
    right: x + width,
    bottom: y + height,

    toJSON() {
      return {
        x,
        y,
        width,
        height,
        top: y,
        left: x,
        right: x + width,
        bottom: y + height,
      };
    },
  };
}

export function mockElementDimensions(element, dimensions) {
  assertObject(element, 'Element');

  const rectangle = createTestDOMRect(dimensions);

  const spy = vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(rectangle);

  replaceProperty(element, 'clientWidth', rectangle.width);
  replaceProperty(element, 'clientHeight', rectangle.height);

  replaceProperty(element, 'offsetWidth', rectangle.width);
  replaceProperty(element, 'offsetHeight', rectangle.height);

  return spy;
}

/* =========================================================
 * ResizeObserver mock
 *
 * Observations are emitted explicitly by tests.
 * ======================================================= */

export class TestResizeObserver {
  constructor(callback) {
    this.callback = assertFunction(callback, 'ResizeObserver callback');

    this.targets = new Set();

    registeredResizeObservers.add(this);
  }

  observe(target) {
    this.targets.add(target);
  }

  unobserve(target) {
    this.targets.delete(target);
  }

  disconnect() {
    this.targets.clear();

    registeredResizeObservers.delete(this);
  }

  emit(target, dimensions = {}) {
    if (!this.targets.has(target)) {
      return false;
    }

    const rectangle = createTestDOMRect(dimensions);

    const size = {
      inlineSize: rectangle.width,
      blockSize: rectangle.height,
    };

    this.callback(
      [
        {
          target,
          contentRect: rectangle,
          contentBoxSize: [size],
          borderBoxSize: [size],
          devicePixelContentBoxSize: [size],
        },
      ],
      this,
    );

    return true;
  }
}

export function emitTestResize(target, dimensions) {
  let emitted = 0;

  for (const observer of registeredResizeObservers) {
    if (observer.emit(target, dimensions)) {
      emitted += 1;
    }
  }

  return emitted;
}

/* =========================================================
 * IntersectionObserver mock
 * ======================================================= */

export class TestIntersectionObserver {
  constructor(callback, options = {}) {
    this.callback = assertFunction(callback, 'IntersectionObserver callback');

    this.root = options.root ?? null;

    this.rootMargin = options.rootMargin ?? '0px';

    this.thresholds = Array.isArray(options.threshold)
      ? [...options.threshold].sort((first, second) => first - second)
      : [options.threshold ?? 0];

    this.targets = new Set();

    registeredIntersectionObservers.add(this);
  }

  observe(target) {
    this.targets.add(target);
  }

  unobserve(target) {
    this.targets.delete(target);
  }

  disconnect() {
    this.targets.clear();

    registeredIntersectionObservers.delete(this);
  }

  takeRecords() {
    return [];
  }

  emit(target, options = {}) {
    if (!this.targets.has(target)) {
      return false;
    }

    const {
      isIntersecting = true,
      intersectionRatio = isIntersecting ? 1 : 0,
      boundingClientRect = createTestDOMRect(),
      rootBounds = null,
      intersectionRect = createTestDOMRect(),
    } = options;

    if (!Number.isFinite(intersectionRatio) || intersectionRatio < 0 || intersectionRatio > 1) {
      throw new RangeError('Invalid intersection ratio.');
    }

    this.callback(
      [
        {
          target,
          isIntersecting,
          intersectionRatio,
          boundingClientRect,
          rootBounds,
          intersectionRect,
          time: performance.now(),
        },
      ],
      this,
    );

    return true;
  }
}

export function emitTestIntersection(target, options) {
  let emitted = 0;

  for (const observer of registeredIntersectionObservers) {
    if (observer.emit(target, options)) {
      emitted += 1;
    }
  }

  return emitted;
}

/* =========================================================
 * Deterministic animation frame controller
 *
 * No continuous animation loop is started automatically.
 * Tests explicitly advance frames when necessary.
 * ======================================================= */

export function requestTestAnimationFrame(callback) {
  assertFunction(callback, 'Animation frame callback');

  animationFrameSequence += 1;

  registeredAnimationFrames.set(animationFrameSequence, callback);

  return animationFrameSequence;
}

export function cancelTestAnimationFrame(frameId) {
  registeredAnimationFrames.delete(frameId);
}

export function advanceTestAnimationFrame(timestamp = performance.now()) {
  const pendingFrames = [...registeredAnimationFrames.keys()];

  let executed = 0;

  for (const frameId of pendingFrames) {
    const callback = registeredAnimationFrames.get(frameId);

    if (!callback) {
      continue;
    }

    registeredAnimationFrames.delete(frameId);

    callback(timestamp);

    executed += 1;
  }

  return executed;
}

export function getPendingAnimationFrameCount() {
  return registeredAnimationFrames.size;
}

export function clearTestAnimationFrames() {
  registeredAnimationFrames.clear();

  animationFrameSequence = 0;
}

/* =========================================================
 * Isolated browser storage
 * ======================================================= */

export class TestStorage {
  #values = new Map();

  get length() {
    return this.#values.size;
  }

  key(index) {
    return [...this.#values.keys()][index] ?? null;
  }

  getItem(key) {
    return this.#values.get(String(key)) ?? null;
  }

  setItem(key, value) {
    this.#values.set(String(key), String(value));
  }

  removeItem(key) {
    this.#values.delete(String(key));
  }

  clear() {
    this.#values.clear();
  }
}

export function createTestStorage(initialValues = {}) {
  const storage = new TestStorage();

  for (const [key, value] of Object.entries(initialValues)) {
    storage.setItem(key, value);
  }

  return storage;
}

export function installTestStorage() {
  const localStorage = createTestStorage();

  const sessionStorage = createTestStorage();

  installGlobal('localStorage', localStorage);

  installGlobal('sessionStorage', sessionStorage);

  return {
    localStorage,
    sessionStorage,
  };
}

/* =========================================================
 * Fake IndexedDB
 *
 * Every test receives an independent database factory.
 * No real browser database is opened or modified.
 * ======================================================= */

export function installTestIndexedDB() {
  currentIndexedDB = new IDBFactory();

  const constructors = {
    IDBFactory,
    IDBKeyRange,
    IDBDatabase,
    IDBObjectStore,
    IDBIndex,
    IDBCursor,
    IDBCursorWithValue,
    IDBRequest,
    IDBOpenDBRequest,
    IDBTransaction,
    IDBVersionChangeEvent,
  };

  for (const [name, constructor] of Object.entries(constructors)) {
    installGlobal(name, constructor);
  }

  installGlobal('indexedDB', currentIndexedDB);

  return currentIndexedDB;
}

export function getTestIndexedDB() {
  if (!currentIndexedDB) {
    throw new Error('Test IndexedDB has not been installed.');
  }

  return currentIndexedDB;
}

export function registerTestIndexedDBConnection(database) {
  assertObject(database, 'IndexedDB connection');

  assertFunction(database.close, 'IndexedDB close');

  registeredIndexedDBConnections.add(database);

  return database;
}

export function openTestIndexedDB(name, version = 1, onUpgrade) {
  return new Promise((resolve, reject) => {
    const request = getTestIndexedDB().open(name, version);

    request.onupgradeneeded = (event) => {
      try {
        onUpgrade?.(request.result, request.transaction, event);
      } catch (error) {
        request.transaction?.abort();

        reject(error);
      }
    };

    request.onsuccess = () => {
      resolve(registerTestIndexedDBConnection(request.result));
    };

    request.onerror = () => {
      reject(request.error ?? new Error('Unable to open test database.'));
    };

    request.onblocked = () => {
      reject(new Error('Test database connection is blocked.'));
    };
  });
}

function closeTestIndexedDBConnections() {
  const errors = [];

  for (const database of registeredIndexedDBConnections) {
    try {
      database.close();
    } catch (error) {
      errors.push(error);
    }
  }

  registeredIndexedDBConnections.clear();

  currentIndexedDB = null;

  if (errors.length > 0) {
    throw new AggregateError(errors, 'IndexedDB cleanup failed.');
  }
}

/* =========================================================
 * Geometry worker mock
 *
 * No automatic initialization or successful native
 * geometry response is generated.
 *
 * Tests must explicitly provide protocol responses.
 * ======================================================= */

function createWorkerEvent(type, properties = {}) {
  const event = new Event(type);

  for (const [key, value] of Object.entries(properties)) {
    Object.defineProperty(event, key, {
      configurable: true,
      enumerable: true,
      value,
    });
  }

  return event;
}

export class TestGeometryWorker extends EventTarget {
  constructor(url, options = {}) {
    super();

    this.url = String(url);

    this.options = {
      ...options,
    };

    this.onmessage = null;
    this.onmessageerror = null;
    this.onerror = null;

    this.terminated = false;

    this.messages = [];

    registeredWorkers.add(this);
  }

  postMessage(message, transferOrOptions = []) {
    if (this.terminated) {
      return;
    }

    const transferables = Array.isArray(transferOrOptions)
      ? transferOrOptions
      : (transferOrOptions.transfer ?? []);

    // structuredClone reproduces ArrayBuffer transfer ownership.
    // It does not execute any native CAD operation.
    const clonedMessage = structuredClone(message, {
      transfer: transferables,
    });

    this.messages.push({
      message: clonedMessage,
      transferCount: transferables.length,
    });
  }

  emitMessage(data) {
    if (this.terminated) {
      return false;
    }

    const event = createWorkerEvent('message', {
      data: cloneTestValue(data),
    });

    this.dispatchEvent(event);

    this.onmessage?.(event);

    return true;
  }

  emitError({ message = 'Injected geometry worker failure.' } = {}) {
    if (this.terminated) {
      return false;
    }

    const event = createWorkerEvent('error', {
      message,
      error: new Error(message),
      filename: '',
      lineno: 0,
      colno: 0,
    });

    this.dispatchEvent(event);

    this.onerror?.(event);

    return true;
  }

  emitMessageError(data = null) {
    if (this.terminated) {
      return false;
    }

    const event = createWorkerEvent('messageerror', {
      data,
    });

    this.dispatchEvent(event);

    this.onmessageerror?.(event);

    return true;
  }

  getPostedMessages() {
    return cloneTestValue(this.messages);
  }

  getLastMessage() {
    const message = this.messages.at(-1);

    return message ? cloneTestValue(message) : null;
  }

  clearMessages() {
    this.messages.length = 0;
  }

  terminate() {
    if (this.terminated) {
      return;
    }

    this.terminated = true;

    this.onmessage = null;
    this.onmessageerror = null;
    this.onerror = null;

    registeredWorkers.delete(this);
  }
}

export function createTestGeometryWorkerFactory() {
  const workers = [];

  const factory = vi.fn((url = 'test://geometry.worker.js', options = { type: 'module' }) => {
    const worker = new TestGeometryWorker(url, options);

    workers.push(worker);

    return worker;
  });

  return {
    factory,

    getWorkers() {
      return [...workers];
    },

    getLatestWorker() {
      return workers.at(-1) ?? null;
    },

    getWorkerCount() {
      return workers.length;
    },

    terminateAll() {
      for (const worker of workers) {
        worker.terminate();
      }
    },
  };
}

export function installTestWorkerMock() {
  installGlobal('Worker', TestGeometryWorker);
}

export function getActiveTestWorkers() {
  return [...registeredWorkers];
}

export function createUnavailableKernelCapabilities() {
  return {
    transportReady: false,

    nativeReady: false,

    engine: 'opencascade',

    engineVersion: 'unselected',

    nativeKernel: {
      initialized: false,
      verified: false,
    },

    capabilities: {
      supportedCommands: [],

      nativeGeometry: false,

      exactGeometry: false,

      geometryAuthority: 'brep',

      renderingGeometry: 'triangle-mesh',

      manufacturingCertified: false,

      productionExportVerified: false,
    },
  };
}

/* =========================================================
 * WebGL capability mocks
 *
 * jsdom has no real GPU context.
 *
 * Contexts supplied explicitly by a test are fixtures,
 * never evidence of actual browser GPU capabilities.
 * ======================================================= */

let canvasContextFixtures = new Map();

export function installUnavailableWebGLMock() {
  if (!IS_BROWSER_TEST) {
    return null;
  }

  const canvasPrototype = window.HTMLCanvasElement?.prototype;

  if (!canvasPrototype) {
    return null;
  }

  const originalGetContext = canvasPrototype.getContext;

  const getContextMock = function getContext(type, ...options) {
    if (canvasContextFixtures.has(type)) {
      const fixture = canvasContextFixtures.get(type);

      return typeof fixture === 'function' ? fixture(this, ...options) : fixture;
    }

    if (['webgl', 'webgl2', 'experimental-webgl', '2d'].includes(type)) {
      return null;
    }

    return originalGetContext.call(this, type, ...options);
  };

  replaceProperty(canvasPrototype, 'getContext', getContextMock);

  return getContextMock;
}

export function setTestCanvasContext(type, fixture) {
  if (!['2d', 'webgl', 'webgl2', 'experimental-webgl'].includes(type)) {
    throw new TypeError('Unsupported canvas context fixture.');
  }

  canvasContextFixtures.set(type, fixture);
}

export function clearTestCanvasContexts() {
  canvasContextFixtures.clear();
}

export function emitWebGLContextLost(canvas) {
  const event = new Event('webglcontextlost', {
    cancelable: true,
  });

  canvas.dispatchEvent(event);

  return event;
}

export function emitWebGLContextRestored(canvas) {
  const event = new Event('webglcontextrestored');

  canvas.dispatchEvent(event);

  return event;
}

export function getTestGeometryVerificationStatus() {
  return {
    simulatedEnvironment: true,

    realGpuAvailable: false,

    webgl2Verified: false,

    nativeCadVerified: false,

    nativeWasmVerified: false,

    manufacturingCertified: false,
  };
}

/* =========================================================
 * Browser navigation and connectivity
 * ======================================================= */

let onlineState = true;

let visibilityState = 'visible';

export function setTestOnlineStatus(online) {
  onlineState = Boolean(online);

  if (IS_BROWSER_TEST) {
    window.dispatchEvent(new Event(onlineState ? 'online' : 'offline'));
  }

  return onlineState;
}

export function setTestDocumentVisibility(visibility) {
  if (!['visible', 'hidden'].includes(visibility)) {
    throw new TypeError('Invalid document visibility.');
  }

  visibilityState = visibility;

  if (IS_BROWSER_TEST) {
    document.dispatchEvent(new Event('visibilitychange'));
  }
}

function replaceGetter(target, key, getter) {
  const original = Object.getOwnPropertyDescriptor(target, key);

  Object.defineProperty(target, key, {
    configurable: true,
    get: getter,
  });

  propertyRestorers.push(() => {
    if (original) {
      Object.defineProperty(target, key, original);
    } else {
      Reflect.deleteProperty(target, key);
    }
  });
}

/* =========================================================
 * Browser environment installation
 * ======================================================= */

export function installTestBrowserEnvironment() {
  if (!IS_BROWSER_TEST) {
    return false;
  }

  viewportState = {
    ...TEST_CONFIG.viewport,
  };

  mediaState = {
    ...TEST_CONFIG.media,
  };

  onlineState = true;

  visibilityState = 'visible';

  replaceProperty(window, 'innerWidth', viewportState.width);

  replaceProperty(window, 'innerHeight', viewportState.height);

  replaceProperty(window, 'devicePixelRatio', viewportState.devicePixelRatio);

  replaceGetter(window.navigator, 'onLine', () => onlineState);

  replaceGetter(document, 'visibilityState', () => visibilityState);

  replaceGetter(document, 'hidden', () => visibilityState === 'hidden');

  installGlobal('matchMedia', createMatchMediaMock());

  installGlobal('ResizeObserver', TestResizeObserver);

  installGlobal('IntersectionObserver', TestIntersectionObserver);

  installGlobal('requestAnimationFrame', requestTestAnimationFrame);

  installGlobal('cancelAnimationFrame', cancelTestAnimationFrame);

  replaceProperty(window, 'scrollTo', vi.fn());

  replaceProperty(window, 'scrollBy', vi.fn());

  if (window.HTMLElement?.prototype) {
    replaceProperty(window.HTMLElement.prototype, 'scrollIntoView', vi.fn());
  }

  installUnavailableWebGLMock();

  window.history.replaceState(null, '', '/');

  return true;
}

/* =========================================================
 * MSW network isolation
 *
 * No default successful API responses.
 * Each integration test must register its own handlers.
 * ======================================================= */

export const mockServer = setupServer();

export const server = mockServer;

export function useTestRequestHandlers(...handlers) {
  mockServer.use(...handlers);
}

export function resetTestRequestHandlers() {
  mockServer.resetHandlers();
}

export function getNetworkViolations() {
  return networkViolations.map((violation) => ({
    ...violation,
  }));
}

function rejectUnhandledRequest(request) {
  // Do not include raw URLs, query parameters,
  // authorization headers or request bodies.
  const violation = {
    method: request.method,
    code: 'UNHANDLED_TEST_REQUEST',
  };

  networkViolations.push(violation);

  throw new Error(`[JewelCAD Test] Unhandled ${request.method} network request.`);
}

/* =========================================================
 * TanStack Query isolation
 * ======================================================= */

export function registerTestQueryClient(queryClient) {
  assertObject(queryClient, 'QueryClient');

  assertFunction(queryClient.cancelQueries, 'QueryClient.cancelQueries');

  assertFunction(queryClient.clear, 'QueryClient.clear');

  registeredQueryClients.add(queryClient);

  return queryClient;
}

export function createTestQueryClient(options = {}) {
  const queryClient = new QueryClient({
    ...options,

    defaultOptions: {
      ...options.defaultOptions,

      queries: {
        retry: false,

        staleTime: 0,

        gcTime: Infinity,

        refetchOnWindowFocus: false,

        refetchOnReconnect: false,

        refetchOnMount: false,

        networkMode: 'always',

        ...options.defaultOptions?.queries,
      },

      mutations: {
        retry: false,

        gcTime: Infinity,

        networkMode: 'always',

        ...options.defaultOptions?.mutations,
      },
    },
  });

  return registerTestQueryClient(queryClient);
}

async function disposeTestQueryClients() {
  const errors = [];

  for (const queryClient of registeredQueryClients) {
    try {
      await queryClient.cancelQueries();
    } catch (error) {
      errors.push(error);
    } finally {
      try {
        queryClient.clear();
      } catch (error) {
        errors.push(error);
      }
    }
  }

  registeredQueryClients.clear();

  if (errors.length > 0) {
    throw new AggregateError(errors, 'QueryClient cleanup failed.');
  }
}

/* =========================================================
 * Redux isolation
 *
 * Fresh stores are preferred over the application singleton.
 *
 * Stores with listener middleware or runtime services
 * must supply their own disposal callback.
 * ======================================================= */

export function registerTestReduxStore(store, { reset, dispose } = {}) {
  assertObject(store, 'Redux store');

  assertFunction(store.dispatch, 'Redux dispatch');

  assertFunction(store.getState, 'Redux getState');

  if (reset !== undefined) {
    assertFunction(reset, 'Redux reset');
  }

  if (dispose !== undefined) {
    assertFunction(dispose, 'Redux dispose');
  }

  registeredReduxStores.set(store, {
    reset,
    dispose,
  });

  return store;
}

export function createIsolatedReduxStore({
  reducer,
  preloadedState,
  middleware,
  enhancers,
  dispose,
} = {}) {
  if (!reducer) {
    throw new TypeError('A Redux reducer is required.');
  }

  const store = configureStore({
    reducer,

    devTools: false,

    ...(preloadedState !== undefined
      ? {
          preloadedState: cloneTestValue(preloadedState),
        }
      : {}),

    ...(middleware ? { middleware } : {}),

    ...(enhancers ? { enhancers } : {}),
  });

  return registerTestReduxStore(store, {
    dispose,
  });
}

async function disposeTestReduxStores() {
  const errors = [];

  for (const [store, lifecycle] of registeredReduxStores) {
    try {
      await lifecycle.reset?.(store);
    } catch (error) {
      errors.push(error);
    }

    try {
      await lifecycle.dispose?.(store);
    } catch (error) {
      errors.push(error);
    }
  }

  registeredReduxStores.clear();

  if (errors.length > 0) {
    throw new AggregateError(errors, 'Redux store cleanup failed.');
  }
}

/* =========================================================
 * Zustand isolation
 *
 * Preserve action functions by using getInitialState().
 *
 * Do not structuredClone Zustand state containing actions.
 * State updates must remain immutable.
 * ======================================================= */

export function registerTestZustandStore(store, { reset, dispose } = {}) {
  if (!store || typeof store.getState !== 'function' || typeof store.setState !== 'function') {
    throw new TypeError('Invalid Zustand store.');
  }

  if (reset !== undefined) {
    assertFunction(reset, 'Zustand reset');
  }

  if (dispose !== undefined) {
    assertFunction(dispose, 'Zustand dispose');
  }

  const initialState =
    typeof store.getInitialState === 'function' ? store.getInitialState() : store.getState();

  registeredZustandStores.set(store, {
    initialState,
    reset,
    dispose,
  });

  return store;
}

export function createIsolatedZustandStore(storeFactory, ...args) {
  assertFunction(storeFactory, 'Zustand store factory');

  const store = storeFactory(...args);

  return registerTestZustandStore(store);
}

async function resetTestZustandStores() {
  const errors = [];

  for (const [store, lifecycle] of registeredZustandStores) {
    try {
      if (lifecycle.reset) {
        await lifecycle.reset(store);
      } else {
        store.setState(lifecycle.initialState, true);
      }
    } catch (error) {
      errors.push(error);
    }

    try {
      await lifecycle.dispose?.(store);
    } catch (error) {
      errors.push(error);
    }
  }

  registeredZustandStores.clear();

  if (errors.length > 0) {
    throw new AggregateError(errors, 'Zustand store cleanup failed.');
  }
}

/* =========================================================
 * Application runtime isolation
 *
 * Compatible with explicitly created application runtimes
 * and test runtime wrappers.
 *
 * Production singleton initialization is never triggered
 * automatically by this setup module.
 * ======================================================= */

export function registerTestApplicationRuntime(runtime, { dispose } = {}) {
  assertObject(runtime, 'Application runtime');

  const disposer =
    dispose ?? (typeof runtime.dispose === 'function' ? () => runtime.dispose() : null);

  assertFunction(disposer, 'Application runtime disposer');

  registeredRuntimes.set(runtime, disposer);

  return runtime;
}

export async function createIsolatedApplicationRuntime(runtimeFactory, options = {}) {
  assertFunction(runtimeFactory, 'Application runtime factory');

  const fixture = await runtimeFactory(options);

  assertObject(fixture, 'Application runtime fixture');

  const runtime = fixture.runtime ?? fixture;

  const dispose = typeof fixture.dispose === 'function' ? () => fixture.dispose() : undefined;

  registerTestApplicationRuntime(runtime, {
    dispose,
  });

  // The runtime owns its internal Redux store, QueryClient,
  // workers and registered services.
  // Do not register those resources a second time.

  return fixture;
}

async function disposeTestApplicationRuntimes() {
  const errors = [];

  const runtimes = [...registeredRuntimes.entries()].reverse();

  registeredRuntimes.clear();

  for (const [, dispose] of runtimes) {
    try {
      await dispose();
    } catch (error) {
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    throw new AggregateError(errors, 'Application runtime cleanup failed.');
  }
}

/* =========================================================
 * Generic disposable resource registration
 *
 * Useful for:
 * - KernelClient instances.
 * - Event subscriptions.
 * - Recovery stores.
 * - Storage services.
 * - AbortControllers.
 * - Custom test fixtures.
 * ======================================================= */

export function registerTestDisposer(dispose) {
  assertFunction(dispose, 'Test disposer');

  registeredDisposers.add(dispose);

  return () => {
    registeredDisposers.delete(dispose);
  };
}

export function registerTestResource(resource, method = 'dispose') {
  assertObject(resource, 'Test resource');

  assertFunction(resource[method], `Resource ${method}`);

  registerTestDisposer(() => resource[method]());

  return resource;
}

export function createTestAbortController() {
  const controller = new AbortController();

  registerTestDisposer(() => {
    controller.abort();
  });

  return controller;
}

async function disposeRegisteredResources() {
  const errors = [];

  const disposers = [...registeredDisposers].reverse();

  registeredDisposers.clear();

  for (const dispose of disposers) {
    try {
      await dispose();
    } catch (error) {
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    throw new AggregateError(errors, 'Registered resource cleanup failed.');
  }
}

/* =========================================================
 * Fake timer utilities
 *
 * Real timers are used by default.
 * Individual tests explicitly enable fake timers.
 * ======================================================= */

export function enableTestFakeTimers(date = '2026-01-01T00:00:00.000Z') {
  const fixedDate = new Date(date);

  if (Number.isNaN(fixedDate.getTime())) {
    throw new TypeError('Invalid fake timer date.');
  }

  vi.useFakeTimers();

  vi.setSystemTime(fixedDate);

  return fixedDate;
}

export async function advanceTestTimers(milliseconds) {
  if (!vi.isFakeTimers()) {
    throw new Error('Fake timers are not enabled.');
  }

  if (!Number.isFinite(milliseconds) || milliseconds < 0) {
    throw new RangeError('Invalid timer duration.');
  }

  await vi.advanceTimersByTimeAsync(milliseconds);
}

export function restoreTestTimers() {
  if (!vi.isFakeTimers()) {
    return;
  }

  // Do not execute arbitrary pending application timers
  // during cleanup. This prevents accidental autosave,
  // retry and network activity after test completion.
  vi.clearAllTimers();

  vi.useRealTimers();
}

/* =========================================================
 * Worker and observer cleanup
 * ======================================================= */

function terminateTestWorkers() {
  for (const worker of [...registeredWorkers]) {
    worker.terminate();
  }

  registeredWorkers.clear();
}

function disconnectTestObservers() {
  for (const observer of [...registeredResizeObservers]) {
    observer.disconnect();
  }

  for (const observer of [...registeredIntersectionObservers]) {
    observer.disconnect();
  }

  registeredResizeObservers.clear();

  registeredIntersectionObservers.clear();

  registeredMediaQueries.clear();
}

/* =========================================================
 * Browser document cleanup
 * ======================================================= */

function resetTestDocument() {
  if (!IS_BROWSER_TEST) {
    return;
  }

  document.body.replaceChildren();

  document.title = '';

  const applicationAttributes = [
    'data-theme',
    'data-theme-mode',
    'data-color-scheme',
    'data-high-contrast',
    'data-reduced-motion',
    'data-forced-colors',
    'data-font-scale',
    'data-theme-version',
    'data-jewelcad-bootstrap-status',
  ];

  for (const attribute of applicationAttributes) {
    document.documentElement.removeAttribute(attribute);
  }

  document.documentElement.style.removeProperty('color-scheme');

  document.documentElement.style.removeProperty('--jc-font-scale');

  document
    .querySelectorAll('meta[name="theme-color"][data-jewelcad-managed]')
    .forEach((element) => element.remove());

  window.history.replaceState(null, '', '/');
}

/* =========================================================
 * Test diagnostics
 *
 * No fabricated native geometry or GPU success.
 * ======================================================= */

export function getTestEnvironmentDiagnostics() {
  return {
    version: TEST_SETUP_VERSION,

    environment: IS_BROWSER_TEST ? 'jsdom' : 'node',

    fakeTimersEnabled: vi.isFakeTimers(),

    indexedDBInstalled: currentIndexedDB !== null,

    viewport: getTestViewport(),

    media: getTestMediaPreferences(),

    resources: {
      queryClients: registeredQueryClients.size,

      reduxStores: registeredReduxStores.size,

      zustandStores: registeredZustandStores.size,

      applicationRuntimes: registeredRuntimes.size,

      geometryWorkers: registeredWorkers.size,

      indexedDBConnections: registeredIndexedDBConnections.size,

      resizeObservers: registeredResizeObservers.size,

      intersectionObservers: registeredIntersectionObservers.size,

      mediaQueries: registeredMediaQueries.size,

      pendingAnimationFrames: registeredAnimationFrames.size,

      customDisposers: registeredDisposers.size,
    },

    network: {
      unhandledRequests: networkViolations.length,
    },

    verification: getTestGeometryVerificationStatus(),
  };
}

/* =========================================================
 * Centralized test environment initialization
 * ======================================================= */

export function initializeTestEnvironment() {
  if (propertyRestorers.length > 0) {
    throw new Error('Previous test environment was not restored.');
  }

  networkViolations = [];

  canvasContextFixtures = new Map();

  restoreTestTimers();

  installTestStorage();

  installTestIndexedDB();

  installTestWorkerMock();

  if (IS_BROWSER_TEST) {
    installTestBrowserEnvironment();
  }

  return getTestEnvironmentDiagnostics();
}

/* =========================================================
 * Centralized test environment cleanup
 *
 * Continue cleanup even if an individual resource fails.
 * Cleanup errors fail the test rather than being ignored.
 * ======================================================= */

export async function cleanupTestEnvironment() {
  const errors = [];

  async function executeCleanup(name, operation) {
    try {
      await operation();
    } catch (error) {
      errors.push(
        new Error(`Test cleanup failed: ${name}`, {
          cause: error,
        }),
      );
    }
  }

  // Restore real timers before asynchronous runtime disposal.
  await executeCleanup('fake timers', restoreTestTimers);

  // Unmount React before disposing its providers and stores.
  await executeCleanup('React Testing Library', cleanup);

  await executeCleanup('application runtimes', disposeTestApplicationRuntimes);

  await executeCleanup('registered resources', disposeRegisteredResources);

  await executeCleanup('TanStack Query clients', disposeTestQueryClients);

  await executeCleanup('Redux stores', disposeTestReduxStores);

  await executeCleanup('Zustand stores', resetTestZustandStores);

  await executeCleanup('geometry workers', terminateTestWorkers);

  await executeCleanup('browser observers', disconnectTestObservers);

  await executeCleanup('animation frames', clearTestAnimationFrames);

  await executeCleanup('IndexedDB connections', closeTestIndexedDBConnections);

  await executeCleanup('browser storage', () => {
    globalThis.localStorage?.clear();

    globalThis.sessionStorage?.clear();
  });

  await executeCleanup('canvas fixtures', clearTestCanvasContexts);

  await executeCleanup('browser document', resetTestDocument);

  await executeCleanup('pending microtasks', flushMicrotasks);

  await executeCleanup('MSW request handlers', resetTestRequestHandlers);

  // Restore test-owned spies before restoring descriptors.
  await executeCleanup('Vitest mocks', () => {
    vi.restoreAllMocks();

    vi.clearAllMocks();

    vi.unstubAllGlobals();

    vi.unstubAllEnvs();
  });

  await executeCleanup('browser and global properties', restoreProperties);

  if (networkViolations.length > 0) {
    errors.push(new Error(`${networkViolations.length} unhandled network request(s) detected.`));
  }

  networkViolations = [];

  viewportState = {
    ...TEST_CONFIG.viewport,
  };

  mediaState = {
    ...TEST_CONFIG.media,
  };

  onlineState = true;

  visibilityState = 'visible';

  if (errors.length > 0) {
    throw new AggregateError(errors, '[JewelCAD Test] Environment cleanup failed.');
  }
}

/* =========================================================
 * Vitest lifecycle hooks
 * ======================================================= */

beforeAll(() => {
  mockServer.listen({
    onUnhandledRequest: rejectUnhandledRequest,
  });
});

beforeEach(() => {
  initializeTestEnvironment();
});

afterEach(async () => {
  await cleanupTestEnvironment();
});

afterAll(async () => {
  try {
    if (propertyRestorers.length > 0) {
      await cleanupTestEnvironment();
    }
  } finally {
    mockServer.close();
  }
});

/* =========================================================
 * Isolated setup self-checks
 *
 * These checks run only when explicitly called by tests.
 * They do not claim that application tests have passed.
 * ======================================================= */

export function runTestSetupSelfChecks() {
  const results = [];

  function record(name, passed) {
    results.push({
      name,
      passed: passed === true,
    });
  }

  const storage = createTestStorage({
    theme: 'dark',
  });

  record('Storage reads initial values', storage.getItem('theme') === 'dark');

  storage.setItem('count', 10);

  record('Storage converts values to strings', storage.getItem('count') === '10');

  storage.removeItem('theme');

  record('Storage removes values', storage.getItem('theme') === null);

  storage.clear();

  record('Storage can be cleared', storage.length === 0);

  const workerFactory = createTestGeometryWorkerFactory();

  const worker = workerFactory.factory();

  record('Worker does not generate automatic responses', worker.getPostedMessages().length === 0);

  worker.postMessage({
    requestId: 'test-request',
    command: 'test-command',
  });

  record(
    'Worker records explicitly posted messages',
    worker.getLastMessage()?.message.requestId === 'test-request',
  );

  let receivedMessage = null;

  worker.onmessage = (event) => {
    receivedMessage = event.data;
  };

  worker.emitMessage({
    type: 'test-fixture',
    nativeReady: false,
  });

  record('Worker delivers explicit test fixtures', receivedMessage?.type === 'test-fixture');

  worker.terminate();

  record('Terminated worker rejects fixture delivery', worker.emitMessage({}) === false);

  const capabilities = createUnavailableKernelCapabilities();

  record(
    'Native CAD capabilities remain unverified',
    capabilities.nativeReady === false &&
      capabilities.nativeKernel.verified === false &&
      capabilities.capabilities.supportedCommands.length === 0,
  );

  const verification = getTestGeometryVerificationStatus();

  record(
    'Mock environment does not claim real GPU readiness',
    verification.webgl2Verified === false && verification.realGpuAvailable === false,
  );

  record(
    'Mock environment does not claim manufacturing certification',
    verification.manufacturingCertified === false,
  );

  const passed = results.filter((result) => result.passed).length;

  return {
    success: passed === results.length,

    total: results.length,

    passed,

    failed: results.length - passed,

    results,

    applicationIntegrationVerified: false,

    nativeCadVerified: false,
  };
}

/* =========================================================
 * Public test environment service
 * ======================================================= */

export const testEnvironmentService = Object.freeze({
  version: TEST_SETUP_VERSION,

  config: TEST_CONFIG,

  server: mockServer,

  initialize: initializeTestEnvironment,

  cleanup: cleanupTestEnvironment,

  getDiagnostics: getTestEnvironmentDiagnostics,

  runSelfChecks: runTestSetupSelfChecks,

  browser: Object.freeze({
    available: IS_BROWSER_TEST,

    getViewport: getTestViewport,

    setViewport: setTestViewport,

    getMediaPreferences: getTestMediaPreferences,

    setMediaPreferences: setTestMediaPreferences,

    evaluateMediaQuery,

    setOnlineStatus: setTestOnlineStatus,

    setVisibility: setTestDocumentVisibility,

    mockElementDimensions,

    emitResize: emitTestResize,

    emitIntersection: emitTestIntersection,
  }),

  storage: Object.freeze({
    create: createTestStorage,

    getIndexedDB: getTestIndexedDB,

    openIndexedDB: openTestIndexedDB,

    registerConnection: registerTestIndexedDBConnection,
  }),

  worker: Object.freeze({
    createFactory: createTestGeometryWorkerFactory,

    getActiveWorkers: getActiveTestWorkers,

    createUnavailableCapabilities: createUnavailableKernelCapabilities,
  }),

  geometry: Object.freeze({
    setCanvasContext: setTestCanvasContext,

    clearCanvasContexts: clearTestCanvasContexts,

    emitContextLost: emitWebGLContextLost,

    emitContextRestored: emitWebGLContextRestored,

    getVerificationStatus: getTestGeometryVerificationStatus,
  }),

  network: Object.freeze({
    useHandlers: useTestRequestHandlers,

    resetHandlers: resetTestRequestHandlers,

    getViolations: getNetworkViolations,
  }),

  query: Object.freeze({
    createClient: createTestQueryClient,

    registerClient: registerTestQueryClient,
  }),

  redux: Object.freeze({
    createStore: createIsolatedReduxStore,

    registerStore: registerTestReduxStore,
  }),

  zustand: Object.freeze({
    createStore: createIsolatedZustandStore,

    registerStore: registerTestZustandStore,
  }),

  runtime: Object.freeze({
    create: createIsolatedApplicationRuntime,

    register: registerTestApplicationRuntime,
  }),

  timers: Object.freeze({
    enable: enableTestFakeTimers,

    advance: advanceTestTimers,

    restore: restoreTestTimers,

    advanceFrame: advanceTestAnimationFrame,

    getPendingFrameCount: getPendingAnimationFrameCount,
  }),

  resources: Object.freeze({
    register: registerTestResource,

    registerDisposer: registerTestDisposer,

    createAbortController: createTestAbortController,
  }),
});

export default testEnvironmentService;
