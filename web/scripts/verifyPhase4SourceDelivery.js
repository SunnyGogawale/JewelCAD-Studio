import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PHASE4_DEVELOPMENT_STEPS,
} from '../src/features/cad/utils/workspaceAcceptance.js';

const WEB_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);

const SOURCE_PATHS = Object.freeze({
  '4.1.1': 'src/features/cad/config/workspaceConfig.js',
  '4.1.2': 'src/features/cad/constants/workspaceConstants.js',
  '4.1.3': 'src/features/cad/utils/workspaceUtils.js',
  '4.1.4': 'src/features/cad/store/workspaceStore.js',
  '4.1.5': 'src/features/cad/hooks/useWorkspace.js',
  '4.1.6': 'src/features/cad/hooks/useWorkspaceShortcuts.js',
  '4.1.7': 'src/features/cad/theme/workspaceTokens.js',
  '4.1.8': 'src/features/cad/providers/WorkspaceProvider.jsx',
  '4.1.9': 'src/features/cad/components/WorkspaceErrorBoundary.jsx',
  '4.2.1': 'src/features/cad/components/WorkspaceLayout.jsx',
  '4.2.2': 'src/features/cad/components/WorkspaceHeader.jsx',
  '4.2.3': 'src/features/cad/components/WorkspaceToolbar.jsx',
  '4.2.4': 'src/features/cad/components/WorkspaceViewport.jsx',
  '4.2.5': 'src/features/cad/components/WorkspaceScene.jsx',
  '4.2.6': 'src/features/cad/components/WorkspaceCamera.jsx',
  '4.2.7': 'src/features/cad/components/WorkspaceGrid.jsx',
  '4.2.8': 'src/features/cad/components/WorkspaceAxes.jsx',
  '4.2.9': 'src/features/cad/components/WorkspaceObjectExplorer.jsx',
  '4.2.10': 'src/features/cad/components/WorkspaceProperties.jsx',
  '4.2.11': 'src/features/cad/components/WorkspaceLayers.jsx',
  '4.2.12': 'src/features/cad/components/WorkspaceStatusBar.jsx',
  '4.2.13': 'src/features/cad/pages/WorkspacePage.jsx',
  '4.3.1': 'src/routes/AppRoutes.jsx',
  '4.3.2': 'src/config/navigationConfig.js',
  '4.3.3': 'src/features/cad/utils/workspaceDiagnostics.js',
  '4.3.4': 'src/features/cad/utils/workspacePreviewDiagnostics.js',
  '4.3.5': 'src/features/cad/utils/workspacePerformance.js',
  '4.3.6': 'src/features/cad/utils/workspaceAcceptance.js',
});

const mappedPaths = Object.values(SOURCE_PATHS);
const uniqueMappedPaths = new Set(mappedPaths);

const results = PHASE4_DEVELOPMENT_STEPS.map((step) => {
  const sourcePath = SOURCE_PATHS[step.id];
  const absolutePath = sourcePath
    ? path.join(WEB_ROOT, sourcePath)
    : null;
  const found = absolutePath !== null &&
    fs.existsSync(absolutePath) &&
    fs.statSync(absolutePath).isFile();
  let status = 'UNMAPPED';

  if (sourcePath) {
    status = found ? 'FOUND' : 'MISSING';
  }

  return {
    step: step.id,
    name: step.name,
    path: sourcePath ?? 'UNMAPPED',
    status,
  };
});

const found = results.filter(
  (result) => result.status === 'FOUND',
).length;

console.table(results);
console.log(`Located: ${found}/${PHASE4_DEVELOPMENT_STEPS.length}`);

if (
  results.some((result) => result.status !== 'FOUND') ||
  uniqueMappedPaths.size !== mappedPaths.length ||
  mappedPaths.length !== PHASE4_DEVELOPMENT_STEPS.length
) {
  process.exitCode = 1;
}