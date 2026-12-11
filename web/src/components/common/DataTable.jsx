/**
 * JewelCAD Studio
 * Phase 2 — Reusable UI Components
 *
 * File: web/src/components/common/DataTable.jsx
 *
 * React JSX + Material UI
 * No MUI X DataGrid or additional npm dependencies.
 */

import {
  forwardRef,
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  LinearProgress,
  Menu,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  CloseRounded,
  DownloadRounded,
  FilterListRounded,
  MoreVertRounded,
  RefreshRounded,
  ViewColumnRounded,
} from "@mui/icons-material";

import { alpha } from "@mui/material/styles";

import SearchField from "./SearchField.jsx";
import EmptyState from "./EmptyState.jsx";
import ErrorState from "./ErrorState.jsx";
import StatusChip from "./StatusChip.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";

/* =========================================================
 * 1. Component constants
 * ======================================================= */

export const DATA_TABLE_VERSION = "1.0.0";

export const DATA_TABLE_MODES = Object.freeze({
  CLIENT: "client",
  SERVER: "server",
});

export const DATA_TABLE_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
  ELEVATED: "elevated",
  WORKSPACE: "workspace",
});

export const DATA_TABLE_SELECTION_MODES = Object.freeze({
  NONE: "none",
  SINGLE: "single",
  MULTIPLE: "multiple",
});

export const DATA_TABLE_SORT_DIRECTIONS = Object.freeze({
  ASC: "asc",
  DESC: "desc",
});

export const DATA_TABLE_COLUMN_TYPES = Object.freeze({
  TEXT: "text",
  NUMBER: "number",
  INTEGER: "integer",
  CURRENCY: "currency",
  PERCENTAGE: "percentage",
  DATE: "date",
  DATETIME: "datetime",
  BOOLEAN: "boolean",
  STATUS: "status",
  WEIGHT: "weight",
  CUSTOM: "custom",
});

export const DATA_TABLE_DEFAULTS = Object.freeze({
  mode: "client",
  variant: "standard",
  page: 0,
  pageSize: 10,
  pageSizeOptions: Object.freeze([5, 10, 25, 50, 100]),
  selectionMode: "none",
  sortDirection: "asc",
  searchDebounceMs: 350,
  locale: "en-IN",
  currency: "INR",
  stickyHeader: true,
  showToolbar: true,
  showSearch: true,
  showRefresh: true,
  showExport: true,
  showColumnVisibility: true,
  showFilters: true,
  showPagination: true,
  mobileCardLayout: true,
  mobileBreakpoint: "sm",
  maximumHeight: 640,
  minimumTouchTarget: 44,
  skeletonRows: 5,
  emptyValue: "—",
  exportFileName: "jewelcad-data",
  exportScope: "filtered",
  preserveSelection: true,
});

export const DATA_TABLE_TEST_IDS = Object.freeze({
  root: "data-table",
  toolbar: "data-table-toolbar",
  search: "data-table-search",
  table: "data-table-grid",
  row: "data-table-row",
  cell: "data-table-cell",
  pagination: "data-table-pagination",
  loading: "data-table-loading",
  refreshing: "data-table-refreshing",
  empty: "data-table-empty",
  error: "data-table-error",
  mobile: "data-table-mobile",
  mobileCard: "data-table-mobile-card",
  selection: "data-table-selection",
  columnVisibility: "data-table-column-visibility",
  export: "data-table-export",
  refresh: "data-table-refresh",
  rowActions: "data-table-row-actions",
  bulkActions: "data-table-bulk-actions",
});

/* =========================================================
 * 2. General utilities
 * ======================================================= */

const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase()
    .trim();
}

function clampInteger(value, fallback, minimum, maximum) {
  if (!Number.isSafeInteger(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

function isValidIdentifier(value) {
  return (
    (typeof value === "string" && value.trim().length > 0) ||
    (typeof value === "number" && Number.isSafeInteger(value))
  );
}

function identifierKey(value) {
  return `${typeof value}:${String(value)}`;
}

function renderIcon(icon, props = {}) {
  if (isValidElement(icon)) {
    return icon;
  }

  if (typeof icon === "function" || (isRecord(icon) && icon.$$typeof)) {
    const Icon = icon;

    return <Icon aria-hidden="true" {...props} />;
  }

  return null;
}

export function mergeDataTableSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

export function normalizeDataTableMode(mode) {
  return mode === "server" ? "server" : "client";
}

export function normalizeDataTableVariant(variant) {
  return Object.values(DATA_TABLE_VARIANTS).includes(variant)
    ? variant
    : DATA_TABLE_DEFAULTS.variant;
}

export function normalizeDataTableSelectionMode(mode) {
  return Object.values(DATA_TABLE_SELECTION_MODES).includes(mode)
    ? mode
    : "none";
}

/* =========================================================
 * 3. Safe nested property access
 * ======================================================= */

const BLOCKED_PROPERTY_KEYS = new Set([
  "__proto__",
  "prototype",
  "constructor",
]);

export function getDataTableValue(row, path, fallback = null) {
  if (!row || typeof path !== "string" || !path.trim()) {
    return fallback;
  }

  const segments = path.split(".");
  let current = row;

  for (const segment of segments) {
    if (
      !segment ||
      BLOCKED_PROPERTY_KEYS.has(segment) ||
      current === null ||
      current === undefined ||
      !hasOwn(Object(current), segment)
    ) {
      return fallback;
    }

    current = current[segment];
  }

  return current ?? fallback;
}

/* =========================================================
 * 4. Stable row identifiers
 *
 * Array indexes are intentionally not used as row IDs.
 * Invalid or duplicate IDs produce a configuration error.
 * ======================================================= */

export function resolveDataTableRowId(row, getRowId = "id") {
  const value =
    typeof getRowId === "function"
      ? getRowId(row)
      : getDataTableValue(row, getRowId);

  return isValidIdentifier(value) ? value : null;
}

export function normalizeDataTableRows(rows, getRowId = "id") {
  const normalized = [];
  const errors = [];
  const usedIds = new Set();

  if (!Array.isArray(rows)) {
    return {
      rows: normalized,
      errors: ["Rows must be an array."],
    };
  }

  rows.forEach((row, index) => {
    if (!isRecord(row)) {
      errors.push(`Invalid row at position ${index + 1}.`);
      return;
    }

    let id;

    try {
      id = resolveDataTableRowId(row, getRowId);
    } catch {
      errors.push(`Unable to resolve row ID at position ${index + 1}.`);
      return;
    }

    if (id === null) {
      errors.push(`Missing stable row ID at position ${index + 1}.`);
      return;
    }

    const key = identifierKey(id);

    if (usedIds.has(key)) {
      errors.push(`Duplicate row ID at position ${index + 1}.`);
      return;
    }

    usedIds.add(key);

    normalized.push({
      id,
      key,
      row,
      originalIndex: index,
    });
  });

  return {
    rows: normalized,
    errors,
  };
}

/* =========================================================
 * 5. Column normalization
 * ======================================================= */

export function normalizeDataTableColumns(columns) {
  if (!Array.isArray(columns)) {
    return [];
  }

  const usedIds = new Set();
  const normalized = [];

  columns.forEach((column) => {
    if (!isRecord(column)) {
      return;
    }

    const field = typeof column.field === "string" ? column.field.trim() : "";

    const id = String(column.id ?? field).trim();

    if (!id || usedIds.has(id)) {
      return;
    }

    usedIds.add(id);

    const type = Object.values(DATA_TABLE_COLUMN_TYPES).includes(column.type)
      ? column.type
      : "text";

    normalized.push({
      ...column,

      id,
      field,
      type,

      headerName:
        column.headerName ?? column.label ?? column.title ?? field ?? id,

      width: column.width,

      minWidth: column.minWidth ?? 100,

      maxWidth: column.maxWidth,

      align:
        column.align ??
        (["number", "integer", "currency", "percentage", "weight"].includes(
          type,
        )
          ? "right"
          : "left"),

      sortable: column.sortable !== false,

      searchable: column.searchable !== false,

      filterable: column.filterable !== false,

      exportable: column.exportable !== false,

      hideable: column.hideable !== false,

      hidden: column.hidden === true,

      mobileHidden: column.mobileHidden === true,

      wrap: column.wrap === true,

      statusDomain: column.statusDomain ?? "general",

      emptyValue: column.emptyValue ?? DATA_TABLE_DEFAULTS.emptyValue,
    });
  });

  return normalized;
}

/* =========================================================
 * 6. Column visibility
 * ======================================================= */

export function normalizeColumnVisibility(columns, visibility = {}) {
  return Object.fromEntries(
    columns.map((column) => [
      column.id,

      column.hideable === false
        ? true
        : hasOwn(visibility, column.id)
          ? visibility[column.id] !== false
          : !column.hidden,
    ]),
  );
}

export function getVisibleDataTableColumns(columns, visibility = {}) {
  return columns.filter(
    (column) => column.hideable === false || visibility[column.id] !== false,
  );
}

/* =========================================================
 * 7. Cell value resolution
 * ======================================================= */

export function resolveDataTableCellValue(row, column, context = {}) {
  if (typeof column.valueGetter === "function") {
    return column.valueGetter(row, column, context);
  }

  return getDataTableValue(row, column.field || column.id);
}

/* =========================================================
 * 8. Cell formatting
 * ======================================================= */

function formatNumber(value, locale, options) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    typeof value === "boolean"
  ) {
    return null;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return null;
  }

  try {
    return new Intl.NumberFormat(locale, options).format(number);
  } catch {
    return String(number);
  }
}

function formatDate(value, locale, options) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return date.toISOString();
  }
}

export function formatDataTableCellValue(
  value,
  column,
  {
    row,
    locale = DATA_TABLE_DEFAULTS.locale,
    currency = DATA_TABLE_DEFAULTS.currency,
  } = {},
) {
  if (typeof column.valueFormatter === "function") {
    return column.valueFormatter(value, row, column);
  }

  if (value === null || value === undefined || value === "") {
    return column.emptyValue;
  }

  const resolvedLocale = column.locale ?? locale;
  let formatted;

  switch (column.type) {
    case "number":
      formatted = formatNumber(value, resolvedLocale, {
        maximumFractionDigits: 4,
        ...column.formatOptions,
      });
      break;

    case "integer":
      formatted = formatNumber(value, resolvedLocale, {
        maximumFractionDigits: 0,
        ...column.formatOptions,
      });
      break;

    case "currency":
      formatted = formatNumber(value, resolvedLocale, {
        style: "currency",
        currency: column.currency ?? currency,
        ...column.formatOptions,
      });
      break;

    case "percentage":
      formatted = formatNumber(
        column.percentageScale === 100 ? Number(value) / 100 : value,
        resolvedLocale,
        {
          style: "percent",
          maximumFractionDigits: 2,
          ...column.formatOptions,
        },
      );
      break;

    case "weight": {
      const number = formatNumber(value, resolvedLocale, {
        maximumFractionDigits: 4,
        ...column.formatOptions,
      });

      formatted = number === null ? null : `${number} ${column.unit ?? "g"}`;

      break;
    }

    case "date":
      formatted = formatDate(value, resolvedLocale, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        ...column.formatOptions,
      });
      break;

    case "datetime":
      formatted = formatDate(value, resolvedLocale, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        ...column.formatOptions,
      });
      break;

    case "boolean":
      formatted =
        value === true
          ? (column.trueLabel ?? "Yes")
          : value === false
            ? (column.falseLabel ?? "No")
            : null;
      break;

    default:
      if (Array.isArray(value)) {
        formatted = value.join(", ");
      } else if (typeof value === "object") {
        formatted = column.emptyValue;
      } else {
        formatted = String(value);
      }
  }

  return formatted ?? column.emptyValue;
}

/* =========================================================
 * 9. Multi-keyword search
 *
 * All keywords must match at least one searchable column.
 * Quoted phrases are treated as single keywords.
 * ======================================================= */

export function tokenizeDataTableSearch(query) {
  const source = String(query ?? "").slice(0, 500);

  const matches = source.match(/"[^"]*"|'[^']*'|[^\s,;]+/g) ?? [];

  return [
    ...new Set(
      matches
        .map((keyword) => normalizeText(keyword.replace(/^["']|["']$/g, "")))
        .filter(Boolean),
    ),
  ].slice(0, 25);
}

export function createDataTableSearchText(row, columns) {
  return columns
    .filter((column) => column.searchable)
    .map((column) => {
      const value =
        typeof column.searchValueGetter === "function"
          ? column.searchValueGetter(row, column)
          : resolveDataTableCellValue(row, column);

      if (Array.isArray(value)) {
        return value.join(" ");
      }

      if (isRecord(value)) {
        return "";
      }

      return String(value ?? "");
    })
    .map(normalizeText)
    .join(" ");
}

export function filterDataTableRowsBySearch(rows, columns, query) {
  const keywords = tokenizeDataTableSearch(query);

  if (!keywords.length) {
    return rows;
  }

  return rows.filter(({ row }) => {
    const searchText = createDataTableSearchText(row, columns);

    return keywords.every((keyword) => searchText.includes(keyword));
  });
}

/* =========================================================
 * 10. Filter operators
 * ======================================================= */

export const DATA_TABLE_FILTER_OPERATORS = Object.freeze({
  EQUALS: "equals",
  NOT_EQUALS: "not-equals",
  CONTAINS: "contains",
  STARTS_WITH: "starts-with",
  ENDS_WITH: "ends-with",
  GREATER_THAN: "greater-than",
  GREATER_THAN_OR_EQUAL: "greater-than-or-equal",
  LESS_THAN: "less-than",
  LESS_THAN_OR_EQUAL: "less-than-or-equal",
  BETWEEN: "between",
  IN: "in",
  EMPTY: "empty",
  NOT_EMPTY: "not-empty",
});

function isEmptyFilterValue(value) {
  return (
    value === null ||
    value === undefined ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
}

export function normalizeDataTableFilters(filters, columns) {
  if (!Array.isArray(filters)) {
    return [];
  }

  const allowed = new Set(
    columns.filter((column) => column.filterable).map((column) => column.id),
  );

  return filters
    .filter(
      (filter) =>
        isRecord(filter) && allowed.has(filter.columnId ?? filter.field),
    )
    .map((filter) => ({
      columnId: filter.columnId ?? filter.field,

      operator: Object.values(DATA_TABLE_FILTER_OPERATORS).includes(
        filter.operator,
      )
        ? filter.operator
        : "equals",

      value: filter.value,
    }))
    .filter(
      (filter) =>
        ["empty", "not-empty"].includes(filter.operator) ||
        !isEmptyFilterValue(filter.value),
    );
}

function comparableNumber(value, type) {
  if (value === null || value === undefined || value === "") {
    return Number.NaN;
  }

  if (["date", "datetime"].includes(type)) {
    return new Date(value).getTime();
  }

  return Number(value);
}

export function matchesDataTableFilter(value, filter, column) {
  if (typeof column.filterFn === "function") {
    return Boolean(column.filterFn(value, filter, column));
  }

  const expected = filter.value;
  const actualText = normalizeText(value);
  const expectedText = normalizeText(expected);

  const actualNumber = comparableNumber(value, column.type);

  const expectedNumber = comparableNumber(expected, column.type);

  const numericPair =
    Number.isFinite(actualNumber) && Number.isFinite(expectedNumber);

  switch (filter.operator) {
    case "equals":
      return actualText === expectedText;

    case "not-equals":
      return actualText !== expectedText;

    case "contains":
      return actualText.includes(expectedText);

    case "starts-with":
      return actualText.startsWith(expectedText);

    case "ends-with":
      return actualText.endsWith(expectedText);

    case "greater-than":
      return numericPair && actualNumber > expectedNumber;

    case "greater-than-or-equal":
      return numericPair && actualNumber >= expectedNumber;

    case "less-than":
      return numericPair && actualNumber < expectedNumber;

    case "less-than-or-equal":
      return numericPair && actualNumber <= expectedNumber;

    case "between": {
      if (!Array.isArray(expected) || expected.length !== 2) {
        return false;
      }

      const minimum = comparableNumber(expected[0], column.type);

      const maximum = comparableNumber(expected[1], column.type);

      return (
        Number.isFinite(actualNumber) &&
        Number.isFinite(minimum) &&
        Number.isFinite(maximum) &&
        actualNumber >= minimum &&
        actualNumber <= maximum
      );
    }

    case "in":
      return (
        Array.isArray(expected) &&
        expected.some((item) => normalizeText(item) === actualText)
      );

    case "empty":
      return isEmptyFilterValue(value);

    case "not-empty":
      return !isEmptyFilterValue(value);

    default:
      return true;
  }
}

export function filterDataTableRows(rows, columns, filters) {
  const normalized = normalizeDataTableFilters(filters, columns);

  if (!normalized.length) {
    return rows;
  }

  const columnMap = new Map(columns.map((column) => [column.id, column]));

  return rows.filter(({ row }) =>
    normalized.every((filter) => {
      const column = columnMap.get(filter.columnId);

      const value = resolveDataTableCellValue(row, column);

      return matchesDataTableFilter(value, filter, column);
    }),
  );
}

/* =========================================================
 * 11. Sorting
 *
 * Null values remain at the end in either direction.
 * Equal values retain their original ordering.
 * ======================================================= */

export function normalizeDataTableSort(sort, columns) {
  if (!isRecord(sort)) {
    return null;
  }

  const columnId = sort.columnId ?? sort.field;

  const column = columns.find((item) => item.id === columnId && item.sortable);

  if (!column) {
    return null;
  }

  return {
    columnId,
    direction: sort.direction === "desc" ? "desc" : "asc",
  };
}

export function compareDataTableValues(
  first,
  second,
  column,
  locale = "en-IN",
) {
  if (
    [
      "number",
      "integer",
      "currency",
      "percentage",
      "weight",
      "date",
      "datetime",
    ].includes(column.type)
  ) {
    const a = comparableNumber(first, column.type);
    const b = comparableNumber(second, column.type);

    if (Number.isFinite(a) && Number.isFinite(b)) {
      return a - b;
    }
  }

  try {
    return new Intl.Collator(locale, {
      numeric: true,
      sensitivity: "base",
    }).compare(String(first ?? ""), String(second ?? ""));
  } catch {
    return String(first ?? "").localeCompare(String(second ?? ""));
  }
}

export function sortDataTableRows(rows, columns, sort, locale = "en-IN") {
  const normalized = normalizeDataTableSort(sort, columns);

  if (!normalized) {
    return rows;
  }

  const column = columns.find((item) => item.id === normalized.columnId);

  const multiplier = normalized.direction === "desc" ? -1 : 1;

  return [...rows].sort((first, second) => {
    const a =
      typeof column.sortValueGetter === "function"
        ? column.sortValueGetter(first.row, column)
        : resolveDataTableCellValue(first.row, column);

    const b =
      typeof column.sortValueGetter === "function"
        ? column.sortValueGetter(second.row, column)
        : resolveDataTableCellValue(second.row, column);

    const aEmpty = a === null || a === undefined || a === "";
    const bEmpty = b === null || b === undefined || b === "";

    if (aEmpty && bEmpty) {
      return first.originalIndex - second.originalIndex;
    }

    if (aEmpty) {
      return 1;
    }

    if (bEmpty) {
      return -1;
    }

    const comparison =
      typeof column.sortComparator === "function"
        ? column.sortComparator(a, b, first.row, second.row)
        : compareDataTableValues(a, b, column, locale);

    return (
      comparison * multiplier || first.originalIndex - second.originalIndex
    );
  });
}

/* =========================================================
 * 12. Pagination
 *
 * All page indexes are zero-based.
 * Server mode requires the total matching row count.
 * ======================================================= */

export function normalizeDataTablePageSize(pageSize, fallback = 10) {
  return clampInteger(pageSize, fallback, 1, 1000);
}

export function calculateDataTablePageCount(totalRows, pageSize) {
  return Math.max(
    1,
    Math.ceil(Math.max(0, totalRows) / normalizeDataTablePageSize(pageSize)),
  );
}

export function correctDataTablePage(page, pageSize, totalRows) {
  return Math.min(
    Math.max(0, Number.isSafeInteger(page) ? page : 0),
    calculateDataTablePageCount(totalRows, pageSize) - 1,
  );
}

export function paginateDataTableRows(rows, page, pageSize) {
  const start = page * pageSize;

  return rows.slice(start, start + pageSize);
}

/* =========================================================
 * 13. Selection utilities
 * ======================================================= */

export function normalizeDataTableSelection(
  selectedIds,
  selectionMode = "multiple",
) {
  if (selectionMode === "none" || !Array.isArray(selectedIds)) {
    return [];
  }

  const ids = new Map();

  selectedIds.forEach((id) => {
    if (isValidIdentifier(id)) {
      ids.set(identifierKey(id), id);
    }
  });

  const result = [...ids.values()];

  return selectionMode === "single" ? result.slice(0, 1) : result;
}

export function toggleDataTableRowSelection(
  selectedIds,
  rowId,
  selectionMode = "multiple",
) {
  const current = normalizeDataTableSelection(selectedIds, selectionMode);

  const key = identifierKey(rowId);

  const exists = current.some((id) => identifierKey(id) === key);

  if (exists) {
    return current.filter((id) => identifierKey(id) !== key);
  }

  if (selectionMode === "single") {
    return [rowId];
  }

  if (selectionMode === "multiple") {
    return [...current, rowId];
  }

  return [];
}

export function getDataTableSelectionSummary(
  selectedIds,
  visibleRows,
  isRowSelectable = () => true,
) {
  const selectedKeys = new Set(selectedIds.map(identifierKey));

  const selectableRows = visibleRows.filter(({ row }) => isRowSelectable(row));

  const selectedVisibleRows = selectableRows.filter(({ key }) =>
    selectedKeys.has(key),
  );

  return {
    totalSelected: selectedIds.length,

    selectableCount: selectableRows.length,

    selectedVisibleCount: selectedVisibleRows.length,

    allSelected:
      selectableRows.length > 0 &&
      selectedVisibleRows.length === selectableRows.length,

    indeterminate:
      selectedVisibleRows.length > 0 &&
      selectedVisibleRows.length < selectableRows.length,

    selectableRows,
  };
}

/* =========================================================
 * 14. CSV export security
 *
 * Formula-like text is prefixed with an apostrophe.
 * Actual finite numeric values remain numeric.
 *
 * CSV export is not a substitute for authorization.
 * Export only fields already authorized for the user.
 * ======================================================= */

export function sanitizeDataTableCsvValue(value) {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }

  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  let text;

  if (value instanceof Date) {
    text = Number.isNaN(value.getTime()) ? "" : value.toISOString();
  } else if (Array.isArray(value)) {
    text = value.join(", ");
  } else if (typeof value === "object") {
    try {
      text = JSON.stringify(value);
    } catch {
      text = "";
    }
  } else {
    text = String(value);
  }

  text = text.replaceAll("\u0000", "");

  const formulaPattern = /^[\s\uFEFF\u200B-\u200D]*[=+\-@＝＋－＠]/u;

  const leadingControlPattern = /^[\t\r\n]/u;

  if (formulaPattern.test(text) || leadingControlPattern.test(text)) {
    text = `'${text}`;
  }

  return text;
}

export function escapeDataTableCsvValue(value) {
  const text = sanitizeDataTableCsvValue(value);

  return `"${text.replace(/"/g, '""')}"`;
}

export function createDataTableCsv(
  rows,
  columns,
  { includeBom = true, delimiter = ",", lineEnding = "\r\n" } = {},
) {
  const safeDelimiter = [",", ";", "\t"].includes(delimiter) ? delimiter : ",";

  const exportableColumns = columns.filter(
    (column) => column.exportable !== false,
  );

  const header = exportableColumns
    .map((column) =>
      escapeDataTableCsvValue(
        typeof column.exportHeader === "string"
          ? column.exportHeader
          : typeof column.headerName === "string"
            ? column.headerName
            : column.id,
      ),
    )
    .join(safeDelimiter);

  const records = rows.map((row) =>
    exportableColumns
      .map((column) => {
        const value =
          typeof column.exportValueGetter === "function"
            ? column.exportValueGetter(row, column)
            : resolveDataTableCellValue(row, column);

        return escapeDataTableCsvValue(value);
      })
      .join(safeDelimiter),
  );

  return (includeBom ? "\uFEFF" : "") + [header, ...records].join(lineEnding);
}

export function normalizeDataTableExportFileName(fileName) {
  const extensionless = String(fileName ?? DATA_TABLE_DEFAULTS.exportFileName).replace(
    /\.csv$/i,
    "",
  );
  const withoutControlCharacters = Array.from(extensionless)
    .map((character) =>
      character.charCodeAt(0) <= 31 ? "-" : character,
    )
    .join("");
  const normalized = withoutControlCharacters
    .replace(/[<>:"/\\|?*]/g, "-")
    .replace(/^\.+|\.+$/g, "")
    .trim()
    .slice(0, 150);

  return `${normalized || "jewelcad-data"}.csv`;
}

export function downloadDataTableCsv(csv, fileName) {
  if (
    typeof document === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    throw new Error("CSV downloads are unavailable in this environment.");
  }

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;

  anchor.download = normalizeDataTableExportFileName(fileName);

  anchor.style.display = "none";

  document.body.appendChild(anchor);

  try {
    anchor.click();
  } finally {
    anchor.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
}

/* =========================================================
 * 15. Controlled and uncontrolled state
 * ======================================================= */

function useControllableDataTableState(
  controlledValue,
  defaultValue,
  onChange,
) {
  const [internalValue, setInternalValue] = useState(defaultValue);

  const controlled = controlledValue !== undefined;

  const value = controlled ? controlledValue : internalValue;

  const setValue = useCallback(
    (nextValue, details = {}) => {
      if (Object.is(value, nextValue)) {
        return;
      }

      if (!controlled) {
        setInternalValue(nextValue);
      }

      onChange?.(nextValue, details);
    },
    [controlled, onChange, value],
  );

  return [value, setValue];
}

/* =========================================================
 * 16. Asynchronous action execution
 *
 * One action is executed at a time per table instance.
 * AbortSignal is supplied to consuming callbacks.
 * Callbacks must cooperate with cancellation.
 * ======================================================= */

export function useDataTableActionExecutor(onActionError) {
  const mountedRef = useRef(false);
  const activeRef = useRef(null);

  const [pendingAction, setPendingAction] = useState(null);

  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      activeRef.current?.controller.abort();

      activeRef.current = null;
    };
  }, []);

  const clearActionError = useCallback(() => {
    setActionError(null);
  }, []);

  const execute = useCallback(
    async (key, callback, context = {}) => {
      if (activeRef.current || typeof callback !== "function") {
        return {
          accepted: false,
          success: false,
        };
      }

      const controller = new AbortController();

      const operation = {
        key,
        controller,
      };

      activeRef.current = operation;

      setPendingAction(key);
      setActionError(null);

      try {
        const result = await callback({
          ...context,
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return {
            accepted: true,
            success: false,
            aborted: true,
          };
        }

        return {
          accepted: true,
          success: result !== false,
          result,
        };
      } catch (error) {
        if (!controller.signal.aborted && mountedRef.current) {
          setActionError(
            "The operation could not be completed. Please try again.",
          );

          try {
            onActionError?.(error, context);
          } catch {
            // Observer errors must not retain the action lock.
          }
        }

        return {
          accepted: true,
          success: false,
          error,
        };
      } finally {
        if (activeRef.current === operation) {
          activeRef.current = null;

          if (mountedRef.current) {
            setPendingAction(null);
          }
        }
      }
    },
    [onActionError],
  );

  return {
    execute,
    pendingAction,
    actionError,
    clearActionError,
    busy: pendingAction !== null,
  };
}

/* =========================================================
 * 17. Row and bulk action normalization
 * ======================================================= */

export function normalizeDataTableActions(actions, context = {}) {
  const source = typeof actions === "function" ? actions(context) : actions;

  if (!Array.isArray(source)) {
    return [];
  }

  const usedIds = new Set();

  return source
    .filter(isRecord)
    .map((action, index) => ({
      ...action,

      id: String(action.id ?? `action-${index}`),

      label: action.label ?? "Action",

      color: action.color ?? (action.destructive ? "error" : "primary"),

      hidden:
        typeof action.hidden === "function"
          ? Boolean(action.hidden(context))
          : action.hidden === true,

      disabled:
        typeof action.disabled === "function"
          ? Boolean(action.disabled(context))
          : action.disabled === true,

      requiresConfirmation:
        action.requiresConfirmation === true ||
        action.destructive === true ||
        Boolean(action.confirmation),
    }))
    .filter((action) => {
      if (action.hidden || usedIds.has(action.id)) {
        return false;
      }

      usedIds.add(action.id);

      return true;
    });
}

/* =========================================================
 * 18. Centralized theme integration
 * ======================================================= */

export function resolveDataTableThemeTokens(theme, reducedMotion = false) {
  const jewelcad = theme.jewelcad ?? {};
  const accessibility = jewelcad.accessibility ?? {};
  const layout = jewelcad.layout ?? {};

  return {
    mode: theme.palette.mode,
    direction: theme.direction ?? "ltr",

    background: theme.palette.background.default,
    surface: theme.palette.background.paper,

    text: theme.palette.text.primary,
    secondaryText: theme.palette.text.secondary,

    primary: theme.palette.primary.main,
    divider: theme.palette.divider,

    hover: theme.palette.action.hover,
    selected: theme.palette.action.selected,

    radius: layout.panelRadius ?? 8,

    minimumTouchTarget: Math.max(
      44,
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget ?? 44,
    ),

    focusRingWidth: accessibility.focusRingWidth ?? 2,

    reducedMotion:
      reducedMotion ||
      jewelcad.reducedMotion === true ||
      jewelcad.metadata?.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true ||
      jewelcad.metadata?.highContrast === true,
  };
}

/* =========================================================
 * 19. Component styles
 * ======================================================= */

export function createDataTableStyles(
  theme,
  {
    variant = "standard",
    maximumHeight = 640,
    reducedMotion = false,
    striped = false,
  } = {},
) {
  const tokens = resolveDataTableThemeTokens(theme, reducedMotion);

  const compact = variant === "compact" || variant === "workspace";

  const focusStyle = {
    outline: `${tokens.focusRingWidth}px solid ${tokens.primary}`,
    outlineOffset: "2px",
  };

  return {
    root: {
      width: "100%",
      minWidth: 0,

      borderRadius: `${tokens.radius}px`,

      border: "1px solid",
      borderColor: "divider",

      backgroundColor: "background.paper",

      boxShadow: variant === "elevated" ? theme.shadows[3] : "none",

      "& .MuiButtonBase-root.Mui-focusVisible": focusStyle,

      "@media (prefers-reduced-motion: reduce)": {
        "& *": {
          animation: "none !important",
          transition: "none !important",
        },
      },

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",
      },
    },

    toolbar: {
      p: compact ? 1.5 : 2,

      display: "flex",

      flexDirection: {
        xs: "column",
        md: "row",
      },

      alignItems: {
        xs: "stretch",
        md: "center",
      },

      gap: 1.5,
      minWidth: 0,
    },

    toolbarActions: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 0.5,
    },

    search: {
      flex: "1 1 240px",
      minWidth: 0,
      maxWidth: {
        xs: "100%",
        md: 420,
      },
    },

    iconButton: {
      width: `${tokens.minimumTouchTarget}px`,
      height: `${tokens.minimumTouchTarget}px`,
      borderRadius: `${tokens.radius}px`,
    },

    container: {
      maxHeight: maximumHeight,
      overflow: "auto",
      position: "relative",
    },

    table: {
      minWidth: 480,
      tableLayout: "auto",
    },

    headerCell: {
      backgroundColor: "background.paper",

      color: "text.secondary",

      fontWeight: 700,

      fontSize: compact ? "0.6875rem" : "0.75rem",

      whiteSpace: "nowrap",

      borderBottom: "1px solid",
      borderColor: "divider",

      py: compact ? 0.75 : 1.25,

      "& .MuiTableSortLabel-root": {
        minHeight: "32px",
      },
    },

    bodyCell: {
      fontSize: compact ? "0.75rem" : "0.8125rem",

      py: compact ? 0.75 : 1.5,

      borderColor: "divider",

      color: "text.primary",

      verticalAlign: "middle",
    },

    row: {
      transition: tokens.reducedMotion
        ? "none"
        : theme.transitions.create("background-color", {
            duration: theme.transitions.duration.shortest,
          }),

      ...(striped
        ? {
            "&:nth-of-type(even)": {
              backgroundColor: alpha(
                tokens.text,
                tokens.mode === "dark" ? 0.025 : 0.018,
              ),
            },
          }
        : {}),

      "&.Mui-selected": {
        backgroundColor: alpha(tokens.primary, 0.09),
      },

      "&.Mui-selected:hover": {
        backgroundColor: alpha(tokens.primary, 0.14),
      },
    },

    cellContent: {
      minWidth: 0,
      maxWidth: "100%",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },

    selectionBar: {
      px: 2,
      py: 1,

      display: "flex",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 1,

      backgroundColor: alpha(tokens.primary, 0.07),

      borderBlock: "1px solid",
      borderColor: "divider",
    },

    stateContainer: {
      minHeight: 220,
      p: {
        xs: 2,
        sm: 4,
      },
    },

    mobileContainer: {
      display: "grid",
      gap: 1.5,
      p: 1.5,
    },

    mobileCard: {
      minWidth: 0,

      borderRadius: `${tokens.radius}px`,

      border: "1px solid",
      borderColor: "divider",

      p: 1.5,
    },

    mobileField: {
      display: "grid",

      gridTemplateColumns: "minmax(90px, 0.8fr) minmax(0, 1.2fr)",

      alignItems: "start",
      gap: 1.5,
      py: 0.75,
    },

    pagination: {
      borderTop: "1px solid",
      borderColor: "divider",

      "& .MuiTablePagination-toolbar": {
        flexWrap: "wrap",
        justifyContent: "flex-end",
        minHeight: "56px",
        gap: 0.5,
      },

      "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
        {
          fontSize: "0.75rem",
        },

      "& .MuiTablePagination-actions .MuiIconButton-root": {
        minWidth: "44px",
        minHeight: "44px",
      },
    },

    visuallyHidden: {
      position: "absolute",
      width: "1px",
      height: "1px",
      padding: 0,
      margin: "-1px",
      overflow: "hidden",
      clip: "rect(0, 0, 0, 0)",
      clipPath: "inset(50%)",
      whiteSpace: "nowrap",
      border: 0,
    },
  };
}

/* =========================================================
 * 20. Main DataTable controller
 * ======================================================= */

export function useDataTableController(options) {
  const {
    rows = EMPTY_ARRAY,
    columns = EMPTY_ARRAY,
    getRowId = "id",

    mode = "client",
    totalRows,

    page: controlledPage,
    defaultPage = 0,
    onPageChange,

    pageSize: controlledPageSize,
    defaultPageSize = 10,
    onPageSizeChange,

    sort: controlledSort,
    defaultSort = null,
    onSortChange,

    search: controlledSearch,
    defaultSearch = "",
    onSearchChange,

    filters: controlledFilters,
    defaultFilters = EMPTY_ARRAY,
    onFiltersChange,

    columnVisibility: controlledVisibility,
    defaultColumnVisibility = EMPTY_OBJECT,
    onColumnVisibilityChange,

    selectionMode = "none",
    selectedIds: controlledSelection,
    defaultSelectedIds = EMPTY_ARRAY,
    onSelectionChange,

    preserveSelection = true,
    isRowSelectable,

    locale = "en-IN",

    loading = false,
    refreshing = false,
    error = null,
  } = options;

  const resolvedMode = normalizeDataTableMode(mode);

  const resolvedSelectionMode = normalizeDataTableSelectionMode(selectionMode);

  const normalizedColumns = useMemo(
    () => normalizeDataTableColumns(columns),
    [columns],
  );

  const normalizedRows = useMemo(
    () => normalizeDataTableRows(rows, getRowId),
    [rows, getRowId],
  );

  const [pageValue, setPage] = useControllableDataTableState(
    controlledPage,
    defaultPage,
    onPageChange,
  );

  const [pageSizeValue, setPageSize] = useControllableDataTableState(
    controlledPageSize,
    defaultPageSize,
    onPageSizeChange,
  );

  const [sortValue, setSort] = useControllableDataTableState(
    controlledSort,
    defaultSort,
    onSortChange,
  );

  const [searchValue, setSearch] = useControllableDataTableState(
    controlledSearch,
    defaultSearch,
    onSearchChange,
  );

  const [filterValue, setFilters] = useControllableDataTableState(
    controlledFilters,
    defaultFilters,
    onFiltersChange,
  );

  const [visibilityValue, setVisibility] = useControllableDataTableState(
    controlledVisibility,
    defaultColumnVisibility,
    onColumnVisibilityChange,
  );

  const [selectionValue, setSelection] = useControllableDataTableState(
    controlledSelection,
    defaultSelectedIds,
    onSelectionChange,
  );

  const [searchInput, setSearchInput] = useState(String(searchValue ?? ""));

  const search = String(searchValue ?? "");

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const pageSize = normalizeDataTablePageSize(pageSizeValue);

  const sort = useMemo(
    () => normalizeDataTableSort(sortValue, normalizedColumns),
    [sortValue, normalizedColumns],
  );

  const filters = useMemo(
    () => normalizeDataTableFilters(filterValue, normalizedColumns),
    [filterValue, normalizedColumns],
  );

  const columnVisibility = useMemo(
    () =>
      normalizeColumnVisibility(
        normalizedColumns,
        visibilityValue ?? EMPTY_OBJECT,
      ),
    [normalizedColumns, visibilityValue],
  );

  const visibleColumns = useMemo(
    () => getVisibleDataTableColumns(normalizedColumns, columnVisibility),
    [normalizedColumns, columnVisibility],
  );

  const filteredRows = useMemo(() => {
    if (resolvedMode === "server") {
      return normalizedRows.rows;
    }

    const searched = filterDataTableRowsBySearch(
      normalizedRows.rows,
      normalizedColumns,
      search,
    );

    const filtered = filterDataTableRows(searched, normalizedColumns, filters);

    return sortDataTableRows(filtered, normalizedColumns, sort, locale);
  }, [
    resolvedMode,
    normalizedRows.rows,
    normalizedColumns,
    search,
    filters,
    sort,
    locale,
  ]);

  const validServerCount = Number.isSafeInteger(totalRows) && totalRows >= 0;

  const count =
    resolvedMode === "server"
      ? validServerCount
        ? totalRows
        : normalizedRows.rows.length
      : filteredRows.length;

  const requestedPage = Math.max(
    0,
    Number.isSafeInteger(pageValue) ? pageValue : 0,
  );

  const correctedPage = correctDataTablePage(requestedPage, pageSize, count);

  const page = resolvedMode === "server" ? requestedPage : correctedPage;

  const correctionRef = useRef(null);

  useEffect(() => {
    if (
      loading ||
      refreshing ||
      error ||
      (resolvedMode === "server" && !validServerCount)
    ) {
      return;
    }

    if (requestedPage === correctedPage) {
      correctionRef.current = null;
      return;
    }

    const correctionKey = `${requestedPage}:${correctedPage}:${count}:${pageSize}`;

    if (correctionRef.current === correctionKey) {
      return;
    }

    correctionRef.current = correctionKey;

    setPage(correctedPage, {
      reason: "page-correction",
    });
  }, [
    requestedPage,
    correctedPage,
    count,
    pageSize,
    loading,
    refreshing,
    error,
    resolvedMode,
    validServerCount,
    setPage,
  ]);

  const visibleRows = useMemo(
    () =>
      resolvedMode === "server"
        ? filteredRows
        : paginateDataTableRows(filteredRows, page, pageSize),
    [resolvedMode, filteredRows, page, pageSize],
  );

  const selectedIds = useMemo(
    () => normalizeDataTableSelection(selectionValue, resolvedSelectionMode),
    [selectionValue, resolvedSelectionMode],
  );

  const selectedKeys = useMemo(
    () => new Set(selectedIds.map(identifierKey)),
    [selectedIds],
  );

  const selectable = useCallback(
    (row) =>
      typeof isRowSelectable === "function"
        ? Boolean(isRowSelectable(row))
        : true,
    [isRowSelectable],
  );

  const selectionSummary = useMemo(
    () => getDataTableSelectionSummary(selectedIds, visibleRows, selectable),
    [selectedIds, visibleRows, selectable],
  );

  const selectedRows = useMemo(
    () =>
      normalizedRows.rows
        .filter(({ key }) => selectedKeys.has(key))
        .map(({ row }) => row),
    [normalizedRows.rows, selectedKeys],
  );

  const selectionCorrectionRef = useRef(null);

  useEffect(() => {
    if (preserveSelection || loading || refreshing) {
      return;
    }

    const allowedKeys = new Set(
      visibleRows.filter(({ row }) => selectable(row)).map(({ key }) => key),
    );

    const next = selectedIds.filter((id) => allowedKeys.has(identifierKey(id)));

    if (next.length === selectedIds.length) {
      selectionCorrectionRef.current = null;
      return;
    }

    const signature = JSON.stringify([selectedIds, next]);

    if (selectionCorrectionRef.current === signature) {
      return;
    }

    selectionCorrectionRef.current = signature;

    setSelection(next, {
      reason: "visible-rows-changed",
    });
  }, [
    preserveSelection,
    loading,
    refreshing,
    visibleRows,
    selectedIds,
    selectable,
    setSelection,
  ]);

  const changeSearch = useCallback(
    (nextSearch) => {
      const next = String(nextSearch ?? "");

      if (next === search) {
        return;
      }

      setPage(0, { reason: "search" });
      setSearch(next, { reason: "search" });
    },
    [search, setPage, setSearch],
  );

  const changeSort = useCallback(
    (columnId) => {
      const column = normalizedColumns.find(
        (item) => item.id === columnId && item.sortable,
      );

      if (!column) {
        return;
      }

      const next = {
        columnId,

        direction:
          sort?.columnId === columnId && sort.direction === "asc"
            ? "desc"
            : "asc",
      };

      setPage(0, { reason: "sort" });
      setSort(next, { reason: "sort" });
    },
    [normalizedColumns, sort, setPage, setSort],
  );

  const changeFilters = useCallback(
    (nextFilters) => {
      const next = normalizeDataTableFilters(nextFilters, normalizedColumns);

      setPage(0, { reason: "filter" });
      setFilters(next, { reason: "filter" });
    },
    [normalizedColumns, setPage, setFilters],
  );

  const changePageSize = useCallback(
    (nextPageSize) => {
      setPage(0, { reason: "page-size" });

      setPageSize(normalizeDataTablePageSize(nextPageSize), {
        reason: "page-size",
      });
    },
    [setPage, setPageSize],
  );

  const toggleRow = useCallback(
    (entry) => {
      if (!selectable(entry.row)) {
        return;
      }

      setSelection(
        toggleDataTableRowSelection(
          selectedIds,
          entry.id,
          resolvedSelectionMode,
        ),
        {
          reason: "row-selection",
          row: entry.row,
          rowId: entry.id,
        },
      );
    },
    [selectable, selectedIds, resolvedSelectionMode, setSelection],
  );

  const toggleAllVisible = useCallback(() => {
    if (resolvedSelectionMode !== "multiple") {
      return;
    }

    const next = new Map(selectedIds.map((id) => [identifierKey(id), id]));

    selectionSummary.selectableRows.forEach((entry) => {
      if (selectionSummary.allSelected) {
        next.delete(entry.key);
      } else {
        next.set(entry.key, entry.id);
      }
    });

    setSelection([...next.values()], {
      reason: "select-visible",
    });
  }, [resolvedSelectionMode, selectedIds, selectionSummary, setSelection]);

  const clearSelection = useCallback(() => {
    setSelection([], {
      reason: "clear-selection",
    });
  }, [setSelection]);

  const toggleColumnVisibility = useCallback(
    (columnId) => {
      const column = normalizedColumns.find((item) => item.id === columnId);

      if (!column?.hideable) {
        return;
      }

      const currentlyVisible = columnVisibility[columnId] !== false;

      if (currentlyVisible && visibleColumns.length <= 1) {
        return;
      }

      setVisibility(
        {
          ...columnVisibility,
          [columnId]: !currentlyVisible,
        },
        {
          reason: "column-visibility",
          columnId,
        },
      );
    },
    [normalizedColumns, columnVisibility, visibleColumns.length, setVisibility],
  );

  const query = useMemo(
    () => ({
      page,
      pageSize,
      sort,
      search,
      keywords: tokenizeDataTableSearch(search),
      filters,
    }),
    [page, pageSize, sort, search, filters],
  );

  return {
    mode: resolvedMode,

    columns: normalizedColumns,
    visibleColumns,
    columnVisibility,

    rows: normalizedRows.rows,
    rowErrors: normalizedRows.errors,

    filteredRows,
    visibleRows,

    count,
    validServerCount,

    page,
    pageSize,
    correctedPage,

    sort,
    search,
    searchInput,
    filters,
    query,

    selectionMode: resolvedSelectionMode,
    selectedIds,
    selectedKeys,
    selectedRows,
    selectionSummary,

    selectable,

    setPage,
    setSearchInput,

    changeSearch,
    changeSort,
    changeFilters,
    changePageSize,

    toggleRow,
    toggleAllVisible,
    clearSelection,
    toggleColumnVisibility,

    resetColumnVisibility: () => {
      setVisibility(normalizeColumnVisibility(normalizedColumns), {
        reason: "reset-columns",
      });
    },

    clearFilters: () => changeFilters([]),

    clearSearch: () => {
      setSearchInput("");
      changeSearch("");
    },
  };
}

/* =========================================================
 * 21. Server query lifecycle
 *
 * Server requests remain owned by the consuming module.
 * This hook provides cancellation and query notifications.
 * It does not automatically replace the supplied rows.
 * ======================================================= */

export function useDataTableServerQuery({
  mode,
  query,
  onQueryChange,
  onQueryError,
  enabled = true,
}) {
  const callbackRef = useRef(onQueryChange);
  const errorRef = useRef(onQueryError);
  const requestIdRef = useRef(0);

  const [queryPending, setQueryPending] = useState(false);

  useEffect(() => {
    callbackRef.current = onQueryChange;
    errorRef.current = onQueryError;
  }, [onQueryChange, onQueryError]);

  const querySignature = JSON.stringify(query);

  const callbackAvailable = typeof onQueryChange === "function";

  useEffect(() => {
    if (mode !== "server" || !enabled || !callbackAvailable) {
      setQueryPending(false);
      return undefined;
    }

    const controller = new AbortController();

    const requestId = ++requestIdRef.current;

    const currentQuery = JSON.parse(querySignature);

    let active = true;

    setQueryPending(true);

    Promise.resolve()
      .then(() => {
        if (controller.signal.aborted) {
          return undefined;
        }

        return callbackRef.current?.(currentQuery, {
          signal: controller.signal,
          requestId,
        });
      })
      .catch((error) => {
        if (active && !controller.signal.aborted) {
          errorRef.current?.(error, currentQuery);
        }
      })
      .finally(() => {
        if (active && !controller.signal.aborted) {
          setQueryPending(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [mode, enabled, callbackAvailable, querySignature]);

  return queryPending;
}

/* =========================================================
 * 22. Cell renderer
 * ======================================================= */

export const DataTableCellContent = memo(function DataTableCellContent({
  entry,
  column,
  locale,
  currency,
  styles,
}) {
  const value = resolveDataTableCellValue(entry.row, column, {
    rowId: entry.id,
  });

  const formattedValue = formatDataTableCellValue(value, column, {
    row: entry.row,
    locale,
    currency,
  });

  const context = {
    value,
    formattedValue,
    row: entry.row,
    rowId: entry.id,
    column,
  };

  if (typeof column.renderCell === "function") {
    return column.renderCell(context);
  }

  if (column.type === "status") {
    return (
      <StatusChip
        {...column.statusChipProps}
        status={String(value ?? "unknown")}
        domain={column.statusDomain}
      />
    );
  }

  const content = (
    <Box
      component="span"
      sx={mergeDataTableSx(
        styles.cellContent,
        column.wrap && {
          whiteSpace: "normal",
          overflowWrap: "anywhere",
        },
        column.contentSx,
      )}
    >
      {formattedValue}
    </Box>
  );

  if (column.tooltip === true && typeof formattedValue === "string") {
    return (
      <Tooltip title={formattedValue} describeChild arrow>
        {content}
      </Tooltip>
    );
  }

  return content;
});

/* =========================================================
 * 23. Toolbar icon control
 * ======================================================= */

function DataTableToolbarButton({
  label,
  icon,
  onClick,
  disabled = false,
  loading = false,
  styles,
  testId,
  ...buttonProps
}) {
  return (
    <Tooltip title={label} describeChild>
      <Box component="span" sx={{ display: "inline-flex" }}>
        <IconButton
          {...buttonProps}
          aria-label={label}
          disabled={disabled || loading}
          onClick={onClick}
          data-testid={testId}
          sx={styles.iconButton}
        >
          {loading ? (
            <CircularProgress size={18} color="inherit" aria-label={label} />
          ) : (
            renderIcon(icon)
          )}
        </IconButton>
      </Box>
    </Tooltip>
  );
}

/* =========================================================
 * 24. Column visibility menu
 * ======================================================= */

export const DataTableColumnVisibilityMenu = memo(
  function DataTableColumnVisibilityMenu({ controller, disabled, styles }) {
    const id = useId();

    const [anchor, setAnchor] = useState(null);

    const open = Boolean(anchor);

    return (
      <>
        <DataTableToolbarButton
          label="Manage columns"
          icon={ViewColumnRounded}
          styles={styles}
          disabled={disabled}
          testId={DATA_TABLE_TEST_IDS.columnVisibility}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
        />

        <Menu
          id={id}
          anchorEl={anchor}
          open={open}
          onClose={() => setAnchor(null)}
          slotProps={{
            paper: {
              sx: {
                minWidth: 220,
                maxHeight: 420,
              },
            },
            list: {
              "aria-label": "Column visibility",
            },
          }}
        >
          <Typography variant="subtitle2" sx={{ px: 2, py: 1 }}>
            Visible columns
          </Typography>

          <Divider />

          {controller.columns.map((column) => {
            const checked = controller.columnVisibility[column.id] !== false;

            const locked =
              !column.hideable ||
              (checked && controller.visibleColumns.length <= 1);

            return (
              <MenuItem
                key={column.id}
                role="menuitemcheckbox"
                aria-checked={checked}
                disabled={locked}
                onClick={() => controller.toggleColumnVisibility(column.id)}
              >
                <Checkbox
                  checked={checked}
                  disabled={locked}
                  tabIndex={-1}
                  disableRipple
                  size="small"
                  slotProps={{
                    input: {
                      "aria-hidden": true,
                    },
                  }}
                  sx={{
                    pointerEvents: "none",
                  }}
                />

                {column.headerName}
              </MenuItem>
            );
          })}

          <Divider />

          <MenuItem
            onClick={() => {
              controller.resetColumnVisibility();
              setAnchor(null);
            }}
          >
            Reset columns
          </MenuItem>
        </Menu>
      </>
    );
  },
);

/* =========================================================
 * 25. Filter controls
 *
 * Built-in filters support configured option lists.
 * Complex filters can be supplied through filterSlot
 * or the controlled filters property.
 * ======================================================= */

export const DataTableFilterControls = memo(function DataTableFilterControls({
  controller,
  disabled,
  filterSlot,
}) {
  const id = useId();

  const filterColumns = controller.columns.filter(
    (column) =>
      column.filterable &&
      Array.isArray(column.filterOptions) &&
      column.filterOptions.length > 0,
  );

  if (typeof filterSlot === "function") {
    return filterSlot({
      filters: controller.filters,
      onChange: controller.changeFilters,
      onClear: controller.clearFilters,
      columns: controller.columns,
      disabled,
    });
  }

  if (filterSlot !== undefined && filterSlot !== null) {
    return filterSlot;
  }

  if (!filterColumns.length && !controller.filters.length) {
    return null;
  }

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      useFlexGap
      flexWrap="wrap"
      spacing={1.5}
      sx={{ px: 2, pb: 2 }}
    >
      {filterColumns.map((column) => {
        const current = controller.filters.find(
          (filter) =>
            filter.columnId === column.id && filter.operator === "equals",
        );

        const options = column.filterOptions.map((option) =>
          isRecord(option)
            ? option
            : {
                value: option,
                label: String(option),
              },
        );

        const selectedIndex = options.findIndex((option) =>
          Object.is(option.value, current?.value),
        );

        const labelId = `${id}-${column.id}-filter-label`;

        return (
          <FormControl
            key={column.id}
            size="small"
            disabled={disabled}
            sx={{ minWidth: 160 }}
          >
            <Typography
              id={labelId}
              variant="caption"
              color="text.secondary"
              sx={{ mb: 0.5 }}
            >
              {column.headerName}
            </Typography>

            <Select
              labelId={labelId}
              value={selectedIndex < 0 ? "" : String(selectedIndex)}
              displayEmpty
              onChange={(event) => {
                const next = controller.filters.filter(
                  (filter) => filter.columnId !== column.id,
                );

                if (event.target.value !== "") {
                  const option = options[Number(event.target.value)];

                  if (option) {
                    next.push({
                      columnId: column.id,
                      operator: "equals",
                      value: option.value,
                    });
                  }
                }

                controller.changeFilters(next);
              }}
            >
              <MenuItem value="">All</MenuItem>

              {options.map((option, index) => (
                <MenuItem key={`${column.id}-${index}`} value={String(index)}>
                  {option.label ?? String(option.value)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );
      })}

      {controller.filters.length > 0 && (
        <Button
          size="small"
          disabled={disabled}
          startIcon={<CloseRounded />}
          onClick={controller.clearFilters}
          sx={{
            alignSelf: "flex-end",
            minHeight: "40px",
          }}
        >
          Clear filters
        </Button>
      )}
    </Stack>
  );
});

/* =========================================================
 * 26. DataTable toolbar
 *
 * SearchField owns the debounce timer.
 * DataTable does not introduce a second debounce.
 * ======================================================= */

export const DataTableToolbar = memo(function DataTableToolbar({
  controller,
  styles,
  title,
  subtitle,

  showSearch,
  showRefresh,
  showExport,
  showFilters,
  showColumnVisibility,

  searchPlaceholder,
  searchDebounceMs,
  searchFieldProps,

  filtersOpen,
  onToggleFilters,

  onRefresh,
  onExport,

  refreshPending,
  exportPending,
  exportDisabled,

  disabled,
  busy,

  toolbarStartSlot,
  toolbarEndSlot,
}) {
  return (
    <Box data-testid={DATA_TABLE_TEST_IDS.toolbar} sx={styles.toolbar}>
      {toolbarStartSlot}

      {(title || subtitle) && (
        <Box sx={{ minWidth: 0 }}>
          {title && (
            <Typography variant="subtitle1" component="h2" fontWeight={700}>
              {title}
            </Typography>
          )}

          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
      )}

      {showSearch && (
        <Box sx={styles.search}>
          <SearchField
            {...searchFieldProps}
            value={controller.searchInput}
            placeholder={searchPlaceholder}
            ariaLabel="Search table records"
            variant="compact"
            debounceMs={searchDebounceMs}
            disabled={disabled}
            fullWidth
            showFilterButton={false}
            enableHistory={false}
            enableSuggestions={false}
            enableKeyboardShortcut={false}
            onChange={(value) => {
              controller.setSearchInput(value);
            }}
            onSearch={(query, context) => {
              if (!context?.signal?.aborted) {
                controller.changeSearch(query);
              }
            }}
          />
        </Box>
      )}

      <Box sx={{ flexGrow: 1 }} />

      <Box sx={styles.toolbarActions}>
        {showFilters && (
          <DataTableToolbarButton
            label="Toggle filters"
            icon={FilterListRounded}
            disabled={disabled}
            styles={styles}
            aria-expanded={filtersOpen}
            aria-pressed={filtersOpen}
            onClick={onToggleFilters}
          />
        )}

        {controller.filters.length > 0 && (
          <Chip
            size="small"
            label={`${controller.filters.length} filters`}
            onDelete={disabled ? undefined : controller.clearFilters}
          />
        )}

        {showColumnVisibility && (
          <DataTableColumnVisibilityMenu
            controller={controller}
            styles={styles}
            disabled={disabled}
          />
        )}

        {showRefresh && (
          <DataTableToolbarButton
            label="Refresh records"
            icon={RefreshRounded}
            onClick={onRefresh}
            disabled={disabled || busy || !onRefresh}
            loading={refreshPending}
            styles={styles}
            testId={DATA_TABLE_TEST_IDS.refresh}
          />
        )}

        {showExport && (
          <DataTableToolbarButton
            label="Export CSV"
            icon={DownloadRounded}
            onClick={onExport}
            disabled={disabled || busy || exportDisabled}
            loading={exportPending}
            styles={styles}
            testId={DATA_TABLE_TEST_IDS.export}
          />
        )}

        {toolbarEndSlot}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 27. Row action menu
 * ======================================================= */

export const DataTableRowActions = memo(function DataTableRowActions({
  entry,
  actions,
  disabled,
  pendingAction,
  onAction,
  styles,
}) {
  const id = useId();

  const [anchor, setAnchor] = useState(null);

  const context = {
    row: entry.row,
    rowId: entry.id,
  };

  const normalized = normalizeDataTableActions(actions, context);

  const open = Boolean(anchor);

  const rowPending = pendingAction?.startsWith(`row:${entry.key}:`) === true;

  if (!normalized.length) {
    return null;
  }

  return (
    <>
      <DataTableToolbarButton
        label={`Actions for row ${String(entry.id)}`}
        icon={MoreVertRounded}
        styles={styles}
        disabled={disabled}
        loading={rowPending}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        testId={DATA_TABLE_TEST_IDS.rowActions}
        onClick={(event) => {
          event.stopPropagation();
          setAnchor(event.currentTarget);
        }}
      />

      <Menu
        id={id}
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        slotProps={{
          paper: {
            sx: { minWidth: 180 },
          },
          list: {
            "aria-label": "Row actions",
          },
        }}
      >
        {normalized.map((action) => (
          <MenuItem
            key={action.id}
            disabled={
              disabled ||
              action.disabled ||
              typeof action.onClick !== "function"
            }
            onClick={(event) => {
              event.stopPropagation();
              setAnchor(null);
              onAction(action, context, entry);
            }}
            sx={{
              gap: 1,
              minHeight: "44px",
              color: action.color === "error" ? "error.main" : "text.primary",
            }}
          >
            {renderIcon(action.icon, {
              fontSize: "small",
            })}

            {action.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
});

/* =========================================================
 * 28. Bulk action bar
 * ======================================================= */

export const DataTableBulkActions = memo(function DataTableBulkActions({
  controller,
  actions,
  disabled,
  pendingAction,
  onAction,
  styles,
  selectionSlot,
}) {
  if (!controller.selectedIds.length) {
    return null;
  }

  const context = {
    selectedIds: controller.selectedIds,
    selectedRows: controller.selectedRows,

    loadedSelectedCount: controller.selectedRows.length,

    selectedCount: controller.selectedIds.length,
  };

  const normalized = normalizeDataTableActions(actions, context);

  return (
    <Box data-testid={DATA_TABLE_TEST_IDS.bulkActions} sx={styles.selectionBar}>
      <Typography variant="body2" fontWeight={600} role="status">
        {controller.selectedIds.length} selected
      </Typography>

      <Button
        size="small"
        disabled={disabled}
        onClick={controller.clearSelection}
      >
        Clear selection
      </Button>

      <Box sx={{ flexGrow: 1 }} />

      {normalized.map((action) => {
        const pending = pendingAction === `bulk:${action.id}`;

        return (
          <Button
            key={action.id}
            size="small"
            variant={action.variant ?? "outlined"}
            color={action.color}
            disabled={
              disabled ||
              action.disabled ||
              typeof action.onClick !== "function"
            }
            startIcon={
              pending ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                renderIcon(action.icon)
              )
            }
            onClick={() => onAction(action, context)}
            sx={{ minHeight: "44px" }}
          >
            {action.label}
          </Button>
        );
      })}

      {typeof selectionSlot === "function"
        ? selectionSlot(context)
        : selectionSlot}
    </Box>
  );
});

/* =========================================================
 * 29. Table header
 * ======================================================= */

export const DataTableHeader = memo(function DataTableHeader({
  controller,
  styles,
  disabled,
  hasRowActions,
  actionsLabel,
  headerSx,
}) {
  const selectionEnabled = controller.selectionMode !== "none";

  return (
    <TableHead sx={headerSx}>
      <TableRow>
        {selectionEnabled && (
          <TableCell padding="checkbox" scope="col" sx={styles.headerCell}>
            {controller.selectionMode === "multiple" ? (
              <Checkbox
                checked={controller.selectionSummary.allSelected}
                indeterminate={controller.selectionSummary.indeterminate}
                disabled={
                  disabled || controller.selectionSummary.selectableCount === 0
                }
                onChange={controller.toggleAllVisible}
                slotProps={{
                  input: {
                    "aria-label": "Select all rows on this page",
                  },
                }}
              />
            ) : (
              <Box component="span" sx={styles.visuallyHidden}>
                Select row
              </Box>
            )}
          </TableCell>
        )}

        {controller.visibleColumns.map((column) => {
          const active = controller.sort?.columnId === column.id;

          return (
            <TableCell
              key={column.id}
              scope="col"
              align={column.align}
              sortDirection={active ? controller.sort.direction : false}
              sx={mergeDataTableSx(
                styles.headerCell,
                {
                  width: column.width,
                  minWidth: column.minWidth,
                  maxWidth: column.maxWidth,
                },
                column.headerSx,
              )}
            >
              {column.sortable ? (
                <TableSortLabel
                  active={active}
                  direction={active ? controller.sort.direction : "asc"}
                  disabled={disabled}
                  onClick={() => controller.changeSort(column.id)}
                >
                  {column.headerName}
                </TableSortLabel>
              ) : (
                column.headerName
              )}
            </TableCell>
          );
        })}

        {hasRowActions && (
          <TableCell
            scope="col"
            align="right"
            sx={mergeDataTableSx(styles.headerCell, {
              width: 72,
              minWidth: 72,
            })}
          >
            {actionsLabel}
          </TableCell>
        )}
      </TableRow>
    </TableHead>
  );
});

/* =========================================================
 * 30. Desktop table row
 * ======================================================= */

export const DataTableBodyRow = memo(function DataTableBodyRow({
  entry,
  controller,
  styles,
  locale,
  currency,
  rowActions,
  hasRowActions,
  disabled,
  pendingAction,
  onRowAction,
  onRowClick,
  rowSx,
  cellSx,
}) {
  const selected = controller.selectedKeys.has(entry.key);

  const selectionEnabled = controller.selectionMode !== "none";

  return (
    <TableRow
      hover
      selected={selected}
      data-testid={DATA_TABLE_TEST_IDS.row}
      data-row-id={String(entry.id)}
      onClick={
        !disabled && typeof onRowClick === "function"
          ? (event) => {
              if (
                event.target.closest?.(
                  'button, a, input, select, textarea, [role="button"], [role="menuitem"]',
                )
              ) {
                return;
              }

              onRowClick(entry.row, {
                rowId: entry.id,
                event,
              });
            }
          : undefined
      }
      sx={mergeDataTableSx(
        styles.row,
        !disabled &&
          typeof onRowClick === "function" && {
            cursor: "pointer",
          },
        typeof rowSx === "function" ? rowSx(entry.row, entry.id) : rowSx,
      )}
    >
      {selectionEnabled && (
        <TableCell padding="checkbox">
          <Checkbox
            checked={selected}
            disabled={disabled || !controller.selectable(entry.row)}
            onClick={(event) => event.stopPropagation()}
            onChange={() => controller.toggleRow(entry)}
            slotProps={{
              input: {
                "aria-label": `Select row ${String(entry.id)}`,
              },
            }}
          />
        </TableCell>
      )}

      {controller.visibleColumns.map((column) => (
        <TableCell
          key={column.id}
          align={column.align}
          component={column.rowHeader ? "th" : "td"}
          scope={column.rowHeader ? "row" : undefined}
          data-testid={DATA_TABLE_TEST_IDS.cell}
          data-column-id={column.id}
          sx={mergeDataTableSx(
            styles.bodyCell,
            {
              width: column.width,
              minWidth: column.minWidth,
              maxWidth: column.maxWidth,
            },
            cellSx,
            typeof column.cellSx === "function"
              ? column.cellSx(entry.row, column)
              : column.cellSx,
          )}
        >
          <DataTableCellContent
            entry={entry}
            column={column}
            locale={locale}
            currency={currency}
            styles={styles}
          />

          {column.rowHeader && typeof onRowClick === "function" && (
            <Button
              size="small"
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();

                onRowClick(entry.row, {
                  rowId: entry.id,
                  event,
                });
              }}
              sx={{ marginInlineStart: 1 }}
            >
              Open
            </Button>
          )}
        </TableCell>
      ))}

      {hasRowActions && (
        <TableCell align="right" padding="checkbox">
          <DataTableRowActions
            entry={entry}
            actions={rowActions}
            disabled={disabled}
            pendingAction={pendingAction}
            onAction={onRowAction}
            styles={styles}
          />
        </TableCell>
      )}
    </TableRow>
  );
});

/* =========================================================
 * 31. Desktop loading skeleton
 * ======================================================= */

export const DataTableLoadingRows = memo(function DataTableLoadingRows({
  controller,
  count = 5,
  hasRowActions,
  styles,
  reducedMotion,
}) {
  const rowCount = clampInteger(count, 5, 1, 30);

  return (
    <>
      {Array.from({ length: rowCount }, (_, index) => (
        <TableRow key={`skeleton-${index}`} aria-hidden="true">
          {controller.selectionMode !== "none" && (
            <TableCell padding="checkbox">
              <Skeleton
                variant="rounded"
                width={20}
                height={20}
                animation={reducedMotion ? false : "wave"}
                sx={{ mx: "auto" }}
              />
            </TableCell>
          )}

          {controller.visibleColumns.map((column) => (
            <TableCell key={column.id} sx={styles.bodyCell}>
              <Skeleton
                variant="text"
                width={index % 2 === 0 ? "75%" : "55%"}
                animation={reducedMotion ? false : "wave"}
              />
            </TableCell>
          ))}

          {hasRowActions && (
            <TableCell align="right">
              <Skeleton
                variant="circular"
                width={24}
                height={24}
                animation={reducedMotion ? false : "wave"}
              />
            </TableCell>
          )}
        </TableRow>
      ))}
    </>
  );
});

/* =========================================================
 * 32. Desktop table
 * ======================================================= */

export const DataTableDesktop = memo(function DataTableDesktop({
  controller,
  styles,
  ariaLabel,
  stickyHeader,
  loading,
  skeletonRows,
  reducedMotion,
  locale,
  currency,
  rowActions,
  hasRowActions,
  actionsLabel,
  disabled,
  pendingAction,
  onRowAction,
  onRowClick,
  headerSx,
  rowSx,
  cellSx,
  tableSx,
  containerSx,
}) {
  return (
    <TableContainer
      tabIndex={0}
      role="region"
      aria-label={`${ariaLabel} scrollable table`}
      sx={mergeDataTableSx(styles.container, containerSx)}
    >
      <Table
        stickyHeader={stickyHeader}
        aria-label={ariaLabel}
        aria-busy={loading}
        size="small"
        data-testid={DATA_TABLE_TEST_IDS.table}
        sx={mergeDataTableSx(styles.table, tableSx)}
      >
        <DataTableHeader
          controller={controller}
          styles={styles}
          disabled={disabled || loading}
          hasRowActions={hasRowActions}
          actionsLabel={actionsLabel}
          headerSx={headerSx}
        />

        <TableBody>
          {loading ? (
            <DataTableLoadingRows
              controller={controller}
              count={skeletonRows}
              hasRowActions={hasRowActions}
              styles={styles}
              reducedMotion={reducedMotion}
            />
          ) : (
            controller.visibleRows.map((entry) => (
              <DataTableBodyRow
                key={entry.key}
                entry={entry}
                controller={controller}
                styles={styles}
                locale={locale}
                currency={currency}
                rowActions={rowActions}
                hasRowActions={hasRowActions}
                disabled={disabled}
                pendingAction={pendingAction}
                onRowAction={onRowAction}
                onRowClick={onRowClick}
                rowSx={rowSx}
                cellSx={cellSx}
              />
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
});

/* =========================================================
 * 33. Mobile sorting controls
 * ======================================================= */

function DataTableMobileSort({ controller, disabled }) {
  const id = useId();

  const sortableColumns = controller.visibleColumns.filter(
    (column) => column.sortable,
  );

  if (!sortableColumns.length) {
    return null;
  }

  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="center"
      sx={{ px: 1.5, pt: 1.5 }}
    >
      <Typography id={id} variant="caption" color="text.secondary">
        Sort by
      </Typography>

      <Select
        size="small"
        labelId={id}
        disabled={disabled}
        displayEmpty
        value={
          sortableColumns.some(
            (column) => column.id === controller.sort?.columnId,
          )
            ? controller.sort.columnId
            : ""
        }
        onChange={(event) => {
          if (event.target.value) {
            controller.changeSort(event.target.value);
          }
        }}
        sx={{
          flex: 1,
          minWidth: 0,
        }}
      >
        <MenuItem value="" disabled>
          Select column
        </MenuItem>

        {sortableColumns.map((column) => (
          <MenuItem key={column.id} value={column.id}>
            {column.headerName}
          </MenuItem>
        ))}
      </Select>

      <Button
        size="small"
        variant="outlined"
        disabled={disabled || !controller.sort}
        aria-label="Reverse sort direction"
        onClick={() => controller.changeSort(controller.sort.columnId)}
        sx={{ minHeight: "40px" }}
      >
        {controller.sort?.direction === "desc" ? "DESC" : "ASC"}
      </Button>
    </Stack>
  );
}

/* =========================================================
 * 34. Mobile card renderer
 * ======================================================= */

export const DataTableMobileCard = memo(function DataTableMobileCard({
  entry,
  controller,
  styles,
  locale,
  currency,
  rowActions,
  hasRowActions,
  disabled,
  pendingAction,
  onRowAction,
  onRowClick,
  mobileCardSx,
  mobileCardTitle,
}) {
  const selected = controller.selectedKeys.has(entry.key);

  const columns = controller.visibleColumns.filter(
    (column) => !column.mobileHidden,
  );

  const title =
    typeof mobileCardTitle === "function"
      ? mobileCardTitle(entry.row, entry.id)
      : `Record ${String(entry.id)}`;

  return (
    <Paper
      component="article"
      variant="outlined"
      data-testid={DATA_TABLE_TEST_IDS.mobileCard}
      data-row-id={String(entry.id)}
      sx={mergeDataTableSx(
        styles.mobileCard,
        selected && {
          borderColor: "primary.main",
          backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.04),
        },
        typeof mobileCardSx === "function"
          ? mobileCardSx(entry.row, entry.id)
          : mobileCardSx,
      )}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        {controller.selectionMode !== "none" && (
          <Checkbox
            checked={selected}
            disabled={disabled || !controller.selectable(entry.row)}
            onChange={() => controller.toggleRow(entry)}
            slotProps={{
              input: {
                "aria-label": `Select ${String(entry.id)}`,
              },
            }}
          />
        )}

        <Typography
          variant="subtitle2"
          component="h3"
          fontWeight={700}
          sx={{
            flex: 1,
            minWidth: 0,
            overflowWrap: "anywhere",
          }}
        >
          {title}
        </Typography>

        {hasRowActions && (
          <DataTableRowActions
            entry={entry}
            actions={rowActions}
            disabled={disabled}
            pendingAction={pendingAction}
            onAction={onRowAction}
            styles={styles}
          />
        )}
      </Stack>

      <Divider />

      <Box component="dl" sx={{ m: 0, pt: 1 }}>
        {columns.map((column) => (
          <Box key={column.id} sx={styles.mobileField}>
            <Typography
              component="dt"
              variant="caption"
              color="text.secondary"
              sx={{ overflowWrap: "anywhere" }}
            >
              {column.headerName}
            </Typography>

            <Box
              component="dd"
              sx={{
                m: 0,
                minWidth: 0,
                textAlign: "end",
                fontSize: "0.8125rem",
                overflowWrap: "anywhere",
              }}
            >
              <DataTableCellContent
                entry={entry}
                column={{
                  ...column,
                  wrap: true,
                }}
                locale={locale}
                currency={currency}
                styles={styles}
              />
            </Box>
          </Box>
        ))}
      </Box>

      {typeof onRowClick === "function" && (
        <Button
          fullWidth
          size="small"
          variant="outlined"
          disabled={disabled}
          onClick={(event) =>
            onRowClick(entry.row, {
              rowId: entry.id,
              event,
            })
          }
          sx={{
            mt: 1.5,
            minHeight: "44px",
          }}
        >
          Open details
        </Button>
      )}
    </Paper>
  );
});

/* =========================================================
 * 35. Mobile loading skeleton
 * ======================================================= */

function DataTableMobileSkeleton({ count, reducedMotion, styles }) {
  return (
    <Box sx={styles.mobileContainer}>
      {Array.from(
        {
          length: clampInteger(count, 5, 1, 15),
        },
        (_, index) => (
          <Paper
            key={`mobile-skeleton-${index}`}
            variant="outlined"
            aria-hidden="true"
            sx={styles.mobileCard}
          >
            <Skeleton
              width="65%"
              height={32}
              animation={reducedMotion ? false : "wave"}
            />

            <Divider sx={{ my: 1 }} />

            {[0, 1, 2].map((item) => (
              <Stack
                key={item}
                direction="row"
                justifyContent="space-between"
                sx={{ py: 0.5 }}
              >
                <Skeleton
                  width="30%"
                  animation={reducedMotion ? false : "wave"}
                />

                <Skeleton
                  width="45%"
                  animation={reducedMotion ? false : "wave"}
                />
              </Stack>
            ))}
          </Paper>
        ),
      )}
    </Box>
  );
}

/* =========================================================
 * 36. Mobile table layout
 * ======================================================= */

export const DataTableMobile = memo(function DataTableMobile({
  controller,
  styles,
  loading,
  skeletonRows,
  reducedMotion,
  locale,
  currency,
  rowActions,
  hasRowActions,
  disabled,
  pendingAction,
  onRowAction,
  onRowClick,
  mobileCardSx,
  mobileCardTitle,
  mobileCardSlot,
  ariaLabel,
}) {
  return (
    <Box
      role="region"
      aria-label={`${ariaLabel} mobile records`}
      aria-busy={loading}
      data-testid={DATA_TABLE_TEST_IDS.mobile}
    >
      <DataTableMobileSort
        controller={controller}
        disabled={disabled || loading}
      />

      {controller.selectionMode === "multiple" && (
        <Box sx={{ px: 1.5 }}>
          <FormControlLabel
            label="Select all on this page"
            control={
              <Checkbox
                checked={controller.selectionSummary.allSelected}
                indeterminate={controller.selectionSummary.indeterminate}
                disabled={
                  disabled ||
                  loading ||
                  controller.selectionSummary.selectableCount === 0
                }
                onChange={controller.toggleAllVisible}
              />
            }
          />
        </Box>
      )}

      {loading ? (
        <DataTableMobileSkeleton
          count={skeletonRows}
          reducedMotion={reducedMotion}
          styles={styles}
        />
      ) : (
        <Box role="list" sx={styles.mobileContainer}>
          {controller.visibleRows.map((entry) => (
            <Box key={entry.key} role="listitem">
              {typeof mobileCardSlot === "function" ? (
                mobileCardSlot({
                  row: entry.row,
                  rowId: entry.id,
                  columns: controller.visibleColumns,
                  selected: controller.selectedKeys.has(entry.key),
                  disabled,
                  onSelect: () => {
                    if (!disabled) {
                      controller.toggleRow(entry);
                    }
                  },
                })
              ) : (
                <DataTableMobileCard
                  entry={entry}
                  controller={controller}
                  styles={styles}
                  locale={locale}
                  currency={currency}
                  rowActions={rowActions}
                  hasRowActions={hasRowActions}
                  disabled={disabled}
                  pendingAction={pendingAction}
                  onRowAction={onRowAction}
                  onRowClick={onRowClick}
                  mobileCardSx={mobileCardSx}
                  mobileCardTitle={mobileCardTitle}
                />
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
});

/* =========================================================
 * 37. Empty state integration
 * ======================================================= */

export const DataTableEmptyState = memo(function DataTableEmptyState({
  controller,
  styles,
  title,
  description,
  emptySlot,
  emptyStateProps,
  onCreate,
  disabled,
}) {
  const filtered = Boolean(controller.search) || controller.filters.length > 0;

  const clearResults = () => {
    controller.clearSearch();
    controller.clearFilters();
  };

  const context = {
    filtered,
    search: controller.search,
    filters: controller.filters,
    onClear: clearResults,
    onCreate,
  };

  if (typeof emptySlot === "function") {
    return emptySlot(context);
  }

  if (emptySlot !== undefined && emptySlot !== null) {
    return emptySlot;
  }

  return (
    <Box data-testid={DATA_TABLE_TEST_IDS.empty} sx={styles.stateContainer}>
      <EmptyState
        {...emptyStateProps}
        variant="compact"
        title={
          title ?? (filtered ? "No matching records" : "No records available")
        }
        description={
          description ??
          (filtered
            ? "Try a different search or clear the active filters."
            : "Records will appear here when they become available.")
        }
      />

      {(filtered || onCreate) && (
        <Stack
          direction="row"
          justifyContent="center"
          flexWrap="wrap"
          spacing={1}
          sx={{ mt: 2 }}
        >
          {filtered && (
            <Button
              variant="outlined"
              disabled={disabled}
              onClick={clearResults}
            >
              Clear search and filters
            </Button>
          )}

          {!filtered && onCreate && (
            <Button variant="contained" disabled={disabled} onClick={onCreate}>
              Create record
            </Button>
          )}
        </Stack>
      )}
    </Box>
  );
});

/* =========================================================
 * 38. Error state integration
 *
 * Raw server errors and stack traces are not rendered.
 * ======================================================= */

export const DataTableErrorState = memo(function DataTableErrorState({
  error,
  styles,
  errorSlot,
  errorStateProps,
  onRetry,
  retrying,
  configurationError,
}) {
  const context = {
    error,
    onRetry,
    retrying,
    configurationError,
  };

  if (typeof errorSlot === "function") {
    return errorSlot(context);
  }

  if (errorSlot !== undefined && errorSlot !== null) {
    return errorSlot;
  }

  return (
    <Box data-testid={DATA_TABLE_TEST_IDS.error} sx={styles.stateContainer}>
      <ErrorState
        {...errorStateProps}
        variant="compact"
        title={
          configurationError
            ? "Table configuration error"
            : "Unable to load records"
        }
        description={
          configurationError
            ? "Check the table columns, row identifiers and pagination configuration."
            : "The records could not be loaded. Please try again."
        }
        onRetry={configurationError ? undefined : onRetry}
        retrying={retrying}
        showTechnicalDetails={false}
      />
    </Box>
  );
});

/* =========================================================
 * 39. Pagination component
 * ======================================================= */

export const DataTablePagination = memo(function DataTablePagination({
  controller,
  styles,
  pageSizeOptions,
  disabled,
  paginationSlot,
  paginationSx,
}) {
  const options = [
    ...new Set([
      ...pageSizeOptions.filter(
        (value) => Number.isSafeInteger(value) && value > 0 && value <= 1000,
      ),
      controller.pageSize,
    ]),
  ].sort((a, b) => a - b);

  const context = {
    page: controller.page,
    pageSize: controller.pageSize,
    totalRows: controller.count,
    pageSizeOptions: options,
    disabled,

    onPageChange: (page) =>
      controller.setPage(
        correctDataTablePage(page, controller.pageSize, controller.count),
        { reason: "pagination" },
      ),

    onPageSizeChange: controller.changePageSize,
  };

  if (typeof paginationSlot === "function") {
    return paginationSlot(context);
  }

  if (paginationSlot !== undefined && paginationSlot !== null) {
    return paginationSlot;
  }

  return (
    <TablePagination
      component="div"
      count={controller.count}
      page={controller.correctedPage}
      rowsPerPage={controller.pageSize}
      rowsPerPageOptions={options}
      disabled={disabled}
      onPageChange={(_, nextPage) => context.onPageChange(nextPage)}
      onRowsPerPageChange={(event) =>
        controller.changePageSize(Number(event.target.value))
      }
      labelRowsPerPage="Rows per page:"
      showFirstButton
      showLastButton
      getItemAriaLabel={(type) => `Go to ${type} page`}
      data-testid={DATA_TABLE_TEST_IDS.pagination}
      sx={mergeDataTableSx(styles.pagination, paginationSx)}
    />
  );
});

/* =========================================================
 * 40. Confirmation configuration
 * ======================================================= */

export function resolveDataTableConfirmation(action, context) {
  const source =
    typeof action.confirmation === "function"
      ? action.confirmation(context)
      : action.confirmation;

  const configuration = isRecord(source) ? source : {};

  return {
    title:
      configuration.title ??
      (action.destructive ? "Confirm destructive action" : "Confirm action"),

    description:
      configuration.description ??
      `Are you sure you want to ${String(action.label).toLowerCase()}?`,

    confirmLabel: configuration.confirmLabel ?? action.label,

    cancelLabel: configuration.cancelLabel ?? "Cancel",

    ...configuration,
  };
}

/* =========================================================
 * 41. Main DataTable component
 * ======================================================= */

const DataTable = memo(
  forwardRef(function DataTable(
    {
      id,

      rows = EMPTY_ARRAY,
      columns = EMPTY_ARRAY,
      getRowId = "id",

      title,
      subtitle,
      ariaLabel = "Data records",

      mode = DATA_TABLE_DEFAULTS.mode,
      totalRows,

      variant = DATA_TABLE_DEFAULTS.variant,

      page,
      defaultPage = DATA_TABLE_DEFAULTS.page,
      onPageChange,

      pageSize,
      defaultPageSize = DATA_TABLE_DEFAULTS.pageSize,
      pageSizeOptions = DATA_TABLE_DEFAULTS.pageSizeOptions,
      onPageSizeChange,

      sort,
      defaultSort = null,
      onSortChange,

      search,
      defaultSearch = "",
      onSearchChange,

      searchPlaceholder = "Search records...",
      searchDebounceMs = DATA_TABLE_DEFAULTS.searchDebounceMs,
      searchFieldProps,

      filters,
      defaultFilters = EMPTY_ARRAY,
      onFiltersChange,

      columnVisibility,
      defaultColumnVisibility = EMPTY_OBJECT,
      onColumnVisibilityChange,

      selectionMode = DATA_TABLE_DEFAULTS.selectionMode,
      selectedIds,
      defaultSelectedIds = EMPTY_ARRAY,
      onSelectionChange,
      preserveSelection = true,
      isRowSelectable,

      rowActions = EMPTY_ARRAY,
      bulkActions = EMPTY_ARRAY,
      actionsLabel = "Actions",

      onRowClick,
      onActionError,

      loading = false,
      refreshing = false,
      error = null,
      disabled = false,

      onRefresh,
      onRetry,
      onCreate,

      onQueryChange,
      onQueryError,
      enableServerQuery = true,

      locale = DATA_TABLE_DEFAULTS.locale,
      currency = DATA_TABLE_DEFAULTS.currency,

      stickyHeader = true,
      striped = false,

      showToolbar = true,
      showSearch = true,
      showRefresh = true,
      showExport = true,
      showFilters = true,
      showColumnVisibility = true,
      showPagination = true,

      defaultFiltersOpen = false,

      mobileCardLayout = true,
      mobileBreakpoint = DATA_TABLE_DEFAULTS.mobileBreakpoint,
      mobileCardTitle,

      maximumHeight = DATA_TABLE_DEFAULTS.maximumHeight,
      skeletonRows = DATA_TABLE_DEFAULTS.skeletonRows,

      exportFileName = DATA_TABLE_DEFAULTS.exportFileName,
      exportScope = DATA_TABLE_DEFAULTS.exportScope,
      exportVisibleColumnsOnly = true,
      exportOptions,
      onExport,

      reducedMotion = false,

      emptyTitle,
      emptyDescription,
      emptyStateProps,
      errorStateProps,
      confirmDialogProps,

      toolbarSlot,
      toolbarStartSlot,
      toolbarEndSlot,
      filterSlot,
      selectionSlot,
      loadingSlot,
      emptySlot,
      errorSlot,
      paginationSlot,
      mobileCardSlot,
      beforeTableSlot,
      afterTableSlot,
      footerSlot,

      headerSx,
      rowSx,
      cellSx,
      tableSx,
      containerSx,
      mobileCardSx,
      paginationSx,
      sx,

      "data-testid": testId = DATA_TABLE_TEST_IDS.root,
    },
    ref,
  ) {
    const generatedId = useId();

    const tableId = id ?? `jewelcad-data-table-${generatedId}`;

    const theme = useTheme();

    const systemReducedMotion = useMediaQuery(
      "(prefers-reduced-motion: reduce)",
      { noSsr: true },
    );

    const mobile = useMediaQuery(theme.breakpoints.down(mobileBreakpoint), {
      noSsr: true,
    });

    const resolvedVariant = normalizeDataTableVariant(variant);

    const tokens = resolveDataTableThemeTokens(
      theme,
      reducedMotion || systemReducedMotion,
    );

    const styles = useMemo(
      () =>
        createDataTableStyles(theme, {
          variant: resolvedVariant,
          maximumHeight,
          reducedMotion: tokens.reducedMotion,
          striped,
        }),
      [theme, resolvedVariant, maximumHeight, tokens.reducedMotion, striped],
    );

    const controller = useDataTableController({
      rows,
      columns,
      getRowId,
      mode,
      totalRows,

      page,
      defaultPage,
      onPageChange,

      pageSize,
      defaultPageSize,
      onPageSizeChange,

      sort,
      defaultSort,
      onSortChange,

      search,
      defaultSearch,
      onSearchChange,

      filters,
      defaultFilters,
      onFiltersChange,

      columnVisibility,
      defaultColumnVisibility,
      onColumnVisibilityChange,

      selectionMode,
      selectedIds,
      defaultSelectedIds,
      onSelectionChange,
      preserveSelection,
      isRowSelectable,

      locale,
      loading,
      refreshing,
      error,
    });

    const executor = useDataTableActionExecutor(onActionError);

    const [filtersOpen, setFiltersOpen] = useState(defaultFiltersOpen);

    const [confirmation, setConfirmation] = useState(null);

    const confirmationRef = useRef(null);

    const confirmationPendingRef = useRef(false);

    const [confirmationError, setConfirmationError] = useState(null);

    const configurationErrors = useMemo(() => {
      const errors = [...controller.rowErrors];

      if (!controller.columns.length) {
        errors.push("At least one valid column is required.");
      }

      if (!controller.visibleColumns.length) {
        errors.push("At least one visible column is required.");
      }

      if (controller.mode === "server" && !controller.validServerCount) {
        errors.push("Server mode requires a non-negative totalRows value.");
      }

      return errors;
    }, [
      controller.rowErrors,
      controller.columns.length,
      controller.visibleColumns.length,
      controller.mode,
      controller.validServerCount,
    ]);

    const configurationError = configurationErrors.length > 0;

    const queryPending = useDataTableServerQuery({
      mode: controller.mode,
      query: controller.query,
      onQueryChange,
      onQueryError,

      enabled: enableServerQuery && !configurationError,
    });

    const refreshPending =
      refreshing ||
      queryPending ||
      executor.pendingAction === "refresh" ||
      executor.pendingAction === "retry";

    const initialLoading =
      loading || (refreshPending && controller.rows.length === 0);

    const isRefreshing = refreshPending && !initialLoading;

    const stalePage =
      controller.mode === "server" &&
      controller.page !== controller.correctedPage;

    const interactionDisabled =
      disabled ||
      initialLoading ||
      isRefreshing ||
      stalePage ||
      executor.busy ||
      Boolean(confirmation) ||
      configurationError;

    const hasRowActions =
      typeof rowActions === "function" ||
      (Array.isArray(rowActions) && rowActions.length > 0);

    const context = {
      tableId,
      query: controller.query,
      rows: controller.rows.map((entry) => entry.row),
      visibleRows: controller.visibleRows.map((entry) => entry.row),
      selectedIds: controller.selectedIds,
      selectedRows: controller.selectedRows,
      totalRows: controller.count,
      columns: controller.visibleColumns,
    };

    const handleRefresh = () => {
      if (disabled || executor.busy || typeof onRefresh !== "function") {
        return Promise.resolve(false);
      }

      return executor
        .execute("refresh", onRefresh, context)
        .then((result) => result.success);
    };

    const handleRetry = () => {
      const callback = onRetry ?? onRefresh;

      if (disabled || executor.busy || typeof callback !== "function") {
        return Promise.resolve(false);
      }

      return executor
        .execute("retry", callback, context)
        .then((result) => result.success);
    };

    const handleCreate =
      typeof onCreate === "function"
        ? () => executor.execute("create", onCreate, context)
        : undefined;

    const requestAction = (action, actionContext, key) => {
      if (
        interactionDisabled ||
        action.disabled ||
        confirmationRef.current ||
        typeof action.onClick !== "function"
      ) {
        return;
      }

      const executionContext = {
        ...context,
        ...actionContext,
        actionId: action.id,
      };

      if (action.requiresConfirmation) {
        const next = {
          key,
          action,
          context: executionContext,

          configuration: resolveDataTableConfirmation(action, executionContext),
        };

        confirmationRef.current = next;

        setConfirmationError(null);
        setConfirmation(next);

        return;
      }

      void executor.execute(key, action.onClick, executionContext);
    };

    const handleRowAction = (action, actionContext, entry) => {
      requestAction(action, actionContext, `row:${entry.key}:${action.id}`);
    };

    const handleBulkAction = (action, actionContext) => {
      requestAction(action, actionContext, `bulk:${action.id}`);
    };

    const closeConfirmation = () => {
      if (confirmationPendingRef.current) {
        return false;
      }

      confirmationRef.current = null;

      setConfirmation(null);
      setConfirmationError(null);

      return true;
    };

    const confirmAction = async () => {
      const current = confirmationRef.current;

      if (!current || confirmationPendingRef.current) {
        return false;
      }

      confirmationPendingRef.current = true;

      setConfirmationError(null);

      try {
        const result = await executor.execute(
          current.key,
          current.action.onClick,
          current.context,
        );

        if (!result.success) {
          setConfirmationError(
            "The action was not completed. Please try again.",
          );

          return false;
        }

        // eslint-disable-next-line require-atomic-updates
        confirmationRef.current = null;
        setConfirmation(null);

        return true;
      } finally {
        // eslint-disable-next-line require-atomic-updates
        confirmationPendingRef.current = false;
      }
    };

    const resolvedExportScope = [
      "filtered",
      "page",
      "selected",
      "all",
    ].includes(exportScope)
      ? exportScope
      : "filtered";

    const exportColumns = (
      exportVisibleColumnsOnly ? controller.visibleColumns : controller.columns
    ).filter((column) => column.exportable);

    const exportRows =
      resolvedExportScope === "selected"
        ? controller.rows.filter((entry) =>
            controller.selectedKeys.has(entry.key),
          )
        : resolvedExportScope === "page"
          ? controller.visibleRows
          : resolvedExportScope === "all"
            ? controller.rows
            : controller.filteredRows;

    /*
     * Server-side export of all matching records requires
     * an explicit export callback.
     *
     * The component never silently exports one server page
     * while labeling it as the complete dataset.
     */

    const requiresServerExport =
      controller.mode === "server" && resolvedExportScope !== "page";

    const exportDisabled =
      !exportColumns.length ||
      (requiresServerExport && typeof onExport !== "function") ||
      (resolvedExportScope === "selected" &&
        controller.selectedIds.length === 0) ||
      (typeof onExport !== "function" && exportRows.length === 0) ||
      (resolvedExportScope === "selected" &&
        typeof onExport !== "function" &&
        exportRows.length !== controller.selectedIds.length);

    const handleExport = () => {
      if (interactionDisabled || exportDisabled) {
        return;
      }

      void executor.execute(
        "export",
        async ({ signal }) => {
          const exportContext = {
            ...context,

            scope: resolvedExportScope,

            rows: exportRows.map((entry) => entry.row),

            columns: exportColumns,

            fileName: normalizeDataTableExportFileName(exportFileName),

            signal,
          };

          if (typeof onExport === "function") {
            return onExport(exportContext);
          }

          const csv = createDataTableCsv(
            exportContext.rows,
            exportColumns,
            exportOptions,
          );

          if (signal.aborted) {
            return false;
          }

          downloadDataTableCsv(csv, exportFileName);

          return true;
        },
        context,
      );
    };

    const toolbarContext = {
      ...context,
      controller,
      disabled: interactionDisabled,
      onRefresh: handleRefresh,
      onExport: handleExport,
      exportDisabled,
    };

    const hasError = Boolean(error) || configurationError;

    const showBlockingError =
      configurationError ||
      (Boolean(error) && controller.rows.length === 0 && !initialLoading);

    const showEmpty =
      !initialLoading &&
      !showBlockingError &&
      !stalePage &&
      controller.visibleRows.length === 0;

    const sharedTableProps = {
      controller,
      styles,
      ariaLabel,

      loading: initialLoading || stalePage,
      skeletonRows,

      reducedMotion: tokens.reducedMotion,

      locale,
      currency,

      rowActions,
      hasRowActions,

      disabled: interactionDisabled,

      pendingAction: executor.pendingAction,

      onRowAction: handleRowAction,
      onRowClick,
    };

    const confirmationConfiguration = confirmation?.configuration ?? {};

    return (
      <Paper
        ref={ref}
        id={tableId}
        component="section"
        aria-label={ariaLabel}
        aria-busy={initialLoading || isRefreshing || executor.busy || stalePage}
        elevation={0}
        data-testid={testId}
        data-mode={controller.mode}
        data-variant={resolvedVariant}
        data-theme={tokens.mode}
        data-layout={mobile && mobileCardLayout ? "mobile" : "desktop"}
        sx={mergeDataTableSx(styles.root, sx)}
      >
        {showToolbar &&
          (typeof toolbarSlot === "function"
            ? toolbarSlot(toolbarContext)
            : (toolbarSlot ?? (
                <DataTableToolbar
                  controller={controller}
                  styles={styles}
                  title={title}
                  subtitle={subtitle}

                  showSearch={showSearch}
                  showRefresh={showRefresh}
                  showExport={showExport}
                  showFilters={showFilters}
                  showColumnVisibility={showColumnVisibility}

                  searchPlaceholder={searchPlaceholder}
                  searchDebounceMs={searchDebounceMs}
                  searchFieldProps={searchFieldProps}

                  filtersOpen={filtersOpen}
                  onToggleFilters={() => setFiltersOpen((current) => !current)}

                  onRefresh={
                    typeof onRefresh === "function" ? handleRefresh : undefined
                  }

                  onExport={handleExport}

                  refreshPending={refreshPending}
                  exportPending={executor.pendingAction === "export"}

                  exportDisabled={
                    exportDisabled ||
                    initialLoading ||
                    isRefreshing ||
                    stalePage ||
                    configurationError
                  }

                  disabled={
                    disabled || configurationError || Boolean(confirmation)
                  }

                  busy={executor.busy || initialLoading || isRefreshing}

                  toolbarStartSlot={toolbarStartSlot}
                  toolbarEndSlot={toolbarEndSlot}
                />
              )))}

        {showFilters && filtersOpen && (
          <DataTableFilterControls
            controller={controller}
            disabled={disabled || configurationError || Boolean(confirmation)}
            filterSlot={filterSlot}
          />
        )}

        {controller.selectionMode !== "none" && (
          <DataTableBulkActions
            controller={controller}
            actions={bulkActions}
            disabled={interactionDisabled}
            pendingAction={executor.pendingAction}
            onAction={handleBulkAction}
            styles={styles}
            selectionSlot={selectionSlot}
          />
        )}

        <Box
          sx={{
            minHeight: "3px",
            position: "relative",
          }}
        >
          {isRefreshing && (
            <LinearProgress
              aria-label="Refreshing table records"
              data-testid={DATA_TABLE_TEST_IDS.refreshing}
              sx={{ height: "3px" }}
            />
          )}
        </Box>

        {executor.actionError && (
          <Alert
            severity="error"
            onClose={executor.clearActionError}
            sx={{ mx: 2, mb: 1.5 }}
          >
            {executor.actionError}
          </Alert>
        )}

        {hasError && !showBlockingError && !initialLoading && (
          <Alert
            severity="warning"
            sx={{ mx: 2, mb: 1.5 }}
            action={
              typeof (onRetry ?? onRefresh) === "function" ? (
                <Button
                  color="inherit"
                  size="small"
                  disabled={disabled || executor.busy}
                  onClick={handleRetry}
                >
                  Retry
                </Button>
              ) : undefined
            }
          >
            Unable to refresh records. Previously loaded data is displayed.
          </Alert>
        )}

        {typeof beforeTableSlot === "function"
          ? beforeTableSlot(context)
          : beforeTableSlot}

        {showBlockingError ? (
          <DataTableErrorState
            error={configurationError ? configurationErrors : error}
            configurationError={configurationError}
            styles={styles}
            errorSlot={errorSlot}
            errorStateProps={errorStateProps}
            onRetry={
              typeof (onRetry ?? onRefresh) === "function"
                ? handleRetry
                : undefined
            }
            retrying={refreshPending}
          />
        ) : showEmpty ? (
          <DataTableEmptyState
            controller={controller}
            styles={styles}
            title={emptyTitle}
            description={emptyDescription}
            emptySlot={emptySlot}
            emptyStateProps={emptyStateProps}
            onCreate={handleCreate}
            disabled={interactionDisabled}
          />
        ) : initialLoading && loadingSlot ? (
          typeof loadingSlot === "function" ? (
            loadingSlot(context)
          ) : (
            loadingSlot
          )
        ) : mobile && mobileCardLayout ? (
          <DataTableMobile
            {...sharedTableProps}
            mobileCardTitle={mobileCardTitle}
            mobileCardSx={mobileCardSx}
            mobileCardSlot={mobileCardSlot}
          />
        ) : (
          <DataTableDesktop
            {...sharedTableProps}
            stickyHeader={stickyHeader}
            actionsLabel={actionsLabel}
            headerSx={headerSx}
            rowSx={rowSx}
            cellSx={cellSx}
            tableSx={tableSx}
            containerSx={containerSx}
          />
        )}

        {typeof afterTableSlot === "function"
          ? afterTableSlot(context)
          : afterTableSlot}

        {showPagination && !showBlockingError && (
          <DataTablePagination
            controller={controller}
            styles={styles}
            pageSizeOptions={pageSizeOptions}
            disabled={interactionDisabled}
            paginationSlot={paginationSlot}
            paginationSx={paginationSx}
          />
        )}

        {footerSlot && (
          <Box
            sx={{
              p: 2,
              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            {typeof footerSlot === "function"
              ? footerSlot(context)
              : footerSlot}
          </Box>
        )}

        <Box
          component="span"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          sx={styles.visuallyHidden}
        >
          {initialLoading
            ? "Loading records"
            : isRefreshing
              ? "Refreshing records"
              : stalePage
                ? "Updating page"
                : showBlockingError
                  ? "Unable to display records"
                  : `${controller.count} matching records`}
        </Box>

        {confirmation && (
          <ConfirmDialog
            {...confirmDialogProps}
            {...confirmationConfiguration}
            open
            title={confirmationConfiguration.title}
            description={confirmationConfiguration.description}
            confirmLabel={confirmationConfiguration.confirmLabel}
            cancelLabel={confirmationConfiguration.cancelLabel}
            loading={executor.pendingAction === confirmation.key}
            closeOnConfirm={false}
            closeOnCancel
            closeOnEscape={!executor.busy}
            closeOnBackdrop={!executor.busy}
            onConfirm={confirmAction}
            onCancel={closeConfirmation}
            onClose={closeConfirmation}
            onOpenChange={(nextOpen) => {
              if (!nextOpen) {
                closeConfirmation();
              }
            }}
          >
            {confirmationConfiguration.children}

            {confirmationError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {confirmationError}
              </Alert>
            )}
          </ConfirmDialog>
        )}
      </Paper>
    );
  }),
);

DataTable.displayName = "DataTable";

/* =========================================================
 * 42. Visual variant factory
 * ======================================================= */

function createDataTableVariant(displayName, variant, defaults = {}) {
  const Component = memo(
    forwardRef(function DataTableVariant(props, ref) {
      return <DataTable {...defaults} {...props} ref={ref} variant={variant} />;
    }),
  );

  Component.displayName = displayName;

  return Component;
}

/* =========================================================
 * 43. Visual variants
 * ======================================================= */

export const StandardDataTable = createDataTableVariant(
  "StandardDataTable",
  "standard",
);

export const CompactDataTable = createDataTableVariant(
  "CompactDataTable",
  "compact",
  {
    defaultPageSize: 10,
    skeletonRows: 5,
  },
);

export const OutlinedDataTable = createDataTableVariant(
  "OutlinedDataTable",
  "outlined",
);

export const ElevatedDataTable = createDataTableVariant(
  "ElevatedDataTable",
  "elevated",
);

export const WorkspaceDataTable = createDataTableVariant(
  "WorkspaceDataTable",
  "workspace",
  {
    showToolbar: true,
    showExport: false,
    defaultPageSize: 10,
    maximumHeight: 480,
  },
);

/* =========================================================
 * 44. Client-side and server-side variants
 * ======================================================= */

export const ClientDataTable = memo(
  forwardRef(function ClientDataTable(props, ref) {
    return <DataTable {...props} ref={ref} mode="client" />;
  }),
);

export const ServerDataTable = memo(
  forwardRef(function ServerDataTable(props, ref) {
    return <DataTable {...props} ref={ref} mode="server" />;
  }),
);

/* =========================================================
 * 45. Selection variants
 * ======================================================= */

export const SelectableDataTable = memo(
  forwardRef(function SelectableDataTable(props, ref) {
    return <DataTable selectionMode="multiple" {...props} ref={ref} />;
  }),
);

export const SingleSelectionDataTable = memo(
  forwardRef(function SingleSelectionDataTable(props, ref) {
    return <DataTable {...props} ref={ref} selectionMode="single" />;
  }),
);

/* =========================================================
 * 46. Domain-specific reusable wrappers
 *
 * Domain wrappers do not invent backend schemas or modify
 * project, gemstone, material or manufacturing business logic.
 * ======================================================= */

function createDomainDataTable(displayName, defaults) {
  const Component = memo(
    forwardRef(function DomainDataTable(props, ref) {
      return <DataTable {...defaults} {...props} ref={ref} />;
    }),
  );

  Component.displayName = displayName;

  return Component;
}

export const DashboardDataTable = createDomainDataTable("DashboardDataTable", {
  ariaLabel: "Dashboard records",
  variant: "compact",
  defaultPageSize: 5,
  showColumnVisibility: false,
});

export const ProjectDataTable = createDomainDataTable("ProjectDataTable", {
  ariaLabel: "Jewellery projects",
  searchPlaceholder: "Search projects...",
  exportFileName: "jewelcad-projects",
  selectionMode: "multiple",
  emptyTitle: "No projects found",
});

export const GemstoneDataTable = createDomainDataTable("GemstoneDataTable", {
  ariaLabel: "Gemstone library",
  searchPlaceholder: "Search gemstones...",
  exportFileName: "jewelcad-gemstones",
  emptyTitle: "No gemstones found",
});

export const MaterialDataTable = createDomainDataTable("MaterialDataTable", {
  ariaLabel: "Material master",
  searchPlaceholder: "Search materials...",
  exportFileName: "jewelcad-materials",
  emptyTitle: "No materials found",
});

export const ManufacturingDataTable = createDomainDataTable(
  "ManufacturingDataTable",
  {
    ariaLabel: "Manufacturing validation results",
    searchPlaceholder: "Search validation results...",
    exportFileName: "jewelcad-validation-results",
    emptyTitle: "No validation results available",
  },
);

export const ExportHistoryDataTable = createDomainDataTable(
  "ExportHistoryDataTable",
  {
    ariaLabel: "CAD export history",
    searchPlaceholder: "Search export history...",
    exportFileName: "jewelcad-export-history",
    emptyTitle: "No export records available",
  },
);

/* =========================================================
 * 47. Configuration validation
 * ======================================================= */

export function validateDataTableConfiguration(configuration = {}) {
  const errors = [];
  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,
      errors: ["Configuration must be an object."],
      warnings,
    };
  }

  const columns = normalizeDataTableColumns(configuration.columns);

  if (!columns.length) {
    errors.push("At least one valid column is required.");
  }

  if (
    Array.isArray(configuration.columns) &&
    columns.length !== configuration.columns.length
  ) {
    warnings.push("Invalid or duplicate column definitions were ignored.");
  }

  const normalizedRows = normalizeDataTableRows(
    configuration.rows ?? [],
    configuration.getRowId ?? "id",
  );

  errors.push(...normalizedRows.errors);

  if (
    configuration.mode !== undefined &&
    !Object.values(DATA_TABLE_MODES).includes(configuration.mode)
  ) {
    errors.push("Invalid table mode.");
  }

  if (
    configuration.variant !== undefined &&
    !Object.values(DATA_TABLE_VARIANTS).includes(configuration.variant)
  ) {
    errors.push("Invalid table variant.");
  }

  if (
    configuration.selectionMode !== undefined &&
    !Object.values(DATA_TABLE_SELECTION_MODES).includes(
      configuration.selectionMode,
    )
  ) {
    errors.push("Invalid selection mode.");
  }

  if (configuration.mode === "server") {
    if (
      !Number.isSafeInteger(configuration.totalRows) ||
      configuration.totalRows < 0
    ) {
      errors.push("Server mode requires a non-negative integer totalRows.");
    }

    if (typeof configuration.onQueryChange !== "function") {
      warnings.push(
        "Server queries must be managed through individual change callbacks or onQueryChange.",
      );
    }

    if (
      configuration.exportScope !== "page" &&
      typeof configuration.onExport !== "function"
    ) {
      warnings.push("Complete server-side export requires onExport.");
    }
  }

  if (
    typeof configuration.onRowClick === "function" &&
    !columns.some((column) => column.rowHeader)
  ) {
    warnings.push(
      "Provide a rowHeader column or an explicit keyboard-accessible row action.",
    );
  }

  const callbacks = [
    "onPageChange",
    "onPageSizeChange",
    "onSortChange",
    "onSearchChange",
    "onFiltersChange",
    "onColumnVisibilityChange",
    "onSelectionChange",
    "onQueryChange",
    "onQueryError",
    "onRefresh",
    "onRetry",
    "onExport",
    "onCreate",
    "onRowClick",
    "onActionError",
  ];

  callbacks.forEach((key) => {
    if (
      configuration[key] !== undefined &&
      configuration[key] !== null &&
      typeof configuration[key] !== "function"
    ) {
      errors.push(`${key} must be a function.`);
    }
  });

  const visibility = normalizeColumnVisibility(
    columns,
    configuration.columnVisibility ??
      configuration.defaultColumnVisibility ??
      {},
  );

  if (
    columns.length &&
    !getVisibleDataTableColumns(columns, visibility).length
  ) {
    errors.push("At least one column must remain visible.");
  }

  return Object.freeze({
    valid: errors.length === 0,
    errors: Object.freeze(errors),
    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 48. Diagnostics
 * ======================================================= */

export function getDataTableDiagnostics() {
  return Object.freeze({
    component: "DataTable",

    version: DATA_TABLE_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    modes: Object.values(DATA_TABLE_MODES),

    variants: Object.values(DATA_TABLE_VARIANTS),

    capabilities: Object.freeze({
      configurableColumns: true,
      customCellRendering: true,
      nestedFieldAccess: true,
      stableRowIdentifiers: true,
      clientPagination: true,
      serverPagination: true,
      clientSorting: true,
      serverSorting: true,
      clientFiltering: true,
      serverFiltering: true,
      multiKeywordSearch: true,
      debouncedSearchFieldIntegration: true,
      singleSelection: true,
      multipleSelection: true,
      pageLevelSelectAll: true,
      crossPageSelection: true,
      bulkActions: true,
      rowActions: true,
      stickyHeaders: true,
      columnVisibility: true,
      configurableColumnWidths: true,
      responsiveMobileCards: true,
      loadingSkeletons: true,
      independentRefreshingState: true,
      emptyStateIntegration: true,
      errorStateIntegration: true,
      statusChipIntegration: true,
      confirmDialogIntegration: true,
      csvExport: true,
      csvFormulaInjectionMitigation: true,
      customToolbar: true,
      customSlots: true,
      automaticPageCorrection: true,
      asynchronousActions: true,
      duplicateExecutionPrevention: true,
      serverQueryCancellation: true,
      centralizedTheme: true,
      lightTheme: true,
      darkTheme: true,
      systemTheme: true,
      rtlAwareStyles: true,
      reducedMotion: true,
      keyboardAccessibleControls: true,
      additionalDependencies: false,
      muiXDataGrid: false,
      automaticBackendMutations: false,
      automaticServerDataFetching: false,
      manufacturingCertification: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,
      localImplementationVerified: false,
      dependencyResolutionVerified: false,
      runtimeVerified: false,
      integrationVerified: false,
      browserCompatibilityVerified: false,
      accessibilityCertified: false,
      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 49. Compatibility aliases
 * ======================================================= */

export const ResponsiveDataTable = DataTable;

export const ReusableDataTable = DataTable;

export const CommonDataTable = DataTable;

export const MasterDataTable = DataTable;

export const PaginatedDataTable = DataTable;

export const SearchableDataTable = DataTable;

export const CadDataTable = WorkspaceDataTable;

export const ProjectTable = ProjectDataTable;

export const GemstoneTable = GemstoneDataTable;

export const MaterialTable = MaterialDataTable;

export const ManufacturingValidationTable = ManufacturingDataTable;

export const ExportHistoryTable = ExportHistoryDataTable;

export const validateDataTable = validateDataTableConfiguration;

/* =========================================================
 * 50. Centralized DataTable service
 * ======================================================= */

export const dataTableService = Object.freeze({
  version: DATA_TABLE_VERSION,

  defaults: DATA_TABLE_DEFAULTS,

  modes: DATA_TABLE_MODES,

  variants: DATA_TABLE_VARIANTS,

  selectionModes: DATA_TABLE_SELECTION_MODES,

  sortDirections: DATA_TABLE_SORT_DIRECTIONS,

  columnTypes: DATA_TABLE_COLUMN_TYPES,

  filterOperators: DATA_TABLE_FILTER_OPERATORS,

  normalizeMode: normalizeDataTableMode,

  normalizeVariant: normalizeDataTableVariant,

  normalizeSelectionMode: normalizeDataTableSelectionMode,

  normalizeRows: normalizeDataTableRows,

  resolveRowId: resolveDataTableRowId,

  normalizeColumns: normalizeDataTableColumns,

  normalizeColumnVisibility,

  getVisibleColumns: getVisibleDataTableColumns,

  getValue: getDataTableValue,

  resolveCellValue: resolveDataTableCellValue,

  formatCellValue: formatDataTableCellValue,

  tokenizeSearch: tokenizeDataTableSearch,

  createSearchText: createDataTableSearchText,

  filterBySearch: filterDataTableRowsBySearch,

  normalizeFilters: normalizeDataTableFilters,

  matchesFilter: matchesDataTableFilter,

  filterRows: filterDataTableRows,

  normalizeSort: normalizeDataTableSort,

  compareValues: compareDataTableValues,

  sortRows: sortDataTableRows,

  normalizePageSize: normalizeDataTablePageSize,

  calculatePageCount: calculateDataTablePageCount,

  correctPage: correctDataTablePage,

  paginateRows: paginateDataTableRows,

  normalizeSelection: normalizeDataTableSelection,

  toggleRowSelection: toggleDataTableRowSelection,

  getSelectionSummary: getDataTableSelectionSummary,

  sanitizeCsvValue: sanitizeDataTableCsvValue,

  escapeCsvValue: escapeDataTableCsvValue,

  createCsv: createDataTableCsv,

  normalizeExportFileName: normalizeDataTableExportFileName,

  downloadCsv: downloadDataTableCsv,

  normalizeActions: normalizeDataTableActions,

  resolveConfirmation: resolveDataTableConfirmation,

  resolveThemeTokens: resolveDataTableThemeTokens,

  createStyles: createDataTableStyles,

  validateConfiguration: validateDataTableConfiguration,

  getDiagnostics: getDataTableDiagnostics,
});

/* =========================================================
 * 51. Default export
 * ======================================================= */

export default DataTable;
