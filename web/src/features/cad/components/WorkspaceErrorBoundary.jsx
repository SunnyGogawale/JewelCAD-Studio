
// web/src/features/cad/components/WorkspaceErrorBoundary.jsx

import React, {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import { useTheme } from '@mui/material/styles';

import {
  useWorkspaceStore,
  getWorkspaceDiagnostics,
} from '../store/workspaceStore.js';

import {
  resolveWorkspaceTokens,
  getWorkspaceThemeDiagnostics,
} from '../theme/workspaceTokens.js';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.1.9
 *
 * Centralized CAD workspace error boundary.
 *
 * Integration assumptions:
 * - Existing workspaceStore.js exports match delivered source.
 * - Existing workspaceTokens.js exports match delivered source.
 * - WorkspaceProvider is wrapped inside this error boundary.
 * - Workspace reset is synchronous and returns { ok: boolean }.
 *
 * Local repository contracts and runtime behavior remain unverified.
 *
 * React error boundaries catch descendant rendering and lifecycle
 * errors, but not arbitrary asynchronous or event-handler errors.
 * useWorkspaceErrorReporter supports explicit reporting of those errors.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_ERROR_BOUNDARY_VERSION = '1.0.0';

export const WORKSPACE_ERROR_TYPES = Object.freeze({
  UNKNOWN: 'UNKNOWN',
  INITIALIZATION: 'INITIALIZATION',
  RENDER: 'RENDER',
  WEBGL_UNAVAILABLE: 'WEBGL_UNAVAILABLE',
  WEBGL_CONTEXT_LOST: 'WEBGL_CONTEXT_LOST',
  VIEWPORT: 'VIEWPORT',
  STATE: 'STATE',
  THEME: 'THEME',
  RESOURCE: 'RESOURCE',
  RECOVERY: 'RECOVERY',
});

export const WORKSPACE_ERROR_CODES = Object.freeze({
  UNKNOWN: 'CAD-ERR-001',
  INITIALIZATION: 'CAD-ERR-002',
  RENDER: 'CAD-ERR-003',
  WEBGL_UNAVAILABLE: 'CAD-ERR-004',
  WEBGL_CONTEXT_LOST: 'CAD-ERR-005',
  VIEWPORT: 'CAD-ERR-006',
  STATE: 'CAD-ERR-007',
  THEME: 'CAD-ERR-008',
  RESOURCE: 'CAD-ERR-009',
  RECOVERY: 'CAD-ERR-010',
});

const IS_DEVELOPMENT =
  import.meta.env?.DEV === true;

const MAX_ERROR_HISTORY = 25;

const MAX_ERROR_MESSAGE_LENGTH = 2000;

const MAX_STACK_LENGTH = 12000;

const EMPTY_OPTIONS = Object.freeze({});

const RESTRICTED_CAPABILITIES = Object.freeze({
  exactCadModelling: false,
  geometryWorkerExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
});

// ============================================================
// 2. ERROR PRESENTATION CONFIGURATION
// ============================================================

const ERROR_PRESENTATION = Object.freeze({
  UNKNOWN: {
    title: 'Something went wrong',
    message:
      'The CAD workspace encountered an unexpected error.',
    recommendation:
      'Retry the workspace before attempting a reset.',
    severity: 'error',
    retryable: true,
  },

  INITIALIZATION: {
    title: 'Workspace initialization failed',
    message:
      'JewelCAD Studio could not initialize the workspace.',
    recommendation:
      'Retry initialization and verify the workspace configuration.',
    severity: 'error',
    retryable: true,
  },

  RENDER: {
    title: 'Workspace rendering interrupted',
    message:
      'A workspace component could not be displayed correctly.',
    recommendation:
      'Retry rendering without resetting your workspace.',
    severity: 'error',
    retryable: true,
  },

  WEBGL_UNAVAILABLE: {
    title: 'WebGL is unavailable',
    message:
      'Your browser or graphics configuration does not currently support the required 3D rendering capabilities.',
    recommendation:
      'Check browser compatibility and hardware acceleration, then retry.',
    severity: 'warning',
    retryable: true,
  },

  WEBGL_CONTEXT_LOST: {
    title: 'Graphics context interrupted',
    message:
      'The browser lost its connection to the graphics rendering context.',
    recommendation:
      'Close unnecessary graphics-intensive applications or browser tabs, then retry.',
    severity: 'warning',
    retryable: true,
  },

  VIEWPORT: {
    title: '3D viewport unavailable',
    message:
      'The CAD viewport encountered a rendering or configuration error.',
    recommendation:
      'Retry the viewport without modifying existing workspace objects.',
    severity: 'error',
    retryable: true,
  },

  STATE: {
    title: 'Workspace state error',
    message:
      'The workspace encountered an invalid or unavailable state.',
    recommendation:
      'Retry first. Use workspace reset only if recovery continues to fail.',
    severity: 'error',
    retryable: true,
  },

  THEME: {
    title: 'Workspace appearance error',
    message:
      'The workspace could not load its appearance configuration.',
    recommendation:
      'Retry the workspace and verify the application theme configuration.',
    severity: 'error',
    retryable: true,
  },

  RESOURCE: {
    title: 'Workspace resource unavailable',
    message:
      'A resource required by the workspace could not be loaded.',
    recommendation:
      'Check resource availability and retry.',
    severity: 'warning',
    retryable: true,
  },

  RECOVERY: {
    title: 'Workspace recovery failed',
    message:
      'The previous recovery operation could not be completed.',
    recommendation:
      'Retry recovery or use a confirmed workspace reset.',
    severity: 'error',
    retryable: true,
  },
});

// ============================================================
// 3. GENERAL UTILITIES
// ============================================================

const isPlainObject = (value) => {
  if (
    value === null ||
    typeof value !== 'object'
  ) {
    return false;
  }

  const prototype =
    Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null
  );
};

const truncateText = (
  value,
  maximumLength
) =>
  typeof value === 'string'
    ? value.slice(0, maximumLength)
    : '';

const normalizeError = (error) => {
  if (error instanceof Error) {
    return error;
  }

  if (typeof error === 'string') {
    return new Error(
      truncateText(
        error,
        MAX_ERROR_MESSAGE_LENGTH
      )
    );
  }

  return new Error(
    'An unknown workspace error occurred.'
  );
};

const safeInvoke = (
  callback,
  ...args
) => {
  if (typeof callback !== 'function') {
    return;
  }

  try {
    const result = callback(...args);

    if (
      result &&
      typeof result.catch === 'function'
    ) {
      result.catch((error) => {
        if (IS_DEVELOPMENT) {
          console.error(
            '[JewelCAD] Async error callback failed:',
            error
          );
        }
      });
    }
  } catch (error) {
    if (IS_DEVELOPMENT) {
      console.error(
        '[JewelCAD] Error callback failed:',
        error
      );
    }
  }
};

const normalizeErrorType = (type) =>
  Object.prototype.hasOwnProperty.call(
    WORKSPACE_ERROR_TYPES,
    type
  )
    ? type
    : WORKSPACE_ERROR_TYPES.UNKNOWN;

const getTimestamp = () =>
  new Date().toISOString();

// ============================================================
// 4. ERROR CLASSIFICATION
// ============================================================

export const classifyWorkspaceError = (
  error
) => {
  const normalized =
    normalizeError(error);

  const explicitType =
    normalized.workspaceErrorType;

  if (
    explicitType &&
    Object.prototype.hasOwnProperty.call(
      WORKSPACE_ERROR_TYPES,
      explicitType
    )
  ) {
    return explicitType;
  }

  const text = [
    normalized.name,
    normalized.message,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (
    text.includes('webgl context lost') ||
    text.includes('context_lost_webgl') ||
    text.includes('graphics context lost')
  ) {
    return WORKSPACE_ERROR_TYPES
      .WEBGL_CONTEXT_LOST;
  }

  if (
    text.includes('webgl') &&
    (
      text.includes('unsupported') ||
      text.includes('not supported') ||
      text.includes('unavailable') ||
      text.includes('not available') ||
      text.includes('creating webgl context')
    )
  ) {
    return WORKSPACE_ERROR_TYPES
      .WEBGL_UNAVAILABLE;
  }

  if (
    text.includes('initialization') ||
    text.includes('initialize') ||
    text.includes('workspaceprovider')
  ) {
    return WORKSPACE_ERROR_TYPES
      .INITIALIZATION;
  }

  if (
    text.includes('theme') ||
    text.includes('palette') ||
    text.includes('workspace token')
  ) {
    return WORKSPACE_ERROR_TYPES.THEME;
  }

  if (
    text.includes('zustand') ||
    text.includes('workspace state') ||
    text.includes('invalid state')
  ) {
    return WORKSPACE_ERROR_TYPES.STATE;
  }

  if (
    text.includes('viewport') ||
    text.includes('three.js') ||
    text.includes('threejs') ||
    text.includes('renderer') ||
    text.includes('webgl')
  ) {
    return WORKSPACE_ERROR_TYPES.VIEWPORT;
  }

  if (
    text.includes('failed to fetch') ||
    text.includes('loading chunk') ||
    text.includes('resource') ||
    text.includes('texture') ||
    text.includes('failed to load')
  ) {
    return WORKSPACE_ERROR_TYPES.RESOURCE;
  }

  if (
    text.includes('render') ||
    text.includes('react')
  ) {
    return WORKSPACE_ERROR_TYPES.RENDER;
  }

  return WORKSPACE_ERROR_TYPES.UNKNOWN;
};

// ============================================================
// 5. CUSTOM WORKSPACE ERROR
// ============================================================

export class WorkspaceError extends Error {
  constructor(
    message,
    type = WORKSPACE_ERROR_TYPES.UNKNOWN,
    options = EMPTY_OPTIONS
  ) {
    super(
      truncateText(
        message,
        MAX_ERROR_MESSAGE_LENGTH
      ) || 'Workspace error.'
    );

    this.name = 'WorkspaceError';

    this.workspaceErrorType =
      normalizeErrorType(type);

    this.code =
      WORKSPACE_ERROR_CODES[
        this.workspaceErrorType
      ];

    if (options?.cause !== undefined) {
      this.cause = options.cause;
    }
  }
}

export const createWorkspaceError = (
  message,
  type,
  options
) =>
  new WorkspaceError(
    message,
    type,
    options
  );

// ============================================================
// 6. ERROR RECORD FACTORY
// ============================================================

let errorSequence = 0;

const createErrorRecord = (
  error,
  errorInfo = null
) => {
  const normalized =
    normalizeError(error);

  const type =
    classifyWorkspaceError(normalized);

  const presentation =
    ERROR_PRESENTATION[type] ??
    ERROR_PRESENTATION.UNKNOWN;

  errorSequence += 1;

  return Object.freeze({
    id: `workspace-error-${errorSequence}`,

    timestamp: getTimestamp(),

    type,

    code:
      WORKSPACE_ERROR_CODES[type],

    name:
      truncateText(
        normalized.name,
        100
      ),

    title:
      presentation.title,

    message:
      presentation.message,

    recommendation:
      presentation.recommendation,

    severity:
      presentation.severity,

    retryable:
      presentation.retryable,

    technicalMessage:
      IS_DEVELOPMENT
        ? truncateText(
            normalized.message,
            MAX_ERROR_MESSAGE_LENGTH
          )
        : null,

    stack:
      IS_DEVELOPMENT
        ? truncateText(
            normalized.stack,
            MAX_STACK_LENGTH
          )
        : null,

    componentStack:
      IS_DEVELOPMENT
        ? truncateText(
            errorInfo?.componentStack,
            MAX_STACK_LENGTH
          )
        : null,
  });
};

// ============================================================
// 7. BOUNDED ERROR HISTORY
// ============================================================

const errorHistory = [];

let totalErrors = 0;

let totalRetries = 0;

let totalResets = 0;

let totalRecoveryFailures = 0;

const appendErrorHistory = (record) => {
  errorHistory.push(record);

  totalErrors += 1;

  if (
    errorHistory.length >
    MAX_ERROR_HISTORY
  ) {
    errorHistory.splice(
      0,
      errorHistory.length -
        MAX_ERROR_HISTORY
    );
  }
};

export const getWorkspaceErrorHistory = () =>
  errorHistory.map((record) => ({
    ...record,
  }));

export const clearWorkspaceErrorHistory = () => {
  errorHistory.length = 0;

  return true;
};

// ============================================================
// 8. SAFE DIAGNOSTIC RESOLUTION
// ============================================================

const runDiagnostic = (
  source,
  callback
) => {
  try {
    return {
      source,
      available: true,
      result: callback(),
    };
  } catch (error) {
    return {
      source,
      available: false,

      error: IS_DEVELOPMENT
        ? normalizeError(error).message
        : 'Diagnostic unavailable.',
    };
  }
};

export const getWorkspaceErrorDiagnostics =
  () => {
    const store = runDiagnostic(
      'workspaceStore',
      () => {
        const state =
          useWorkspaceStore.getState();

        return {
          initialized:
            state.initialized === true,

          revision:
            state.revision ?? null,

          objectCount:
            Array.isArray(state.objectIds)
              ? state.objectIds.length
              : 0,

          selectionCount:
            Array.isArray(
              state.selectedObjectIds
            )
              ? state.selectedObjectIds.length
              : 0,

          capabilities: {
            ...state.capabilities,
            ...RESTRICTED_CAPABILITIES,
          },
        };
      }
    );

    return {
      version:
        WORKSPACE_ERROR_BOUNDARY_VERSION,

      timestamp:
        getTimestamp(),

      developmentMode:
        IS_DEVELOPMENT,

      totalErrors,

      totalRetries,

      totalResets,

      totalRecoveryFailures,

      storedErrorCount:
        errorHistory.length,

      maximumStoredErrors:
        MAX_ERROR_HISTORY,

      latestError:
        errorHistory.length > 0
          ? {
              ...errorHistory[
                errorHistory.length - 1
              ],
            }
          : null,

      workspace:
        store,

      storeDiagnostics:
        IS_DEVELOPMENT
          ? runDiagnostic(
              'workspaceIntegration',
              getWorkspaceDiagnostics
            )
          : null,

      capabilities: {
        ...RESTRICTED_CAPABILITIES,
      },

      sourceContractsVerified:
        false,

      localBuildVerified:
        false,

      deferredPhase3Steps:
        5,
    };
  };

// ============================================================
// 9. ERROR REPORTER HOOK
// ============================================================

/**
 * Converts explicitly reported event-handler or asynchronous
 * errors into render errors handled by the nearest boundary.
 *
 * This hook must be used inside the error boundary.
 */

export const useWorkspaceErrorReporter =
  () => {
    const [reportedError, setReportedError] =
      useState(null);

    const mountedRef =
      useRef(false);

    useEffect(() => {
      mountedRef.current = true;

      return () => {
        mountedRef.current = false;
      };
    }, []);

    const reportError = useCallback(
      (
        error,
        type
      ) => {
        if (!mountedRef.current) {
          return false;
        }

        const normalized =
          normalizeError(error);

        const resolvedError = type
          ? new WorkspaceError(
              normalized.message,
              type,
              {
                cause: normalized,
              }
            )
          : normalized;

        setReportedError(
          (previous) =>
            previous ?? resolvedError
        );

        return true;
      },
      []
    );

    if (reportedError) {
      throw reportedError;
    }

    return reportError;
  };

// ============================================================
// 10. WEBGL ERROR REPORTING HELPERS
// ============================================================

export const createWebGLUnavailableError =
  () =>
    createWorkspaceError(
      'WebGL is unavailable.',
      WORKSPACE_ERROR_TYPES
        .WEBGL_UNAVAILABLE
    );

export const createWebGLContextLostError =
  () =>
    createWorkspaceError(
      'WebGL context lost.',
      WORKSPACE_ERROR_TYPES
        .WEBGL_CONTEXT_LOST
    );

export const createViewportError = (
  error
) => {
  const normalized =
    normalizeError(error);

  return createWorkspaceError(
    normalized.message,
    WORKSPACE_ERROR_TYPES.VIEWPORT,
    {
      cause: normalized,
    }
  );
};

// ============================================================
// 11. SAFE FALLBACK TOKEN RESOLUTION
// ============================================================

const FALLBACK_TOKENS = Object.freeze({
  palette: {
    primary: '#0C7075',
    background: '#F1F7F7',
    paper: '#FFFFFF',
    textPrimary: '#05161A',
    textSecondary: '#5D6B6B',
    divider: '#D5E5E5',
    error: '#C62828',
    warning: '#A65B00',
  },

  radius: {
    medium: 8,
    large: 12,
  },

  typography: {
    fontFamily:
      'Roboto, Arial, sans-serif',

    monospaceFontFamily:
      'Consolas, monospace',
  },

  accessibility: {
    focus: {
      outline:
        '2px solid #0C7075',

      offset: 2,
    },
  },
});

const resolveFallbackTokens = (
  theme
) => {
  try {
    return resolveWorkspaceTokens(theme);
  } catch {
    return FALLBACK_TOKENS;
  }
};

// ============================================================
// 12. ERROR SYMBOL COMPONENT
// ============================================================

const WorkspaceErrorSymbol = ({
  color,
}) => (
  <Box
    aria-hidden="true"
    sx={{
      width: 72,
      height: 72,

      display: 'flex',

      alignItems: 'center',

      justifyContent: 'center',

      borderRadius: '50%',

      color,

      border: '2px solid currentColor',

      flexShrink: 0,
    }}
  >
    <svg
      width="36"
      height="36"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3 22 20H2L12 3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  </Box>
);

// ============================================================
// 13. RESET CONFIRMATION DIALOG
// ============================================================

const WorkspaceResetDialog = ({
  open,
  busy,
  onClose,
  onConfirm,
}) => (
  <Dialog
    open={open}
    onClose={
      busy
        ? undefined
        : onClose
    }
    fullWidth
    maxWidth="xs"
    disableEscapeKeyDown={busy}
    aria-labelledby="workspace-reset-title"
    aria-describedby="workspace-reset-description"
  >
    <DialogTitle id="workspace-reset-title">
      Reset CAD workspace?
    </DialogTitle>

    <DialogContent>
      <DialogContentText
        id="workspace-reset-description"
      >
        Resetting will clear the current preview
        objects, selections, camera settings,
        workspace preferences and undo/redo history
        according to the workspace store reset
        implementation.
      </DialogContentText>

      <Alert
        severity="warning"
        sx={{ mt: 2 }}
      >
        Unsaved workspace changes may be lost.
        Try ordinary recovery first.
      </Alert>
    </DialogContent>

    <DialogActions
      sx={{
        px: 3,
        pb: 2,
        flexWrap: 'wrap',
      }}
    >
      <Button
        onClick={onClose}
        disabled={busy}
        autoFocus
      >
        Cancel
      </Button>

      <Button
        variant="contained"
        color="error"
        onClick={onConfirm}
        disabled={busy}
      >
        {busy
          ? 'Resetting...'
          : 'Reset workspace'}
      </Button>
    </DialogActions>
  </Dialog>
);

// ============================================================
// 14. DEVELOPMENT ERROR DETAILS
// ============================================================

const WorkspaceErrorDetails = ({
  record,
  tokens,
}) => {
  const [expanded, setExpanded] =
    useState(false);

  if (!IS_DEVELOPMENT) {
    return null;
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Button
        size="small"
        onClick={() =>
          setExpanded(
            (previous) => !previous
          )
        }
        aria-expanded={expanded}
        aria-controls="workspace-error-details"
      >
        {expanded
          ? 'Hide technical details'
          : 'Show technical details'}
      </Button>

      <Collapse in={expanded}>
        <Paper
          id="workspace-error-details"
          variant="outlined"
          sx={{
            mt: 1,
            p: 2,
            maxHeight: 280,
            overflow: 'auto',
            textAlign: 'left',
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
          >
            Development diagnostics
          </Typography>

          <Box
            component="pre"
            sx={{
              m: 0,
              mt: 1,

              whiteSpace: 'pre-wrap',

              overflowWrap: 'anywhere',

              fontFamily:
                tokens.typography
                  .monospaceFontFamily,

              fontSize: 11,

              lineHeight: 1.6,
            }}
          >
            {[
              `Code: ${record.code}`,
              `Type: ${record.type}`,
              `Time: ${record.timestamp}`,
              '',
              record.technicalMessage,
              '',
              record.stack,
              '',
              record.componentStack,
            ]
              .filter(
                (value) =>
                  value !== null &&
                  value !== undefined
              )
              .join('\n')}
          </Box>
        </Paper>
      </Collapse>
    </Box>
  );
};

// ============================================================
// 15. WORKSPACE ERROR FALLBACK COMPONENT
// ============================================================

export const WorkspaceErrorFallback = ({
  record,

  retryCount = 0,

  maxRetries = 3,

  busy = false,

  recoveryError = null,

  allowReset = true,

  onRetry,

  onReset,
}) => {
  const theme = useTheme();

  const tokens =
    resolveFallbackTokens(theme);

  const headingRef =
    useRef(null);

  const [resetDialogOpen, setResetDialogOpen] =
    useState(false);

  const canRetry =
    record.retryable &&
    retryCount < maxRetries &&
    !busy;

  useEffect(() => {
    try {
      headingRef.current?.focus({
        preventScroll: true,
      });
    } catch {
      // Focus failure must not prevent fallback rendering.
    }
  }, []);

  const handleOpenResetDialog =
    useCallback(() => {
      if (!busy && allowReset) {
        setResetDialogOpen(true);
      }
    }, [
      busy,
      allowReset,
    ]);

  const handleCloseResetDialog =
    useCallback(() => {
      if (!busy) {
        setResetDialogOpen(false);
      }
    }, [busy]);

  const handleConfirmReset =
    useCallback(async () => {
      if (
        busy ||
        !allowReset ||
        typeof onReset !== 'function'
      ) {
        return;
      }

      const recovered =
        await onReset();

      if (!recovered) {
        setResetDialogOpen(false);
      }
    }, [
      busy,
      allowReset,
      onReset,
    ]);

  return (
    <Box
      role="region"
      aria-label="CAD workspace recovery"
      aria-busy={busy}
      sx={{
        display: 'flex',

        flex: '1 1 auto',

        alignItems: 'center',

        justifyContent: 'center',

        width: '100%',

        height: '100%',

        minHeight: 320,

        minWidth: 0,

        overflow: 'auto',

        p: {
          xs: 2,
          sm: 3,
          md: 4,
        },

        backgroundColor:
          tokens.palette.background,

        color:
          tokens.palette.textPrimary,

        fontFamily:
          tokens.typography.fontFamily,
      }}
    >
      <Paper
        elevation={0}
        variant="outlined"
        sx={{
          width: '100%',

          maxWidth: 620,

          p: {
            xs: 2.5,
            sm: 4,
          },

          borderRadius:
            `${tokens.radius.large}px`,

          backgroundColor:
            tokens.palette.paper,

          borderColor:
            tokens.palette.divider,
        }}
      >
        <Stack
          spacing={2.5}
          alignItems="center"
          textAlign="center"
        >
          <WorkspaceErrorSymbol
            color={
              record.severity === 'warning'
                ? tokens.palette.warning
                : tokens.palette.error
            }
          />

          <Chip
            label={record.code}
            size="small"
            variant="outlined"
          />

          <Typography
            ref={headingRef}
            component="h2"
            variant="h5"
            tabIndex={-1}
            fontWeight={700}
            sx={{
              '&:focus-visible': {
                outline:
                  tokens.accessibility
                    .focus.outline,

                outlineOffset:
                  tokens.accessibility
                    .focus.offset,
              },
            }}
          >
            {record.title}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              maxWidth: 480,
              lineHeight: 1.8,
            }}
          >
            {record.message}
          </Typography>

          <Alert
            severity={record.severity}
            sx={{
              width: '100%',
              textAlign: 'left',
            }}
          >
            {record.recommendation}
          </Alert>

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Retrying does not automatically
            reset your workspace state.
          </Typography>

          {recoveryError && (
            <Alert
              severity="error"
              sx={{
                width: '100%',
                textAlign: 'left',
              }}
            >
              {recoveryError}
            </Alert>
          )}

          {retryCount >= maxRetries && (
            <Alert
              severity="warning"
              sx={{
                width: '100%',
                textAlign: 'left',
              }}
            >
              The retry limit has been reached.
              Review the error before resetting
              or reopening the workspace.
            </Alert>
          )}

          <Stack
            direction={{
              xs: 'column',
              sm: 'row',
            }}
            spacing={1.5}
            sx={{ width: '100%' }}
          >
            <Button
              variant="contained"
              fullWidth
              disabled={!canRetry}
              onClick={onRetry}
              sx={{
                minHeight: 44,
                textTransform: 'none',
              }}
            >
              {busy
                ? 'Recovering...'
                : 'Retry workspace'}
            </Button>

            {allowReset && (
              <Button
                variant="outlined"
                color="error"
                fullWidth
                disabled={busy}
                onClick={
                  handleOpenResetDialog
                }
                sx={{
                  minHeight: 44,
                  textTransform: 'none',
                }}
              >
                Reset workspace
              </Button>
            )}
          </Stack>

          <Typography
            variant="caption"
            color="text.secondary"
            aria-live="polite"
          >
            Retry attempts: {retryCount} /{' '}
            {maxRetries}
          </Typography>

          {IS_DEVELOPMENT && (
            <>
              <Divider
                sx={{ width: '100%' }}
              />

              <WorkspaceErrorDetails
                record={record}
                tokens={tokens}
              />
            </>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
          >
            JewelCAD Studio — CAD Workspace
          </Typography>
        </Stack>
      </Paper>

      <WorkspaceResetDialog
        open={resetDialogOpen}
        busy={busy}
        onClose={handleCloseResetDialog}
        onConfirm={handleConfirmReset}
      />
    </Box>
  );
};

// ============================================================
// 16. MINIMAL EMERGENCY ERROR BOUNDARY
// ============================================================

/**
 * Protects against errors inside the primary Material UI
 * fallback itself.
 *
 * Does not depend on Material UI, Zustand or workspace context.
 */

class WorkspaceFallbackGuard extends Component {
  constructor(props) {
    super(props);

    this.state = {
      failed: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  componentDidCatch(error) {
    if (IS_DEVELOPMENT) {
      console.error(
        '[JewelCAD] Workspace fallback failed:',
        error
      );
    }
  }

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        style={{
          display: 'flex',

          flexDirection: 'column',

          alignItems: 'center',

          justifyContent: 'center',

          minHeight: 280,

          padding: 24,

          textAlign: 'center',

          fontFamily: 'system-ui, sans-serif',

          color: 'inherit',

          background: 'transparent',
        }}
      >
        <h2>
          CAD workspace unavailable
        </h2>

        <p>
          The workspace and its recovery
          interface could not be displayed.
        </p>

        <button
          type="button"
          disabled={this.props.busy}
          onClick={this.props.onRetry}
          style={{
            padding: '12px 20px',

            cursor: this.props.busy
              ? 'not-allowed'
              : 'pointer',

            borderRadius: 6,

            font: 'inherit',
          }}
        >
          Retry workspace
        </button>
      </div>
    );
  }
}

// ============================================================
// 17. ERROR BOUNDARY STATE FACTORY
// ============================================================

const createInitialBoundaryState = () => ({
  hasError: false,

  error: null,

  record: null,

  retryCount: 0,

  recoveryCount: 0,

  recoveryError: null,

  busy: false,

  generation: 0,
});

const normalizeMaxRetries = (value) => {
  if (
    !Number.isInteger(value) ||
    value < 0
  ) {
    return 3;
  }

  return Math.min(value, 10);
};

// ============================================================
// 18. PRIMARY WORKSPACE ERROR BOUNDARY
// ============================================================

export class WorkspaceErrorBoundary
  extends Component {

  static defaultProps = {
    maxRetries: 3,

    allowReset: true,

    resetKey: undefined,

    fallback: undefined,

    onError: undefined,

    onRetry: undefined,

    onReset: undefined,

    onRecovered: undefined,

    onRecoveryError: undefined,
  };

  constructor(props) {
    super(props);

    this.state =
      createInitialBoundaryState();

    this.mounted = false;

    this.recoveryPending = false;

    this.recoveryGeneration = 0;

    this.reportedError = null;

    this.handleRetry =
      this.handleRetry.bind(this);

    this.handleReset =
      this.handleReset.bind(this);

    this.getDiagnostics =
      this.getDiagnostics.bind(this);
  }

  // ----------------------------------------------------------
  // React error boundary lifecycle
  // ----------------------------------------------------------

  static getDerivedStateFromError(error) {
    return {
      hasError: true,

      error: normalizeError(error),

      record: null,

      busy: false,
    };
  }

  componentDidMount() {
    this.mounted = true;
  }

  componentDidCatch(
    error,
    errorInfo
  ) {
    const normalized =
      normalizeError(error);

    if (
      this.reportedError === normalized
    ) {
      return;
    }

    this.reportedError =
      normalized;

    const record =
      createErrorRecord(
        normalized,
        errorInfo
      );

    appendErrorHistory(record);

    this.setState({
      record,
      busy: false,
    });

    if (IS_DEVELOPMENT) {
      console.error(
        '[JewelCAD] Workspace error:',
        normalized,
        errorInfo
      );
    }

    safeInvoke(
      this.props.onError,
      {
        ...record,
      },
      this.getDiagnostics
    );
  }

  componentDidUpdate(
    previousProps,
    previousState
  ) {
    if (
      previousState.hasError &&
      !this.state.hasError
    ) {
      safeInvoke(
        this.props.onRecovered,
        {
          retryCount:
            this.state.retryCount,

          recoveryCount:
            this.state.recoveryCount,

          generation:
            this.state.generation,
        }
      );
    }

    if (
      !Object.is(
        previousProps.resetKey,
        this.props.resetKey
      ) &&
      this.state.hasError &&
      !this.recoveryPending
    ) {
      this.handleRetry();
    }
  }

  componentWillUnmount() {
    this.mounted = false;

    this.recoveryPending = false;

    this.recoveryGeneration += 1;

    this.reportedError = null;
  }

  // ----------------------------------------------------------
  // Recovery execution protection
  // ----------------------------------------------------------

  isRecoveryActive(generation) {
    return (
      this.mounted &&
      this.recoveryPending &&
      this.recoveryGeneration === generation
    );
  }

  beginRecovery() {
    if (
      !this.mounted ||
      this.recoveryPending ||
      !this.state.hasError
    ) {
      return null;
    }

    this.recoveryPending = true;

    this.recoveryGeneration += 1;

    this.setState({
      busy: true,

      recoveryError: null,
    });

    return this.recoveryGeneration;
  }

  completeRecovery(
    generation,
    reset = false
  ) {
    if (
      !this.isRecoveryActive(generation)
    ) {
      return false;
    }

    this.recoveryPending = false;

    this.reportedError = null;

    this.setState((previous) => ({
      hasError: false,

      error: null,

      record: null,

      busy: false,

      recoveryError: null,

      retryCount: reset
        ? 0
        : previous.retryCount + 1,

      recoveryCount:
        previous.recoveryCount + 1,

      generation:
        previous.generation + 1,
    }));

    return true;
  }

  failRecovery(
    generation,
    error
  ) {
    if (
      !this.isRecoveryActive(generation)
    ) {
      return false;
    }

    this.recoveryPending = false;

    totalRecoveryFailures += 1;

    const normalized =
      normalizeError(error);

    this.setState({
      busy: false,

      recoveryError:
        'Workspace recovery could not be completed. Please try again.',
    });

    if (IS_DEVELOPMENT) {
      console.error(
        '[JewelCAD] Workspace recovery failed:',
        normalized
      );
    }

    safeInvoke(
      this.props.onRecoveryError,
      {
        code:
          WORKSPACE_ERROR_CODES.RECOVERY,

        message:
          'Workspace recovery failed.',

        technicalMessage:
          IS_DEVELOPMENT
            ? normalized.message
            : null,
      }
    );

    return false;
  }

  // ----------------------------------------------------------
  // Non-destructive retry
  // ----------------------------------------------------------

  async handleRetry() {
    const maxRetries =
      normalizeMaxRetries(
        this.props.maxRetries
      );

    if (
      this.state.retryCount >=
      maxRetries
    ) {
      return false;
    }

    const generation =
      this.beginRecovery();

    if (generation === null) {
      return false;
    }

    totalRetries += 1;

    try {
      // The default retry only remounts descendants.
      // It does not reset, initialize or clear Zustand.
      if (
        typeof this.props.onRetry ===
        'function'
      ) {
        const result =
          await this.props.onRetry({
            retryCount:
              this.state.retryCount + 1,

            errorCode:
              this.state.record?.code ??
              WORKSPACE_ERROR_CODES.UNKNOWN,
          });

        if (
          result === false ||
          result?.ok === false
        ) {
          throw new WorkspaceError(
            'Retry callback rejected recovery.',
            WORKSPACE_ERROR_TYPES.RECOVERY
          );
        }
      }

      return this.completeRecovery(
        generation,
        false
      );
    } catch (error) {
      if (
        this.isRecoveryActive(generation)
      ) {
        this.setState((previous) => ({
          retryCount:
            previous.retryCount + 1,
        }));
      }

      return this.failRecovery(
        generation,
        error
      );
    }
  }

  // ----------------------------------------------------------
  // Confirmed workspace reset
  // ----------------------------------------------------------

  async handleReset() {
    if (
      this.props.allowReset === false
    ) {
      return false;
    }

    const generation =
      this.beginRecovery();

    if (generation === null) {
      return false;
    }

    try {
      if (
        typeof this.props.onReset ===
        'function'
      ) {
        const permission =
          await this.props.onReset({
            errorCode:
              this.state.record?.code ??
              WORKSPACE_ERROR_CODES.UNKNOWN,

            confirmed: true,
          });

        if (
          permission === false ||
          permission?.ok === false
        ) {
          throw new WorkspaceError(
            'Workspace reset was rejected.',
            WORKSPACE_ERROR_TYPES.RECOVERY
          );
        }
      }

      if (
        !this.isRecoveryActive(generation)
      ) {
        return false;
      }

      const state =
        useWorkspaceStore.getState();

      if (
        typeof state.resetWorkspace !==
        'function'
      ) {
        throw new WorkspaceError(
          'Workspace reset action is unavailable.',
          WORKSPACE_ERROR_TYPES.STATE
        );
      }

      const result =
        state.resetWorkspace();

      if (
        !result ||
        result.ok !== true
      ) {
        throw new WorkspaceError(
          'Workspace reset returned an invalid or unsuccessful result.',
          WORKSPACE_ERROR_TYPES.RECOVERY
        );
      }

      totalResets += 1;

      return this.completeRecovery(
        generation,
        true
      );
    } catch (error) {
      return this.failRecovery(
        generation,
        error
      );
    }
  }

  // ----------------------------------------------------------
  // Boundary diagnostics
  // ----------------------------------------------------------

  getDiagnostics() {
    return {
      ...getWorkspaceErrorDiagnostics(),

      boundary: {
        mounted:
          this.mounted,

        hasError:
          this.state.hasError,

        busy:
          this.state.busy,

        recoveryPending:
          this.recoveryPending,

        retryCount:
          this.state.retryCount,

        recoveryCount:
          this.state.recoveryCount,

        maximumRetries:
          normalizeMaxRetries(
            this.props.maxRetries
          ),

        resetAllowed:
          this.props.allowReset !== false,

        generation:
          this.state.generation,

        errorCode:
          this.state.record?.code ?? null,
      },
    };
  }

  // ----------------------------------------------------------
  // Error fallback rendering
  // ----------------------------------------------------------

  renderFallback() {
    const {
      record,
      error,
      retryCount,
      busy,
      recoveryError,
      generation,
    } = this.state;

    const type =
      classifyWorkspaceError(error);

    const presentation =
      ERROR_PRESENTATION[type] ??
      ERROR_PRESENTATION.UNKNOWN;

    const resolvedRecord =
      record ?? {
        id: 'workspace-pending-error',

        timestamp: null,

        type,

        code:
          WORKSPACE_ERROR_CODES[type],

        title:
          presentation.title,

        message:
          presentation.message,

        recommendation:
          presentation.recommendation,

        severity:
          presentation.severity,

        retryable:
          presentation.retryable,

        technicalMessage: null,

        stack: null,

        componentStack: null,
      };

    const fallbackProps = {
      record:
        resolvedRecord,

      retryCount,

      maxRetries:
        normalizeMaxRetries(
          this.props.maxRetries
        ),

      busy,

      recoveryError,

      allowReset:
        this.props.allowReset !== false,

      onRetry:
        this.handleRetry,

      onReset:
        this.handleReset,

      getDiagnostics:
        this.getDiagnostics,
    };

    const FallbackComponent =
      typeof this.props.fallback ===
      'function'
        ? this.props.fallback
        : WorkspaceErrorFallback;

    return (
      <WorkspaceFallbackGuard
        key={`fallback-${generation}`}
        busy={
          busy ||
          retryCount >=
            fallbackProps.maxRetries
        }
        onRetry={this.handleRetry}
      >
        <FallbackComponent
          {...fallbackProps}
        />
      </WorkspaceFallbackGuard>
    );
  }

  // ----------------------------------------------------------
  // Main render
  // ----------------------------------------------------------

  render() {
    if (this.state.hasError) {
      return this.renderFallback();
    }

    return (
      <React.Fragment
        key={`workspace-${this.state.generation}`}
      >
        {this.props.children}
      </React.Fragment>
    );
  }
}

// ============================================================
// 19. THEME DIAGNOSTIC HOOK
// ============================================================

export const useWorkspaceErrorThemeDiagnostics =
  () => {
    const theme = useTheme();

    return useCallback(
      () =>
        runDiagnostic(
          'workspaceTheme',
          () =>
            getWorkspaceThemeDiagnostics(
              theme
            )
        ),
      [theme]
    );
  };

// ============================================================
// 20. ERROR HISTORY SUMMARY
// ============================================================

export const getWorkspaceErrorSummary =
  () => {
    const byType = {};

    for (
      const type of
      Object.values(WORKSPACE_ERROR_TYPES)
    ) {
      byType[type] = 0;
    }

    for (const record of errorHistory) {
      byType[record.type] += 1;
    }

    return {
      totalErrors,

      totalRetries,

      totalResets,

      totalRecoveryFailures,

      retainedErrors:
        errorHistory.length,

      errorsByType:
        byType,

      latestErrorCode:
        errorHistory.at(-1)?.code ?? null,

      latestErrorTimestamp:
        errorHistory.at(-1)?.timestamp ??
        null,
    };
  };

// ============================================================
// 21. ERROR BOUNDARY INTEGRATION VALIDATION
// ============================================================

export const validateWorkspaceErrorBoundary =
  () => {
    const errors = [];
    const warnings = [];

    const state =
      useWorkspaceStore.getState();

    if (!isPlainObject(state)) {
      errors.push(
        'Workspace store state is unavailable.'
      );
    }

    if (
      typeof state?.resetWorkspace !==
      'function'
    ) {
      errors.push(
        'Workspace reset action is unavailable.'
      );
    }

    if (
      typeof resolveWorkspaceTokens !==
      'function'
    ) {
      errors.push(
        'Workspace token resolver is unavailable.'
      );
    }

    if (
      typeof getWorkspaceDiagnostics !==
      'function'
    ) {
      errors.push(
        'Workspace diagnostics are unavailable.'
      );
    }

    const codes =
      Object.values(WORKSPACE_ERROR_CODES);

    if (
      new Set(codes).size !==
      codes.length
    ) {
      errors.push(
        'Duplicate workspace error codes detected.'
      );
    }

    if (
      errorHistory.length >
      MAX_ERROR_HISTORY
    ) {
      errors.push(
        'Workspace error history exceeded its limit.'
      );
    }

    for (
      const capability of
      Object.keys(RESTRICTED_CAPABILITIES)
    ) {
      if (
        state?.capabilities?.[capability] ===
        true
      ) {
        errors.push(
          `Restricted capability is enabled: ${capability}`
        );
      }
    }

    warnings.push(
      'WorkspaceProvider integration must be verified locally.'
    );

    warnings.push(
      'WebGL event listeners must be integrated during viewport implementation.'
    );

    warnings.push(
      'All five unresolved Phase 3 steps remain deferred.'
    );

    return {
      valid:
        errors.length === 0,

      status:
        errors.length > 0
          ? 'invalid'
          : 'warning',

      version:
        WORKSPACE_ERROR_BOUNDARY_VERSION,

      errors,

      warnings,

      sourceContractsVerified:
        false,

      localBuildVerified:
        false,
    };
  };

// ============================================================
// 22. DEFAULT EXPORT
// ============================================================

export default WorkspaceErrorBoundary;
