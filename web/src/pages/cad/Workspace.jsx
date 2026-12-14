import { memo } from "react";

import ViewportProbe from "../../cad/viewport/ViewportProbe.jsx";
import WorkspaceProvider from "../../features/cad/providers/WorkspaceProvider.jsx";

const Workspace = memo(function Workspace() {
  return (
    <WorkspaceProvider
      component="main"
      options={{
        enabled: true,
        initializeOnMount: true,
        cleanupOnUnmount: false,
        keyboardShortcuts: true,
      }}
      sx={{
        width: "100%",
        minWidth: 0,
        minHeight: "calc(100dvh - 64px)",
        p: { xs: 1.5, md: 2.5 },
      }}
    >
      <ViewportProbe
        height={{ xs: "calc(100dvh - 96px)", md: "calc(100dvh - 128px)" }}
        enableKernel={false}
        enableDiagnostics={false}
        showProperties
        showToolbar
        showHeader
        showGizmo
      />
    </WorkspaceProvider>
  );
});

export default Workspace;
