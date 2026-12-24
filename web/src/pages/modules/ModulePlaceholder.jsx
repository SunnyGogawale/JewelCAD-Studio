import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";

import { APP_NAVIGATION_GROUPS } from "../../config/navigationConfig.js";

const navigationLabels = Object.freeze(
  Object.fromEntries(
    APP_NAVIGATION_GROUPS.flatMap((group) => group.items).map((item) => [
      item.path,
      item.label,
    ]),
  ),
);

function getModuleTitle(pathname) {
  if (pathname === "/projects/new") {
    return "New project";
  }

  return navigationLabels[pathname] ?? "Module preview";
}

export default function ModulePlaceholder() {
  const { pathname } = useLocation();
  const title = getModuleTitle(pathname);

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        px: { xs: 2, sm: 3 },
        py: { xs: 3, sm: 4 },
      }}
    >
      <Stack spacing={2} sx={{ maxWidth: 760, mx: "auto" }}>
        <Typography component="h1" variant="h4">
          {title}
        </Typography>

        <Typography color="text.secondary">
          Explore the {title.toLowerCase()} workspace.
        </Typography>

        <Alert severity="info">
          <AlertTitle>Preview module</AlertTitle>
          This destination is unlocked. Its full tools are not available in
          this build yet.
        </Alert>

        <Button
          component={RouterLink}
          to="/dashboard"
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ alignSelf: "flex-start" }}
        >
          Back to dashboard
        </Button>
      </Stack>
    </Box>
  );
}