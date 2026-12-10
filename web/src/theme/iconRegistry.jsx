/**
 * File: web/src/theme/iconRegistry.jsx
 *
 * JewelCAD Studio
 * Phase 2 — Step 2.1.5
 * Centralized Icon Registry
 *
 * Integration notes:
 * - Uses existing Material UI dependencies.
 * - Preserves all existing files and business logic.
 * - Step 2.1.4 implemented shadows.js instead of the
 *   originally planned workspaceTokens.js.
 * - workspaceTokens.js remains pending.
 * - Icon sizes and mappings are proposed design defaults.
 * - CAD icons represent tools, not implemented CAD operations.
 * - Existing design token export compatibility and runtime
 *   verification remain pending.
 */

import { forwardRef, memo } from "react";

import { Box, IconButton, Tooltip } from "@mui/material";

import { useTheme } from "@mui/material/styles";

/* =========================================================
 * Existing design system integration
 * ======================================================= */

import { deepFreeze, getDesignTokens } from "./designTokens.js";

import { getTypographyConfiguration } from "./typography.js";

import { getShadowConfiguration } from "./shadows.js";

/* =========================================================
 * Navigation icons
 * ======================================================= */

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import MenuOutlined from "@mui/icons-material/MenuOutlined";
import MenuOpenOutlined from "@mui/icons-material/MenuOpenOutlined";
import ArrowBackOutlined from "@mui/icons-material/ArrowBackOutlined";
import ArrowForwardOutlined from "@mui/icons-material/ArrowForwardOutlined";
import ChevronLeftOutlined from "@mui/icons-material/ChevronLeftOutlined";
import ChevronRightOutlined from "@mui/icons-material/ChevronRightOutlined";
import ExpandMoreOutlined from "@mui/icons-material/ExpandMoreOutlined";
import ExpandLessOutlined from "@mui/icons-material/ExpandLessOutlined";
import OpenInNewOutlined from "@mui/icons-material/OpenInNewOutlined";
import MoreHorizOutlined from "@mui/icons-material/MoreHorizOutlined";
import MoreVertOutlined from "@mui/icons-material/MoreVertOutlined";

/* =========================================================
 * Application and project icons
 * ======================================================= */

import FolderOutlined from "@mui/icons-material/FolderOutlined";
import FolderOpenOutlined from "@mui/icons-material/FolderOpenOutlined";
import CreateNewFolderOutlined from "@mui/icons-material/CreateNewFolderOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import InsertDriveFileOutlined from "@mui/icons-material/InsertDriveFileOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import ArchiveOutlined from "@mui/icons-material/ArchiveOutlined";
import UnarchiveOutlined from "@mui/icons-material/UnarchiveOutlined";
import StarBorderOutlined from "@mui/icons-material/StarBorderOutlined";
import StarOutlined from "@mui/icons-material/StarOutlined";
import AccessTimeOutlined from "@mui/icons-material/AccessTimeOutlined";
import CollectionsOutlined from "@mui/icons-material/CollectionsOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";

/* =========================================================
 * General action icons
 * ======================================================= */

import AddOutlined from "@mui/icons-material/AddOutlined";
import RemoveOutlined from "@mui/icons-material/RemoveOutlined";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import ContentCutOutlined from "@mui/icons-material/ContentCutOutlined";
import ContentPasteOutlined from "@mui/icons-material/ContentPasteOutlined";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import SaveAsOutlined from "@mui/icons-material/SaveAsOutlined";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import FilterListOutlined from "@mui/icons-material/FilterListOutlined";
import SortOutlined from "@mui/icons-material/SortOutlined";
import RefreshOutlined from "@mui/icons-material/RefreshOutlined";
import UndoOutlined from "@mui/icons-material/UndoOutlined";
import RedoOutlined from "@mui/icons-material/RedoOutlined";
import CheckOutlined from "@mui/icons-material/CheckOutlined";
import ClearAllOutlined from "@mui/icons-material/ClearAllOutlined";
import RestartAltOutlined from "@mui/icons-material/RestartAltOutlined";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import UploadOutlined from "@mui/icons-material/UploadOutlined";
import PrintOutlined from "@mui/icons-material/PrintOutlined";
import ShareOutlined from "@mui/icons-material/ShareOutlined";
import LinkOutlined from "@mui/icons-material/LinkOutlined";

/* =========================================================
 * CAD workspace and transformation icons
 * ======================================================= */

import NearMeOutlined from "@mui/icons-material/NearMeOutlined";
import PanToolOutlined from "@mui/icons-material/PanToolOutlined";
import OpenWithOutlined from "@mui/icons-material/OpenWithOutlined";
import RotateRightOutlined from "@mui/icons-material/RotateRightOutlined";
import RotateLeftOutlined from "@mui/icons-material/RotateLeftOutlined";
import AspectRatioOutlined from "@mui/icons-material/AspectRatioOutlined";
import FlipOutlined from "@mui/icons-material/FlipOutlined";
import ControlCameraOutlined from "@mui/icons-material/ControlCameraOutlined";
import CenterFocusStrongOutlined from "@mui/icons-material/CenterFocusStrongOutlined";
import SelectAllOutlined from "@mui/icons-material/SelectAllOutlined";
import CropFreeOutlined from "@mui/icons-material/CropFreeOutlined";
import ZoomInOutlined from "@mui/icons-material/ZoomInOutlined";
import ZoomOutOutlined from "@mui/icons-material/ZoomOutOutlined";
import ThreeDRotationOutlined from "@mui/icons-material/ThreeDRotationOutlined";
import FullscreenOutlined from "@mui/icons-material/FullscreenOutlined";
import FullscreenExitOutlined from "@mui/icons-material/FullscreenExitOutlined";

/* =========================================================
 * Sketch and geometry icons
 * ======================================================= */

import TimelineOutlined from "@mui/icons-material/TimelineOutlined";
import HorizontalRuleOutlined from "@mui/icons-material/HorizontalRuleOutlined";
import CircleOutlined from "@mui/icons-material/CircleOutlined";
import RectangleOutlined from "@mui/icons-material/RectangleOutlined";
import SquareOutlined from "@mui/icons-material/SquareOutlined";
import ChangeHistoryOutlined from "@mui/icons-material/ChangeHistoryOutlined";
import PolylineOutlined from "@mui/icons-material/PolylineOutlined";
import GestureOutlined from "@mui/icons-material/GestureOutlined";
import PentagonOutlined from "@mui/icons-material/PentagonOutlined";
import HexagonOutlined from "@mui/icons-material/HexagonOutlined";
import CategoryOutlined from "@mui/icons-material/CategoryOutlined";
import ViewInArOutlined from "@mui/icons-material/ViewInArOutlined";
import ArchitectureOutlined from "@mui/icons-material/ArchitectureOutlined";
import StraightenOutlined from "@mui/icons-material/StraightenOutlined";
import FunctionsOutlined from "@mui/icons-material/FunctionsOutlined";

/* =========================================================
 * Viewport and rendering icons
 * ======================================================= */

import GridOnOutlined from "@mui/icons-material/GridOnOutlined";
import GridOffOutlined from "@mui/icons-material/GridOffOutlined";
import ViewModuleOutlined from "@mui/icons-material/ViewModuleOutlined";
import ViewListOutlined from "@mui/icons-material/ViewListOutlined";
import ViewSidebarOutlined from "@mui/icons-material/ViewSidebarOutlined";
import ViewQuiltOutlined from "@mui/icons-material/ViewQuiltOutlined";
import LayersOutlined from "@mui/icons-material/LayersOutlined";
import LayersClearOutlined from "@mui/icons-material/LayersClearOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlined from "@mui/icons-material/VisibilityOffOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import LockOpenOutlined from "@mui/icons-material/LockOpenOutlined";
import CameraAltOutlined from "@mui/icons-material/CameraAltOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import ContrastOutlined from "@mui/icons-material/ContrastOutlined";
import PaletteOutlined from "@mui/icons-material/PaletteOutlined";
import TextureOutlined from "@mui/icons-material/TextureOutlined";
import ImageOutlined from "@mui/icons-material/ImageOutlined";
import BlurOnOutlined from "@mui/icons-material/BlurOnOutlined";

/* =========================================================
 * Jewellery and manufacturing icons
 * ======================================================= */

import DiamondOutlined from "@mui/icons-material/DiamondOutlined";
import AutoAwesomeOutlined from "@mui/icons-material/AutoAwesomeOutlined";
import FavoriteBorderOutlined from "@mui/icons-material/FavoriteBorderOutlined";
import WatchOutlined from "@mui/icons-material/WatchOutlined";
import ScaleOutlined from "@mui/icons-material/ScaleOutlined";
import CalculateOutlined from "@mui/icons-material/CalculateOutlined";
import PrecisionManufacturingOutlined from "@mui/icons-material/PrecisionManufacturingOutlined";
import FactoryOutlined from "@mui/icons-material/FactoryOutlined";
import BuildOutlined from "@mui/icons-material/BuildOutlined";
import VerifiedOutlined from "@mui/icons-material/VerifiedOutlined";
import FactCheckOutlined from "@mui/icons-material/FactCheckOutlined";
import ScienceOutlined from "@mui/icons-material/ScienceOutlined";
import CurrencyRupeeOutlined from "@mui/icons-material/CurrencyRupeeOutlined";

/* =========================================================
 * System and administration icons
 * ======================================================= */

import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import TuneOutlined from "@mui/icons-material/TuneOutlined";
import PersonOutlineOutlined from "@mui/icons-material/PersonOutlineOutlined";
import PeopleOutlineOutlined from "@mui/icons-material/PeopleOutlineOutlined";
import AdminPanelSettingsOutlined from "@mui/icons-material/AdminPanelSettingsOutlined";
import SecurityOutlined from "@mui/icons-material/SecurityOutlined";
import LoginOutlined from "@mui/icons-material/LoginOutlined";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import NotificationsNoneOutlined from "@mui/icons-material/NotificationsNoneOutlined";
import HelpOutlineOutlined from "@mui/icons-material/HelpOutlineOutlined";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import KeyboardOutlined from "@mui/icons-material/KeyboardOutlined";
import TerminalOutlined from "@mui/icons-material/TerminalOutlined";
import CodeOutlined from "@mui/icons-material/CodeOutlined";
import MemoryOutlined from "@mui/icons-material/MemoryOutlined";
import SpeedOutlined from "@mui/icons-material/SpeedOutlined";
import StorageOutlined from "@mui/icons-material/StorageOutlined";
import CloudOutlined from "@mui/icons-material/CloudOutlined";
import CloudOffOutlined from "@mui/icons-material/CloudOffOutlined";
import CloudUploadOutlined from "@mui/icons-material/CloudUploadOutlined";
import CloudDownloadOutlined from "@mui/icons-material/CloudDownloadOutlined";
import WifiOutlined from "@mui/icons-material/WifiOutlined";
import WifiOffOutlined from "@mui/icons-material/WifiOffOutlined";
import BugReportOutlined from "@mui/icons-material/BugReportOutlined";
import MonitorOutlined from "@mui/icons-material/MonitorOutlined";
import SmartphoneOutlined from "@mui/icons-material/SmartphoneOutlined";
import AccessibilityNewOutlined from "@mui/icons-material/AccessibilityNewOutlined";

/* =========================================================
 * Feedback and status icons
 * ======================================================= */

import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import CancelOutlined from "@mui/icons-material/CancelOutlined";
import PendingOutlined from "@mui/icons-material/PendingOutlined";
import HourglassEmptyOutlined from "@mui/icons-material/HourglassEmptyOutlined";
import BlockOutlined from "@mui/icons-material/BlockOutlined";
import SyncOutlined from "@mui/icons-material/SyncOutlined";
import SyncProblemOutlined from "@mui/icons-material/SyncProblemOutlined";
import ReportProblemOutlined from "@mui/icons-material/ReportProblemOutlined";
import HelpCenterOutlined from "@mui/icons-material/HelpCenterOutlined";

import { SvgIcon } from "@mui/material";

/* =========================================================
 * Registry metadata
 * ======================================================= */

export const ICON_REGISTRY_NAME = "JewelCAD Studio Icon Registry";

export const ICON_REGISTRY_VERSION = "2.0.0";

export const DEFAULT_ICON_NAME = "help";

export const DEFAULT_ICON_SIZE = "md";

export const DEFAULT_ICON_TONE = "inherit";

export const ICON_CATEGORIES = deepFreeze({
  NAVIGATION: "navigation",
  PROJECT: "project",
  ACTION: "action",
  TRANSFORMATION: "transformation",
  SKETCH: "sketch",
  MODELLING: "modelling",
  VIEWPORT: "viewport",
  JEWELLERY: "jewellery",
  MANUFACTURING: "manufacturing",
  SYSTEM: "system",
  STATUS: "status",
});

/* =========================================================
 * Icon size tokens
 * ======================================================= */

export const ICON_SIZES = deepFreeze({
  xxs: 12,
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
  xxl: 32,
  display: 40,
  hero: 48,
});

export const ICON_CONTEXT_SIZES = deepFreeze({
  navigation: 22,
  sidebar: 22,
  header: 22,
  menu: 18,
  button: 20,
  iconButton: 20,
  input: 18,
  table: 18,
  card: 24,
  dashboard: 28,
  status: 16,
  badge: 14,
  tooltip: 16,
  workspace: 20,
  workspaceCompact: 16,
  workspaceToolbar: 22,
  commandConsole: 16,
  objectTree: 18,
  measurement: 16,
  dialog: 24,
  emptyState: 48,
  errorState: 48,
});

export const ICON_BUTTON_SIZES = deepFreeze({
  compact: 32,
  small: 36,
  medium: 40,
  large: 48,
  touch: 48,
});

export const ICON_STROKE_WIDTHS = deepFreeze({
  thin: 1.25,
  regular: 1.5,
  medium: 1.75,
  bold: 2,
});

/* =========================================================
 * Semantic icon tones
 * ======================================================= */

export const ICON_TONES = deepFreeze({
  INHERIT: "inherit",
  PRIMARY: "primary",
  SECONDARY: "secondary",
  ACCENT: "accent",
  MUTED: "muted",
  DISABLED: "disabled",
  SUCCESS: "success",
  ERROR: "error",
  WARNING: "warning",
  INFO: "info",
  SELECTED: "selected",
  INVERSE: "inverse",
  GOLD: "gold",
  SILVER: "silver",
  GEMSTONE: "gemstone",
  AXIS_X: "axisX",
  AXIS_Y: "axisY",
  AXIS_Z: "axisZ",
});

export const ICON_TONE_FALLBACKS = deepFreeze({
  light: {
    gold: "#926B19",
    silver: "#64748B",
    gemstone: "#0F766E",
    axisX: "#B91C1C",
    axisY: "#15803D",
    axisZ: "#1D4ED8",
  },
  dark: {
    gold: "#E4C478",
    silver: "#CBD5E1",
    gemstone: "#5EEAD4",
    axisX: "#F87171",
    axisY: "#4ADE80",
    axisZ: "#60A5FA",
  },
});

/* =========================================================
 * Custom CAD icon factory
 *
 * Geometry is illustrative SVG artwork.
 * No native CAD calculations are performed.
 * ======================================================= */

function createCadIcon(displayName, drawing) {
  const Component = forwardRef(function CadSvgIcon(props, ref) {
    return (
      <SvgIcon ref={ref} viewBox="0 0 24 24" {...props}>
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {drawing}
        </g>
      </SvgIcon>
    );
  });

  Component.displayName = displayName;

  return Component;
}

/* =========================================================
 * Jewellery-specific icons
 * ======================================================= */

export const RingIcon = createCadIcon(
  "JewelCadRingIcon",
  <>
    <circle cx="12" cy="14" r="7" />
    <circle cx="12" cy="14" r="4.5" />
    <path d="M8 7 10 3h4l2 4-4 3Z" />
    <path d="M8 7h8M10 3l2 7 2-7" />
  </>,
);

export const EarringIcon = createCadIcon(
  "JewelCadEarringIcon",
  <>
    <path d="M9 8V5a3 3 0 0 1 6 0v2" />
    <circle cx="12" cy="9" r="2" />
    <path d="m12 11-5 6 5 5 5-5Z" />
    <path d="M7 17h10M12 11v11" />
  </>,
);

export const PendantIcon = createCadIcon(
  "JewelCadPendantIcon",
  <>
    <ellipse cx="12" cy="4" rx="2" ry="3" />
    <path d="m12 7-7 6 7 9 7-9Z" />
    <path d="M5 13h14M12 7v15" />
  </>,
);

export const NecklaceIcon = createCadIcon(
  "JewelCadNecklaceIcon",
  <>
    <path d="M4 3v4c0 6 3 9 8 12 5-3 8-6 8-12V3" />
    <path d="m12 15-3 4 3 4 3-4Z" />
    <circle cx="5" cy="10" r="1" />
    <circle cx="19" cy="10" r="1" />
  </>,
);

export const BraceletIcon = createCadIcon(
  "JewelCadBraceletIcon",
  <>
    <ellipse cx="12" cy="12" rx="9" ry="6" />
    <ellipse cx="12" cy="12" rx="6" ry="3.5" />
    <path d="M9 6.4v2.2M15 6.4v2.2" />
    <path d="M9 15.4v2.2M15 15.4v2.2" />
  </>,
);

export const BangleIcon = createCadIcon(
  "JewelCadBangleIcon",
  <>
    <ellipse cx="12" cy="10" rx="9" ry="5" />
    <ellipse cx="12" cy="10" rx="6" ry="3" />
    <path d="M3 10v4c0 2.8 4 5 9 5s9-2.2 9-5v-4" />
  </>,
);

export const RoundGemstoneIcon = createCadIcon(
  "JewelCadRoundGemstoneIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m12 3 5 4 4 5-4 5-5 4-5-4-4-5 4-5Z" />
    <path d="m7 7 10 10M17 7 7 17" />
    <path d="M7 7h10v10H7Z" />
  </>,
);

export const OvalGemstoneIcon = createCadIcon(
  "JewelCadOvalGemstoneIcon",
  <>
    <ellipse cx="12" cy="12" rx="7" ry="10" />
    <path d="m12 2 5 5 2 5-2 5-5 5-5-5-2-5 2-5Z" />
    <path d="M7 7h10v10H7Z" />
    <path d="m7 7 10 10M17 7 7 17" />
  </>,
);

export const PrincessGemstoneIcon = createCadIcon(
  "JewelCadPrincessGemstoneIcon",
  <>
    <rect x="3" y="3" width="18" height="18" rx="1" />
    <path d="m12 3 9 9-9 9-9-9Z" />
    <path d="m3 3 18 18M21 3 3 21" />
  </>,
);

export const EmeraldGemstoneIcon = createCadIcon(
  "JewelCadEmeraldGemstoneIcon",
  <>
    <path d="M7 2h10l3 3v14l-3 3H7l-3-3V5Z" />
    <path d="M9 5h6l2 2v10l-2 2H9l-2-2V7Z" />
    <path d="M10 8h4v8h-4Z" />
    <path d="m7 2 3 6M17 2l-3 6M7 22l3-6M17 22l-3-6" />
  </>,
);

export const PearGemstoneIcon = createCadIcon(
  "JewelCadPearGemstoneIcon",
  <>
    <path d="M12 2C10 7 4 11 4 16a8 8 0 0 0 16 0c0-5-6-9-8-14Z" />
    <path d="m12 2-4 12 4 8 4-8Z" />
    <path d="M4 16h16M8 14h8" />
  </>,
);

export const MarquiseGemstoneIcon = createCadIcon(
  "JewelCadMarquiseGemstoneIcon",
  <>
    <path d="M12 2C3 8 3 16 12 22c9-6 9-14 0-20Z" />
    <path d="m12 2-4 10 4 10 4-10Z" />
    <path d="M5.5 12h13" />
  </>,
);

export const ProngSettingIcon = createCadIcon(
  "JewelCadProngSettingIcon",
  <>
    <circle cx="12" cy="12" r="6" />
    <path d="m8 8 8 8M16 8l-8 8" />
    <circle cx="6" cy="6" r="2" />
    <circle cx="18" cy="6" r="2" />
    <circle cx="6" cy="18" r="2" />
    <circle cx="18" cy="18" r="2" />
  </>,
);

export const BezelSettingIcon = createCadIcon(
  "JewelCadBezelSettingIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="6" />
    <path d="m12 6 6 6-6 6-6-6Z" />
  </>,
);

export const PaveSettingIcon = createCadIcon(
  "JewelCadPaveSettingIcon",
  <>
    {[5, 12, 19].map((x) =>
      [5, 12, 19].map((y) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" />
      )),
    )}
  </>,
);

export const ChannelSettingIcon = createCadIcon(
  "JewelCadChannelSettingIcon",
  <>
    <path d="M2 5h20M2 19h20" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="12" cy="12" r="3" />
    <circle cx="18" cy="12" r="3" />
  </>,
);

export const HaloSettingIcon = createCadIcon(
  "JewelCadHaloSettingIcon",
  <>
    <circle cx="12" cy="12" r="4.5" />
    {Array.from({ length: 8 }, (_, index) => {
      const angle = (index * Math.PI) / 4;

      return (
        <circle
          key={index}
          cx={12 + Math.cos(angle) * 8}
          cy={12 + Math.sin(angle) * 8}
          r="1.8"
        />
      );
    })}
  </>,
);

export const MetalIngotIcon = createCadIcon(
  "JewelCadMetalIngotIcon",
  <>
    <path d="m6 5-4 12 15 4 5-12-5-4Z" />
    <path d="m6 5 11 4 5 0M17 9v12" />
    <path d="m8 10 6 2" />
  </>,
);

/* =========================================================
 * Custom CAD modelling icons
 * ======================================================= */

export const ExtrudeIcon = createCadIcon(
  "JewelCadExtrudeIcon",
  <>
    <path d="m4 12 8-4 8 4-8 4Z" />
    <path d="M4 12v6l8 4 8-4v-6M12 16v6" />
    <path d="M12 10V2m-3 3 3-3 3 3" />
  </>,
);

export const RevolveIcon = createCadIcon(
  "JewelCadRevolveIcon",
  <>
    <path d="M12 2v20" strokeDasharray="2 2" />
    <ellipse cx="12" cy="12" rx="8" ry="4" />
    <path d="M4 12c0-5 3-8 8-8" />
    <path d="m8 2 4 2-3 3" />
    <path d="M16 5c3 2 4 4 4 7" />
  </>,
);

export const SweepIcon = createCadIcon(
  "JewelCadSweepIcon",
  <>
    <ellipse cx="5" cy="17" rx="3" ry="4" />
    <ellipse cx="19" cy="5" rx="3" ry="3" />
    <path d="M3 14C3 6 9 2 16 3" />
    <path d="M7 20c8 0 15-6 15-15" />
    <path d="M8 16c4-1 8-5 9-8" strokeDasharray="2 2" />
  </>,
);

export const LoftIcon = createCadIcon(
  "JewelCadLoftIcon",
  <>
    <ellipse cx="12" cy="5" rx="4" ry="2" />
    <ellipse cx="12" cy="19" rx="9" ry="3" />
    <path d="M8 5C8 11 3 13 3 19" />
    <path d="M16 5c0 6 5 8 5 14" />
    <ellipse cx="12" cy="12" rx="6" ry="2" strokeDasharray="2 2" />
  </>,
);

export const BooleanUnionIcon = createCadIcon(
  "JewelCadBooleanUnionIcon",
  <>
    <path
      d="M12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <circle cx="8" cy="12" r="6" />
    <circle cx="16" cy="12" r="6" />
    <path d="M12 9v6M9 12h6" />
  </>,
);

export const BooleanSubtractIcon = createCadIcon(
  "JewelCadBooleanSubtractIcon",
  <>
    <path
      d="M12 7.5a6 6 0 1 0 0 9 6 6 0 0 1 0-9Z"
      fill="currentColor"
      fillOpacity="0.25"
    />
    <circle cx="16" cy="12" r="6" strokeDasharray="2 2" />
    <path d="M5 12h6" />
  </>,
);

export const BooleanIntersectIcon = createCadIcon(
  "JewelCadBooleanIntersectIcon",
  <>
    <circle cx="8" cy="12" r="6" />
    <circle cx="16" cy="12" r="6" />
    <path
      d="M12 7.53a6 6 0 0 0 0 8.94 6 6 0 0 0 0-8.94Z"
      fill="currentColor"
      fillOpacity="0.5"
    />
  </>,
);

export const FilletIcon = createCadIcon(
  "JewelCadFilletIcon",
  <>
    <path d="M4 20V10a6 6 0 0 1 6-6h10" />
    <path d="M8 20V11a3 3 0 0 1 3-3h9" />
    <path d="M4 4h6M4 4v6" strokeDasharray="2 2" />
  </>,
);

export const ChamferIcon = createCadIcon(
  "JewelCadChamferIcon",
  <>
    <path d="M4 20V10l6-6h10" />
    <path d="M8 20v-8l4-4h8" />
    <path d="M4 4h6M4 4v6" strokeDasharray="2 2" />
  </>,
);

export const OffsetIcon = createCadIcon(
  "JewelCadOffsetIcon",
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <rect x="7" y="7" width="10" height="10" rx="1" strokeDasharray="2 2" />
    <path d="m7 7-4-4m0 4V3h4" />
  </>,
);

export const ShellIcon = createCadIcon(
  "JewelCadShellIcon",
  <>
    <path d="m3 7 9-5 9 5v10l-9 5-9-5Z" />
    <path d="m3 7 9 5 9-5M12 12v10" />
    <path d="m7 7 5-2 5 2-5 3Z" />
  </>,
);

export const LinearArrayIcon = createCadIcon(
  "JewelCadLinearArrayIcon",
  <>
    {[3, 10, 17].map((x) => (
      <rect key={x} x={x} y="8" width="4" height="8" rx="0.5" />
    ))}
    <path d="M3 20h18m-3-3 3 3-3 3" />
  </>,
);

export const CircularArrayIcon = createCadIcon(
  "JewelCadCircularArrayIcon",
  <>
    <circle cx="12" cy="12" r="8" strokeDasharray="2 2" />
    <circle cx="12" cy="12" r="1" />
    {Array.from({ length: 6 }, (_, index) => {
      const angle = (index * Math.PI) / 3;

      return (
        <circle
          key={index}
          cx={12 + Math.cos(angle) * 8}
          cy={12 + Math.sin(angle) * 8}
          r="2"
        />
      );
    })}
  </>,
);

export const EngravingIcon = createCadIcon(
  "JewelCadEngravingIcon",
  <>
    <path d="M3 20h18M5 17h14" />
    <path d="m7 13 5-11 5 11M9 9h6" />
    <path d="M12 14v3" />
  </>,
);

/* =========================================================
 * Custom sketch and constraint icons
 * ======================================================= */

export const PointIcon = createCadIcon(
  "JewelCadPointIcon",
  <>
    <path d="M12 3v5M12 16v5M3 12h5M16 12h5" />
    <circle cx="12" cy="12" r="2.5" fill="currentColor" />
  </>,
);

export const ArcIcon = createCadIcon(
  "JewelCadArcIcon",
  <>
    <path d="M4 18a8 8 0 0 1 16 0" />
    <circle cx="4" cy="18" r="1.5" />
    <circle cx="20" cy="18" r="1.5" />
    <path d="M12 18V10" strokeDasharray="2 2" />
  </>,
);

export const EllipseIcon = createCadIcon(
  "JewelCadEllipseIcon",
  <>
    <ellipse cx="12" cy="12" rx="10" ry="6" />
    <path d="M2 12h20M12 6v12" strokeDasharray="2 2" />
  </>,
);

export const SplineIcon = createCadIcon(
  "JewelCadSplineIcon",
  <>
    <path d="M3 18C7 1 15 23 21 5" />
    <circle cx="3" cy="18" r="1.5" />
    <circle cx="21" cy="5" r="1.5" />
    <path d="m6 6 12 12" strokeDasharray="2 2" />
    <rect x="4.5" y="4.5" width="3" height="3" />
    <rect x="16.5" y="16.5" width="3" height="3" />
  </>,
);

export const ParallelConstraintIcon = createCadIcon(
  "JewelCadParallelConstraintIcon",
  <>
    <path d="m5 20 9-16M11 20l9-16" />
    <path d="m6 10 5 3m1-3 5 3" />
  </>,
);

export const PerpendicularConstraintIcon = createCadIcon(
  "JewelCadPerpendicularConstraintIcon",
  <>
    <path d="M12 3v14M3 17h18" />
    <path d="M12 12h5v5" />
  </>,
);

export const TangentConstraintIcon = createCadIcon(
  "JewelCadTangentConstraintIcon",
  <>
    <circle cx="9" cy="9" r="6" />
    <path d="M2 15h20" />
    <circle cx="9" cy="15" r="1" fill="currentColor" />
  </>,
);

export const CoincidentConstraintIcon = createCadIcon(
  "JewelCadCoincidentConstraintIcon",
  <>
    <path d="m3 3 9 9 9-9M12 12v9" />
    <circle cx="12" cy="12" r="3" />
  </>,
);

export const SnapIcon = createCadIcon(
  "JewelCadSnapIcon",
  <>
    <path d="M4 3v11a8 8 0 0 0 16 0V3h-5v11a3 3 0 0 1-6 0V3Z" />
    <path d="M4 8h5M15 8h5" />
  </>,
);

/* =========================================================
 * Custom measurement icons
 * ======================================================= */

export const DimensionIcon = createCadIcon(
  "JewelCadDimensionIcon",
  <>
    <path d="M3 4v16M21 4v16M3 12h18" />
    <path d="m7 8-4 4 4 4m10-8 4 4-4 4" />
  </>,
);

export const RadiusIcon = createCadIcon(
  "JewelCadRadiusIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m12 12 6-6m-5 0h5v5" />
    <circle cx="12" cy="12" r="1" />
  </>,
);

export const DiameterIcon = createCadIcon(
  "JewelCadDiameterIcon",
  <>
    <circle cx="12" cy="12" r="8" />
    <path d="M3 21 21 3" />
    <path d="M3 16v5h5M16 3h5v5" />
  </>,
);

export const AngleIcon = createCadIcon(
  "JewelCadAngleIcon",
  <>
    <path d="M3 20h18M3 20 17 4" />
    <path d="M10 20a7 7 0 0 0-2.5-5.3" />
  </>,
);

export const ThicknessIcon = createCadIcon(
  "JewelCadThicknessIcon",
  <>
    <path d="M3 8h18M3 16h18M12 2v20" />
    <path d="m9 5 3 3 3-3m-6 14 3-3 3 3" />
  </>,
);

/* =========================================================
 * Custom viewport icons
 * ======================================================= */

export const AxesIcon = createCadIcon(
  "JewelCadAxesIcon",
  <>
    <path d="M12 12V2m-3 3 3-3 3 3" />
    <path d="M12 12 3 20m0-4v4h4" />
    <path d="M12 12h10m-3-3 3 3-3 3" />
    <circle cx="12" cy="12" r="1" />
  </>,
);

export const PerspectiveViewIcon = createCadIcon(
  "JewelCadPerspectiveViewIcon",
  <>
    <path d="m4 6 10-3 6 5v12l-10 1-6-5Z" />
    <path d="m4 6 6 5 10-3M10 11v10" />
    <path d="M14 3v10l-10 3" strokeDasharray="2 2" />
  </>,
);

export const OrthographicViewIcon = createCadIcon(
  "JewelCadOrthographicViewIcon",
  <>
    <rect x="4" y="4" width="16" height="16" />
    <path d="M12 4v16M4 12h16" strokeDasharray="2 2" />
  </>,
);

export const FrontViewIcon = createCadIcon(
  "JewelCadFrontViewIcon",
  <>
    <rect
      x="4"
      y="4"
      width="16"
      height="16"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path d="M9 17V7h7M9 12h5" />
  </>,
);

export const BackViewIcon = createCadIcon(
  "JewelCadBackViewIcon",
  <>
    <rect x="4" y="4" width="16" height="16" />
    <path d="M9 7v10h4a2.5 2.5 0 0 0 0-5H9" />
    <path d="M9 7h4a2.5 2.5 0 0 1 0 5" />
  </>,
);

export const TopViewIcon = createCadIcon(
  "JewelCadTopViewIcon",
  <>
    <rect x="4" y="4" width="16" height="16" />
    <path d="M7 8h10M12 8v9" />
  </>,
);

export const BottomViewIcon = createCadIcon(
  "JewelCadBottomViewIcon",
  <>
    <rect x="4" y="4" width="16" height="16" />
    <path d="M7 16h10M12 7v9" />
  </>,
);

export const LeftViewIcon = createCadIcon(
  "JewelCadLeftViewIcon",
  <>
    <rect x="4" y="4" width="16" height="16" />
    <path d="M9 7v10h7" />
  </>,
);

export const RightViewIcon = createCadIcon(
  "JewelCadRightViewIcon",
  <>
    <rect x="4" y="4" width="16" height="16" />
    <path d="M9 17V7h4a3 3 0 0 1 0 6H9m4 0 4 4" />
  </>,
);

export const IsometricViewIcon = createCadIcon(
  "JewelCadIsometricViewIcon",
  <>
    <path d="m12 2 9 5v10l-9 5-9-5V7Z" />
    <path d="m3 7 9 5 9-5M12 12v10" />
  </>,
);

export const WireframeIcon = createCadIcon(
  "JewelCadWireframeIcon",
  <>
    <path d="m12 2 9 5v10l-9 5-9-5V7Z" />
    <path d="m3 7 9 5 9-5M12 12v10" />
    <path d="M12 2v10M3 17l9-5 9 5" />
  </>,
);

export const SolidViewIcon = createCadIcon(
  "JewelCadSolidViewIcon",
  <>
    <path d="m12 2 9 5-9 5-9-5Z" fill="currentColor" fillOpacity="0.15" />
    <path d="m3 7 9 5v10l-9-5Z" fill="currentColor" fillOpacity="0.4" />
    <path d="m12 12 9-5v10l-9 5Z" fill="currentColor" fillOpacity="0.65" />
  </>,
);

export const SectionViewIcon = createCadIcon(
  "JewelCadSectionViewIcon",
  <>
    <rect x="3" y="3" width="18" height="18" />
    <path d="M12 2v20" strokeDasharray="2 2" />
    <path d="m3 8 5-5M3 14l9-9M3 20l9-9M8 21l4-4" />
  </>,
);

/* =========================================================
 * Registry entry factory
 * ======================================================= */

function createIconEntry(component, category, label, options = {}) {
  return Object.freeze({
    component,
    category,
    label,
    custom: options.custom === true,
    defaultTone: options.defaultTone ?? "inherit",
    keywords: Object.freeze([...(options.keywords ?? [])]),
  });
}

const entry = createIconEntry;

const customEntry = (component, category, label, options = {}) =>
  createIconEntry(component, category, label, {
    ...options,
    custom: true,
  });

/* =========================================================
 * Navigation registry
 * ======================================================= */

const navigationIcons = {
  dashboard: entry(DashboardOutlined, "navigation", "Dashboard"),

  home: entry(HomeOutlined, "navigation", "Home"),

  menu: entry(MenuOutlined, "navigation", "Menu"),

  menuOpen: entry(MenuOpenOutlined, "navigation", "Open navigation"),

  back: entry(ArrowBackOutlined, "navigation", "Go back"),

  forward: entry(ArrowForwardOutlined, "navigation", "Go forward"),

  chevronLeft: entry(ChevronLeftOutlined, "navigation", "Previous"),

  chevronRight: entry(ChevronRightOutlined, "navigation", "Next"),

  expand: entry(ExpandMoreOutlined, "navigation", "Expand"),

  collapse: entry(ExpandLessOutlined, "navigation", "Collapse"),

  externalLink: entry(OpenInNewOutlined, "navigation", "Open external link"),

  moreHorizontal: entry(MoreHorizOutlined, "navigation", "More options"),

  moreVertical: entry(MoreVertOutlined, "navigation", "More options"),
};

/* =========================================================
 * Project registry
 * ======================================================= */

const projectIcons = {
  projects: entry(FolderOutlined, "project", "Projects"),

  openProject: entry(FolderOpenOutlined, "project", "Open project"),

  newProject: entry(CreateNewFolderOutlined, "project", "New project"),

  document: entry(DescriptionOutlined, "project", "Document"),

  file: entry(InsertDriveFileOutlined, "project", "File"),

  versionHistory: entry(HistoryOutlined, "project", "Version history"),

  archive: entry(ArchiveOutlined, "project", "Archive"),

  restore: entry(UnarchiveOutlined, "project", "Restore"),

  favorite: entry(StarBorderOutlined, "project", "Add to favorites"),

  favorited: entry(StarOutlined, "project", "Remove from favorites", {
    defaultTone: "gold",
  }),

  recent: entry(AccessTimeOutlined, "project", "Recent projects"),

  templates: entry(CollectionsOutlined, "project", "Templates"),

  library: entry(Inventory2Outlined, "project", "Component library"),
};

/* =========================================================
 * General action registry
 * ======================================================= */

const actionIcons = {
  add: entry(AddOutlined, "action", "Add"),
  remove: entry(RemoveOutlined, "action", "Remove"),
  close: entry(CloseOutlined, "action", "Close"),
  edit: entry(EditOutlined, "action", "Edit"),

  delete: entry(DeleteOutlineOutlined, "action", "Delete"),

  copy: entry(ContentCopyOutlined, "action", "Copy"),
  cut: entry(ContentCutOutlined, "action", "Cut"),
  paste: entry(ContentPasteOutlined, "action", "Paste"),
  save: entry(SaveOutlined, "action", "Save"),
  saveAs: entry(SaveAsOutlined, "action", "Save as"),
  search: entry(SearchOutlined, "action", "Search"),
  filter: entry(FilterListOutlined, "action", "Filter"),
  sort: entry(SortOutlined, "action", "Sort"),
  refresh: entry(RefreshOutlined, "action", "Refresh"),
  undo: entry(UndoOutlined, "action", "Undo"),
  redo: entry(RedoOutlined, "action", "Redo"),
  confirm: entry(CheckOutlined, "action", "Confirm"),
  clear: entry(ClearAllOutlined, "action", "Clear"),
  reset: entry(RestartAltOutlined, "action", "Reset"),
  download: entry(DownloadOutlined, "action", "Download"),
  upload: entry(UploadOutlined, "action", "Upload"),
  print: entry(PrintOutlined, "action", "Print"),
  share: entry(ShareOutlined, "action", "Share"),
  link: entry(LinkOutlined, "action", "Link"),
};

/* =========================================================
 * Transformation registry
 * ======================================================= */

const transformationIcons = {
  select: entry(NearMeOutlined, "transformation", "Select"),

  pan: entry(PanToolOutlined, "transformation", "Pan"),

  move: entry(OpenWithOutlined, "transformation", "Move"),

  rotate: entry(RotateRightOutlined, "transformation", "Rotate"),

  rotateLeft: entry(RotateLeftOutlined, "transformation", "Rotate left"),

  scale: entry(AspectRatioOutlined, "transformation", "Scale"),

  mirror: entry(FlipOutlined, "transformation", "Mirror"),

  duplicate: entry(ContentCopyOutlined, "transformation", "Duplicate"),

  transform: entry(ControlCameraOutlined, "transformation", "Transform"),

  center: entry(CenterFocusStrongOutlined, "transformation", "Center object"),

  selectAll: entry(SelectAllOutlined, "transformation", "Select all"),

  deselect: entry(CropFreeOutlined, "transformation", "Deselect"),
};

/* =========================================================
 * Sketch registry
 * ======================================================= */

const sketchIcons = {
  point: customEntry(PointIcon, "sketch", "Point"),

  line: entry(HorizontalRuleOutlined, "sketch", "Line"),

  polyline: entry(PolylineOutlined, "sketch", "Polyline"),

  circle: entry(CircleOutlined, "sketch", "Circle"),

  arc: customEntry(ArcIcon, "sketch", "Arc"),

  ellipse: customEntry(EllipseIcon, "sketch", "Ellipse"),

  rectangle: entry(RectangleOutlined, "sketch", "Rectangle"),

  square: entry(SquareOutlined, "sketch", "Square"),

  triangle: entry(ChangeHistoryOutlined, "sketch", "Triangle"),

  pentagon: entry(PentagonOutlined, "sketch", "Pentagon"),

  hexagon: entry(HexagonOutlined, "sketch", "Hexagon"),

  spline: customEntry(SplineIcon, "sketch", "Spline"),

  curve: entry(TimelineOutlined, "sketch", "Curve"),

  freehand: entry(GestureOutlined, "sketch", "Freehand sketch"),

  parallel: customEntry(
    ParallelConstraintIcon,
    "sketch",
    "Parallel constraint",
  ),

  perpendicular: customEntry(
    PerpendicularConstraintIcon,
    "sketch",
    "Perpendicular constraint",
  ),

  tangent: customEntry(TangentConstraintIcon, "sketch", "Tangent constraint"),

  coincident: customEntry(
    CoincidentConstraintIcon,
    "sketch",
    "Coincident constraint",
  ),

  snap: customEntry(SnapIcon, "sketch", "Object snapping"),
};

/* =========================================================
 * Modelling registry
 * ======================================================= */

const modellingIcons = {
  primitive: entry(CategoryOutlined, "modelling", "Geometry primitive"),

  solid: entry(ViewInArOutlined, "modelling", "Solid geometry"),

  extrude: customEntry(ExtrudeIcon, "modelling", "Extrude"),

  revolve: customEntry(RevolveIcon, "modelling", "Revolve"),

  sweep: customEntry(SweepIcon, "modelling", "Sweep"),

  loft: customEntry(LoftIcon, "modelling", "Loft"),

  union: customEntry(BooleanUnionIcon, "modelling", "Boolean union", {
    keywords: ["combine", "merge", "boolean"],
  }),

  subtract: customEntry(BooleanSubtractIcon, "modelling", "Boolean subtract", {
    keywords: ["difference", "cut", "boolean"],
  }),

  intersect: customEntry(
    BooleanIntersectIcon,
    "modelling",
    "Boolean intersection",
    { keywords: ["common", "boolean"] },
  ),

  fillet: customEntry(FilletIcon, "modelling", "Fillet"),

  chamfer: customEntry(ChamferIcon, "modelling", "Chamfer"),

  offset: customEntry(OffsetIcon, "modelling", "Offset"),

  shell: customEntry(ShellIcon, "modelling", "Shell"),

  linearArray: customEntry(LinearArrayIcon, "modelling", "Linear array"),

  circularArray: customEntry(CircularArrayIcon, "modelling", "Circular array"),

  engraving: customEntry(EngravingIcon, "modelling", "Engraving"),

  parametric: entry(FunctionsOutlined, "modelling", "Parametric features"),

  measurement: entry(StraightenOutlined, "modelling", "Measurement"),

  dimension: customEntry(DimensionIcon, "modelling", "Dimension"),

  radius: customEntry(RadiusIcon, "modelling", "Radius"),

  diameter: customEntry(DiameterIcon, "modelling", "Diameter"),

  angle: customEntry(AngleIcon, "modelling", "Angle"),

  thickness: customEntry(ThicknessIcon, "modelling", "Thickness"),

  constraints: entry(ArchitectureOutlined, "modelling", "Constraints"),
};

/* =========================================================
 * Viewport registry
 * ======================================================= */

const viewportIcons = {
  zoomIn: entry(ZoomInOutlined, "viewport", "Zoom in"),

  zoomOut: entry(ZoomOutOutlined, "viewport", "Zoom out"),

  zoomFit: entry(CenterFocusStrongOutlined, "viewport", "Zoom to fit"),

  orbit: entry(ThreeDRotationOutlined, "viewport", "Orbit camera"),

  fullscreen: entry(FullscreenOutlined, "viewport", "Fullscreen"),

  exitFullscreen: entry(FullscreenExitOutlined, "viewport", "Exit fullscreen"),

  grid: entry(GridOnOutlined, "viewport", "Show grid"),

  gridOff: entry(GridOffOutlined, "viewport", "Hide grid"),

  axes: customEntry(AxesIcon, "viewport", "Coordinate axes"),

  perspective: customEntry(PerspectiveViewIcon, "viewport", "Perspective view"),

  orthographic: customEntry(
    OrthographicViewIcon,
    "viewport",
    "Orthographic view",
  ),

  frontView: customEntry(FrontViewIcon, "viewport", "Front view"),

  backView: customEntry(BackViewIcon, "viewport", "Back view"),

  topView: customEntry(TopViewIcon, "viewport", "Top view"),

  bottomView: customEntry(BottomViewIcon, "viewport", "Bottom view"),

  leftView: customEntry(LeftViewIcon, "viewport", "Left view"),

  rightView: customEntry(RightViewIcon, "viewport", "Right view"),

  isometric: customEntry(IsometricViewIcon, "viewport", "Isometric view"),

  wireframe: customEntry(WireframeIcon, "viewport", "Wireframe view"),

  solidView: customEntry(SolidViewIcon, "viewport", "Solid view"),

  sectionView: customEntry(SectionViewIcon, "viewport", "Section view"),

  gridLayout: entry(ViewModuleOutlined, "viewport", "Grid layout"),

  listLayout: entry(ViewListOutlined, "viewport", "List layout"),

  sidebar: entry(ViewSidebarOutlined, "viewport", "Sidebar"),

  multiViewport: entry(ViewQuiltOutlined, "viewport", "Multiple viewports"),

  layers: entry(LayersOutlined, "viewport", "Layers"),

  clearLayers: entry(LayersClearOutlined, "viewport", "Clear layers"),

  visible: entry(VisibilityOutlined, "viewport", "Show object"),

  hidden: entry(VisibilityOffOutlined, "viewport", "Hide object"),

  lock: entry(LockOutlined, "viewport", "Lock object"),

  unlock: entry(LockOpenOutlined, "viewport", "Unlock object"),

  camera: entry(CameraAltOutlined, "viewport", "Camera"),

  lighting: entry(LightModeOutlined, "viewport", "Lighting"),

  material: entry(PaletteOutlined, "viewport", "Material"),

  texture: entry(TextureOutlined, "viewport", "Texture"),

  render: entry(ImageOutlined, "viewport", "Render image"),

  renderEffects: entry(BlurOnOutlined, "viewport", "Rendering effects"),
};

/* =========================================================
 * Jewellery registry
 * ======================================================= */

const jewelleryIcons = {
  jewellery: entry(DiamondOutlined, "jewellery", "Jewellery"),

  ring: customEntry(RingIcon, "jewellery", "Ring"),

  earring: customEntry(EarringIcon, "jewellery", "Earring"),

  pendant: customEntry(PendantIcon, "jewellery", "Pendant"),

  necklace: customEntry(NecklaceIcon, "jewellery", "Necklace"),

  bracelet: customEntry(BraceletIcon, "jewellery", "Bracelet"),

  bangle: customEntry(BangleIcon, "jewellery", "Bangle"),

  watch: entry(WatchOutlined, "jewellery", "Watch"),

  gemstone: entry(DiamondOutlined, "jewellery", "Gemstone", {
    defaultTone: "gemstone",
  }),

  roundGemstone: customEntry(RoundGemstoneIcon, "jewellery", "Round gemstone"),

  ovalGemstone: customEntry(OvalGemstoneIcon, "jewellery", "Oval gemstone"),

  princessGemstone: customEntry(
    PrincessGemstoneIcon,
    "jewellery",
    "Princess-cut gemstone",
  ),

  emeraldGemstone: customEntry(
    EmeraldGemstoneIcon,
    "jewellery",
    "Emerald-cut gemstone",
  ),

  pearGemstone: customEntry(PearGemstoneIcon, "jewellery", "Pear-cut gemstone"),

  marquiseGemstone: customEntry(
    MarquiseGemstoneIcon,
    "jewellery",
    "Marquise-cut gemstone",
  ),

  heartGemstone: entry(
    FavoriteBorderOutlined,
    "jewellery",
    "Heart-shaped gemstone",
  ),

  prongSetting: customEntry(ProngSettingIcon, "jewellery", "Prong setting"),

  bezelSetting: customEntry(BezelSettingIcon, "jewellery", "Bezel setting"),

  paveSetting: customEntry(PaveSettingIcon, "jewellery", "Pave setting"),

  channelSetting: customEntry(
    ChannelSettingIcon,
    "jewellery",
    "Channel setting",
  ),

  haloSetting: customEntry(HaloSettingIcon, "jewellery", "Halo setting"),

  metal: customEntry(MetalIngotIcon, "jewellery", "Metal"),

  gold: customEntry(MetalIngotIcon, "jewellery", "Gold", {
    defaultTone: "gold",
  }),

  silver: customEntry(MetalIngotIcon, "jewellery", "Silver", {
    defaultTone: "silver",
  }),

  polish: entry(AutoAwesomeOutlined, "jewellery", "Polished finish"),
};

/* =========================================================
 * Manufacturing registry
 * ======================================================= */

const manufacturingIcons = {
  weight: entry(ScaleOutlined, "manufacturing", "Weight calculator"),

  calculator: entry(CalculateOutlined, "manufacturing", "Calculator"),

  costing: entry(CurrencyRupeeOutlined, "manufacturing", "Cost estimation"),

  manufacturing: entry(
    PrecisionManufacturingOutlined,
    "manufacturing",
    "Manufacturing",
  ),

  production: entry(FactoryOutlined, "manufacturing", "Production"),

  repair: entry(BuildOutlined, "manufacturing", "Repair geometry"),

  validation: entry(FactCheckOutlined, "manufacturing", "Geometry validation"),

  verified: entry(VerifiedOutlined, "manufacturing", "Verified", {
    defaultTone: "success",
  }),

  materialTesting: entry(ScienceOutlined, "manufacturing", "Material testing"),
};

/* =========================================================
 * System registry
 * ======================================================= */

const systemIcons = {
  settings: entry(SettingsOutlined, "system", "Settings"),

  preferences: entry(TuneOutlined, "system", "Preferences"),

  profile: entry(PersonOutlineOutlined, "system", "Profile"),

  users: entry(PeopleOutlineOutlined, "system", "Users"),

  administration: entry(AdminPanelSettingsOutlined, "system", "Administration"),

  security: entry(SecurityOutlined, "system", "Security"),

  login: entry(LoginOutlined, "system", "Sign in"),

  logout: entry(LogoutOutlined, "system", "Sign out"),

  notifications: entry(NotificationsNoneOutlined, "system", "Notifications"),

  help: entry(HelpOutlineOutlined, "system", "Help"),

  about: entry(InfoOutlined, "system", "About"),

  keyboard: entry(KeyboardOutlined, "system", "Keyboard shortcuts"),

  commandConsole: entry(TerminalOutlined, "system", "Command console"),

  developer: entry(CodeOutlined, "system", "Developer tools"),

  kernel: entry(MemoryOutlined, "system", "CAD kernel"),

  performance: entry(SpeedOutlined, "system", "Performance"),

  database: entry(StorageOutlined, "system", "Database"),

  cloud: entry(CloudOutlined, "system", "Cloud"),

  cloudOffline: entry(CloudOffOutlined, "system", "Cloud unavailable"),

  cloudUpload: entry(CloudUploadOutlined, "system", "Upload to cloud"),

  cloudDownload: entry(CloudDownloadOutlined, "system", "Download from cloud"),

  online: entry(WifiOutlined, "system", "Online"),

  offline: entry(WifiOffOutlined, "system", "Offline"),

  diagnostics: entry(BugReportOutlined, "system", "Diagnostics"),

  desktop: entry(MonitorOutlined, "system", "Desktop"),

  mobile: entry(SmartphoneOutlined, "system", "Mobile"),

  lightMode: entry(LightModeOutlined, "system", "Light mode"),

  darkMode: entry(DarkModeOutlined, "system", "Dark mode"),

  systemMode: entry(MonitorOutlined, "system", "System theme"),

  highContrast: entry(ContrastOutlined, "system", "High contrast"),

  accessibility: entry(AccessibilityNewOutlined, "system", "Accessibility"),

  aiAssistant: entry(AutoAwesomeOutlined, "system", "AI assistant"),
};

/* =========================================================
 * Status registry
 * ======================================================= */

const statusIcons = {
  success: entry(CheckCircleOutlineOutlined, "status", "Success", {
    defaultTone: "success",
  }),

  error: entry(ErrorOutlineOutlined, "status", "Error", {
    defaultTone: "error",
  }),

  warning: entry(WarningAmberOutlined, "status", "Warning", {
    defaultTone: "warning",
  }),

  info: entry(InfoOutlined, "status", "Information", { defaultTone: "info" }),

  cancelled: entry(CancelOutlined, "status", "Cancelled"),

  pending: entry(PendingOutlined, "status", "Pending", {
    defaultTone: "warning",
  }),

  loading: entry(HourglassEmptyOutlined, "status", "Loading"),

  unavailable: entry(BlockOutlined, "status", "Unavailable", {
    defaultTone: "muted",
  }),

  syncing: entry(SyncOutlined, "status", "Synchronizing", {
    defaultTone: "info",
  }),

  syncFailed: entry(SyncProblemOutlined, "status", "Synchronization failed", {
    defaultTone: "error",
  }),

  problem: entry(ReportProblemOutlined, "status", "Problem detected", {
    defaultTone: "warning",
  }),

  unknown: entry(HelpCenterOutlined, "status", "Unknown status"),
};

/* =========================================================
 * Complete immutable registry
 *
 * React component references are intentionally not
 * recursively frozen.
 * ======================================================= */

export const ICON_REGISTRY = Object.freeze({
  ...navigationIcons,
  ...projectIcons,
  ...actionIcons,
  ...transformationIcons,
  ...sketchIcons,
  ...modellingIcons,
  ...viewportIcons,
  ...jewelleryIcons,
  ...manufacturingIcons,
  ...systemIcons,
  ...statusIcons,
});

export const ICON_NAMES = Object.freeze(Object.keys(ICON_REGISTRY));

export const ICON_COUNT = ICON_NAMES.length;

/* =========================================================
 * Icon aliases
 * ======================================================= */

export const ICON_ALIASES = deepFreeze({
  project: "projects",
  folder: "projects",
  createProject: "newProject",
  openFolder: "openProject",
  history: "versionHistory",
  removeObject: "delete",
  cursor: "select",
  translate: "move",
  rotation: "rotate",
  resize: "scale",
  booleanUnion: "union",
  booleanSubtract: "subtract",
  booleanDifference: "subtract",
  booleanIntersect: "intersect",
  intersection: "intersect",
  combine: "union",
  filletEdge: "fillet",
  chamferEdge: "chamfer",
  arrayLinear: "linearArray",
  arrayCircular: "circularArray",
  objectSnap: "snap",
  ruler: "measurement",
  measure: "measurement",
  fitView: "zoomFit",
  iso: "isometric",
  front: "frontView",
  backCamera: "backView",
  top: "topView",
  bottom: "bottomView",
  left: "leftView",
  right: "rightView",
  show: "visible",
  hide: "hidden",
  objectTree: "layers",
  properties: "preferences",
  rings: "ring",
  earrings: "earring",
  pendants: "pendant",
  necklaces: "necklace",
  bracelets: "bracelet",
  bangles: "bangle",
  gemstones: "gemstone",
  diamond: "gemstone",
  prong: "prongSetting",
  bezel: "bezelSetting",
  pave: "paveSetting",
  channel: "channelSetting",
  halo: "haloSetting",
  materials: "material",
  weightCalculator: "weight",
  costCalculator: "costing",
  geometryValidation: "validation",
  import: "upload",
  export: "download",
  console: "commandConsole",
  terminal: "commandConsole",
  user: "profile",
  admin: "administration",
  approved: "success",
  rejected: "error",
  failed: "error",
  completed: "success",
  running: "syncing",
});

/* =========================================================
 * Safe icon lookup
 * ======================================================= */

export function normalizeIconName(name) {
  if (typeof name !== "string") {
    return DEFAULT_ICON_NAME;
  }

  const normalized = name.trim();

  if (Object.hasOwn(ICON_REGISTRY, normalized)) {
    return normalized;
  }

  if (Object.hasOwn(ICON_ALIASES, normalized)) {
    return ICON_ALIASES[normalized];
  }

  return DEFAULT_ICON_NAME;
}

export function hasIcon(name) {
  if (typeof name !== "string") {
    return false;
  }

  const normalized = name.trim();

  return (
    Object.hasOwn(ICON_REGISTRY, normalized) ||
    Object.hasOwn(ICON_ALIASES, normalized)
  );
}

export function getIconEntry(name) {
  return ICON_REGISTRY[normalizeIconName(name)];
}

export function getIconComponent(name) {
  return getIconEntry(name).component;
}

export function getIconLabel(name) {
  return getIconEntry(name).label;
}

export function getIconCategory(name) {
  return getIconEntry(name).category;
}

export function getIconMetadata(name) {
  const normalized = normalizeIconName(name);
  const definition = ICON_REGISTRY[normalized];

  return Object.freeze({
    name: normalized,
    label: definition.label,
    category: definition.category,
    custom: definition.custom,
    defaultTone: definition.defaultTone,
    keywords: definition.keywords,
  });
}

/* =========================================================
 * Category and search helpers
 * ======================================================= */

export function getIconsByCategory(category) {
  return Object.freeze(
    ICON_NAMES.filter((name) => ICON_REGISTRY[name].category === category).map(
      getIconMetadata,
    ),
  );
}

export function getCustomIcons() {
  return Object.freeze(
    ICON_NAMES.filter((name) => ICON_REGISTRY[name].custom).map(
      getIconMetadata,
    ),
  );
}

export function searchIcons(query = "", options = {}) {
  const searchTerms =
    typeof query === "string" ? query.toLowerCase().trim().split(/\s+/) : [];

  const category = options.category;

  const limit =
    Number.isInteger(options.limit) && options.limit >= 0
      ? options.limit
      : ICON_COUNT;

  const matches = ICON_NAMES.filter((name) => {
    const definition = ICON_REGISTRY[name];

    if (category && definition.category !== category) {
      return false;
    }

    const aliases = Object.entries(ICON_ALIASES)
      .filter(([, target]) => target === name)
      .map(([alias]) => alias);

    const searchable = [
      name,
      definition.label,
      definition.category,
      ...definition.keywords,
      ...aliases,
    ]
      .join(" ")
      .toLowerCase();

    return searchTerms.every((term) => searchable.includes(term));
  });

  return Object.freeze(matches.slice(0, limit).map(getIconMetadata));
}

/* =========================================================
 * Size resolution
 * ======================================================= */

export function resolveIconSize(size = DEFAULT_ICON_SIZE, context) {
  if (typeof size === "number" && Number.isFinite(size)) {
    return Math.min(96, Math.max(10, size));
  }

  if (Object.hasOwn(ICON_SIZES, size)) {
    return ICON_SIZES[size];
  }

  if (
    typeof context === "string" &&
    Object.hasOwn(ICON_CONTEXT_SIZES, context)
  ) {
    return ICON_CONTEXT_SIZES[context];
  }

  return ICON_SIZES[DEFAULT_ICON_SIZE];
}

export function resolveIconButtonSize(size = "medium") {
  return Object.hasOwn(ICON_BUTTON_SIZES, size)
    ? ICON_BUTTON_SIZES[size]
    : ICON_BUTTON_SIZES.medium;
}

/* =========================================================
 * Theme integration
 * ======================================================= */

function resolveThemeMode(theme) {
  return theme?.palette?.mode === "light" ? "light" : "dark";
}

function resolveAccessibility(theme) {
  const metadata = theme?.jewelcad?.metadata ?? {};

  return {
    highContrast: metadata.highContrast === true,
    reducedMotion: metadata.reducedMotion === true,
  };
}

export function resolveIconThemeConfiguration(theme) {
  const mode = resolveThemeMode(theme);

  const accessibility = resolveAccessibility(theme);

  const options = {
    mode,
    systemMode: mode,
    ...accessibility,
  };

  return {
    mode,
    accessibility,

    designTokens: getDesignTokens(options),

    typography: getTypographyConfiguration(options),

    shadows: getShadowConfiguration(options),
  };
}

/* =========================================================
 * Semantic color resolution
 * ======================================================= */

export function resolveIconTone(tone, theme, designTokens) {
  const palette = theme.palette;

  const mode = resolveThemeMode(theme);

  const fallback = ICON_TONE_FALLBACKS[mode];

  const colors = designTokens?.colors ?? {};

  const interaction = colors.interaction ?? {};

  const workspace = colors.workspace ?? {};

  const jewellery = colors.jewellery ?? {};

  const tones = {
    inherit: "inherit",

    primary: palette.text.primary,

    secondary: palette.text.secondary,

    accent: palette.primary.main,

    muted: palette.text.secondary,

    disabled: palette.action.disabled,

    success: palette.success.main,

    error: palette.error.main,

    warning: palette.warning.main,

    info: palette.info.main,

    selected: interaction.selectedBorder ?? palette.primary.main,

    inverse: palette.primary.contrastText,

    gold: jewellery.gold ?? fallback.gold,

    silver: jewellery.silver ?? fallback.silver,

    gemstone: jewellery.gemstone ?? fallback.gemstone,

    axisX: workspace.axes?.x ?? fallback.axisX,

    axisY: workspace.axes?.y ?? fallback.axisY,

    axisZ: workspace.axes?.z ?? fallback.axisZ,
  };

  const color = Object.hasOwn(tones, tone) ? tones[tone] : tones.inherit;

  return typeof color === "string" ? color : "inherit";
}

/* =========================================================
 * MUI sx composition
 * ======================================================= */

function mergeSx(...styles) {
  return styles
    .flat()
    .filter(
      (style) => style !== undefined && style !== null && style !== false,
    );
}

/* =========================================================
 * Centralized icon component
 *
 * Existing Material UI component overrides are inherited
 * through the application's active ThemeProvider.
 *
 * Decorative icons are hidden from assistive technology.
 * Standalone meaningful icons require an accessible label.
 * ======================================================= */

export const AppIcon = memo(
  forwardRef(function AppIcon(
    {
      name = DEFAULT_ICON_NAME,
      size,
      context,
      tone,
      label,
      decorative = true,
      disabled = false,
      selected = false,
      rotation = 0,
      sx,
      ...props
    },
    ref,
  ) {
    const theme = useTheme();

    const definition = getIconEntry(name);

    const Component = definition.component;

    const configuration = resolveIconThemeConfiguration(theme);

    const resolvedSize = resolveIconSize(size, context);

    const resolvedTone = disabled
      ? ICON_TONES.DISABLED
      : selected
        ? ICON_TONES.SELECTED
        : (tone ?? definition.defaultTone);

    const color = resolveIconTone(
      resolvedTone,
      theme,
      configuration.designTokens,
    );

    const accessibleLabel =
      typeof label === "string" && label.trim()
        ? label.trim()
        : definition.label;

    const angle =
      typeof rotation === "number" && Number.isFinite(rotation)
        ? rotation % 360
        : 0;

    return (
      <Component
        {...props}
        ref={ref}
        fontSize="inherit"
        focusable="false"
        role={decorative ? undefined : "img"}
        aria-hidden={decorative ? true : undefined}
        aria-label={decorative ? undefined : accessibleLabel}
        titleAccess={decorative ? undefined : accessibleLabel}
        sx={mergeSx(
          {
            fontSize: `${resolvedSize}px`,
            width: `${resolvedSize}px`,
            height: `${resolvedSize}px`,
            color,
            flexShrink: 0,
            verticalAlign: "middle",
            transform: angle ? `rotate(${angle}deg)` : undefined,

            transition: configuration.accessibility.reducedMotion
              ? "none"
              : theme.transitions.create(["color", "transform"], {
                  duration: theme.transitions.duration.shortest,
                }),

            "@media (prefers-reduced-motion: reduce)": {
              transition: "none",
              animation: "none",
            },

            "@media (forced-colors: active)": {
              color: disabled ? "GrayText" : "currentColor",
            },
          },
          sx,
        )}
      />
    );
  }),
);

AppIcon.displayName = "JewelCadAppIcon";

/* =========================================================
 * Accessible icon-only button
 * ======================================================= */

export const AppIconButton = memo(
  forwardRef(function AppIconButton(
    {
      name = DEFAULT_ICON_NAME,
      label,
      tooltip,
      size = "medium",
      iconSize,
      tone,
      selected = false,
      toggle = false,
      disabled = false,
      enableTooltip = true,
      tooltipPlacement = "bottom",
      onClick,
      sx,
      iconSx,
      ...props
    },
    ref,
  ) {
    const theme = useTheme();

    const configuration = resolveIconThemeConfiguration(theme);

    const accessibleLabel =
      typeof label === "string" && label.trim()
        ? label.trim()
        : getIconLabel(name);

    const buttonSize = resolveIconButtonSize(size);

    const focusColor = resolveIconTone(
      ICON_TONES.ACCENT,
      theme,
      configuration.designTokens,
    );

    const button = (
      <IconButton
        {...props}
        ref={ref}
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-label={accessibleLabel}
        aria-pressed={toggle ? selected : undefined}
        data-icon-name={normalizeIconName(name)}
        sx={mergeSx(
          {
            width: buttonSize,
            height: buttonSize,
            minWidth: buttonSize,
            minHeight: buttonSize,
            flexShrink: 0,
            borderRadius: 1.5,

            color: selected
              ? theme.palette.primary.main
              : theme.palette.text.secondary,

            backgroundColor: selected
              ? theme.palette.action.selected
              : "transparent",

            boxShadow: selected
              ? configuration.shadows.interaction.selectionInset
              : "none",

            "&:hover": {
              backgroundColor: theme.palette.action.hover,

              color: theme.palette.text.primary,
            },

            "&:focus-visible, &.Mui-focusVisible": {
              outline: `${
                configuration.accessibility.highContrast ? 3 : 2
              }px solid ${focusColor}`,

              outlineOffset: 2,

              boxShadow: configuration.shadows.interaction.focus,
            },

            "&.Mui-disabled": {
              color: theme.palette.action.disabled,
              boxShadow: "none",
            },

            "@media (pointer: coarse)": {
              minWidth: ICON_BUTTON_SIZES.touch,
              minHeight: ICON_BUTTON_SIZES.touch,
            },

            "@media (prefers-reduced-motion: reduce)": {
              transition: "none",
            },

            "@media (forced-colors: active)": {
              boxShadow: "none",

              border: selected
                ? "2px solid Highlight"
                : "1px solid transparent",

              "&:focus-visible, &.Mui-focusVisible": {
                outline: "2px solid Highlight",
                boxShadow: "none",
              },
            },
          },
          sx,
        )}
      >
        <AppIcon
          name={name}
          size={iconSize}
          context="iconButton"
          tone={tone}
          selected={selected}
          disabled={disabled}
          decorative
          sx={iconSx}
        />
      </IconButton>
    );

    if (!enableTooltip) {
      return button;
    }

    const tooltipTitle = tooltip ?? accessibleLabel;

    return (
      <Tooltip
        title={tooltipTitle}
        placement={tooltipPlacement}
        enterDelay={400}
        enterNextDelay={100}
        arrow
        describeChild
        disableTouchListener={disabled}
      >
        {disabled ? (
          <Box
            component="span"
            sx={{
              display: "inline-flex",
              cursor: "not-allowed",
            }}
          >
            {button}
          </Box>
        ) : (
          button
        )}
      </Tooltip>
    );
  }),
);

AppIconButton.displayName = "JewelCadAppIconButton";

/* =========================================================
 * CAD toolbar icon
 * ======================================================= */

export const CadToolIcon = memo(
  forwardRef(function CadToolIcon(
    { name, compact = false, active = false, disabled = false, ...props },
    ref,
  ) {
    return (
      <AppIcon
        {...props}
        ref={ref}
        name={name}
        context={compact ? "workspaceCompact" : "workspaceToolbar"}
        selected={active}
        disabled={disabled}
      />
    );
  }),
);

CadToolIcon.displayName = "JewelCadToolIcon";

/* =========================================================
 * CAD toolbar icon button
 *
 * No command dispatch or geometry mutation occurs here.
 * Existing workspace handlers own all tool behavior.
 * ======================================================= */

export const CadToolIconButton = memo(
  forwardRef(function CadToolIconButton(
    {
      name,
      active = false,
      compact = false,
      shortcut,
      label,
      disabled = false,
      onClick,
      ...props
    },
    ref,
  ) {
    const accessibleLabel = label ?? getIconLabel(name);

    const tooltip =
      typeof shortcut === "string" && shortcut.trim()
        ? `${accessibleLabel} (${shortcut})`
        : accessibleLabel;

    return (
      <AppIconButton
        {...props}
        ref={ref}
        name={name}
        label={accessibleLabel}
        tooltip={tooltip}
        size={compact ? "compact" : "medium"}
        iconSize={
          compact
            ? ICON_CONTEXT_SIZES.workspaceCompact
            : ICON_CONTEXT_SIZES.workspaceToolbar
        }
        selected={active}
        toggle
        disabled={disabled}
        onClick={onClick}
        data-cad-tool={normalizeIconName(name)}
      />
    );
  }),
);

CadToolIconButton.displayName = "JewelCadToolIconButton";

/* =========================================================
 * Icon with text
 * ======================================================= */

export const IconLabel = memo(function IconLabel({
  name,
  children,
  size = "sm",
  tone,
  gap = 1,
  sx,
  iconSx,
  textSx,
}) {
  const theme = useTheme();

  const configuration = resolveIconThemeConfiguration(theme);

  const typography =
    configuration.typography?.muiTypography ??
    configuration.typography?.typography ??
    theme.typography;

  const textStyle = typography.body2 ?? theme.typography.body2;

  return (
    <Box
      component="span"
      sx={mergeSx(
        {
          display: "inline-flex",
          alignItems: "center",
          gap,
          minWidth: 0,
        },
        sx,
      )}
    >
      <AppIcon name={name} size={size} tone={tone} decorative sx={iconSx} />

      <Box
        component="span"
        sx={mergeSx(
          {
            ...textStyle,
            minWidth: 0,
            overflowWrap: "anywhere",
          },
          textSx,
        )}
      >
        {children ?? getIconLabel(name)}
      </Box>
    </Box>
  );
});

IconLabel.displayName = "JewelCadIconLabel";

/* =========================================================
 * Status icon mapping
 *
 * These mappings do not determine project status,
 * permissions, validation outcomes or CAD readiness.
 * ======================================================= */

export const STATUS_ICON_MAP = deepFreeze({
  active: "success",
  inactive: "unavailable",
  enabled: "success",
  disabled: "unavailable",

  draft: "edit",
  in_review: "pending",
  approved: "success",
  rejected: "error",
  production_exported: "download",
  archived: "archive",
  superseded: "versionHistory",

  pending: "pending",
  running: "syncing",
  passed: "success",
  warning: "warning",
  failed: "error",
  unavailable: "unavailable",
  cancelled: "cancelled",
  completed: "success",

  idle: "pending",
  initializing: "loading",
  ready: "success",
  recovering: "syncing",
  disconnected: "offline",

  online: "online",
  offline: "offline",

  unknown: "unknown",
});

export function getStatusIconName(status) {
  return Object.hasOwn(STATUS_ICON_MAP, status)
    ? STATUS_ICON_MAP[status]
    : "unknown";
}

export const StatusIcon = memo(function StatusIcon({
  status,
  label,
  size = "sm",
  decorative = false,
  ...props
}) {
  const name = getStatusIconName(status);

  const statusLabel =
    typeof status === "string" && status.trim()
      ? status.replaceAll("_", " ")
      : "Unknown status";

  return (
    <AppIcon
      {...props}
      name={name}
      size={size}
      label={label ?? statusLabel}
      decorative={decorative}
    />
  );
});

StatusIcon.displayName = "JewelCadStatusIcon";

/* =========================================================
 * Jewellery category mapping
 * ======================================================= */

export const JEWELLERY_ICON_MAP = deepFreeze({
  ring: "ring",
  rings: "ring",
  earring: "earring",
  earrings: "earring",
  pendant: "pendant",
  pendants: "pendant",
  necklace: "necklace",
  necklaces: "necklace",
  bracelet: "bracelet",
  bracelets: "bracelet",
  bangle: "bangle",
  bangles: "bangle",
  watch: "watch",
  watches: "watch",
  gemstone: "gemstone",
  gemstones: "gemstone",
});

export function getJewelleryIconName(category) {
  const normalized =
    typeof category === "string" ? category.trim().toLowerCase() : "";

  return Object.hasOwn(JEWELLERY_ICON_MAP, normalized)
    ? JEWELLERY_ICON_MAP[normalized]
    : "jewellery";
}

export const JewelleryIcon = memo(function JewelleryIcon({
  category,
  ...props
}) {
  return <AppIcon {...props} name={getJewelleryIconName(category)} />;
});

JewelleryIcon.displayName = "JewelCadJewelleryIcon";

/* =========================================================
 * Gemstone shape mapping
 * ======================================================= */

export const GEMSTONE_ICON_MAP = deepFreeze({
  round: "roundGemstone",
  brilliant: "roundGemstone",
  oval: "ovalGemstone",
  princess: "princessGemstone",
  emerald: "emeraldGemstone",
  pear: "pearGemstone",
  marquise: "marquiseGemstone",
  heart: "heartGemstone",
});

export function getGemstoneIconName(shape) {
  const normalized =
    typeof shape === "string" ? shape.trim().toLowerCase() : "";

  return Object.hasOwn(GEMSTONE_ICON_MAP, normalized)
    ? GEMSTONE_ICON_MAP[normalized]
    : "gemstone";
}

export const GemstoneIcon = memo(function GemstoneIcon({
  shape,
  tone = "gemstone",
  ...props
}) {
  return <AppIcon {...props} name={getGemstoneIconName(shape)} tone={tone} />;
});

GemstoneIcon.displayName = "JewelCadGemstoneIcon";

/* =========================================================
 * Setting type mapping
 * ======================================================= */

export const SETTING_ICON_MAP = deepFreeze({
  prong: "prongSetting",
  bezel: "bezelSetting",
  pave: "paveSetting",
  channel: "channelSetting",
  halo: "haloSetting",
});

export function getSettingIconName(type) {
  const normalized = typeof type === "string" ? type.trim().toLowerCase() : "";

  return Object.hasOwn(SETTING_ICON_MAP, normalized)
    ? SETTING_ICON_MAP[normalized]
    : "jewellery";
}

export const SettingIcon = memo(function SettingIcon({ type, ...props }) {
  return <AppIcon {...props} name={getSettingIconName(type)} />;
});

SettingIcon.displayName = "JewelCadSettingIcon";

/* =========================================================
 * Camera view mapping
 * ======================================================= */

export const CAMERA_VIEW_ICON_MAP = deepFreeze({
  perspective: "perspective",
  orthographic: "orthographic",
  front: "frontView",
  back: "backView",
  top: "topView",
  bottom: "bottomView",
  left: "leftView",
  right: "rightView",
  iso: "isometric",
  isometric: "isometric",
});

export function getCameraViewIconName(view) {
  return Object.hasOwn(CAMERA_VIEW_ICON_MAP, view)
    ? CAMERA_VIEW_ICON_MAP[view]
    : "isometric";
}

/* =========================================================
 * CAD tool mapping
 * ======================================================= */

export const CAD_TOOL_ICON_MAP = deepFreeze({
  select: "select",
  pan: "pan",
  orbit: "orbit",
  move: "move",
  translate: "move",
  rotate: "rotate",
  scale: "scale",
  mirror: "mirror",
  duplicate: "duplicate",
  delete: "delete",

  point: "point",
  line: "line",
  polyline: "polyline",
  circle: "circle",
  arc: "arc",
  ellipse: "ellipse",
  rectangle: "rectangle",
  spline: "spline",
  curve: "curve",

  extrude: "extrude",
  revolve: "revolve",
  sweep: "sweep",
  loft: "loft",

  union: "union",
  boolean_union: "union",
  subtract: "subtract",
  boolean_subtract: "subtract",
  intersect: "intersect",
  boolean_intersect: "intersect",

  fillet: "fillet",
  chamfer: "chamfer",
  offset: "offset",
  shell: "shell",

  linear_array: "linearArray",
  circular_array: "circularArray",

  measure: "measurement",
  dimension: "dimension",
  radius: "radius",
  diameter: "diameter",
  angle: "angle",
  thickness: "thickness",

  engraving: "engraving",
  snap: "snap",
});

export function getCadToolIconName(tool) {
  return Object.hasOwn(CAD_TOOL_ICON_MAP, tool)
    ? CAD_TOOL_ICON_MAP[tool]
    : DEFAULT_ICON_NAME;
}

/* =========================================================
 * Theme mode icon mapping
 * ======================================================= */

export const THEME_MODE_ICON_MAP = deepFreeze({
  light: "lightMode",
  dark: "darkMode",
  system: "systemMode",
});

export function getThemeModeIconName(mode) {
  return Object.hasOwn(THEME_MODE_ICON_MAP, mode)
    ? THEME_MODE_ICON_MAP[mode]
    : "systemMode";
}

/* =========================================================
 * Icon CSS variables
 * ======================================================= */

export function createIconCssVariables() {
  const variables = {};

  for (const [name, size] of Object.entries(ICON_SIZES)) {
    variables[`--jc-icon-size-${name}`] = `${size}px`;
  }

  for (const [name, size] of Object.entries(ICON_BUTTON_SIZES)) {
    variables[`--jc-icon-button-${name}`] = `${size}px`;
  }

  for (const [name, size] of Object.entries(ICON_CONTEXT_SIZES)) {
    const key = name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

    variables[`--jc-icon-context-${key}`] = `${size}px`;
  }

  return deepFreeze(variables);
}

/* =========================================================
 * Registry validation
 * ======================================================= */

function isValidComponent(component) {
  return (
    typeof component === "function" ||
    (component !== null &&
      typeof component === "object" &&
      typeof component.$$typeof === "symbol")
  );
}

export function validateIconRegistry() {
  const errors = [];
  const warnings = [];

  const categories = Object.values(ICON_CATEGORIES);

  for (const [name, definition] of Object.entries(ICON_REGISTRY)) {
    if (!isValidComponent(definition.component)) {
      errors.push(`Invalid component for icon: ${name}`);
    }

    if (!categories.includes(definition.category)) {
      errors.push(`Invalid category for icon: ${name}`);
    }

    if (typeof definition.label !== "string" || !definition.label.trim()) {
      errors.push(`Missing accessible label: ${name}`);
    }

    if (!Object.isFrozen(definition)) {
      errors.push(`Mutable registry entry: ${name}`);
    }

    if (!Object.values(ICON_TONES).includes(definition.defaultTone)) {
      errors.push(`Invalid semantic tone: ${name}`);
    }
  }

  for (const [alias, target] of Object.entries(ICON_ALIASES)) {
    if (!Object.hasOwn(ICON_REGISTRY, target)) {
      errors.push(`Invalid alias: ${alias} -> ${target}`);
    }

    if (Object.hasOwn(ICON_REGISTRY, alias)) {
      errors.push(`Alias conflicts with registry: ${alias}`);
    }
  }

  const mappings = {
    status: STATUS_ICON_MAP,
    jewellery: JEWELLERY_ICON_MAP,
    gemstone: GEMSTONE_ICON_MAP,
    setting: SETTING_ICON_MAP,
    camera: CAMERA_VIEW_ICON_MAP,
    cadTool: CAD_TOOL_ICON_MAP,
    themeMode: THEME_MODE_ICON_MAP,
  };

  for (const [group, mapping] of Object.entries(mappings)) {
    for (const [key, target] of Object.entries(mapping)) {
      if (!Object.hasOwn(ICON_REGISTRY, target)) {
        errors.push(`Invalid ${group} mapping: ${key} -> ${target}`);
      }
    }
  }

  for (const [name, size] of Object.entries(ICON_SIZES)) {
    if (!Number.isFinite(size) || size < 10 || size > 96) {
      errors.push(`Invalid icon size: ${name}`);
    }
  }

  if (!Object.isFrozen(ICON_REGISTRY)) {
    errors.push("Icon registry must be immutable.");
  }

  if (!Object.hasOwn(ICON_REGISTRY, DEFAULT_ICON_NAME)) {
    errors.push("Default fallback icon is missing.");
  }

  warnings.push(
    "Visual clarity, accessible contrast and browser rendering require runtime verification.",
  );

  return deepFreeze({
    valid: errors.length === 0,
    errors,
    warnings,
    iconCount: ICON_COUNT,
    aliasCount: Object.keys(ICON_ALIASES).length,
    customIconCount: getCustomIcons().length,
    browserRenderingVerified: false,
    accessibilityCertified: false,
    nativeCadVerified: false,
  });
}

/* =========================================================
 * Registry diagnostics
 * ======================================================= */

export function getIconRegistryDiagnostics() {
  const categories = Object.fromEntries(
    Object.values(ICON_CATEGORIES).map((category) => [
      category,
      getIconsByCategory(category).length,
    ]),
  );

  return deepFreeze({
    name: ICON_REGISTRY_NAME,
    version: ICON_REGISTRY_VERSION,
    totalIcons: ICON_COUNT,
    totalAliases: Object.keys(ICON_ALIASES).length,
    customIcons: getCustomIcons().length,
    categoryCount: Object.keys(categories).length,
    categories,
    sizes: ICON_SIZES,
    buttonSizes: ICON_BUTTON_SIZES,
    contextSizes: ICON_CONTEXT_SIZES,
    immutable: Object.isFrozen(ICON_REGISTRY),
    validation: validateIconRegistry(),
    browserRenderingVerified: false,
    accessibilityCertified: false,
    nativeCadVerified: false,
  });
}

/* =========================================================
 * Registry self-checks
 * ======================================================= */

export function runIconRegistrySelfChecks() {
  const checks = [
    {
      name: "Registry validation",
      passed: validateIconRegistry().valid,
    },
    {
      name: "Registry is immutable",
      passed: Object.isFrozen(ICON_REGISTRY),
    },
    {
      name: "Icon names are immutable",
      passed: Object.isFrozen(ICON_NAMES),
    },
    {
      name: "Default icon exists",
      passed: hasIcon(DEFAULT_ICON_NAME),
    },
    {
      name: "Unknown icon uses fallback",
      passed: normalizeIconName("not-an-icon") === DEFAULT_ICON_NAME,
    },
    {
      name: "Invalid input uses fallback",
      passed: normalizeIconName(null) === DEFAULT_ICON_NAME,
    },
    {
      name: "Unsafe prototype key is rejected",
      passed: !hasIcon("__proto__"),
    },
    {
      name: "Unsafe constructor key is rejected",
      passed: !hasIcon("constructor"),
    },
    {
      name: "Boolean union alias resolves",
      passed: normalizeIconName("booleanUnion") === "union",
    },
    {
      name: "Ring icon is registered",
      passed: hasIcon("ring"),
    },
    {
      name: "Ring icon is custom",
      passed: getIconEntry("ring").custom,
    },
    {
      name: "Jewellery category contains icons",
      passed: getIconsByCategory("jewellery").length > 0,
    },
    {
      name: "CAD modelling category contains icons",
      passed: getIconsByCategory("modelling").length > 0,
    },
    {
      name: "Custom icon registry is populated",
      passed: getCustomIcons().length > 0,
    },
    {
      name: "Icon search resolves ring",
      passed: searchIcons("ring").some((icon) => icon.name === "ring"),
    },
    {
      name: "Icon search supports aliases",
      passed: searchIcons("boolean difference").some(
        (icon) => icon.name === "subtract",
      ),
    },
    {
      name: "Search limit is respected",
      passed: searchIcons("", { limit: 3 }).length === 3,
    },
    {
      name: "Zero search limit is respected",
      passed: searchIcons("", { limit: 0 }).length === 0,
    },
    {
      name: "Named icon size resolves",
      passed: resolveIconSize("md") === 20,
    },
    {
      name: "Context icon size resolves",
      passed: resolveIconSize(null, "workspaceCompact") === 16,
    },
    {
      name: "Oversized icon is constrained",
      passed: resolveIconSize(1000) === 96,
    },
    {
      name: "Undersized icon is constrained",
      passed: resolveIconSize(-100) === 10,
    },
    {
      name: "Touch button size is available",
      passed: resolveIconButtonSize("touch") === 48,
    },
    {
      name: "Approved status resolves",
      passed: getStatusIconName("approved") === "success",
    },
    {
      name: "Unknown status resolves safely",
      passed: getStatusIconName("invalid") === "unknown",
    },
    {
      name: "Jewellery mapping is case insensitive",
      passed: getJewelleryIconName("RINGS") === "ring",
    },
    {
      name: "Gemstone mapping resolves",
      passed: getGemstoneIconName("princess") === "princessGemstone",
    },
    {
      name: "Setting mapping resolves",
      passed: getSettingIconName("prong") === "prongSetting",
    },
    {
      name: "Camera mapping resolves",
      passed: getCameraViewIconName("top") === "topView",
    },
    {
      name: "CAD tool mapping resolves",
      passed: getCadToolIconName("boolean_subtract") === "subtract",
    },
    {
      name: "Theme mode mapping resolves",
      passed: getThemeModeIconName("dark") === "darkMode",
    },
    {
      name: "CSS variables contain icon size",
      passed: createIconCssVariables()["--jc-icon-size-md"] === "20px",
    },
    {
      name: "CSS variables contain touch size",
      passed: createIconCssVariables()["--jc-icon-button-touch"] === "48px",
    },
  ];

  const passedCount = checks.filter((check) => check.passed).length;

  return deepFreeze({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks,
    browserRenderingVerified: false,
    accessibilityCertified: false,
  });
}

/* =========================================================
 * Public icon registry service
 * ======================================================= */

export const iconRegistryService = Object.freeze({
  name: ICON_REGISTRY_NAME,
  version: ICON_REGISTRY_VERSION,

  registry: ICON_REGISTRY,
  names: ICON_NAMES,
  count: ICON_COUNT,
  categories: ICON_CATEGORIES,
  aliases: ICON_ALIASES,

  sizes: ICON_SIZES,
  contextSizes: ICON_CONTEXT_SIZES,
  buttonSizes: ICON_BUTTON_SIZES,
  tones: ICON_TONES,

  normalize: normalizeIconName,
  has: hasIcon,
  get: getIconEntry,
  getComponent: getIconComponent,
  getLabel: getIconLabel,
  getCategory: getIconCategory,
  getMetadata: getIconMetadata,

  getByCategory: getIconsByCategory,
  getCustomIcons,
  search: searchIcons,

  resolveSize: resolveIconSize,
  resolveButtonSize: resolveIconButtonSize,
  resolveTone: resolveIconTone,
  resolveTheme: resolveIconThemeConfiguration,

  getStatusIconName,
  getJewelleryIconName,
  getGemstoneIconName,
  getSettingIconName,
  getCameraViewIconName,
  getCadToolIconName,
  getThemeModeIconName,

  createCssVariables: createIconCssVariables,

  validate: validateIconRegistry,
  diagnostics: getIconRegistryDiagnostics,
  runSelfChecks: runIconRegistrySelfChecks,

  components: Object.freeze({
    AppIcon,
    AppIconButton,
    CadToolIcon,
    CadToolIconButton,
    IconLabel,
    StatusIcon,
    JewelleryIcon,
    GemstoneIcon,
    SettingIcon,
  }),
});

export const Icon = AppIcon;

export const JewelCadIcon = AppIcon;

export const JewelCadIconButton = AppIconButton;

export const WorkspaceIcon = CadToolIcon;

export const WorkspaceIconButton = CadToolIconButton;

export default AppIcon;
