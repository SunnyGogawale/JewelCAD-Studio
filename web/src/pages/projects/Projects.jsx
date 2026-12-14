import { memo } from "react";
import { Box } from "@mui/material";

import ProjectList from "../../features/projects/components/ProjectList.jsx";

const Projects = memo(function Projects() {
  return (
    <Box
      component="main"
      sx={{
        width: "100%",
        minWidth: 0,
        minHeight: "calc(100dvh - 64px)",
        p: { xs: 1.5, md: 2.5 },
      }}
    >
      <ProjectList />
    </Box>
  );
});

export default Projects;
