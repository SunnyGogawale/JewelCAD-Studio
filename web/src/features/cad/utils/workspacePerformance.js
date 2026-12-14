/**
 * JewelCAD Studio
 *
 * File:
 * web/src/features/cad/utils/workspacePerformance.js
 *
 * Phase 4 — CAD Workspace Foundation
 * Step 4.3.5 — Performance & Resource Optimization
 *
 * Responsibilities:
 * - Centralized performance configuration.
 * - Bounded frame-time sampling.
 * - FPS and percentile calculations.
 * - Component render diagnostics.
 * - Zustand selector instrumentation.
 * - Three.js renderer observations.
 * - Resource ownership and reference counting.
 * - Explicit resource disposal.
 * - Event listener lifecycle tracking.
 * - Subscription lifecycle tracking.
 * - Animation frame lifecycle tracking.
 * - Workspace mount/unmount measurement.
 * - Device pixel ratio recommendations.
 * - Rendering quality recommendations.
 * - Optional browser memory observations.
 * - Centralized diagnostic reporting.
 * - Isolated development self-checks.
 *
 * Restrictions:
 * - No automatic workspace state mutations.
 * - No automatic rendering configuration changes.
 * - No automatic shared resource disposal.
 * - No geometry engine initialization.
 * - No geometry worker execution.
 * - No geometry import/export.
 * - No manufacturing validation.
 * - No project persistence.
 * - No backend integration.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

import {
  DIAGNOSTIC_STATUS,
  DIAGNOSTIC_SEVERITY,
  createDiagnosticResult,
  createWorkspaceDiagnosticReport,
  executeWorkspaceDiagnostic,
  filterWorkspaceDiagnostics,
  groupWorkspaceDiagnostics,
  printWorkspaceDiagnosticReport,
  serializeWorkspaceDiagnosticReport,
} from "./workspaceDiagnostics.js";

import { diagnosePreviewResourceCleanup } from "./workspacePreviewDiagnostics.js";

/* =========================================================
 * 1. Version
 * ======================================================= */

export const WORKSPACE_PERFORMANCE_VERSION = "1.0.0";

/* =========================================================
 * 2. Performance constants
 * ======================================================= */

export const PERFORMANCE_CATEGORY = Object.freeze({
  FRAME: "performance-frame",
  RENDER: "performance-render",
  SELECTOR: "performance-selector",
  RESOURCE: "performance-resource",
  LIFECYCLE: "performance-lifecycle",
  MEMORY: "performance-memory",
  VIEWPORT: "performance-viewport",
  INTEGRATION: "performance-integration",
});

export const PERFORMANCE_LEVEL = Object.freeze({
  EXCELLENT: "excellent",
  GOOD: "good",
  MODERATE: "moderate",
  POOR: "poor",
  UNKNOWN: "unknown",
});

export const VIEWPORT_QUALITY = Object.freeze({
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
});

export const RESOURCE_TYPE = Object.freeze({
  GEOMETRY: "geometry",
  MATERIAL: "material",
  TEXTURE: "texture",
});

export const RESOURCE_OWNERSHIP = Object.freeze({
  EXCLUSIVE: "exclusive",
  SHARED: "shared",
  EXTERNAL: "external",
});

export const LIFECYCLE_TYPE = Object.freeze({
  LISTENER: "listener",
  SUBSCRIPTION: "subscription",
  ANIMATION_FRAME: "animation-frame",
  CUSTOM: "custom",
});

export const PERFORMANCE_DEFAULTS = Object.freeze({
  targetFPS: 60,
  goodFPS: 50,
  moderateFPS: 30,

  maximumFrameTimeMs: 1000,
  slowFrameThresholdMs: 33.333,

  maximumFrameSamples: 300,
  minimumFrameSamples: 30,

  maximumTrackedResources: 10000,
  maximumLifecycleEntries: 2000,
  maximumTrackedComponents: 500,
  maximumTrackedSelectors: 500,

  slowSelectorThresholdMs: 2,
  slowRenderThresholdMs: 16.667,

  minimumDPR: 1,
  maximumDPR: 2,

  lowQualityDPR: 1,
  mediumQualityDPR: 1.5,
  highQualityDPR: 2,

  memoryWarningRatio: 0.8,

  maximumMountDurationMs: 1500,
  maximumUnmountDurationMs: 500,
});

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

const RESOURCE_TYPES = new Set(Object.values(RESOURCE_TYPE));

const OWNERSHIP_TYPES = new Set(Object.values(RESOURCE_OWNERSHIP));

const LIFECYCLE_TYPES = new Set(Object.values(LIFECYCLE_TYPE));

/* =========================================================
 * 3. General utilities
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === "object";
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isNonNegativeNumber(value) {
  return isFiniteNumber(value) && value >= 0;
}

function isPositiveNumber(value) {
  return isFiniteNumber(value) && value > 0;
}

function isValidIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 200 &&
    value.trim() === value
  );
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeNumber(value, fallback, minimum, maximum) {
  return isFiniteNumber(value) ? clamp(value, minimum, maximum) : fallback;
}

function normalizeInteger(value, fallback, minimum, maximum) {
  return Number.isSafeInteger(value)
    ? clamp(value, minimum, maximum)
    : fallback;
}

function normalizeError(error) {
  return error instanceof Error ? error.message : String(error);
}

function roundNumber(value, precision = 3) {
  if (!isFiniteNumber(value)) {
    return null;
  }

  const multiplier = 10 ** precision;

  return Math.round(value * multiplier) / multiplier;
}

function resolveClock(clock) {
  if (typeof clock === "function") {
    return clock;
  }

  if (typeof globalThis.performance?.now === "function") {
    return globalThis.performance.now.bind(globalThis.performance);
  }

  return Date.now;
}

function readClock(clock) {
  const value = clock();

  if (!isFiniteNumber(value)) {
    throw new Error("Invalid performance clock value.");
  }

  return value;
}

function createOutcome(success, reason = null, details = null) {
  return Object.freeze({
    success,
    reason,
    details,
  });
}

/* =========================================================
 * 4. Configuration normalization
 * ======================================================= */

export function normalizeWorkspacePerformanceConfig(options = EMPTY_OBJECT) {
  const source = isObject(options) ? options : EMPTY_OBJECT;

  const targetFPS = normalizeNumber(
    source.targetFPS,
    PERFORMANCE_DEFAULTS.targetFPS,
    15,
    240,
  );

  const goodFPS = Math.min(
    targetFPS,
    normalizeNumber(source.goodFPS, PERFORMANCE_DEFAULTS.goodFPS, 10, 240),
  );

  const moderateFPS = Math.min(
    goodFPS,
    normalizeNumber(
      source.moderateFPS,
      PERFORMANCE_DEFAULTS.moderateFPS,
      5,
      240,
    ),
  );

  const maximumFrameSamples = normalizeInteger(
    source.maximumFrameSamples,
    PERFORMANCE_DEFAULTS.maximumFrameSamples,
    1,
    10000,
  );

  const minimumDPR = normalizeNumber(
    source.minimumDPR,
    PERFORMANCE_DEFAULTS.minimumDPR,
    0.5,
    4,
  );

  const maximumDPR = Math.max(
    minimumDPR,
    normalizeNumber(source.maximumDPR, PERFORMANCE_DEFAULTS.maximumDPR, 0.5, 4),
  );

  return Object.freeze({
    targetFPS,
    goodFPS,
    moderateFPS,

    maximumFrameTimeMs: normalizeNumber(
      source.maximumFrameTimeMs,
      PERFORMANCE_DEFAULTS.maximumFrameTimeMs,
      10,
      60000,
    ),

    slowFrameThresholdMs: normalizeNumber(
      source.slowFrameThresholdMs,
      PERFORMANCE_DEFAULTS.slowFrameThresholdMs,
      1,
      1000,
    ),

    maximumFrameSamples,

    minimumFrameSamples: Math.min(
      maximumFrameSamples,
      normalizeInteger(
        source.minimumFrameSamples,
        PERFORMANCE_DEFAULTS.minimumFrameSamples,
        1,
        10000,
      ),
    ),

    maximumTrackedResources: normalizeInteger(
      source.maximumTrackedResources,
      PERFORMANCE_DEFAULTS.maximumTrackedResources,
      1,
      100000,
    ),

    maximumLifecycleEntries: normalizeInteger(
      source.maximumLifecycleEntries,
      PERFORMANCE_DEFAULTS.maximumLifecycleEntries,
      1,
      10000,
    ),

    maximumTrackedComponents: normalizeInteger(
      source.maximumTrackedComponents,
      PERFORMANCE_DEFAULTS.maximumTrackedComponents,
      1,
      10000,
    ),

    maximumTrackedSelectors: normalizeInteger(
      source.maximumTrackedSelectors,
      PERFORMANCE_DEFAULTS.maximumTrackedSelectors,
      1,
      10000,
    ),

    slowSelectorThresholdMs: normalizeNumber(
      source.slowSelectorThresholdMs,
      PERFORMANCE_DEFAULTS.slowSelectorThresholdMs,
      0.01,
      1000,
    ),

    slowRenderThresholdMs: normalizeNumber(
      source.slowRenderThresholdMs,
      PERFORMANCE_DEFAULTS.slowRenderThresholdMs,
      0.01,
      10000,
    ),

    minimumDPR,
    maximumDPR,

    lowQualityDPR: clamp(
      normalizeNumber(
        source.lowQualityDPR,
        PERFORMANCE_DEFAULTS.lowQualityDPR,
        0.5,
        4,
      ),
      minimumDPR,
      maximumDPR,
    ),

    mediumQualityDPR: clamp(
      normalizeNumber(
        source.mediumQualityDPR,
        PERFORMANCE_DEFAULTS.mediumQualityDPR,
        0.5,
        4,
      ),
      minimumDPR,
      maximumDPR,
    ),

    highQualityDPR: clamp(
      normalizeNumber(
        source.highQualityDPR,
        PERFORMANCE_DEFAULTS.highQualityDPR,
        0.5,
        4,
      ),
      minimumDPR,
      maximumDPR,
    ),

    memoryWarningRatio: normalizeNumber(
      source.memoryWarningRatio,
      PERFORMANCE_DEFAULTS.memoryWarningRatio,
      0.1,
      1,
    ),

    maximumMountDurationMs: normalizeNumber(
      source.maximumMountDurationMs,
      PERFORMANCE_DEFAULTS.maximumMountDurationMs,
      1,
      60000,
    ),

    maximumUnmountDurationMs: normalizeNumber(
      source.maximumUnmountDurationMs,
      PERFORMANCE_DEFAULTS.maximumUnmountDurationMs,
      1,
      60000,
    ),
  });
}

/* =========================================================
 * 5. Bounded sample buffer
 *
 * Circular buffer avoids repeated Array.shift operations.
 * ======================================================= */

export function createPerformanceSampleBuffer(
  capacity = PERFORMANCE_DEFAULTS.maximumFrameSamples,
) {
  const limit = normalizeInteger(
    capacity,
    PERFORMANCE_DEFAULTS.maximumFrameSamples,
    1,
    10000,
  );

  const storage = new Array(limit);

  let start = 0;
  let size = 0;
  let totalSamples = 0;

  function push(value) {
    if (!isNonNegativeNumber(value)) {
      return false;
    }

    const index = (start + size) % limit;

    storage[index] = value;

    if (size === limit) {
      start = (start + 1) % limit;
    } else {
      size += 1;
    }

    totalSamples += 1;

    return true;
  }

  function values() {
    return Array.from(
      { length: size },
      (_, index) => storage[(start + index) % limit],
    );
  }

  function clear() {
    storage.fill(undefined);

    start = 0;
    size = 0;
    totalSamples = 0;
  }

  return Object.freeze({
    capacity: limit,
    push,
    values,
    clear,
    getSize: () => size,
    getTotalSamples: () => totalSamples,
  });
}

/* =========================================================
 * 6. Statistical utilities
 * ======================================================= */

export function calculatePerformancePercentile(samples, percentile) {
  if (
    !Array.isArray(samples) ||
    samples.length === 0 ||
    !samples.every(isNonNegativeNumber) ||
    !isFiniteNumber(percentile) ||
    percentile < 0 ||
    percentile > 100
  ) {
    return null;
  }

  const sorted = [...samples].sort((a, b) => a - b);

  const index = (percentile / 100) * (sorted.length - 1);

  const lower = Math.floor(index);
  const upper = Math.ceil(index);

  if (lower === upper) {
    return sorted[lower];
  }

  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

export function calculatePerformanceStatistics(samples) {
  if (
    !Array.isArray(samples) ||
    samples.length === 0 ||
    !samples.every(isNonNegativeNumber)
  ) {
    return Object.freeze({
      available: false,
      count: 0,
      total: null,
      average: null,
      minimum: null,
      maximum: null,
      median: null,
      p90: null,
      p95: null,
      p99: null,
      standardDeviation: null,
    });
  }

  const total = samples.reduce((sum, value) => sum + value, 0);

  const average = total / samples.length;

  const minimum = samples.reduce(
    (current, value) => Math.min(current, value),
    Infinity,
  );

  const maximum = samples.reduce(
    (current, value) => Math.max(current, value),
    -Infinity,
  );

  const variance =
    samples.reduce((sum, value) => sum + (value - average) ** 2, 0) /
    samples.length;

  return Object.freeze({
    available: true,
    count: samples.length,
    total: roundNumber(total),
    average: roundNumber(average),
    minimum: roundNumber(minimum),
    maximum: roundNumber(maximum),
    median: roundNumber(calculatePerformancePercentile(samples, 50)),
    p90: roundNumber(calculatePerformancePercentile(samples, 90)),
    p95: roundNumber(calculatePerformancePercentile(samples, 95)),
    p99: roundNumber(calculatePerformancePercentile(samples, 99)),
    standardDeviation: roundNumber(Math.sqrt(variance)),
  });
}

/* =========================================================
 * 7. Frame performance classification
 * ======================================================= */

export function classifyWorkspaceFramePerformance(
  averageFPS,
  options = EMPTY_OBJECT,
) {
  if (!isPositiveNumber(averageFPS)) {
    return PERFORMANCE_LEVEL.UNKNOWN;
  }

  const config = normalizeWorkspacePerformanceConfig(options);

  if (averageFPS >= config.targetFPS) {
    return PERFORMANCE_LEVEL.EXCELLENT;
  }

  if (averageFPS >= config.goodFPS) {
    return PERFORMANCE_LEVEL.GOOD;
  }

  if (averageFPS >= config.moderateFPS) {
    return PERFORMANCE_LEVEL.MODERATE;
  }

  return PERFORMANCE_LEVEL.POOR;
}

/* =========================================================
 * 8. Frame statistics
 * ======================================================= */

export function calculateWorkspaceFrameStatistics(
  samples,
  options = EMPTY_OBJECT,
) {
  const config = normalizeWorkspacePerformanceConfig(options);

  if (!Array.isArray(samples) || !samples.every(isPositiveNumber)) {
    throw new TypeError(
      "Frame samples must contain positive millisecond values.",
    );
  }

  const validSamples = samples.filter(
    (value) => value <= config.maximumFrameTimeMs,
  );

  const frameTime = calculatePerformanceStatistics(validSamples);

  if (!frameTime.available) {
    return Object.freeze({
      available: false,
      sufficientSamples: false,
      sampleCount: 0,
      currentFPS: null,
      averageFPS: null,
      minimumFPS: null,
      maximumFPS: null,
      slowFrameCount: 0,
      slowFramePercentage: null,
      frameTime,
      level: PERFORMANCE_LEVEL.UNKNOWN,
    });
  }

  const total = validSamples.reduce((sum, value) => sum + value, 0);

  const averageFPS = (validSamples.length * 1000) / total;

  const slowFrameCount = validSamples.filter(
    (value) => value > config.slowFrameThresholdMs,
  ).length;

  const sufficientSamples = validSamples.length >= config.minimumFrameSamples;

  return Object.freeze({
    available: true,
    sufficientSamples,
    sampleCount: validSamples.length,

    currentFPS: roundNumber(1000 / validSamples.at(-1)),

    averageFPS: roundNumber(averageFPS),

    minimumFPS: roundNumber(1000 / Math.max(...validSamples)),

    maximumFPS: roundNumber(1000 / Math.min(...validSamples)),

    slowFrameCount,

    slowFramePercentage: roundNumber(
      (slowFrameCount / validSamples.length) * 100,
    ),

    frameTime,

    level: sufficientSamples
      ? classifyWorkspaceFramePerformance(averageFPS, config)
      : PERFORMANCE_LEVEL.UNKNOWN,
  });
}

/* =========================================================
 * 9. Frame performance monitor
 *
 * Intended for explicit use with R3F useFrame.
 * Delta supplied by useFrame is in seconds.
 * ======================================================= */

export function createWorkspaceFrameMonitor(options = EMPTY_OBJECT) {
  const config = normalizeWorkspacePerformanceConfig(options);

  const clock = resolveClock(options.clock);

  const buffer = createPerformanceSampleBuffer(config.maximumFrameSamples);

  let running = false;
  let previousTimestamp = null;
  let rejectedSamples = 0;
  let interruptedFrames = 0;

  function start() {
    if (running) {
      return false;
    }

    running = true;
    previousTimestamp = null;

    return true;
  }

  function stop() {
    const wasRunning = running;

    running = false;
    previousTimestamp = null;

    return wasRunning;
  }

  function recordFrameTime(milliseconds) {
    if (!running) {
      return false;
    }

    if (!isPositiveNumber(milliseconds)) {
      rejectedSamples += 1;

      return false;
    }

    if (milliseconds > config.maximumFrameTimeMs) {
      interruptedFrames += 1;

      return false;
    }

    return buffer.push(milliseconds);
  }

  function recordDeltaSeconds(seconds) {
    if (!isPositiveNumber(seconds)) {
      if (running) {
        rejectedSamples += 1;
      }

      return false;
    }

    return recordFrameTime(seconds * 1000);
  }

  function recordTimestamp(timestamp = readClock(clock)) {
    if (!running || !isFiniteNumber(timestamp)) {
      return false;
    }

    if (previousTimestamp === null) {
      previousTimestamp = timestamp;

      return false;
    }

    if (timestamp <= previousTimestamp) {
      rejectedSamples += 1;

      return false;
    }

    const elapsed = timestamp - previousTimestamp;

    previousTimestamp = timestamp;

    return recordFrameTime(elapsed);
  }

  function reset() {
    buffer.clear();

    previousTimestamp = null;
    rejectedSamples = 0;
    interruptedFrames = 0;
  }

  function getSnapshot() {
    return Object.freeze({
      running,
      rejectedSamples,
      interruptedFrames,
      totalSamples: buffer.getTotalSamples(),

      ...calculateWorkspaceFrameStatistics(buffer.values(), config),
    });
  }

  return Object.freeze({
    config,
    start,
    stop,
    reset,
    recordFrameTime,
    recordDeltaSeconds,
    recordTimestamp,
    getSnapshot,
    getSamples: buffer.values,
    isRunning: () => running,
  });
}

/* =========================================================
 * 10. Measurement aggregation
 * ======================================================= */

function createMeasurementRecord(id, maximumSamples) {
  return {
    id,
    count: 0,
    totalDurationMs: 0,
    maximumDurationMs: 0,
    slowCount: 0,
    stableCount: 0,
    changedCount: 0,
    errorCount: 0,
    samples: createPerformanceSampleBuffer(maximumSamples),
  };
}

function updateMeasurement(record, duration, threshold) {
  record.count += 1;
  record.totalDurationMs += duration;

  record.maximumDurationMs = Math.max(record.maximumDurationMs, duration);

  if (duration > threshold) {
    record.slowCount += 1;
  }

  record.samples.push(duration);
}

function snapshotMeasurement(record) {
  return Object.freeze({
    id: record.id,
    count: record.count,
    slowCount: record.slowCount,
    stableCount: record.stableCount,
    changedCount: record.changedCount,
    errorCount: record.errorCount,

    totalDurationMs: roundNumber(record.totalDurationMs),

    maximumDurationMs: roundNumber(record.maximumDurationMs),

    averageDurationMs:
      record.count > 0
        ? roundNumber(record.totalDurationMs / record.count)
        : null,

    recentDurationStatistics: calculatePerformanceStatistics(
      record.samples.values(),
    ),
  });
}

/* =========================================================
 * 11. Component render performance tracker
 *
 * Compatible with explicit React Profiler observations.
 * Stable inputs do not independently prove that a render
 * was unnecessary.
 * ======================================================= */

export function createWorkspaceRenderTracker(options = EMPTY_OBJECT) {
  const config = normalizeWorkspacePerformanceConfig(options);

  const records = new Map();

  let rejectedObservations = 0;

  function recordRender({ id, actualDuration, inputsChanged } = EMPTY_OBJECT) {
    if (
      !isValidIdentifier(id) ||
      !isNonNegativeNumber(actualDuration) ||
      (inputsChanged !== undefined && typeof inputsChanged !== "boolean")
    ) {
      rejectedObservations += 1;

      return false;
    }

    let record = records.get(id);

    if (!record) {
      if (records.size >= config.maximumTrackedComponents) {
        rejectedObservations += 1;

        return false;
      }

      record = createMeasurementRecord(id, config.maximumFrameSamples);

      records.set(id, record);
    }

    updateMeasurement(record, actualDuration, config.slowRenderThresholdMs);

    if (inputsChanged === true) {
      record.changedCount += 1;
    }

    if (inputsChanged === false) {
      record.stableCount += 1;
    }

    return true;
  }

  function onProfilerRender(id, phase, actualDuration) {
    return recordRender({
      id,
      actualDuration,
    });
  }

  function getSnapshot() {
    return Object.freeze({
      trackedComponents: records.size,
      rejectedObservations,

      components: Object.freeze([...records.values()].map(snapshotMeasurement)),
    });
  }

  function reset() {
    records.clear();

    rejectedObservations = 0;
  }

  return Object.freeze({
    recordRender,
    onProfilerRender,
    getSnapshot,
    reset,
    remove: (id) => records.delete(id),
  });
}

/* =========================================================
 * 12. Zustand selector performance tracker
 *
 * Wrap a selector once outside the render cycle.
 * Does not subscribe to or mutate the Zustand store.
 * ======================================================= */

export function createWorkspaceSelectorTracker(options = EMPTY_OBJECT) {
  const config = normalizeWorkspacePerformanceConfig(options);

  const clock = resolveClock(options.clock);

  const records = new Map();

  function wrapSelector(id, selector, equality = Object.is) {
    if (
      !isValidIdentifier(id) ||
      typeof selector !== "function" ||
      typeof equality !== "function"
    ) {
      throw new TypeError("Invalid selector instrumentation contract.");
    }

    if (records.has(id)) {
      throw new Error(`Selector already registered: ${id}`);
    }

    if (records.size >= config.maximumTrackedSelectors) {
      throw new Error("Selector instrumentation limit exceeded.");
    }

    const record = createMeasurementRecord(id, config.maximumFrameSamples);

    records.set(id, record);

    let previousResult;
    let initialized = false;

    return function instrumentedSelector(state) {
      if (records.get(id) !== record) {
        return selector(state);
      }

      const startedAt = readClock(clock);

      let result;

      try {
        result = selector(state);
      } catch (error) {
        record.errorCount += 1;

        throw error;
      } finally {
        const elapsed = Math.max(0, readClock(clock) - startedAt);

        updateMeasurement(record, elapsed, config.slowSelectorThresholdMs);
      }

      if (initialized) {
        try {
          if (equality(previousResult, result)) {
            record.stableCount += 1;
          } else {
            record.changedCount += 1;
          }
        } catch {
          record.errorCount += 1;
        }
      }

      previousResult = result;
      initialized = true;

      return result;
    };
  }

  function getSnapshot() {
    return Object.freeze({
      trackedSelectors: records.size,

      selectors: Object.freeze([...records.values()].map(snapshotMeasurement)),
    });
  }

  return Object.freeze({
    wrapSelector,
    getSnapshot,
    remove: (id) => records.delete(id),
    reset: () => records.clear(),
  });
}

/* =========================================================
 * 13. Three.js renderer observations
 *
 * Renderer objects are not retained.
 * Renderer information is not a GPU memory byte count.
 * ======================================================= */

export function captureWorkspaceRendererInfo(renderer) {
  const info = renderer?.info;

  if (!isObject(info)) {
    return Object.freeze({
      available: false,
      memory: null,
      render: null,
      programs: null,
    });
  }

  function count(value) {
    return Number.isSafeInteger(value) && value >= 0 ? value : null;
  }

  return Object.freeze({
    available: true,

    memory: Object.freeze({
      geometries: count(info.memory?.geometries),
      textures: count(info.memory?.textures),
    }),

    render: Object.freeze({
      frame: count(info.render?.frame),
      calls: count(info.render?.calls),
      triangles: count(info.render?.triangles),
      points: count(info.render?.points),
      lines: count(info.render?.lines),
    }),

    programs: Array.isArray(info.programs) ? info.programs.length : null,
  });
}

/* =========================================================
 * 14. Resource type resolution
 * ======================================================= */

export function resolveWorkspaceResourceType(resource) {
  if (!isObject(resource)) {
    return null;
  }

  if (resource.isBufferGeometry === true) {
    return RESOURCE_TYPE.GEOMETRY;
  }

  if (resource.isMaterial === true) {
    return RESOURCE_TYPE.MATERIAL;
  }

  if (resource.isTexture === true) {
    return RESOURCE_TYPE.TEXTURE;
  }

  return null;
}

/* =========================================================
 * 15. Resource tracking foundation
 *
 * Resource references remain private to the tracker.
 * Never place this tracker in serializable Zustand state.
 *
 * Exclusive ownership must be explicitly declared.
 * Shared and external resources cannot be disposed here.
 * ======================================================= */

export function createWorkspaceResourceTracker(options = EMPTY_OBJECT) {
  const config = normalizeWorkspacePerformanceConfig(options);

  const records = new Map();
  const identities = new WeakMap();
  const disposedResources = new WeakSet();

  const totals = new Map(
    [...RESOURCE_TYPES].map((type) => [
      type,
      {
        registered: 0,
        disposed: 0,
        detached: 0,
        disposalErrors: 0,
      },
    ]),
  );

  function register({
    id,
    resource,
    type = resolveWorkspaceResourceType(resource),
    ownership = RESOURCE_OWNERSHIP.EXTERNAL,
    ownerId,
  } = EMPTY_OBJECT) {
    if (
      !isValidIdentifier(id) ||
      !isValidIdentifier(ownerId) ||
      !isObject(resource) ||
      !RESOURCE_TYPES.has(type) ||
      !OWNERSHIP_TYPES.has(ownership)
    ) {
      return createOutcome(false, "invalid-resource");
    }

    if (resolveWorkspaceResourceType(resource) !== type) {
      return createOutcome(false, "resource-type-mismatch");
    }

    if (disposedResources.has(resource)) {
      return createOutcome(false, "resource-already-disposed");
    }

    if (records.has(id) || identities.has(resource)) {
      return createOutcome(false, "duplicate-resource");
    }

    if (records.size >= config.maximumTrackedResources) {
      return createOutcome(false, "resource-limit-exceeded");
    }

    if (
      ownership === RESOURCE_OWNERSHIP.EXCLUSIVE &&
      typeof resource.dispose !== "function"
    ) {
      return createOutcome(false, "disposal-unavailable");
    }

    const record = {
      id,
      type,
      resource,
      ownership,
      owners: new Set([ownerId]),
      disposing: false,
    };

    records.set(id, record);
    identities.set(resource, id);

    totals.get(type).registered += 1;

    return createOutcome(true);
  }

  function acquire(id, ownerId) {
    const record = records.get(id);

    if (!record || record.disposing || !isValidIdentifier(ownerId)) {
      return createOutcome(false, "invalid-acquisition");
    }

    if (record.owners.has(ownerId)) {
      return createOutcome(false, "duplicate-owner");
    }

    if (
      record.ownership === RESOURCE_OWNERSHIP.EXCLUSIVE &&
      record.owners.size > 0
    ) {
      return createOutcome(false, "exclusive-resource");
    }

    record.owners.add(ownerId);

    return createOutcome(true, null, { referenceCount: record.owners.size });
  }

  function release(id, ownerId) {
    const record = records.get(id);

    if (!record || record.disposing || !record.owners.has(ownerId)) {
      return createOutcome(false, "unknown-owner");
    }

    record.owners.delete(ownerId);

    return createOutcome(true, null, { referenceCount: record.owners.size });
  }

  function removeRecord(record) {
    records.delete(record.id);
    identities.delete(record.resource);
  }

  function dispose(id) {
    const record = records.get(id);

    if (!record || record.disposing) {
      return createOutcome(false, "resource-unavailable");
    }

    if (record.ownership !== RESOURCE_OWNERSHIP.EXCLUSIVE) {
      return createOutcome(false, "disposal-not-authorized");
    }

    if (record.owners.size !== 0) {
      return createOutcome(false, "resource-still-referenced");
    }

    record.disposing = true;

    try {
      record.resource.dispose();

      disposedResources.add(record.resource);

      totals.get(record.type).disposed += 1;

      removeRecord(record);

      return createOutcome(true);
    } catch (error) {
      totals.get(record.type).disposalErrors += 1;

      return createOutcome(false, "disposal-failed", {
        message: normalizeError(error),
      });
    } finally {
      record.disposing = false;
    }
  }

  function detach(id) {
    const record = records.get(id);

    if (!record || record.disposing || record.owners.size > 0) {
      return createOutcome(false, "resource-still-referenced");
    }

    if (record.ownership === RESOURCE_OWNERSHIP.EXCLUSIVE) {
      return createOutcome(false, "exclusive-resource-requires-disposal");
    }

    totals.get(record.type).detached += 1;

    removeRecord(record);

    return createOutcome(true);
  }

  function disposeReleasedExclusiveResources() {
    const outcomes = [];

    for (const record of [...records.values()]) {
      if (
        record.ownership === RESOURCE_OWNERSHIP.EXCLUSIVE &&
        record.owners.size === 0
      ) {
        outcomes.push(
          Object.freeze({
            id: record.id,
            ...dispose(record.id),
          }),
        );
      }
    }

    return Object.freeze(outcomes);
  }

  function getSnapshot() {
    const resources = [...records.values()].map((record) =>
      Object.freeze({
        id: record.id,
        type: record.type,
        ownership: record.ownership,
        referenceCount: record.owners.size,
        ownerIds: Object.freeze([...record.owners]),
      }),
    );

    const summary = {};

    for (const type of RESOURCE_TYPES) {
      const entries = resources.filter((resource) => resource.type === type);

      summary[type] = Object.freeze({
        ...totals.get(type),

        active: entries.length,

        exclusiveActive: entries.filter(
          (entry) => entry.ownership === RESOURCE_OWNERSHIP.EXCLUSIVE,
        ).length,

        sharedActive: entries.filter(
          (entry) => entry.ownership === RESOURCE_OWNERSHIP.SHARED,
        ).length,

        externalActive: entries.filter(
          (entry) => entry.ownership === RESOURCE_OWNERSHIP.EXTERNAL,
        ).length,

        unreferenced: entries.filter((entry) => entry.referenceCount === 0)
          .length,
      });
    }

    return Object.freeze({
      activeResources: records.size,
      resources: Object.freeze(resources),
      summary: Object.freeze(summary),
    });
  }

  return Object.freeze({
    register,
    acquire,
    release,
    dispose,
    detach,
    disposeReleasedExclusiveResources,
    getSnapshot,
    has: (id) => records.has(id),
    getSize: () => records.size,
  });
}

/* =========================================================
 * 16. Lifecycle cleanup tracker
 *
 * Cleanup callbacks must be synchronous.
 * Failed callbacks remain registered for inspection.
 * ======================================================= */

export function createWorkspaceLifecycleTracker(options = EMPTY_OBJECT) {
  const config = normalizeWorkspacePerformanceConfig(options);

  const entries = new Map();

  const totals = new Map(
    [...LIFECYCLE_TYPES].map((type) => [
      type,
      {
        created: 0,
        disposed: 0,
        errors: 0,
      },
    ]),
  );

  function register({
    id,
    type = LIFECYCLE_TYPE.CUSTOM,
    cleanup: cleanupCallback,
  } = EMPTY_OBJECT) {
    if (
      !isValidIdentifier(id) ||
      !LIFECYCLE_TYPES.has(type) ||
      typeof cleanupCallback !== "function"
    ) {
      return createOutcome(false, "invalid-lifecycle-entry");
    }

    if (entries.has(id)) {
      return createOutcome(false, "duplicate-lifecycle-entry");
    }

    if (entries.size >= config.maximumLifecycleEntries) {
      return createOutcome(false, "lifecycle-limit-exceeded");
    }

    entries.set(id, {
      id,
      type,
      cleanup: cleanupCallback,
      cleaning: false,
    });

    totals.get(type).created += 1;

    return createOutcome(true);
  }

  function cleanup(id) {
    const entry = entries.get(id);

    if (!entry || entry.cleaning) {
      return createOutcome(false, "lifecycle-entry-unavailable");
    }

    entry.cleaning = true;

    try {
      const result = entry.cleanup();

      if (typeof result?.then === "function") {
        Promise.resolve(result).catch(() => {});

        throw new Error("Asynchronous cleanup callbacks are unsupported.");
      }

      entries.delete(id);

      totals.get(entry.type).disposed += 1;

      return createOutcome(true);
    } catch (error) {
      totals.get(entry.type).errors += 1;

      return createOutcome(false, "cleanup-failed", {
        message: normalizeError(error),
      });
    } finally {
      entry.cleaning = false;
    }
  }

  function cleanupAll() {
    const ids = [...entries.keys()].reverse();

    return Object.freeze(
      ids.map((id) =>
        Object.freeze({
          id,
          ...cleanup(id),
        }),
      ),
    );
  }

  function getSnapshot() {
    const activeEntries = [...entries.values()].map(({ id, type }) =>
      Object.freeze({ id, type }),
    );

    const summary = {};

    for (const type of LIFECYCLE_TYPES) {
      summary[type] = Object.freeze({
        ...totals.get(type),

        active: activeEntries.filter((entry) => entry.type === type).length,

        exclusiveOwnership: true,
      });
    }

    return Object.freeze({
      activeEntries: entries.size,
      entries: Object.freeze(activeEntries),
      summary: Object.freeze(summary),
    });
  }

  return Object.freeze({
    register,
    cleanup,
    cleanupAll,
    getSnapshot,
    has: (id) => entries.has(id),
    getSize: () => entries.size,
  });
}

/* =========================================================
 * 17. Tracked event listeners
 *
 * Each registration owns a unique wrapper callback.
 * Caller-provided callbacks are never removed directly.
 * ======================================================= */

export function registerWorkspaceEventListener({
  tracker,
  id,
  target,
  eventName,
  listener,
  options = false,
} = EMPTY_OBJECT) {
  if (
    typeof tracker?.register !== "function" ||
    typeof tracker?.cleanup !== "function" ||
    typeof target?.addEventListener !== "function" ||
    typeof target?.removeEventListener !== "function" ||
    typeof listener !== "function" ||
    !isValidIdentifier(eventName)
  ) {
    return createOutcome(false, "invalid-listener-contract");
  }

  const capture =
    typeof options === "boolean" ? options : options?.capture === true;

  // Automatic removal cannot be reliably tracked here.
  if (options?.once === true || options?.signal) {
    return createOutcome(false, "automatic-listener-removal-unsupported");
  }

  const wrappedListener = function (...args) {
    return listener.apply(this, args);
  };

  let attached = false;

  const registration = tracker.register({
    id,
    type: LIFECYCLE_TYPE.LISTENER,

    cleanup() {
      if (attached) {
        target.removeEventListener(eventName, wrappedListener, capture);

        attached = false;
      }
    },
  });

  if (!registration.success) {
    return registration;
  }

  try {
    target.addEventListener(eventName, wrappedListener, options);

    attached = true;

    return createOutcome(true);
  } catch (error) {
    tracker.cleanup(id);

    return createOutcome(false, "listener-registration-failed", {
      message: normalizeError(error),
    });
  }
}

/* =========================================================
 * 18. Tracked subscriptions
 *
 * Accepts an existing unsubscribe callback.
 * Does not create an additional Zustand subscription.
 * ======================================================= */

export function registerWorkspaceSubscription({
  tracker,
  id,
  unsubscribe,
} = EMPTY_OBJECT) {
  if (
    typeof tracker?.register !== "function" ||
    typeof unsubscribe !== "function"
  ) {
    return createOutcome(false, "invalid-subscription-contract");
  }

  return tracker.register({
    id,
    type: LIFECYCLE_TYPE.SUBSCRIPTION,
    cleanup: unsubscribe,
  });
}

/* =========================================================
 * 19. Animation frame lifecycle management
 *
 * Intended for explicit non-R3F animation work.
 * Do not create a second render loop for the CAD Canvas.
 * ======================================================= */

export function createWorkspaceAnimationFrameController({
  tracker,
  id,
  onFrame,
  requestFrame = globalThis.requestAnimationFrame?.bind(globalThis),
  cancelFrame = globalThis.cancelAnimationFrame?.bind(globalThis),
  onError,
} = EMPTY_OBJECT) {
  let running = false;
  let frameId = null;

  function notifyError(error) {
    if (typeof onError === "function") {
      onError(error);
    }
  }

  function stopInternal() {
    running = false;

    if (frameId !== null) {
      cancelFrame(frameId);

      frameId = null;
    }
  }

  function tick(timestamp) {
    frameId = null;

    if (!running) {
      return;
    }

    try {
      onFrame(timestamp);

      if (running) {
        frameId = requestFrame(tick);
      }
    } catch (error) {
      running = false;

      tracker.cleanup(id);

      notifyError(error);
    }
  }

  function start() {
    if (running) {
      return createOutcome(false, "animation-already-running");
    }

    if (
      typeof tracker?.register !== "function" ||
      typeof tracker?.cleanup !== "function" ||
      typeof onFrame !== "function" ||
      typeof requestFrame !== "function" ||
      typeof cancelFrame !== "function"
    ) {
      return createOutcome(false, "animation-unavailable");
    }

    const registration = tracker.register({
      id,
      type: LIFECYCLE_TYPE.ANIMATION_FRAME,
      cleanup: stopInternal,
    });

    if (!registration.success) {
      return registration;
    }

    try {
      running = true;
      frameId = requestFrame(tick);

      return createOutcome(true);
    } catch (error) {
      tracker.cleanup(id);

      return createOutcome(false, "animation-start-failed", {
        message: normalizeError(error),
      });
    }
  }

  function stop() {
    if (typeof tracker?.cleanup !== "function") {
      return createOutcome(false, "animation-unavailable");
    }

    return tracker.cleanup(id);
  }

  return Object.freeze({
    start,
    stop,
    isRunning: () => running,
  });
}

/* =========================================================
 * 20. Workspace mount/unmount timing
 *
 * A measurement only exists when explicitly recorded.
 * ======================================================= */

export function createWorkspaceLifecycleMonitor(options = EMPTY_OBJECT) {
  const clock = resolveClock(options.clock);

  let phase = "idle";

  let mountStartedAt = null;
  let mountDurationMs = null;

  let unmountStartedAt = null;
  let unmountDurationMs = null;

  function beginMount() {
    if (phase !== "idle" && phase !== "unmounted") {
      return false;
    }

    mountStartedAt = readClock(clock);
    mountDurationMs = null;
    unmountStartedAt = null;
    unmountDurationMs = null;

    phase = "mounting";

    return true;
  }

  function completeMount() {
    if (phase !== "mounting") {
      return false;
    }

    mountDurationMs = Math.max(0, readClock(clock) - mountStartedAt);

    phase = "mounted";

    return true;
  }

  function beginUnmount() {
    if (phase !== "mounted" && phase !== "mounting") {
      return false;
    }

    unmountStartedAt = readClock(clock);

    phase = "unmounting";

    return true;
  }

  function completeUnmount() {
    if (phase !== "unmounting") {
      return false;
    }

    unmountDurationMs = Math.max(0, readClock(clock) - unmountStartedAt);

    phase = "unmounted";

    return true;
  }

  function getSnapshot() {
    return Object.freeze({
      phase,

      mounted: phase === "mounted",

      unmounted: phase === "unmounted",

      mountDurationMs: roundNumber(mountDurationMs),

      unmountDurationMs: roundNumber(unmountDurationMs),
    });
  }

  return Object.freeze({
    beginMount,
    completeMount,
    beginUnmount,
    completeUnmount,
    getSnapshot,
  });
}

/* =========================================================
 * 21. Browser memory observations
 *
 * performance.memory is non-standard and unavailable
 * in many browsers.
 *
 * JavaScript heap size is not total process or GPU memory.
 * ======================================================= */

export function captureWorkspaceMemoryInfo(
  performanceSource = globalThis.performance,
) {
  const memory = performanceSource?.memory;

  if (
    !isObject(memory) ||
    !isNonNegativeNumber(memory.usedJSHeapSize) ||
    !isNonNegativeNumber(memory.totalJSHeapSize) ||
    !isPositiveNumber(memory.jsHeapSizeLimit) ||
    memory.usedJSHeapSize > memory.totalJSHeapSize
  ) {
    return Object.freeze({
      available: false,
      source: null,
      usedBytes: null,
      totalBytes: null,
      limitBytes: null,
      usageRatio: null,
    });
  }

  return Object.freeze({
    available: true,
    source: "performance.memory",

    usedBytes: memory.usedJSHeapSize,
    totalBytes: memory.totalJSHeapSize,
    limitBytes: memory.jsHeapSizeLimit,

    usedMiB: roundNumber(memory.usedJSHeapSize / 1024 ** 2),

    usageRatio: roundNumber(memory.usedJSHeapSize / memory.jsHeapSizeLimit),
  });
}

/* =========================================================
 * 22. Device pixel ratio recommendations
 *
 * Recommendations are not applied automatically.
 * ======================================================= */

export function recommendWorkspaceDevicePixelRatio({
  frameStatistics,
  devicePixelRatio,
  currentDPR,
  options = EMPTY_OBJECT,
} = EMPTY_OBJECT) {
  const config = normalizeWorkspacePerformanceConfig(options);

  if (
    frameStatistics?.sufficientSamples !== true ||
    !isPositiveNumber(frameStatistics.averageFPS) ||
    !isPositiveNumber(devicePixelRatio) ||
    !isPositiveNumber(currentDPR)
  ) {
    return Object.freeze({
      available: false,
      recommendedDPR: null,
      shouldChange: false,
      reason: "insufficient-performance-evidence",
    });
  }

  const level = classifyWorkspaceFramePerformance(
    frameStatistics.averageFPS,
    config,
  );

  const deviceLimit = Math.min(config.maximumDPR, devicePixelRatio);

  const effectiveMinimum = Math.min(config.minimumDPR, deviceLimit);

  let preferredDPR = currentDPR;

  if (level === PERFORMANCE_LEVEL.POOR) {
    preferredDPR = Math.min(currentDPR, config.lowQualityDPR);
  } else if (level === PERFORMANCE_LEVEL.MODERATE) {
    preferredDPR = Math.min(currentDPR, config.mediumQualityDPR);
  }

  const recommendedDPR = clamp(preferredDPR, effectiveMinimum, deviceLimit);

  return Object.freeze({
    available: true,
    level,

    currentDPR,

    recommendedDPR: roundNumber(recommendedDPR),

    shouldChange: Math.abs(currentDPR - recommendedDPR) > 0.01,

    reason:
      recommendedDPR < currentDPR
        ? "reduce-pixel-rendering-cost"
        : "retain-current-quality-within-device-limits",

    automaticallyApplied: false,
  });
}

/* =========================================================
 * 23. Viewport quality recommendations
 * ======================================================= */

export function recommendWorkspaceViewportQuality(
  frameStatistics,
  options = EMPTY_OBJECT,
) {
  if (
    frameStatistics?.sufficientSamples !== true ||
    !isPositiveNumber(frameStatistics.averageFPS)
  ) {
    return Object.freeze({
      available: false,
      quality: null,
      recommendations: EMPTY_ARRAY,
      automaticallyApplied: false,
    });
  }

  const level = classifyWorkspaceFramePerformance(
    frameStatistics.averageFPS,
    options,
  );

  let quality = VIEWPORT_QUALITY.HIGH;

  let recommendations = [
    "Retain current viewport quality.",
    "Continue measuring during representative interactions.",
  ];

  if (level === PERFORMANCE_LEVEL.MODERATE) {
    quality = VIEWPORT_QUALITY.MEDIUM;

    recommendations = [
      "Review device pixel ratio.",
      "Review unnecessary scene updates.",
      "Review optional visual effects.",
      "Profile expensive component renders.",
    ];
  }

  if (level === PERFORMANCE_LEVEL.POOR) {
    quality = VIEWPORT_QUALITY.LOW;

    recommendations = [
      "Consider reducing viewport device pixel ratio.",
      "Review preview mesh complexity.",
      "Review optional shadows and visual effects.",
      "Review repeated geometry and material creation.",
      "Profile expensive Zustand selectors.",
      "Inspect main-thread and GPU bottlenecks.",
    ];
  }

  return Object.freeze({
    available: true,
    quality,
    level,
    recommendations: Object.freeze(recommendations),
    automaticallyApplied: false,

    preserveModelAccuracy: true,
    preserveCoordinateSystem: true,
    preserveWorkspaceState: true,
  });
}

/* =========================================================
 * 24. Preview cleanup evidence adapter
 *
 * Converts tracked resource observations into the
 * established Step 4.3.4 cleanup diagnostic contract.
 *
 * Shared/external ownership remains distinguishable.
 * ======================================================= */

export function createWorkspaceResourceCleanupEvidence({
  resourceSnapshot,
  lifecycleSnapshot,
  unmounted,
} = EMPTY_OBJECT) {
  const evidence = {
    unmounted: unmounted === true,
  };

  const resourceMapping = {
    geometries: RESOURCE_TYPE.GEOMETRY,
    materials: RESOURCE_TYPE.MATERIAL,
    textures: RESOURCE_TYPE.TEXTURE,
  };

  for (const [name, type] of Object.entries(resourceMapping)) {
    const source = resourceSnapshot?.summary?.[type];

    if (!source) {
      continue;
    }

    evidence[name] = Object.freeze({
      created: source.registered,

      disposed: source.disposed + source.detached,

      active: source.active,

      exclusiveOwnership:
        source.sharedActive === 0 && source.externalActive === 0,
    });
  }

  const lifecycleMapping = {
    listeners: LIFECYCLE_TYPE.LISTENER,
    subscriptions: LIFECYCLE_TYPE.SUBSCRIPTION,
    animationFrames: LIFECYCLE_TYPE.ANIMATION_FRAME,
  };

  for (const [name, type] of Object.entries(lifecycleMapping)) {
    const source = lifecycleSnapshot?.summary?.[type];

    if (source) {
      evidence[name] = Object.freeze({
        created: source.created,
        disposed: source.disposed,
        active: source.active,
        exclusiveOwnership: true,
      });
    }
  }

  return Object.freeze(evidence);
}

/* =========================================================
 * 25. Diagnostic result helpers
 * ======================================================= */

function performanceResult(
  id,
  category,
  name,
  status,
  message,
  details = null,
) {
  return createDiagnosticResult({
    id: `performance.${id}`,
    category,
    name,
    status,
    message,
    details,

    severity:
      status === DIAGNOSTIC_STATUS.FAILED
        ? DIAGNOSTIC_SEVERITY.HIGH
        : status === DIAGNOSTIC_STATUS.WARNING
          ? DIAGNOSTIC_SEVERITY.MEDIUM
          : DIAGNOSTIC_SEVERITY.INFO,
  });
}

function unverified(id, category, name, message) {
  return performanceResult(
    id,
    category,
    name,
    DIAGNOSTIC_STATUS.UNVERIFIED,
    message,
  );
}

/* =========================================================
 * 26. Frame performance diagnostics
 * ======================================================= */

export function diagnoseWorkspaceFramePerformance(
  statistics,
  options = EMPTY_OBJECT,
) {
  const category = PERFORMANCE_CATEGORY.FRAME;

  if (
    statistics?.available !== true ||
    statistics?.sufficientSamples !== true ||
    !isPositiveNumber(statistics.averageFPS)
  ) {
    return Object.freeze([
      unverified(
        "frame.samples",
        category,
        "Frame performance",
        "Insufficient frame performance observations.",
      ),
    ]);
  }

  const config = normalizeWorkspacePerformanceConfig(options);

  const acceptable = statistics.averageFPS >= config.goodFPS;

  const results = [
    performanceResult(
      "frame.fps",
      category,
      "Average viewport FPS",

      acceptable ? DIAGNOSTIC_STATUS.PASSED : DIAGNOSTIC_STATUS.WARNING,

      acceptable
        ? "Observed average FPS meets the configured threshold."
        : "Observed average FPS is below the configured threshold.",

      {
        averageFPS: statistics.averageFPS,
        threshold: config.goodFPS,
      },
    ),
  ];

  if (isNonNegativeNumber(statistics.frameTime?.p95)) {
    const acceptableP95 =
      statistics.frameTime.p95 <= config.slowFrameThresholdMs;

    results.push(
      performanceResult(
        "frame.p95",
        category,
        "95th percentile frame time",

        acceptableP95 ? DIAGNOSTIC_STATUS.PASSED : DIAGNOSTIC_STATUS.WARNING,

        acceptableP95
          ? "Frame-time percentile meets the configured threshold."
          : "Slow frames may affect viewport responsiveness.",

        {
          p95: statistics.frameTime.p95,
          threshold: config.slowFrameThresholdMs,
        },
      ),
    );
  } else {
    results.push(
      unverified(
        "frame.p95",
        category,
        "95th percentile frame time",
        "Frame-time percentile was not supplied.",
      ),
    );
  }

  return Object.freeze(results);
}

/* =========================================================
 * 27. Render diagnostics
 * ======================================================= */

export function diagnoseWorkspaceRenderPerformance(snapshot) {
  const category = PERFORMANCE_CATEGORY.RENDER;

  if (
    !Array.isArray(snapshot?.components) ||
    snapshot.components.length === 0
  ) {
    return Object.freeze([
      unverified(
        "render.observations",
        category,
        "Component render performance",
        "No component render observations were supplied.",
      ),
    ]);
  }

  return Object.freeze(
    snapshot.components.map((component, index) =>
      performanceResult(
        `render.component.${index}`,
        category,
        `Component: ${component.id}`,

        component.slowCount > 0
          ? DIAGNOSTIC_STATUS.WARNING
          : DIAGNOSTIC_STATUS.PASSED,

        component.slowCount > 0
          ? "Slow component renders were observed."
          : "No slow renders were observed in the supplied measurements.",

        {
          ...component,

          possibleRedundantRenderCount: component.stableCount,

          redundantRendersConfirmed: false,
        },
      ),
    ),
  );
}

/* =========================================================
 * 28. Selector diagnostics
 * ======================================================= */

export function diagnoseWorkspaceSelectorPerformance(snapshot) {
  const category = PERFORMANCE_CATEGORY.SELECTOR;

  if (!Array.isArray(snapshot?.selectors) || snapshot.selectors.length === 0) {
    return Object.freeze([
      unverified(
        "selector.observations",
        category,
        "Zustand selector performance",
        "No selector observations were supplied.",
      ),
    ]);
  }

  return Object.freeze(
    snapshot.selectors.map((selector, index) =>
      performanceResult(
        `selector.entry.${index}`,
        category,
        `Selector: ${selector.id}`,

        selector.errorCount > 0
          ? DIAGNOSTIC_STATUS.FAILED
          : selector.slowCount > 0
            ? DIAGNOSTIC_STATUS.WARNING
            : DIAGNOSTIC_STATUS.PASSED,

        selector.errorCount > 0
          ? "Selector instrumentation observed errors."
          : selector.slowCount > 0
            ? "Slow selector executions were observed."
            : "No slow selector executions were observed.",

        selector,
      ),
    ),
  );
}

/* =========================================================
 * 29. Memory diagnostics
 * ======================================================= */

export function diagnoseWorkspaceMemoryPerformance(
  memory,
  options = EMPTY_OBJECT,
) {
  const category = PERFORMANCE_CATEGORY.MEMORY;

  if (memory?.available !== true || !isNonNegativeNumber(memory.usageRatio)) {
    return Object.freeze([
      unverified(
        "memory.heap",
        category,
        "JavaScript heap usage",
        "Browser heap information is unavailable.",
      ),
    ]);
  }

  const config = normalizeWorkspacePerformanceConfig(options);

  const highUsage = memory.usageRatio >= config.memoryWarningRatio;

  return Object.freeze([
    performanceResult(
      "memory.heap",
      category,
      "JavaScript heap usage",

      highUsage ? DIAGNOSTIC_STATUS.WARNING : DIAGNOSTIC_STATUS.PASSED,

      highUsage
        ? "Observed heap usage exceeds the warning threshold."
        : "Observed heap usage is below the warning threshold.",

      memory,
    ),
  ]);
}

/* =========================================================
 * 30. Resource performance diagnostics
 * ======================================================= */

export function diagnoseWorkspaceResourcePerformance({
  resourceSnapshot,
  lifecycleSnapshot,
  unmounted,
} = EMPTY_OBJECT) {
  const category = PERFORMANCE_CATEGORY.RESOURCE;

  const checks = [];

  if (!resourceSnapshot?.summary) {
    checks.push(
      unverified(
        "resource.registry",
        category,
        "Resource registry",
        "Resource tracking observations were not supplied.",
      ),
    );
  } else {
    for (const type of RESOURCE_TYPES) {
      const summary = resourceSnapshot.summary[type];

      if (!summary) {
        checks.push(
          unverified(
            `resource.${type}`,
            category,
            `Tracked ${type} resources`,
            "Resource type observations were not supplied.",
          ),
        );

        continue;
      }

      const retainedExclusive =
        unmounted === true && summary.exclusiveActive > 0;

      const failed = retainedExclusive || summary.disposalErrors > 0;

      checks.push(
        performanceResult(
          `resource.${type}`,
          category,
          `Tracked ${type} resources`,

          failed
            ? DIAGNOSTIC_STATUS.FAILED
            : summary.unreferenced > 0
              ? DIAGNOSTIC_STATUS.WARNING
              : DIAGNOSTIC_STATUS.PASSED,

          failed
            ? "Resource disposal errors or retained exclusive resources were observed."
            : summary.unreferenced > 0
              ? "Unreferenced resources require ownership review."
              : "No resource ownership issue was detected in the supplied observations.",

          summary,
        ),
      );
    }
  }

  const cleanupEvidence = createWorkspaceResourceCleanupEvidence({
    resourceSnapshot,
    lifecycleSnapshot,
    unmounted,
  });

  checks.push(...diagnosePreviewResourceCleanup(cleanupEvidence));

  return Object.freeze(checks);
}

/* =========================================================
 * 31. Workspace lifecycle diagnostics
 * ======================================================= */

export function diagnoseWorkspaceLifecyclePerformance(
  snapshot,
  options = EMPTY_OBJECT,
) {
  const config = normalizeWorkspacePerformanceConfig(options);

  const category = PERFORMANCE_CATEGORY.LIFECYCLE;

  const measurements = [
    {
      id: "mount",
      name: "Workspace mount duration",
      duration: snapshot?.mountDurationMs,
      threshold: config.maximumMountDurationMs,
    },
    {
      id: "unmount",
      name: "Workspace unmount duration",
      duration: snapshot?.unmountDurationMs,
      threshold: config.maximumUnmountDurationMs,
    },
  ];

  return Object.freeze(
    measurements.map((measurement) => {
      if (!isNonNegativeNumber(measurement.duration)) {
        return unverified(
          `lifecycle.${measurement.id}`,
          category,
          measurement.name,
          "Lifecycle duration has not been observed.",
        );
      }

      const acceptable = measurement.duration <= measurement.threshold;

      return performanceResult(
        `lifecycle.${measurement.id}`,
        category,
        measurement.name,

        acceptable ? DIAGNOSTIC_STATUS.PASSED : DIAGNOSTIC_STATUS.WARNING,

        acceptable
          ? "Lifecycle duration meets the configured threshold."
          : "Lifecycle duration exceeds the configured threshold.",

        {
          durationMs: measurement.duration,
          thresholdMs: measurement.threshold,
        },
      );
    }),
  );
}

/* =========================================================
 * 32. Renderer diagnostics
 * ======================================================= */

export function diagnoseWorkspaceRendererPerformance(rendererInfo) {
  const category = PERFORMANCE_CATEGORY.VIEWPORT;

  if (rendererInfo?.available !== true) {
    return Object.freeze([
      unverified(
        "renderer.info",
        category,
        "Three.js renderer observations",
        "Renderer information was not supplied.",
      ),
    ]);
  }

  const counts = [
    rendererInfo.memory?.geometries,
    rendererInfo.memory?.textures,
    rendererInfo.render?.calls,
    rendererInfo.render?.triangles,
  ];

  if (!counts.every((value) => Number.isSafeInteger(value) && value >= 0)) {
    return Object.freeze([
      unverified(
        "renderer.info",
        category,
        "Three.js renderer observations",
        "Renderer counters are incomplete.",
      ),
    ]);
  }

  return Object.freeze([
    performanceResult(
      "renderer.info",
      category,
      "Three.js renderer observations",
      DIAGNOSTIC_STATUS.PASSED,
      "Renderer counters are available. Rendering efficiency requires workload-specific comparison.",
      rendererInfo,
    ),
  ]);
}

/* =========================================================
 * 33. Consolidated performance diagnostic runner
 * ======================================================= */

export function runWorkspacePerformanceDiagnostics(
  context = EMPTY_OBJECT,
  options = EMPTY_OBJECT,
) {
  const config = normalizeWorkspacePerformanceConfig(options);

  const checks = [];

  function append(id, callback) {
    try {
      const results = callback();

      if (!Array.isArray(results)) {
        throw new TypeError("Diagnostic results must be an array.");
      }

      checks.push(...results);
    } catch (error) {
      checks.push(
        performanceResult(
          `execution.${id}`,
          PERFORMANCE_CATEGORY.INTEGRATION,
          `Performance diagnostic: ${id}`,
          DIAGNOSTIC_STATUS.FAILED,
          normalizeError(error),
        ),
      );
    }
  }

  append("frame", () =>
    diagnoseWorkspaceFramePerformance(context.frameStatistics, config),
  );

  append("render", () =>
    diagnoseWorkspaceRenderPerformance(context.renderSnapshot),
  );

  append("selector", () =>
    diagnoseWorkspaceSelectorPerformance(context.selectorSnapshot),
  );

  append("renderer", () =>
    diagnoseWorkspaceRendererPerformance(context.rendererInfo),
  );

  append("memory", () =>
    diagnoseWorkspaceMemoryPerformance(context.memory, config),
  );

  append("resource", () =>
    diagnoseWorkspaceResourcePerformance({
      resourceSnapshot: context.resourceSnapshot,
      lifecycleSnapshot: context.lifecycleSnapshot,
      unmounted: context.lifecycle?.unmounted,
    }),
  );

  append("lifecycle", () =>
    diagnoseWorkspaceLifecyclePerformance(context.lifecycle, config),
  );

  const report = createWorkspaceDiagnosticReport(checks, options);

  return Object.freeze({
    ...report,

    version: WORKSPACE_PERFORMANCE_VERSION,

    phase: "4.3.5",

    diagnosticType: "workspace-performance",

    recommendations: Object.freeze({
      viewport: recommendWorkspaceViewportQuality(
        context.frameStatistics,
        config,
      ),

      devicePixelRatio: recommendWorkspaceDevicePixelRatio({
        frameStatistics: context.frameStatistics,
        devicePixelRatio: context.devicePixelRatio,
        currentDPR: context.currentDPR,
        options: config,
      }),
    }),

    restrictions: Object.freeze({
      ...report.restrictions,

      liveWorkspaceStateModified: false,
      renderingSettingsModified: false,
      geometryEngineInitialized: false,
      geometryWorkerExecuted: false,
      projectPersistenceEnabled: false,
      phase3DeferredSteps: 5,
    }),
  });
}

/* =========================================================
 * 34. Centralized workspace performance session
 *
 * Create one session per workspace lifecycle.
 * No global singleton and no automatic monitoring loop.
 * ======================================================= */

export function createWorkspacePerformanceSession(options = EMPTY_OBJECT) {
  const config = normalizeWorkspacePerformanceConfig(options);

  const trackerOptions = {
    ...config,
    clock: options.clock,
  };

  const frames = createWorkspaceFrameMonitor(trackerOptions);

  const renders = createWorkspaceRenderTracker(trackerOptions);

  const selectors = createWorkspaceSelectorTracker(trackerOptions);

  const resources = createWorkspaceResourceTracker(trackerOptions);

  const lifecycleEntries = createWorkspaceLifecycleTracker(trackerOptions);

  const lifecycle = createWorkspaceLifecycleMonitor(trackerOptions);

  let rendererInfo = null;
  let memory = null;

  function captureRenderer(renderer) {
    rendererInfo = captureWorkspaceRendererInfo(renderer);

    return rendererInfo;
  }

  function captureMemory(performanceSource) {
    memory = captureWorkspaceMemoryInfo(performanceSource);

    return memory;
  }

  function getSnapshot() {
    return Object.freeze({
      version: WORKSPACE_PERFORMANCE_VERSION,

      frameStatistics: frames.getSnapshot(),

      renderSnapshot: renders.getSnapshot(),

      selectorSnapshot: selectors.getSnapshot(),

      resourceSnapshot: resources.getSnapshot(),

      lifecycleSnapshot: lifecycleEntries.getSnapshot(),

      lifecycle: lifecycle.getSnapshot(),

      rendererInfo,
      memory,
    });
  }

  function diagnose({ currentDPR, devicePixelRatio } = EMPTY_OBJECT) {
    return runWorkspacePerformanceDiagnostics(
      {
        ...getSnapshot(),
        currentDPR,
        devicePixelRatio,
      },
      config,
    );
  }

  function beginMount() {
    if (!lifecycle.beginMount()) {
      return false;
    }

    frames.reset();
    renders.reset();
    selectors.reset();

    rendererInfo = null;
    memory = null;

    return true;
  }

  function completeMount() {
    if (!lifecycle.completeMount()) {
      return false;
    }

    frames.start();

    return true;
  }

  function beginUnmount() {
    if (!lifecycle.beginUnmount()) {
      return false;
    }

    frames.stop();

    return true;
  }

  function completeUnmount() {
    return lifecycle.completeUnmount();
  }

  return Object.freeze({
    config,

    frames,
    renders,
    selectors,
    resources,
    lifecycleEntries,
    lifecycle,

    captureRenderer,
    captureMemory,
    getSnapshot,
    diagnose,

    beginMount,
    completeMount,
    beginUnmount,
    completeUnmount,
  });
}

/* =========================================================
 * 35. Isolated fixture helpers
 *
 * These fixtures do not allocate Three.js resources.
 * ======================================================= */

function createFixtureResource(type = RESOURCE_TYPE.GEOMETRY) {
  let disposalCount = 0;

  const resource = {
    isBufferGeometry: type === RESOURCE_TYPE.GEOMETRY,

    isMaterial: type === RESOURCE_TYPE.MATERIAL,

    isTexture: type === RESOURCE_TYPE.TEXTURE,

    dispose() {
      disposalCount += 1;
    },

    getDisposalCount() {
      return disposalCount;
    },
  };

  return resource;
}

function createFixtureClock() {
  let time = 0;

  return {
    now: () => time,

    advance(milliseconds) {
      time += milliseconds;

      return time;
    },
  };
}

/* =========================================================
 * 36. Isolated development self-checks
 * ======================================================= */

export function runWorkspacePerformanceSelfChecks() {
  const checks = [];

  function check(id, name, callback) {
    checks.push(
      executeWorkspaceDiagnostic(
        {
          id: `performance.self-check.${id}`,
          category: PERFORMANCE_CATEGORY.INTEGRATION,
          name,
        },
        callback,
      ),
    );
  }

  check("configuration", "Default performance configuration is valid", () => {
    const config = normalizeWorkspacePerformanceConfig();

    return config.targetFPS === 60 && config.maximumFrameSamples === 300;
  });

  check(
    "configuration-limits",
    "Configuration limits remain consistent",
    () => {
      const config = normalizeWorkspacePerformanceConfig({
        maximumFrameSamples: 10,
        minimumFrameSamples: 100,
      });

      return config.minimumFrameSamples === 10;
    },
  );

  check("buffer", "Sample buffer stores valid values", () => {
    const buffer = createPerformanceSampleBuffer(3);

    buffer.push(10);
    buffer.push(20);

    return buffer.getSize() === 2;
  });

  check("buffer-bounded", "Sample buffer enforces its capacity", () => {
    const buffer = createPerformanceSampleBuffer(2);

    buffer.push(10);
    buffer.push(20);
    buffer.push(30);

    return buffer.getSize() === 2 && buffer.values().join(",") === "20,30";
  });

  check("buffer-invalid", "Invalid sample values are rejected", () => {
    const buffer = createPerformanceSampleBuffer();

    return (
      buffer.push(NaN) === false &&
      buffer.push(-1) === false &&
      buffer.getSize() === 0
    );
  });

  check("buffer-reset", "Sample buffer reset clears measurements", () => {
    const buffer = createPerformanceSampleBuffer();

    buffer.push(10);
    buffer.clear();

    return buffer.getSize() === 0 && buffer.getTotalSamples() === 0;
  });

  check("statistics", "Average frame-time statistics are calculated", () => {
    const result = calculatePerformanceStatistics([10, 20, 30]);

    return (
      result.average === 20 && result.minimum === 10 && result.maximum === 30
    );
  });

  check(
    "percentile",
    "Percentile interpolation is correct",
    () => calculatePerformancePercentile([10, 20, 30], 50) === 20,
  );

  check(
    "empty-statistics",
    "Empty measurements remain unavailable",
    () => calculatePerformanceStatistics([]).available === false,
  );

  check("frame-fps", "Average FPS is calculated from elapsed time", () => {
    const result = calculateWorkspaceFrameStatistics(Array(60).fill(1000 / 60));

    return result.averageFPS === 60 && result.sufficientSamples === true;
  });

  check("frame-slow", "Slow frames are counted", () => {
    const result = calculateWorkspaceFrameStatistics([10, 50], {
      minimumFrameSamples: 1,
    });

    return result.slowFrameCount === 1;
  });

  check(
    "frame-monitor",
    "Frame monitor records seconds as milliseconds",
    () => {
      const monitor = createWorkspaceFrameMonitor();

      monitor.start();
      monitor.recordDeltaSeconds(0.02);

      return monitor.getSamples()[0] === 20;
    },
  );

  check("frame-monitor-stop", "Stopped monitor rejects new samples", () => {
    const monitor = createWorkspaceFrameMonitor();

    monitor.start();
    monitor.stop();

    return monitor.recordFrameTime(16) === false;
  });

  check(
    "frame-timestamp",
    "Timestamp observations calculate elapsed time",
    () => {
      const monitor = createWorkspaceFrameMonitor();

      monitor.start();
      monitor.recordTimestamp(100);
      monitor.recordTimestamp(120);

      return monitor.getSamples()[0] === 20;
    },
  );

  check(
    "frame-interruption",
    "Long interruptions are tracked separately",
    () => {
      const monitor = createWorkspaceFrameMonitor();

      monitor.start();
      monitor.recordFrameTime(5000);

      return (
        monitor.getSnapshot().interruptedFrames === 1 &&
        monitor.getSamples().length === 0
      );
    },
  );

  check(
    "render-tracker",
    "Render tracker records component measurements",
    () => {
      const tracker = createWorkspaceRenderTracker();

      tracker.recordRender({
        id: "WorkspaceScene",
        actualDuration: 10,
      });

      return tracker.getSnapshot().components[0].count === 1;
    },
  );

  check("render-slow", "Slow component renders are counted", () => {
    const tracker = createWorkspaceRenderTracker();

    tracker.recordRender({
      id: "WorkspaceScene",
      actualDuration: 50,
    });

    return tracker.getSnapshot().components[0].slowCount === 1;
  });

  check("render-stable", "Stable input observations are tracked", () => {
    const tracker = createWorkspaceRenderTracker();

    tracker.recordRender({
      id: "WorkspaceProperties",
      actualDuration: 2,
      inputsChanged: false,
    });

    return tracker.getSnapshot().components[0].stableCount === 1;
  });

  check("selector", "Selector wrapper preserves the selected value", () => {
    const tracker = createWorkspaceSelectorTracker();

    const selector = tracker.wrapSelector(
      "active-object",
      (state) => state.activeObjectId,
    );

    return selector({ activeObjectId: "preview-1" }) === "preview-1";
  });

  check("selector-reference", "Stable selector results are detected", () => {
    const tracker = createWorkspaceSelectorTracker();

    const selector = tracker.wrapSelector(
      "active-object",
      (state) => state.activeObjectId,
    );

    selector({ activeObjectId: "preview-1" });
    selector({ activeObjectId: "preview-1" });

    return tracker.getSnapshot().selectors[0].stableCount === 1;
  });

  check("selector-duration", "Selector execution duration is measured", () => {
    const clock = createFixtureClock();

    const tracker = createWorkspaceSelectorTracker({
      clock: clock.now,
    });

    const selector = tracker.wrapSelector("fixture", (state) => {
      clock.advance(5);

      return state.value;
    });

    selector({ value: 1 });

    return tracker.getSnapshot().selectors[0].averageDurationMs === 5;
  });

  check(
    "resource-type",
    "Resource type is resolved correctly",
    () =>
      resolveWorkspaceResourceType(createFixtureResource()) ===
      RESOURCE_TYPE.GEOMETRY,
  );

  check("resource-register", "Resource registration succeeds", () => {
    const tracker = createWorkspaceResourceTracker();

    return tracker.register({
      id: "geometry-1",
      resource: createFixtureResource(),
      ownerId: "preview-1",
    }).success;
  });

  check(
    "resource-duplicate",
    "Duplicate resource identities are rejected",
    () => {
      const tracker = createWorkspaceResourceTracker();

      const resource = createFixtureResource();

      tracker.register({
        id: "geometry-1",
        resource,
        ownerId: "preview-1",
      });

      return !tracker.register({
        id: "geometry-2",
        resource,
        ownerId: "preview-2",
      }).success;
    },
  );

  check(
    "resource-shared",
    "Shared resource reference counting is supported",
    () => {
      const tracker = createWorkspaceResourceTracker();

      tracker.register({
        id: "geometry-1",
        resource: createFixtureResource(),
        ownership: RESOURCE_OWNERSHIP.SHARED,
        ownerId: "preview-1",
      });

      tracker.acquire("geometry-1", "preview-2");

      return tracker.getSnapshot().resources[0].referenceCount === 2;
    },
  );

  check(
    "resource-exclusive",
    "Exclusive resource rejects concurrent owners",
    () => {
      const tracker = createWorkspaceResourceTracker();

      tracker.register({
        id: "geometry-1",
        resource: createFixtureResource(),
        ownership: RESOURCE_OWNERSHIP.EXCLUSIVE,
        ownerId: "preview-1",
      });

      return !tracker.acquire("geometry-1", "preview-2").success;
    },
  );

  check("resource-in-use", "Referenced resources cannot be disposed", () => {
    const tracker = createWorkspaceResourceTracker();

    tracker.register({
      id: "geometry-1",
      resource: createFixtureResource(),
      ownership: RESOURCE_OWNERSHIP.EXCLUSIVE,
      ownerId: "preview-1",
    });

    return !tracker.dispose("geometry-1").success;
  });

  check(
    "resource-disposal",
    "Released exclusive resource can be disposed explicitly",
    () => {
      const tracker = createWorkspaceResourceTracker();

      const resource = createFixtureResource();

      tracker.register({
        id: "geometry-1",
        resource,
        ownership: RESOURCE_OWNERSHIP.EXCLUSIVE,
        ownerId: "preview-1",
      });

      tracker.release("geometry-1", "preview-1");

      const result = tracker.dispose("geometry-1");

      return (
        result.success &&
        resource.getDisposalCount() === 1 &&
        tracker.getSize() === 0
      );
    },
  );

  check(
    "resource-shared-disposal",
    "Shared resource disposal is rejected",
    () => {
      const tracker = createWorkspaceResourceTracker();

      const resource = createFixtureResource();

      tracker.register({
        id: "geometry-1",
        resource,
        ownership: RESOURCE_OWNERSHIP.SHARED,
        ownerId: "preview-1",
      });

      tracker.release("geometry-1", "preview-1");

      return (
        !tracker.dispose("geometry-1").success &&
        resource.getDisposalCount() === 0
      );
    },
  );

  check(
    "resource-detach",
    "External resource can be detached without disposal",
    () => {
      const tracker = createWorkspaceResourceTracker();

      const resource = createFixtureResource();

      tracker.register({
        id: "geometry-1",
        resource,
        ownerId: "preview-1",
      });

      tracker.release("geometry-1", "preview-1");

      return (
        tracker.detach("geometry-1").success &&
        resource.getDisposalCount() === 0
      );
    },
  );

  check(
    "lifecycle-register",
    "Lifecycle cleanup callback can be registered",
    () => {
      const tracker = createWorkspaceLifecycleTracker();

      return tracker.register({
        id: "listener-1",
        type: LIFECYCLE_TYPE.LISTENER,
        cleanup() {},
      }).success;
    },
  );

  check("lifecycle-cleanup", "Lifecycle cleanup executes once", () => {
    const tracker = createWorkspaceLifecycleTracker();

    let count = 0;

    tracker.register({
      id: "subscription-1",
      type: LIFECYCLE_TYPE.SUBSCRIPTION,
      cleanup() {
        count += 1;
      },
    });

    tracker.cleanup("subscription-1");
    tracker.cleanup("subscription-1");

    return count === 1 && tracker.getSize() === 0;
  });

  check(
    "lifecycle-failure",
    "Failed cleanup remains available for inspection",
    () => {
      const tracker = createWorkspaceLifecycleTracker();

      tracker.register({
        id: "cleanup-1",
        cleanup() {
          throw new Error("Fixture cleanup failure");
        },
      });

      return !tracker.cleanup("cleanup-1").success && tracker.has("cleanup-1");
    },
  );

  check(
    "lifecycle-order",
    "Cleanup callbacks execute in reverse registration order",
    () => {
      const tracker = createWorkspaceLifecycleTracker();

      const order = [];

      tracker.register({
        id: "first",
        cleanup() {
          order.push("first");
        },
      });

      tracker.register({
        id: "second",
        cleanup() {
          order.push("second");
        },
      });

      tracker.cleanupAll();

      return order.join(",") === "second,first";
    },
  );

  check("mount-duration", "Workspace mount duration is measured", () => {
    const clock = createFixtureClock();

    const monitor = createWorkspaceLifecycleMonitor({
      clock: clock.now,
    });

    monitor.beginMount();

    clock.advance(100);

    monitor.completeMount();

    return monitor.getSnapshot().mountDurationMs === 100;
  });

  check("unmount-duration", "Workspace unmount duration is measured", () => {
    const clock = createFixtureClock();

    const monitor = createWorkspaceLifecycleMonitor({
      clock: clock.now,
    });

    monitor.beginMount();
    monitor.completeMount();
    monitor.beginUnmount();

    clock.advance(50);

    monitor.completeUnmount();

    return (
      monitor.getSnapshot().unmountDurationMs === 50 &&
      monitor.getSnapshot().unmounted === true
    );
  });

  check(
    "memory-unavailable",
    "Unsupported memory API remains unavailable",
    () => captureWorkspaceMemoryInfo({}).available === false,
  );

  check("memory-ratio", "Heap usage ratio is calculated correctly", () => {
    const result = captureWorkspaceMemoryInfo({
      memory: {
        usedJSHeapSize: 50,
        totalJSHeapSize: 75,
        jsHeapSizeLimit: 100,
      },
    });

    return result.usageRatio === 0.5;
  });

  check("renderer-info", "Renderer counters are captured as plain data", () => {
    const result = captureWorkspaceRendererInfo({
      info: {
        memory: {
          geometries: 2,
          textures: 3,
        },
        render: {
          calls: 10,
          triangles: 1000,
        },
      },
    });

    return result.memory.geometries === 2 && result.render.calls === 10;
  });

  check(
    "quality-recommendation",
    "Low FPS produces a lower quality recommendation",
    () => {
      const result = recommendWorkspaceViewportQuality({
        sufficientSamples: true,
        averageFPS: 20,
      });

      return result.quality === VIEWPORT_QUALITY.LOW;
    },
  );

  check(
    "dpr-recommendation",
    "Low FPS produces a reduced DPR recommendation",
    () => {
      const result = recommendWorkspaceDevicePixelRatio({
        frameStatistics: {
          sufficientSamples: true,
          averageFPS: 20,
        },
        currentDPR: 2,
        devicePixelRatio: 2,
      });

      return result.recommendedDPR === 1 && result.shouldChange === true;
    },
  );

  check("session", "Performance session supports mount and unmount", () => {
    const session = createWorkspacePerformanceSession();

    session.beginMount();
    session.completeMount();

    const started = session.frames.isRunning();

    session.beginUnmount();
    session.completeUnmount();

    return (
      started &&
      !session.frames.isRunning() &&
      session.getSnapshot().lifecycle.unmounted
    );
  });

  check(
    "session-serialization",
    "Performance snapshots contain serializable data",
    () => {
      const session = createWorkspacePerformanceSession();

      return (
        JSON.parse(JSON.stringify(session.getSnapshot())).version ===
        WORKSPACE_PERFORMANCE_VERSION
      );
    },
  );

  check(
    "missing-evidence",
    "Missing performance evidence remains unverified",
    () => {
      const report = runWorkspacePerformanceDiagnostics();

      return report.passed === false && report.summary.unverified > 0;
    },
  );

  check(
    "report-phase",
    "Performance report identifies Phase 4.3.5",
    () => runWorkspacePerformanceDiagnostics().phase === "4.3.5",
  );

  check(
    "report-restrictions",
    "Deferred Phase 3 capabilities remain restricted",
    () => {
      const report = runWorkspacePerformanceDiagnostics();

      return (
        report.restrictions.phase3DeferredSteps === 5 &&
        report.restrictions.geometryWorkerExecuted === false &&
        report.restrictions.liveWorkspaceStateModified === false
      );
    },
  );

  const report = createWorkspaceDiagnosticReport(checks);

  return Object.freeze({
    ...report,
    version: WORKSPACE_PERFORMANCE_VERSION,
    phase: "4.3.5",
    diagnosticType: "isolated-performance-self-checks",
  });
}

/* =========================================================
 * 37. Centralized performance service
 * ======================================================= */

export const workspacePerformanceService = Object.freeze({
  version: WORKSPACE_PERFORMANCE_VERSION,

  defaults: PERFORMANCE_DEFAULTS,

  categories: PERFORMANCE_CATEGORY,

  levels: PERFORMANCE_LEVEL,

  quality: VIEWPORT_QUALITY,

  resourceTypes: RESOURCE_TYPE,

  ownershipTypes: RESOURCE_OWNERSHIP,

  lifecycleTypes: LIFECYCLE_TYPE,

  normalizeConfig: normalizeWorkspacePerformanceConfig,

  createSampleBuffer: createPerformanceSampleBuffer,

  calculatePercentile: calculatePerformancePercentile,

  calculateStatistics: calculatePerformanceStatistics,

  calculateFrameStatistics: calculateWorkspaceFrameStatistics,

  classifyFramePerformance: classifyWorkspaceFramePerformance,

  createFrameMonitor: createWorkspaceFrameMonitor,

  createRenderTracker: createWorkspaceRenderTracker,

  createSelectorTracker: createWorkspaceSelectorTracker,

  captureRendererInfo: captureWorkspaceRendererInfo,

  resolveResourceType: resolveWorkspaceResourceType,

  createResourceTracker: createWorkspaceResourceTracker,

  createLifecycleTracker: createWorkspaceLifecycleTracker,

  registerEventListener: registerWorkspaceEventListener,

  registerSubscription: registerWorkspaceSubscription,

  createAnimationFrameController: createWorkspaceAnimationFrameController,

  createLifecycleMonitor: createWorkspaceLifecycleMonitor,

  captureMemoryInfo: captureWorkspaceMemoryInfo,

  recommendDPR: recommendWorkspaceDevicePixelRatio,

  recommendQuality: recommendWorkspaceViewportQuality,

  createCleanupEvidence: createWorkspaceResourceCleanupEvidence,

  diagnoseFrames: diagnoseWorkspaceFramePerformance,

  diagnoseRenders: diagnoseWorkspaceRenderPerformance,

  diagnoseSelectors: diagnoseWorkspaceSelectorPerformance,

  diagnoseMemory: diagnoseWorkspaceMemoryPerformance,

  diagnoseResources: diagnoseWorkspaceResourcePerformance,

  diagnoseLifecycle: diagnoseWorkspaceLifecyclePerformance,

  diagnoseRenderer: diagnoseWorkspaceRendererPerformance,

  createSession: createWorkspacePerformanceSession,

  run: runWorkspacePerformanceDiagnostics,

  filter: filterWorkspaceDiagnostics,

  group: groupWorkspaceDiagnostics,

  print: printWorkspaceDiagnosticReport,

  serialize: serializeWorkspaceDiagnosticReport,

  runSelfChecks: runWorkspacePerformanceSelfChecks,
});

/* =========================================================
 * 38. Default export
 * ======================================================= */

export default workspacePerformanceService;
