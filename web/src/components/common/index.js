/**
 * JewelCAD Studio
 * Phase 2 — Centralized Common Component Exports
 *
 * File: web/src/components/common/index.js
 *
 * Responsibilities:
 * - Centralized reusable component exports.
 * - Consistent application-wide import paths.
 * - Component variants, hooks, constants and utilities.
 * - Collision-safe module namespaces.
 * - Static ES module exports.
 * - React and Vite tree-shaking compatibility.
 *
 * Rules:
 * - Common components must not import this barrel internally.
 * - Internal component dependencies must use direct file imports.
 * - No component initialization or business logic belongs here.
 * - No additional npm dependencies.
 */

/* =========================================================
 * 1. Application foundation components
 * ======================================================= */

export { default as ErrorBoundary } from "./ErrorBoundary.jsx";

export { default as PageLoader } from "./PageLoader.jsx";

/* =========================================================
 * 2. Page Header
 * ======================================================= */

export {
  default as PageHeader,
  PAGE_HEADER_VERSION,
  PAGE_HEADER_VARIANTS,
  PAGE_HEADER_DEFAULTS,
  PageHeaderActionButton,
  PageHeaderRefreshButton,
  PageHeaderStatusChip,
  normalizePageHeaderAction,
  normalizePageHeaderActions,
  resolvePageHeaderThemeTokens,
  mergePageHeaderSx,
} from "./PageHeader.jsx";

/* =========================================================
 * 3. Section Header
 * ======================================================= */

export {
  default as SectionHeader,
  SECTION_HEADER_VERSION,
  SECTION_HEADER_VARIANTS,
  SECTION_HEADER_ALIGNMENTS,
  SECTION_HEADER_DEFAULTS,
  useSectionHeaderExpansion,
  useSectionHeaderController,
} from "./SectionHeader.jsx";

/* =========================================================
 * 4. Statistics Card
 * ======================================================= */

export {
  default as StatCard,
  STAT_CARD_VERSION,
  STAT_CARD_VARIANTS,
  STAT_CARD_STATES,
  STAT_CARD_FORMATS,
  STAT_CARD_DEFAULTS,
  formatStatCardValue,
  convertStatCardWeight,
  calculateStatCardDifference,
  calculateStatCardPercentageChange,
  normalizeStatCardTrend,
  normalizeStatCardProgress,
  normalizeStatCardSparkline,
  createStatCardSparklineGeometry,
  resolveStatCardThemeTokens,
  createStatCardStyles,
  mergeStatCardSx,
  useAnimatedStatCardValue,
  useStatCardController,
} from "./StatCard.jsx";

/* =========================================================
 * 5. Search Field
 * ======================================================= */

export {
  default as SearchField,
  SEARCH_FIELD_VERSION,
  SEARCH_FIELD_VARIANTS,
  SEARCH_FIELD_DEFAULTS,
  normalizeSearchFieldValue,
  normalizeSearchComparisonText,
  tokenizeSearchQuery,
  matchesSearchKeywords,
  normalizeSearchSuggestion,
  normalizeSearchSuggestions,
  filterSearchSuggestions,
  normalizeSearchHistory,
  addSearchHistoryItem,
  removeSearchHistoryItem,
  readSearchHistory,
  writeSearchHistory,
  clearSearchHistoryStorage,
  normalizeSearchFilterDefinitions,
  normalizeSearchFilterValues,
  getDefaultSearchFilterValues,
  getActiveSearchFilters,
  createSearchFieldPayload,
  resolveSearchFieldThemeTokens,
  createSearchFieldStyles,
  mergeSearchFieldSx,
  useSearchFieldHistory,
  useDebouncedSearch,
  useAsyncSearchSuggestions,
  useSearchFieldKeyboardShortcut,
  useSearchFieldController,
} from "./SearchField.jsx";

/* =========================================================
 * 6. Empty State
 * ======================================================= */

export {
  default as EmptyState,
  EMPTY_STATE_VERSION,
  EMPTY_STATE_VARIANTS,
  EMPTY_STATE_TYPES,
  EMPTY_STATE_ACTION_TYPES,
  EMPTY_STATE_DEFAULTS,
} from "./EmptyState.jsx";

/* =========================================================
 * 7. Error State
 * ======================================================= */

export {
  default as ErrorState,
  ERROR_STATE_VERSION,
  ERROR_STATE_VARIANTS,
  ERROR_STATE_TYPES,
  ERROR_STATE_SEVERITIES,
  ERROR_STATE_ACTION_TYPES,
  ERROR_STATE_DEFAULTS,
  normalizeHttpStatus,
  classifyHttpError,
  sanitizeErrorCode,
  sanitizeErrorReference,
  sanitizeErrorTechnicalDetails,
  normalizeErrorStateError,
  normalizeErrorStateAction,
  normalizeErrorStateActions,
  createErrorStateContextualActions,
  resolveErrorStateThemeTokens,
  createErrorStateStyles,
  mergeErrorStateSx,
  useErrorStateActionController,
  useErrorReferenceClipboard,
  useErrorStateDetails,
  useErrorStateController,
  ErrorBoundaryFallback,
} from "./ErrorState.jsx";

/* =========================================================
 * 8. Confirmation Dialog
 * ======================================================= */

export {
  default as ConfirmDialog,
  CONFIRM_DIALOG_VERSION,
  CONFIRM_DIALOG_TYPES,
  CONFIRM_DIALOG_VARIANTS,
  CONFIRM_DIALOG_SEVERITIES,
  CONFIRM_DIALOG_CLOSE_REASONS,
  CONFIRM_DIALOG_DEFAULTS,
  normalizeConfirmDialogType,
  normalizeConfirmDialogVariant,
  normalizeConfirmDialogSeverity,
  normalizeConfirmDialogMaxWidth,
  normalizeConfirmDialogAutoFocus,
  getConfirmDialogPreset,
  normalizeConfirmationText,
  validateTypedConfirmation,
  resolveConfirmDialogConfiguration,
  resolveConfirmDialogThemeTokens,
  resolveConfirmDialogDimensions,
  createConfirmDialogStyles,
  mergeConfirmDialogSx,
  useConfirmDialogOpenState,
  useConfirmDialogController,
  useConfirmDialog,
  useConfirmation,
} from "./ConfirmDialog.jsx";

/* =========================================================
 * 9. Status Chip
 * ======================================================= */

export {
  default as StatusChip,
  STATUS_CHIP_VERSION,
  STATUS_CHIP_VARIANTS,
  STATUS_CHIP_SIZES,
  STATUS_CHIP_DOMAINS,
  STATUS_CHIP_COLORS,
  STATUS_CHIP_DEFAULTS,
  normalizeStatusDomain,
  normalizeStatusValue,
  normalizeStatusChipVariant,
  normalizeStatusChipSize,
  normalizeStatusChipColor,
  normalizeCustomStatusRegistry,
  resolveStatusDefinition,
  getStatusRegistry,
  getAvailableStatuses,
  getStatusLabel,
  getStatusColor,
  getStatusDescription,
  getStatusOptions,
  isKnownStatus,
  isTerminalStatus,
  isAnimatedStatus,
  resolveStatusChipThemeTokens,
  resolveStatusChipColors,
  resolveStatusChipDimensions,
  createStatusChipStyles,
  mergeStatusChipSx,
  StatusDot,
  StatusIcon,
  StatusChipLabel,
  StatusChipGroup,
  normalizeStatusGroupItems,
  summarizeStatusGroup,
  useStatusChipController,
} from "./StatusChip.jsx";

/* =========================================================
 * 10. Data Table
 * ======================================================= */

export {
  default as DataTable,
  DATA_TABLE_VERSION,
  DATA_TABLE_MODES,
  DATA_TABLE_VARIANTS,
  DATA_TABLE_SELECTION_MODES,
  DATA_TABLE_SORT_DIRECTIONS,
  DATA_TABLE_COLUMN_TYPES,
  DATA_TABLE_FILTER_OPERATORS,
  DATA_TABLE_DEFAULTS,
  getDataTableValue,
  resolveDataTableRowId,
  normalizeDataTableRows,
  normalizeDataTableColumns,
  normalizeColumnVisibility,
  getVisibleDataTableColumns,
  resolveDataTableCellValue,
  formatDataTableCellValue,
  tokenizeDataTableSearch,
  createDataTableSearchText,
  filterDataTableRowsBySearch,
  normalizeDataTableFilters,
  matchesDataTableFilter,
  filterDataTableRows,
  normalizeDataTableSort,
  compareDataTableValues,
  sortDataTableRows,
  normalizeDataTablePageSize,
  calculateDataTablePageCount,
  correctDataTablePage,
  paginateDataTableRows,
  normalizeDataTableSelection,
  toggleDataTableRowSelection,
  getDataTableSelectionSummary,
  sanitizeDataTableCsvValue,
  escapeDataTableCsvValue,
  createDataTableCsv,
  normalizeDataTableExportFileName,
  downloadDataTableCsv,
  normalizeDataTableActions,
  resolveDataTableThemeTokens,
  createDataTableStyles,
  mergeDataTableSx,
  useControllableDataTableState,
  useDataTableActionExecutor,
  useDataTableController,
  useDataTableServerQuery,
  StandardDataTable,
  CompactDataTable,
  OutlinedDataTable,
  ElevatedDataTable,
  WorkspaceDataTable,
  ClientDataTable,
  ServerDataTable,
  SelectableDataTable,
  SingleSelectionDataTable,
  DashboardDataTable,
  ProjectDataTable,
  GemstoneDataTable,
  MaterialDataTable,
  ManufacturingDataTable,
  ExportHistoryDataTable,
  validateDataTableConfiguration,
  getDataTableDiagnostics,
} from "./DataTable.jsx";

/* =========================================================
 * 11. Notification Provider
 *
 * Additional exports are available through
 * NotificationModule below.
 * ======================================================= */

export { default as NotificationProvider } from "./NotificationProvider.jsx";

/* =========================================================
 * 12. Filter Bar
 * ======================================================= */

export { default as FilterBar } from "./FilterBar.jsx";

/* =========================================================
 * 13. Responsive Dialog
 * ======================================================= */

export { default as ResponsiveDialog } from "./ResponsiveDialog.jsx";

/* =========================================================
 * 14. Loading Skeleton
 * ======================================================= */

export {
  default as LoadingSkeleton,
  LOADING_SKELETON_VERSION,
  SkeletonPrimitive,
  DashboardSkeleton,
  loadingSkeletonService,
} from "./LoadingSkeleton.jsx";

/* =========================================================
 * 15. Action Menu
 * ======================================================= */

export {
  default as ActionMenu,
  ACTION_MENU_VERSION,
  ACTION_MENU_VARIANTS,
  ACTION_MENU_TRIGGER_TYPES,
  ACTION_MENU_ITEM_TYPES,
  ACTION_MENU_PRESENTATIONS,
  ACTION_MENU_CLOSE_REASONS,
  ACTION_MENU_COLORS,
  ACTION_MENU_DEFAULTS,
  ACTION_MENU_TEST_IDS,
  ACTION_MENU_PRESETS,
  normalizeActionMenuVariant,
  normalizeActionMenuTriggerType,
  normalizeActionMenuPresentation,
  normalizeActionMenuColor,
  normalizeActionMenuItemType,
  getActionMenuPreset,
  createActionMenuAction,
  createActionMenuDivider,
  createActionMenuGroup,
  createActionMenuSubmenu,
  normalizeActionMenuAccess,
  evaluateActionMenuAccess,
  normalizeActionMenuAction,
  normalizeActionMenuActions,
  flattenActionMenuActions,
  findActionMenuAction,
  getExecutableActionMenuActions,
  resolveActionMenuConfirmation,
  resolveActionMenuSuccessMessage,
  resolveActionMenuErrorMessage,
  resolveActionMenuThemeTokens,
  resolveActionMenuDimensions,
  resolveActionMenuItemColor,
  createActionMenuStyles,
  mergeActionMenuSx,
  resolveActionMenuOrigin,
  normalizeActionMenuPosition,
  parseActionMenuShortcut,
  matchesActionMenuShortcut,
  isActionMenuEditableTarget,
  useActionMenuTheme,
  useActionMenuOpenState,
  useActionMenuExecutor,
  useActionMenuShortcuts,
  useActionMenuNavigation,
  useActionMenuFocus,
  ActionMenuIcon,
  ActionMenuTrigger,
  ActionMenuItem,
  ActionMenuEmptyState,
  ActionMenuLoadingState,
  DesktopActionMenu,
  MobileActionMenu,
  IconActionMenu,
  DropdownActionMenu,
  ContextActionMenu,
  MobileDrawerActionMenu,
  WorkspaceActionMenu,
  CompactActionMenu,
  createCrudActionMenuActions,
  createDataTableRowActionMenuActions,
  DataTableRowActionMenu,
  createDataTableBulkActionMenuActions,
  DataTableBulkActionMenu,
  createProjectActionMenuActions,
  createCadObjectActionMenuActions,
  ProjectActionMenu,
  GemstoneActionMenu,
  MaterialActionMenu,
  CadObjectActionMenu,
  LayerActionMenu,
  ManufacturingActionMenu,
  ExportHistoryActionMenu,
  createExportFormatActionMenuActions,
  validateActionMenuConfiguration,
  summarizeActionMenuActions,
  getActionMenuDiagnostics,
  actionMenuService,
} from "./ActionMenu.jsx";

/* =========================================================
 * 16. Foundation services
 * ======================================================= */

export {
  ERROR_BOUNDARY_VERSION,
  errorBoundaryService,
} from "./ErrorBoundary.jsx";

/* =========================================================
 * 17. Collision-safe module namespaces
 *
 * All existing named and default exports remain available
 * through their corresponding module namespace.
 *
 * This avoids wildcard export collisions and guessing
 * unavailable hook, component or service names.
 *
 * Prefer direct named imports for normal application use.
 * Use namespaces when accessing specialized module APIs.
 * ======================================================= */

export * as ErrorBoundaryModule from "./ErrorBoundary.jsx";

export * as PageLoaderModule from "./PageLoader.jsx";

export * as PageHeaderModule from "./PageHeader.jsx";

export * as SectionHeaderModule from "./SectionHeader.jsx";

export * as StatCardModule from "./StatCard.jsx";

export * as SearchFieldModule from "./SearchField.jsx";

export * as EmptyStateModule from "./EmptyState.jsx";

export * as ErrorStateModule from "./ErrorState.jsx";

export * as ConfirmDialogModule from "./ConfirmDialog.jsx";

export * as StatusChipModule from "./StatusChip.jsx";

export * as DataTableModule from "./DataTable.jsx";

export * as NotificationModule from "./NotificationProvider.jsx";

export * as FilterBarModule from "./FilterBar.jsx";

export * as ResponsiveDialogModule from "./ResponsiveDialog.jsx";

export * as LoadingSkeletonModule from "./LoadingSkeleton.jsx";

export * as ActionMenuModule from "./ActionMenu.jsx";

/* =========================================================
 * 18. Application-level compatibility aliases
 * ======================================================= */

export { default as AppErrorBoundary } from "./ErrorBoundary.jsx";

export { default as AppPageLoader } from "./PageLoader.jsx";

export { default as AppPageHeader } from "./PageHeader.jsx";

export { default as AppSectionHeader } from "./SectionHeader.jsx";

export { default as AppStatCard } from "./StatCard.jsx";

export { default as AppSearchField } from "./SearchField.jsx";

export { default as AppEmptyState } from "./EmptyState.jsx";

export { default as AppErrorState } from "./ErrorState.jsx";

export { default as AppConfirmDialog } from "./ConfirmDialog.jsx";

export { default as AppStatusChip } from "./StatusChip.jsx";

export { default as AppDataTable } from "./DataTable.jsx";

export { default as AppNotificationProvider } from "./NotificationProvider.jsx";

export { default as AppFilterBar } from "./FilterBar.jsx";

export { default as AppResponsiveDialog } from "./ResponsiveDialog.jsx";

export { default as AppLoadingSkeleton } from "./LoadingSkeleton.jsx";

export { default as AppActionMenu } from "./ActionMenu.jsx";

/* =========================================================
 * 19. Barrel metadata
 * ======================================================= */

export const COMMON_COMPONENTS_VERSION = "1.0.0";

export const COMMON_COMPONENT_NAMES = Object.freeze([
  "ErrorBoundary",
  "PageLoader",
  "PageHeader",
  "SectionHeader",
  "StatCard",
  "SearchField",
  "EmptyState",
  "ErrorState",
  "ConfirmDialog",
  "StatusChip",
  "DataTable",
  "NotificationProvider",
  "FilterBar",
  "ResponsiveDialog",
  "LoadingSkeleton",
  "ActionMenu",
]);

export const COMMON_COMPONENT_CATEGORIES = Object.freeze({
  FOUNDATION: "foundation",

  LAYOUT: "layout",

  DATA_DISPLAY: "data-display",

  INPUT: "input",

  FEEDBACK: "feedback",

  OVERLAY: "overlay",

  ACTION: "action",
});

export const COMMON_COMPONENT_MANIFEST = Object.freeze({
  ErrorBoundary: Object.freeze({
    file: "ErrorBoundary.jsx",

    category: "foundation",

    module: "ErrorBoundaryModule",
  }),

  PageLoader: Object.freeze({
    file: "PageLoader.jsx",

    category: "feedback",

    module: "PageLoaderModule",
  }),

  PageHeader: Object.freeze({
    file: "PageHeader.jsx",

    category: "layout",

    module: "PageHeaderModule",
  }),

  SectionHeader: Object.freeze({
    file: "SectionHeader.jsx",

    category: "layout",

    module: "SectionHeaderModule",
  }),

  StatCard: Object.freeze({
    file: "StatCard.jsx",

    category: "data-display",

    module: "StatCardModule",
  }),

  SearchField: Object.freeze({
    file: "SearchField.jsx",

    category: "input",

    module: "SearchFieldModule",
  }),

  EmptyState: Object.freeze({
    file: "EmptyState.jsx",

    category: "feedback",

    module: "EmptyStateModule",
  }),

  ErrorState: Object.freeze({
    file: "ErrorState.jsx",

    category: "feedback",

    module: "ErrorStateModule",
  }),

  ConfirmDialog: Object.freeze({
    file: "ConfirmDialog.jsx",

    category: "overlay",

    module: "ConfirmDialogModule",
  }),

  StatusChip: Object.freeze({
    file: "StatusChip.jsx",

    category: "data-display",

    module: "StatusChipModule",
  }),

  DataTable: Object.freeze({
    file: "DataTable.jsx",

    category: "data-display",

    module: "DataTableModule",
  }),

  NotificationProvider: Object.freeze({
    file: "NotificationProvider.jsx",

    category: "feedback",

    module: "NotificationModule",
  }),

  FilterBar: Object.freeze({
    file: "FilterBar.jsx",

    category: "input",

    module: "FilterBarModule",
  }),

  ResponsiveDialog: Object.freeze({
    file: "ResponsiveDialog.jsx",

    category: "overlay",

    module: "ResponsiveDialogModule",
  }),

  LoadingSkeleton: Object.freeze({
    file: "LoadingSkeleton.jsx",

    category: "feedback",

    module: "LoadingSkeletonModule",
  }),

  ActionMenu: Object.freeze({
    file: "ActionMenu.jsx",

    category: "action",

    module: "ActionMenuModule",
  }),
});

/* =========================================================
 * 20. Manifest utilities
 * ======================================================= */

export function isCommonComponentName(name) {
  return (
    typeof name === "string" &&
    Object.prototype.hasOwnProperty.call(COMMON_COMPONENT_MANIFEST, name)
  );
}

export function getCommonComponentMetadata(name) {
  if (!isCommonComponentName(name)) {
    return null;
  }

  return COMMON_COMPONENT_MANIFEST[name];
}

export function getCommonComponentsByCategory(category) {
  if (typeof category !== "string") {
    return [];
  }

  return COMMON_COMPONENT_NAMES.filter(
    (name) => COMMON_COMPONENT_MANIFEST[name].category === category,
  );
}

export function getCommonComponentSourcePath(name) {
  const metadata = getCommonComponentMetadata(name);

  if (!metadata) {
    return null;
  }

  return `web/src/components/common/${metadata.file}`;
}

export function getCommonComponentModuleName(name) {
  return getCommonComponentMetadata(name)?.module ?? null;
}

/* =========================================================
 * 21. Centralized barrel diagnostics
 * ======================================================= */

export function getCommonComponentsDiagnostics() {
  const categories = Object.fromEntries(
    Object.values(COMMON_COMPONENT_CATEGORIES).map((category) => [
      category,

      getCommonComponentsByCategory(category).length,
    ]),
  );

  return {
    version: COMMON_COMPONENTS_VERSION,

    totalComponents: COMMON_COMPONENT_NAMES.length,

    components: [...COMMON_COMPONENT_NAMES],

    categories,

    capabilities: {
      centralizedExports: true,

      staticEsModuleExports: true,

      componentAliases: true,

      moduleNamespaces: true,

      componentManifest: true,

      treeShakingCompatibleStructure: true,

      additionalDependencies: false,

      businessLogicChanges: false,

      automaticProviderRegistration: false,

      automaticComponentInitialization: false,
    },

    verification: {
      sourceCodeDelivered: true,

      localImplementationVerified: false,

      exportResolutionVerified: false,

      circularDependenciesVerified: false,

      productionBuildVerified: false,

      runtimeVerified: false,

      automatedTestingDeferred: true,
    },
  };
}

/* =========================================================
 * 22. Implementation decisions and limitations
 *
 * 1. This barrel intentionally has no default export.
 *    Consumers should use named component imports.
 *
 * 2. Static re-exports are used instead of dynamic
 *    component registries to support tree shaking.
 *
 * 3. Module namespaces preserve access to every actual
 *    source module export without inventing export names.
 *
 * 4. Explicit named exports are based on available
 *    previously delivered source code and its records.
 *    They have not been verified against local files.
 *
 * 5. Complete export declarations for NotificationProvider,
 *    FilterBar, ResponsiveDialog and PageLoader were not
 *    available for independent inspection.
 *
 * 6. Those components use default aliases and module
 *    namespaces until their local exports are verified.
 *
 * 7. The default exports of all referenced modules must
 *    be confirmed using the verification commands.
 *
 * 8. No existing component files have been modified.
 *
 * 9. No providers are mounted by this barrel.
 *    NotificationProvider must be mounted separately
 *    through the application provider architecture.
 *
 * 10. Existing components must continue using direct
 *     internal imports to avoid barrel-induced cycles.
 *
 * 11. Namespace imports may retain more exports when
 *     accessed dynamically. Prefer explicit named imports
 *     for optimal production bundle optimization.
 *
 * 12. Export resolution, circular dependency detection
 *     and production builds require local verification.
 *
 * 13. All test and spec files remain deferred.
 * ======================================================= */
