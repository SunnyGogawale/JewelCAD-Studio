# JewelCAD Studio

Professional Parametric 3D Jewellery CAD Design and Manufacturing Platform.

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![Status](https://img.shields.io/badge/status-In%20Development-orange)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Material UI](https://img.shields.io/badge/Material%20UI-7-007FFF)
![Node.js](https://img.shields.io/badge/Node.js-22-339933)
![License](https://img.shields.io/badge/license-Proprietary-red)

---

## Table of Contents

1. Project Overview
2. Product Vision
3. Product Objectives
4. Development Status
5. User Roles
6. Application Modules
7. CAD Modelling Tools
8. Jewellery Design Capabilities
9. Manufacturing Requirements
10. Technology Stack
11. System Architecture
12. CAD Engine Architecture
13. OpenCascade.js Feasibility Plan
14. Project Folder Structure
15. Development Prerequisites
16. Installation and Setup
17. Available Commands
18. Environment Configuration
19. Design System
20. Database Architecture
21. State Management
22. Caching Strategy
23. Development Roadmap
24. Phase 1 Implementation
25. Coding Standards
26. Git Workflow
27. Testing Strategy
28. Security Standards
29. Performance Standards
30. Error Handling
31. Licensing
32. Known Limitations
33. Contribution Guidelines
34. Project Ownership

---

## 1. Project Overview

JewelCAD Studio is a planned professional jewellery Computer-Aided
Design (CAD) platform designed to support precision jewellery
modelling, parametric design, gemstone placement, manufacturing
validation, realistic rendering and production-ready file exchange.

The application will provide an integrated environment for jewellery
designers, manufacturers and CAD professionals to create, modify,
validate, visualize and manage jewellery designs.

The initial application will be developed as a web-based platform,
with a desktop application planned for a later development phase.

### Project Information

| Property           | Value                              |
| ------------------ | ---------------------------------- |
| Application Name   | JewelCAD Studio                    |
| Version            | 0.1.0                              |
| Development Status | Foundation Development             |
| PRD Version        | 1.0                                |
| Application Type   | Jewellery CAD Software             |
| Primary Language   | JavaScript                         |
| Frontend           | React JSX                          |
| UI Framework       | Material UI                        |
| CAD Engine         | OpenCascade.js - Proposed          |
| Rendering Engine   | Three.js                           |
| Backend            | Node.js and Express.js - Planned   |
| Database           | MongoDB - Planned                  |
| Architecture       | Modular Monorepo                   |
| License            | Proprietary - Pending Confirmation |

---

## 2. Product Vision

Build a modern, accessible and professional jewellery CAD platform
that combines precision solid modelling, intuitive design tools,
parametric workflows and manufacturing-oriented validation.

JewelCAD Studio aims to simplify jewellery design workflows without
compromising geometric accuracy, design flexibility or production
requirements.

### Target Users

- Jewellery CAD designers
- Jewellery manufacturers
- Goldsmiths
- Jewellery design studios
- Custom jewellery businesses
- Jewellery retailers
- Product development teams
- Jewellery design students
- Manufacturing reviewers

---

## 3. Product Objectives

- Provide an intuitive professional CAD workspace.
- Support precision 2D and 3D jewellery modelling.
- Enable editable parametric jewellery designs.
- Support gemstone and setting libraries.
- Provide accurate geometric measurements.
- Calculate estimated metal weight and manufacturing costs.
- Support jewellery manufacturing validation.
- Provide realistic jewellery visualization.
- Support standard CAD import and export formats.
- Maintain project versions and design history.
- Support secure collaboration and approval workflows.
- Provide future desktop and offline capabilities.

---

## 4. Development Status

JewelCAD Studio is currently in Phase 1.

### Foundation Source Files

| File             | Status                 |
| ---------------- | ---------------------- |
| package.json     | Source provided        |
| .gitignore       | Source provided        |
| .editorconfig    | Source provided        |
| .prettierrc.json | Source provided        |
| README.md        | Current implementation |
| .prettierignore  | Pending                |

### Application Implementation Status

| Component                     | Status              |
| ----------------------------- | ------------------- |
| Product Requirements Document | Prepared            |
| Application Architecture      | Defined             |
| Monorepo Configuration        | Source provided     |
| React Application             | Planned             |
| Material UI Theme             | Planned             |
| Dashboard                     | Planned             |
| CAD Workspace                 | Planned             |
| Three.js Integration          | Planned             |
| OpenCascade.js Integration    | Feasibility pending |
| Parametric Modelling          | Planned             |
| Jewellery Design Tools        | Planned             |
| Manufacturing Validation      | Planned             |
| Backend APIs                  | Planned             |
| Database Integration          | Planned             |
| Authentication                | Planned             |
| Desktop Application           | Planned             |
| Production Deployment         | Planned             |

Source delivery does not indicate successful installation,
execution or production readiness.

No functional CAD engine or jewellery modelling capability has
been verified at this stage.

---

## 5. User Roles

The following roles are planned.

### Owner / Administrator

- Manage users and permissions.
- Manage organization settings.
- Manage jewellery and material libraries.
- Manage manufacturing configurations.
- Access project and audit information.
- Configure application-level settings.

### Designer

- Create and manage authorized projects.
- Create and edit jewellery designs.
- Use CAD modelling tools.
- Configure gemstones and settings.
- Submit designs for review.
- Export authorized design files.

### Reviewer / Manufacturer

- Review jewellery designs.
- Inspect manufacturing validation results.
- Approve or reject submitted revisions.
- Access approved manufacturing exports.
- Provide manufacturing feedback.

### Viewer

- View authorized projects.
- Inspect available design previews.
- View approved project information.
- Access permitted reports.

Authorization must be enforced by backend services.

Frontend visibility alone must not be treated as access control.

---

## 6. Application Modules

All modules listed below are planned unless explicitly marked
as implemented in the development status section.

| Module                   | Description                            |
| ------------------------ | -------------------------------------- |
| Dashboard                | Project statistics and recent activity |
| Project Management       | Create, organize and manage projects   |
| CAD Workspace            | Professional 2D and 3D modelling       |
| Ring Designer            | Parametric ring creation               |
| Earring Designer         | Stud, hoop and drop earrings           |
| Pendant Designer         | Custom pendant creation                |
| Necklace Designer        | Necklace and component design          |
| Bracelet Designer        | Bracelet modelling                     |
| Bangle Designer          | Parametric bangle modelling            |
| Gemstone Library         | Gemstone shapes and dimensions         |
| Setting Builder          | Prong, bezel and other settings        |
| Jewellery Templates      | Reusable jewellery designs             |
| Material Master          | Metal and alloy configuration          |
| Object Explorer          | Geometry hierarchy and selection       |
| Layer Management         | Organize workspace objects             |
| Feature History          | Parametric operation history           |
| Measurement Tools        | Dimensions and geometry inspection     |
| Manufacturing Validation | Production-oriented geometry checks    |
| Weight Calculator        | Estimated metal and gemstone weight    |
| Cost Calculator          | Estimated manufacturing cost           |
| Rendering Studio         | Realistic jewellery visualization      |
| Import and Export        | Supported CAD file exchange            |
| Project Versioning       | Design revisions and history           |
| Review and Approval      | Controlled manufacturing approval      |
| User Management          | User accounts and permissions          |
| Audit Logs               | Security and operational activity      |
| Settings                 | Application and workspace preferences  |
| Local Recovery           | Recovery of unsaved design work        |
| AI Design Assistant      | Future assisted design workflows       |

---

## 7. CAD Modelling Tools

### 7.1 Basic Workspace Tools

- Select and multi-select objects.
- Move objects.
- Rotate objects.
- Scale objects.
- Duplicate objects.
- Mirror objects.
- Delete objects.
- Group and ungroup objects.
- Hide and show objects.
- Lock and unlock objects.
- Undo and redo operations.
- Grid and snapping controls.
- Object alignment.
- Coordinate-based positioning.

### 7.2 Sketching Tools

- Point
- Line
- Polyline
- Circle
- Arc
- Ellipse
- Rectangle
- Polygon
- Spline
- Bezier curve
- Offset curve
- Trim curve
- Join curves
- Curve intersection
- Sketch constraints

### 7.3 Solid Modelling Tools

- Box
- Sphere
- Cylinder
- Cone
- Torus
- Extrusion
- Revolution
- Sweep
- Loft
- Boolean union
- Boolean subtraction
- Boolean intersection
- Fillet
- Chamfer
- Shell
- Offset surface
- Linear array
- Circular array
- Pattern generation
- Surface modelling

### 7.4 Advanced Modelling Tools

- Parametric feature editing.
- Feature dependency management.
- Profile-based ring creation.
- Gemstone placement along curves.
- Gemstone placement on surfaces.
- Repeated jewellery patterns.
- Engraving and embossing.
- Surface deformation.
- Geometry repair.
- Advanced symmetry operations.

### 7.5 Measurement Tools

- Distance measurement.
- Radius measurement.
- Diameter measurement.
- Angle measurement.
- Surface area calculation.
- Solid volume calculation.
- Bounding box calculation.
- Wall thickness inspection.
- Gemstone clearance measurement.
- Prong dimension inspection.

All tools require individual implementation, geometry testing
and feasibility verification.

---

## 8. Jewellery Design Capabilities

### 8.1 Ring Designer

Planned parameters include:

- Inner diameter.
- Ring size standard.
- Band width.
- Radial thickness.
- Shank profile.
- Metal type.
- Gemstone dimensions.
- Gemstone position.
- Setting type.
- Engraving.

Ring size conversions must use validated sizing standards.

### 8.2 Gemstone Library

Planned gemstone shapes:

- Round
- Oval
- Princess
- Cushion
- Emerald
- Pear
- Marquise
- Heart
- Asscher
- Radiant
- Baguette
- Trillion

Gemstone parameters may include:

- Length.
- Width.
- Height.
- Diameter.
- Crown height.
- Pavilion depth.
- Girdle thickness.
- Orientation.
- Estimated carat weight.
- Material and optical properties.

Carat weight estimates must not replace actual gemstone
measurements or certified gemstone specifications.

### 8.3 Gemstone Settings

- Four-prong setting.
- Six-prong setting.
- Bezel setting.
- Half-bezel setting.
- Pave setting.
- Micro-pave setting.
- Channel setting.
- Flush setting.
- Halo setting.
- Tension setting.

Each setting type requires dedicated geometry generation
and manufacturing validation rules.

### 8.4 Additional Jewellery Categories

- Earrings.
- Pendants.
- Necklaces.
- Bracelets.
- Bangles.
- Custom jewellery assemblies.

---

## 9. Manufacturing Requirements

JewelCAD Studio will provide configurable manufacturing-oriented
validation rather than a universal manufacturing certification.

### 9.1 Geometry Validation

- Detect invalid solids.
- Detect open geometry.
- Detect self-intersections where supported.
- Detect disconnected components.
- Detect non-manifold export meshes.
- Detect degenerate mesh faces.
- Inspect surface orientation.
- Inspect minimum feature dimensions.
- Inspect Boolean operation results.
- Validate exported geometry.

### 9.2 Jewellery Manufacturing Checks

- Minimum wall thickness.
- Minimum prong diameter.
- Gemstone seating dimensions.
- Gemstone clearance.
- Setting accessibility.
- Structural support.
- Casting allowances.
- Material shrinkage allowances.
- Polishing allowances.
- Printing constraints.
- Engraving depth.
- Manufacturing process compatibility.

Manufacturing thresholds must be configurable by:

- Material and alloy.
- Manufacturing process.
- Printer or production equipment.
- Jewellery category.
- Supplier specifications.
- Manufacturing facility.

No universal minimum thickness or clearance value should
be hardcoded as valid for every jewellery design.

### 9.3 Canonical Measurement Units

| Measurement     | Internal Unit              |
| --------------- | -------------------------- |
| Length          | Millimetres                |
| Angle           | Radians                    |
| Area            | Square millimetres         |
| Volume          | Cubic millimetres          |
| Mass            | Grams                      |
| Density         | Grams per cubic centimetre |
| Gemstone Weight | Carats                     |

Display units may be converted without changing the
underlying canonical geometry.

### 9.4 Metal Weight Calculation

Estimated metal weight is calculated using:

    Weight (g) = Volume (mm3) x Density (g/cm3) / 1000

The volume should come from validated solid geometry.

Material density must be based on verified alloy specifications.

Gemstone weight, casting sprues and process-related losses
must be handled separately.

### 9.5 Manufacturing Cost Calculation

The estimated cost may include:

- Metal weight multiplied by material rate.
- Gemstone cost.
- Labour charges.
- Casting charges.
- Setting charges.
- Polishing charges.
- Manufacturing overhead.
- Configurable wastage allowance.
- Applicable taxes.

Currency calculations should use integer minor units or
appropriate decimal arithmetic.

### 9.6 Manufacturing File Formats

| Format     | Intended Purpose                 |
| ---------- | -------------------------------- |
| STEP       | Precision CAD exchange           |
| STL        | 3D printing mesh exchange        |
| BREP       | Native boundary representation   |
| OBJ        | Visualization mesh exchange      |
| GLB / GLTF | Interactive visualization        |
| IGES       | Legacy CAD exchange              |
| 3DM        | Future compatibility assessment  |
| PNG        | Rendered image export            |
| PDF        | Design and manufacturing reports |

Format support depends on successful implementation and
compatibility testing.

STL does not contain standardized unit metadata.
Export workflows must explicitly document the intended units.

### 9.7 Approval Workflow

    Draft
      |
      v
    Submitted for Review
      |
      +------> Rejected ------> New Draft Revision
      |
      v
    Approved
      |
      v
    Manufacturing Export
      |
      v
    Archived

Approved revisions must remain immutable.

Subsequent design modifications must create a new revision.

---

## 10. Technology Stack

### Frontend

| Technology             | Purpose                           |
| ---------------------- | --------------------------------- |
| React 19               | Component-based user interface    |
| JavaScript JSX         | Application development           |
| Vite                   | Development and production builds |
| Material UI 7          | Centralized UI components         |
| Material UI Icons      | Application icons                 |
| React Router 7         | Application routing               |
| Redux Toolkit          | Application-level state           |
| Zustand                | CAD workspace state               |
| TanStack React Query 5 | Remote data caching               |
| Axios                  | HTTP communication                |
| Zod                    | Schema validation                 |
| IndexedDB              | Local project recovery            |

### CAD and Visualization

| Technology          | Purpose                          |
| ------------------- | -------------------------------- |
| Three.js            | 3D rendering                     |
| React Three Fiber 9 | React-based Three.js integration |
| React Three Drei    | 3D utilities and controls        |
| OpenCascade.js      | Proposed precision CAD kernel    |
| WebAssembly         | Native geometry execution        |
| Web Workers         | Background geometry processing   |
| WebGL               | Browser-based 3D rendering       |

### Backend and Infrastructure

| Technology        | Purpose                             |
| ----------------- | ----------------------------------- |
| Node.js 22        | Server runtime                      |
| Express.js        | REST API framework                  |
| MongoDB           | Metadata persistence                |
| Mongoose          | MongoDB object modelling            |
| Redis             | Future caching and job coordination |
| Durable Job Queue | Geometry and export processing      |
| AWS S3 / MinIO    | CAD file storage                    |
| Docker            | Future deployment packaging         |
| Electron          | Future desktop application          |

### Testing and Development

| Technology            | Purpose                  |
| --------------------- | ------------------------ |
| Vitest                | Unit testing             |
| React Testing Library | Component testing        |
| Playwright            | Browser testing          |
| MSW                   | API mocking              |
| ESLint                | Code quality             |
| Prettier              | Source code formatting   |
| EditorConfig          | Editor-level conventions |
| Git                   | Version control          |
| GitHub Actions        | Continuous integration   |

All dependencies must be checked for compatible versions
before installation.

---

## 11. System Architecture

### High-Level Architecture

    JewelCAD Studio
            |
            v
    React JSX + Material UI
            |
            +-------------------------+
            |                         |
            v                         v
    Application State           CAD Workspace State
    Redux Toolkit               Zustand
            |                         |
            |                         v
            |                   CAD Command Layer
            |                         |
            |                         v
            |                   Geometry Web Worker
            |                         |
            |                         v
            |                   OpenCascade WASM
            |                         |
            |                         v
            |                   Mesh Tessellation
            |                         |
            |                         v
            |                   Three.js Viewport
            |
            v
    React Query + Axios
            |
            v
    Node.js + Express API
            |
            +-------------------------+
            |                         |
            v                         v
    MongoDB Metadata          Private Object Storage
            |
            v
    Durable Geometry Job Queue
            |
            v
    Isolated Server Geometry Workers

### Architecture Principles

- Separate UI components from business logic.
- Separate rendering from exact CAD geometry.
- Separate application state from workspace state.
- Separate remote caching from geometry caching.
- Use centralized configuration.
- Use versioned geometry command contracts.
- Avoid blocking the browser main thread.
- Use validated and serializable project data.
- Preserve immutable approved revisions.
- Maintain clear module boundaries.
- Enforce authorization on backend services.
- Use private storage for customer CAD files.

---

## 12. CAD Engine Architecture

Three.js and OpenCascade.js have different responsibilities.

### Three.js Responsibilities

- Render 3D objects.
- Display geometry meshes.
- Manage cameras.
- Manage lighting.
- Display material properties.
- Provide viewport controls.
- Support object picking.
- Display grids and axes.
- Display selection indicators.

### OpenCascade Responsibilities

- Create exact solid geometry.
- Perform Boolean operations.
- Generate parametric geometry.
- Perform supported surface operations.
- Calculate solid properties.
- Validate boundary representation geometry.
- Generate tessellated meshes.
- Import and export supported CAD formats.

### Geometry Processing Workflow

    User Input
        |
        v
    Parameter Validation
        |
        v
    Parametric Feature Graph
        |
        v
    Versioned CAD Command
        |
        v
    Geometry Web Worker
        |
        v
    OpenCascade WASM
        |
        v
    Geometry Validation
        |
        v
    Mesh Tessellation
        |
        v
    Transferable Mesh Buffers
        |
        v
    Three.js Viewport

### Geometry Management Rules

- Exact B-rep geometry is the intended authoritative solid.
- Three.js meshes are derived visualization representations.
- Do not treat display meshes as exact manufacturing solids.
- Store serializable feature parameters and dependencies.
- Keep native WASM handles inside their owning worker.
- Do not persist Three.js instances in Redux or MongoDB.
- Dispose unused geometry and GPU resources.
- Release native OpenCascade objects according to binding rules.
- Reject invalid or non-finite numeric parameters.
- Preserve the last valid geometry after failed operations.
- Prevent stale worker responses from replacing newer designs.

---

## 13. OpenCascade.js Feasibility Plan

OpenCascade.js is a proposed CAD kernel.

Production adoption depends on successful technical,
performance and licensing evaluation.

### Phase 1 Feasibility

- Identify compatible OpenCascade.js builds.
- Review supported JavaScript bindings.
- Verify WebAssembly asset loading.
- Verify Vite build compatibility.
- Verify browser worker initialization.
- Verify worker request and response communication.
- Verify error propagation.
- Verify WebGL rendering capability.
- Review licensing and distribution requirements.

### Phase 4 Geometry Feasibility

- Create an exact cylinder.
- Create an exact ring using Boolean subtraction.
- Inspect solid validity.
- Calculate solid volume.
- Generate tessellated geometry.
- Render generated geometry in Three.js.
- Export a supported STEP file.
- Reimport the STEP file.
- Compare geometry properties after round-trip.
- Export and validate an STL mesh.
- Test repeated geometry operations.
- Measure memory consumption.
- Test failure and recovery behavior.

### Reference Ring Fixture

| Parameter        | Value   |
| ---------------- | ------- |
| Inner Diameter   | 18 mm   |
| Radial Thickness | 1.8 mm  |
| Band Width       | 3 mm    |
| Inner Radius     | 9 mm    |
| Outer Radius     | 10.8 mm |
| Outer Diameter   | 21.6 mm |

Analytical volume:

    V = PI x (OuterRadius^2 - InnerRadius^2) x Width

Expected analytical volume:

    V = approximately 335.895 mm3

Using an illustrative metal density of 15.5 g/cm3:

    Estimated Weight = approximately 5.206 g

These values represent a simple cylindrical band fixture,
not a complete production jewellery design.

### Feasibility Acceptance Criteria

- Kernel initialization succeeds in the supported browser.
- Worker communication succeeds.
- Exact reference geometry is generated.
- Reference geometry passes solid validation.
- Dimensions match the analytical fixture within the
  provisional test tolerance.
- Volume matches the analytical reference within a separately
  defined numerical test tolerance.
- Tessellated geometry renders correctly.
- Supported STEP round-trip preserves expected geometry.
- Repeated operations do not cause uncontrolled memory growth.
- Failed operations do not destroy the last valid design.
- Licensing requirements are reviewed.

A provisional dimensional test tolerance of 0.01 mm may be
used for the initial reference fixture.

This is a software testing target, not a manufacturing
accuracy guarantee.

---

## 14. Project Folder Structure

The following is the target project architecture.

Directories will be created progressively.

    JewelCAD-Studio/
    |
    |-- .github/
    |   `-- workflows/
    |
    |-- docs/
    |   |-- prd/
    |   |-- architecture/
    |   |-- cad-engine/
    |   |-- manufacturing/
    |   `-- api/
    |
    |-- web/
    |   |-- public/
    |   |   |-- assets/
    |   |   `-- wasm/
    |   |
    |   |-- src/
    |   |   |-- assets/
    |   |   |-- config/
    |   |   |-- constants/
    |   |   |-- theme/
    |   |   |-- contexts/
    |   |   |-- providers/
    |   |   |-- layouts/
    |   |   |-- routes/
    |   |   |-- components/
    |   |   |-- pages/
    |   |   |-- cad/
    |   |   |   |-- core/
    |   |   |   |-- kernel/
    |   |   |   |-- geometry/
    |   |   |   |-- viewport/
    |   |   |   |-- camera/
    |   |   |   |-- selection/
    |   |   |   |-- commands/
    |   |   |   |-- history/
    |   |   |   |-- features/
    |   |   |   |-- constraints/
    |   |   |   |-- sketch/
    |   |   |   |-- modelling/
    |   |   |   |-- transformations/
    |   |   |   |-- measurement/
    |   |   |   |-- tessellation/
    |   |   |   |-- validation/
    |   |   |   |-- rendering/
    |   |   |   |-- importers/
    |   |   |   `-- exporters/
    |   |   |
    |   |   |-- jewellery/
    |   |   |-- manufacturing/
    |   |   |-- workers/
    |   |   |-- store/
    |   |   |-- workspaceStore/
    |   |   |-- services/
    |   |   |-- hooks/
    |   |   |-- schemas/
    |   |   |-- utils/
    |   |   |-- styles/
    |   |   |-- test/
    |   |   |-- App.jsx
    |   |   `-- main.jsx
    |   |
    |   |-- tests/
    |   |-- .env.example
    |   |-- index.html
    |   |-- package.json
    |   |-- vite.config.js
    |   |-- eslint.config.js
    |   |-- vitest.config.js
    |   `-- playwright.config.js
    |
    |-- server/
    |   `-- src/
    |       |-- config/
    |       |-- controllers/
    |       |-- models/
    |       |-- routes/
    |       |-- middleware/
    |       |-- services/
    |       |-- repositories/
    |       |-- validators/
    |       |-- jobs/
    |       |-- utils/
    |       `-- tests/
    |
    |-- packages/
    |   `-- shared/
    |       `-- src/
    |           |-- constants/
    |           |-- schemas/
    |           `-- contracts/
    |
    |-- desktop/
    |-- scripts/
    |-- .gitignore
    |-- .editorconfig
    |-- .prettierrc.json
    |-- .prettierignore
    |-- package.json
    |-- package-lock.json
    `-- README.md

---

## 15. Development Prerequisites

### Required Software

| Software           | Requirement                        |
| ------------------ | ---------------------------------- |
| Node.js            | 22.12 or newer within Node 22      |
| npm                | 10 or newer compatible version     |
| Git                | Installed                          |
| Visual Studio Code | Recommended                        |
| Browser            | Current Chrome or Edge recommended |

### Recommended Development Hardware

| Component | Recommended           |
| --------- | --------------------- |
| Processor | Modern multi-core CPU |
| RAM       | 16 GB or more         |
| Storage   | SSD                   |
| GPU       | WebGL 2 compatible    |
| Display   | Full HD or higher     |

Complex CAD workloads may require additional RAM,
CPU capacity and GPU resources.

### Verify Development Environment

```bash
node -v
npm -v
git --version
```

### Recommended VS Code Extensions

```bash
code --install-extension EditorConfig.EditorConfig
code --install-extension esbenp.prettier-vscode
code --install-extension dbaeumer.vscode-eslint
```

Enable automatic formatting only after formatter
exclusions have been configured.

---

## 16. Installation and Setup

### Important

The following installation workflow is planned for
the upcoming frontend initialization stage.

The React workspace has not yet been initialized.

Do not execute the complete installation workflow
until the relevant development step is reached.

### 16.1 Initialize Repository

For a new project only:

```bash
mkdir JewelCAD-Studio
cd JewelCAD-Studio
git init
npm init -y
```

Existing repositories should not be initialized again.

### 16.2 Initialize React Application

```bash
npm create vite@latest web -- --template react
```

Verify the scaffolding version against the selected
Node.js version before executing.

### 16.3 Install Material UI

```bash
npm install -w web @mui/material@7 @mui/icons-material@7 @emotion/react @emotion/styled
```

### 16.4 Install Routing

```bash
npm install -w web react-router-dom@7
```

### 16.5 Install State Management

```bash
npm install -w web @reduxjs/toolkit react-redux zustand
```

### 16.6 Install API and Caching Dependencies

```bash
npm install -w web axios @tanstack/react-query@5 @tanstack/react-query-devtools@5
```

### 16.7 Install 3D Rendering Dependencies

```bash
npm install -w web three @react-three/fiber@9 @react-three/drei@10
```

### 16.8 Install CAD Kernel

Provisional command:

```bash
npm install -w web opencascade.js
```

The final package version and WASM build must be selected
after the feasibility and licensing review.

### 16.9 Install Validation and Recovery Dependencies

```bash
npm install -w web zod idb
```

### 16.10 Install Testing Dependencies

```bash
npm install -D -w web vitest @vitest/coverage-v8 jsdom
npm install -D -w web @testing-library/react @testing-library/jest-dom @testing-library/user-event
npm install -D -w web @playwright/test msw
```

### 16.11 Install Prettier

```bash
npm install -D --save-exact prettier@3
```

### 16.12 Install Playwright Browsers

```bash
npx playwright install
```

### 16.13 Start Development Server

After the frontend workspace and scripts are implemented:

```bash
npm run dev
```

Default planned Vite URL:

    http://localhost:5173

### 16.14 Create Production Build

```bash
npm run build
```

### 16.15 Preview Production Build

```bash
npm run preview
```

### 16.16 Reproducible Installation

After the dependency lockfile is generated and committed:

```bash
npm ci
```

Do not manually edit package-lock.json.

---

## 17. Available Commands

The root package.json defines the following commands.

They become operational after their corresponding
workspace scripts and dependencies are implemented.

| Command               | Purpose                        |
| --------------------- | ------------------------------ |
| npm run dev           | Start frontend development     |
| npm run build         | Create production build        |
| npm run preview       | Preview production build       |
| npm run lint          | Run ESLint                     |
| npm run lint:fix      | Apply supported lint fixes     |
| npm run test          | Run unit tests                 |
| npm run test:watch    | Run tests in watch mode        |
| npm run test:coverage | Generate coverage reports      |
| npm run test:e2e      | Run browser tests              |
| npm run test:e2e:ui   | Open Playwright test UI        |
| npm run format        | Format supported project files |
| npm run format:check  | Check source formatting        |
| npm run check         | Run lint, tests and build      |

Do not execute project-wide formatting until
.prettierignore is implemented.

---

## 18. Environment Configuration

The following frontend environment variables are proposed.

```dotenv
VITE_APP_NAME=JewelCAD Studio
VITE_APP_VERSION=0.1.0
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_DEFAULT_THEME=dark
VITE_ENABLE_CAD_KERNEL=false
VITE_ENABLE_DEVTOOLS=true
```

The final environment contract will be implemented in
the frontend configuration stage.

### Environment Rules

- Store examples in .env.example.
- Store local values in .env.local.
- Never commit private credentials.
- Validate required environment variables.
- Do not expose server secrets through VITE_ variables.
- Disable development tools in production.
- Treat frontend environment values as public.
- Keep database credentials and storage secrets on the server.

---

## 19. Design System

JewelCAD Studio will use a centralized Material UI theme.

### Dark Theme

| Usage                  | Color   |
| ---------------------- | ------- |
| Application Background | #111827 |
| Panels and Sidebar     | #1F2937 |
| Primary Accent         | #0D9488 |
| Borders                | #374151 |
| Primary Text           | #F3F4F6 |
| Secondary Text         | #9CA3AF |

### Light Theme

| Usage                  | Color   |
| ---------------------- | ------- |
| Application Background | #F8FAFC |
| Panels and Cards       | #FFFFFF |
| Primary Accent         | #0F766E |
| Borders                | #E2E8F0 |
| Primary Text           | #111827 |
| Secondary Text         | #64748B |

### Semantic Colors

| Status      | Color   |
| ----------- | ------- |
| Success     | #16A34A |
| Warning     | #F59E0B |
| Error       | #DC2626 |
| Information | #2563EB |

Semantic colors must be adjusted as needed to maintain
accessible contrast in both themes.

### CAD Workspace Layout

    +------------------------------------------------------+
    | Menu Bar                                             |
    +------------------------------------------------------+
    | CAD Toolbar                                          |
    +------+----------------------------------+------------+
    |      |                                  | Object     |
    | Tool |                                  | Explorer   |
    | Bar  |         3D CAD Viewport          +------------+
    |      |                                  | Properties |
    |      |                                  | Panel      |
    +------+----------------------------------+------------+
    | Status Bar | Units | Snap | Geometry Status          |
    +------------------------------------------------------+

### UI Principles

- Centralized theme configuration.
- Consistent spacing and typography.
- Accessible keyboard navigation.
- Clear focus indicators.
- Responsive dashboard pages.
- Desktop-first CAD workspace.
- Configurable workspace panels.
- Clear loading and error states.
- Consistent confirmation dialogs.
- Non-destructive editing workflows.
- Avoid unnecessary visual distractions.

---

## 20. Database Architecture

MongoDB will store application metadata and business data.

Large CAD geometry files and generated exports will be
stored in private object storage.

### Planned Collections

| Collection            | Responsibility                    |
| --------------------- | --------------------------------- |
| users                 | User accounts                     |
| organizations         | Organization information          |
| memberships           | Organization roles                |
| projects              | Project metadata                  |
| projectRevisions      | Immutable project revisions       |
| materials             | Material and alloy definitions    |
| gemstones             | Gemstone library                  |
| jewelleryTemplates    | Reusable templates                |
| manufacturingProfiles | Manufacturing rules               |
| validationReports     | Geometry validation results       |
| exportJobs            | Export processing status          |
| fileAssets            | Object storage references         |
| reviews               | Design review records             |
| auditLogs             | Security and operational activity |
| userPreferences       | Application preferences           |

### Database Rules

- Use validated schemas.
- Use organization-scoped authorization.
- Maintain createdAt and updatedAt timestamps.
- Use indexes for common query patterns.
- Use unique constraints where required.
- Use immutable approved revision records.
- Avoid unbounded embedded arrays.
- Avoid storing large binary CAD files directly in documents.
- Maintain schema and geometry version information.
- Use controlled migrations for schema changes.

### CAD File Storage

Object storage may contain:

- Exact geometry artifacts.
- Tessellated geometry.
- Project previews.
- Rendered images.
- Manufacturing exports.
- Imported reference models.

Files must have authorized access controls, integrity
checks and appropriate retention policies.

---

## 21. State Management

### Redux Toolkit

Responsible for application-level client state:

- Application preferences.
- Global application status.
- UI preferences.
- Session-related client state.
- Global notifications.

### Zustand

Responsible for interactive CAD workspace state:

- Selected object identifiers.
- Active modelling tool.
- Camera configuration.
- Workspace preferences.
- Grid and snapping state.
- Serializable feature parameters.
- Temporary interaction state.
- Undo and redo command references.

### TanStack React Query

Responsible for remote server state:

- Projects.
- Materials.
- Gemstones.
- Templates.
- User information.
- Manufacturing profiles.
- Validation reports.

### Web Workers

Responsible for:

- Native CAD kernel instances.
- Native geometry handles.
- Geometry command execution.
- Geometry computation.
- Tessellation.
- Transferable mesh buffers.

### State Management Rules

- Avoid duplicating server data across state stores.
- Avoid persisting sensitive authentication credentials.
- Keep non-serializable geometry objects outside Redux.
- Use explicit ownership and disposal for native objects.
- Use selective subscriptions for high-frequency updates.
- Do not persist temporary interaction state unnecessarily.

---

## 22. Caching Strategy

### API Caching

Use TanStack React Query for:

- Request deduplication.
- Configurable stale times.
- Background refresh.
- Mutation invalidation.
- Pagination caching.
- Request cancellation.

Cache keys must include relevant organization,
project and filter identifiers.

### Geometry Caching

Geometry caching may use:

- Project revision identifiers.
- Feature parameter hashes.
- Dependency hashes.
- CAD kernel versions.
- Tessellation configuration.
- Manufacturing profile versions.

Geometry caches must be invalidated when their
underlying parameters or dependencies change.

### Local Recovery

IndexedDB will support planned local recovery of
authorized design work.

Recovery data must include schema versions and
project identifiers.

Local recovery is not a substitute for server backups.

### Server Caching

Redis may be introduced for:

- Shared metadata caching.
- Rate limiting.
- Durable job coordination.
- Short-lived operational state.

Redis must not replace the authoritative project database.

---

## 23. Development Roadmap

| Phase | Development Scope                        | Status      |
| ----- | ---------------------------------------- | ----------- |
| 01    | Project Foundation and Architecture      | In Progress |
| 02    | Material UI Design System                | Planned     |
| 03    | Dashboard and Project Management         | Planned     |
| 04    | CAD Feasibility and 3D Workspace         | Planned     |
| 05    | Basic 2D and 3D Modelling Tools          | Planned     |
| 06    | Precision CAD Kernel Integration         | Planned     |
| 07    | Parametric Ring Designer                 | Planned     |
| 08    | Gemstone and Diamond Library             | Planned     |
| 09    | Gemstone Setting Builder                 | Planned     |
| 10    | Earring and Pendant Designer             | Planned     |
| 11    | Necklace, Bracelet and Bangle Designer   | Planned     |
| 12    | Advanced CAD Modelling                   | Planned     |
| 13    | Materials and Rendering Studio           | Planned     |
| 14    | Measurement and Manufacturing Validation | Planned     |
| 15    | Weight and Manufacturing Cost Calculator | Planned     |
| 16    | CAD Import and Export                    | Planned     |
| 17    | Backend APIs and MongoDB Integration     | Planned     |
| 18    | Authentication, RBAC and Review          | Planned     |
| 19    | AI-Assisted Jewellery Design             | Planned     |
| 20    | Electron Desktop Application             | Planned     |
| 21    | Testing, Security and Optimization       | Planned     |
| 22    | Manufacturing Pilot and Deployment       | Planned     |

### MVP Scope

The initial functional MVP is intended to include:

- Project creation.
- Interactive 3D workspace.
- Basic object transformations.
- Exact ring band geometry.
- Round gemstone placement.
- Basic prong setting.
- Parametric editing.
- Undo and redo.
- Geometry measurements.
- Project saving and reopening.
- Basic manufacturing validation.
- Supported STL and STEP exports.

The MVP requires relevant implementation slices from
later security, persistence, validation, testing and
deployment phases.

Completion of the ring designer alone does not indicate
production readiness.

---

## 24. Phase 1 Implementation

Phase 1 contains 51 planned implementation steps.

### Stage 1.1 - Project Initialization

| Step  | File             |
| ----- | ---------------- |
| 1.1.1 | package.json     |
| 1.1.2 | .gitignore       |
| 1.1.3 | .editorconfig    |
| 1.1.4 | .prettierrc.json |
| 1.1.5 | README.md        |
| 1.1.6 | .prettierignore  |

### Stage 1.2 - Frontend Configuration

| Step  | File                        |
| ----- | --------------------------- |
| 1.2.1 | web/package.json            |
| 1.2.2 | web/.env.example            |
| 1.2.3 | web/vite.config.js          |
| 1.2.4 | web/eslint.config.js        |
| 1.2.5 | web/index.html              |
| 1.2.6 | web/src/config/env.js       |
| 1.2.7 | web/src/config/appConfig.js |

### Stage 1.3 - Constants and Schemas

| Step  | File                              |
| ----- | --------------------------------- |
| 1.3.1 | web/src/constants/routes.js       |
| 1.3.2 | web/src/constants/roles.js        |
| 1.3.3 | web/src/constants/units.js        |
| 1.3.4 | web/src/constants/cadConstants.js |
| 1.3.5 | web/src/constants/storageKeys.js  |
| 1.3.6 | web/src/schemas/project.schema.js |

### Stage 1.4 - State and API Architecture

| Step  | File                                            |
| ----- | ----------------------------------------------- |
| 1.4.1 | web/src/store/slices/appSlice.js                |
| 1.4.2 | web/src/store/index.js                          |
| 1.4.3 | web/src/workspaceStore/useWorkspaceStore.js     |
| 1.4.4 | web/src/config/queryClient.js                   |
| 1.4.5 | web/src/services/api/apiClient.js               |
| 1.4.6 | web/src/services/storage/localStorageService.js |
| 1.4.7 | web/src/services/recovery/recoveryStore.js      |

### Stage 1.5 - Theme and Providers

| Step  | File                               |
| ----- | ---------------------------------- |
| 1.5.1 | web/src/theme/palette.js           |
| 1.5.2 | web/src/theme/index.js             |
| 1.5.3 | web/src/contexts/ThemeContext.jsx  |
| 1.5.4 | web/src/providers/AppProviders.jsx |
| 1.5.5 | web/src/styles/global.css          |

### Stage 1.6 - CAD Feasibility Foundation

| Step  | File                                     |
| ----- | ---------------------------------------- |
| 1.6.1 | docs/cad-engine/feasibility.md           |
| 1.6.2 | web/src/cad/kernel/kernelProtocol.js     |
| 1.6.3 | web/src/cad/kernel/kernelCapabilities.js |
| 1.6.4 | web/src/cad/kernel/kernelClient.js       |
| 1.6.5 | web/src/workers/geometry.worker.js       |
| 1.6.6 | web/src/cad/viewport/ViewportProbe.jsx   |

### Stage 1.7 - Application Shell

| Step  | File                                        |
| ----- | ------------------------------------------- |
| 1.7.1 | web/src/components/common/ErrorBoundary.jsx |
| 1.7.2 | web/src/components/common/PageLoader.jsx    |
| 1.7.3 | web/src/pages/dashboard/Dashboard.jsx       |
| 1.7.4 | web/src/pages/errors/NotFound.jsx           |
| 1.7.5 | web/src/routes/AppRoutes.jsx                |
| 1.7.6 | web/src/App.jsx                             |
| 1.7.7 | web/src/main.jsx                            |

### Stage 1.8 - Testing and CI

| Step  | File                                             |
| ----- | ------------------------------------------------ |
| 1.8.1 | web/vitest.config.js                             |
| 1.8.2 | web/src/test/setup.js                            |
| 1.8.3 | web/src/constants/units.test.js                  |
| 1.8.4 | web/src/workspaceStore/useWorkspaceStore.test.js |
| 1.8.5 | web/playwright.config.js                         |
| 1.8.6 | web/tests/e2e/foundation.spec.js                 |
| 1.8.7 | .github/workflows/ci.yml                         |

### Phase 1 Exit Criteria

- Monorepo configuration is valid.
- Frontend dependencies install successfully.
- React application starts successfully.
- Material UI theme loads correctly.
- Application routes function correctly.
- Centralized configuration is validated.
- State management initializes correctly.
- Geometry worker communication succeeds.
- CAD feasibility results are documented.
- WebGL capability is detected correctly.
- Unit tests pass.
- Browser smoke tests pass.
- ESLint checks pass.
- Production build succeeds.
- CI pipeline succeeds.

Any unsuccessful CAD feasibility requirement must be
documented and resolved or explicitly deferred before
dependent development begins.

---

## 25. Coding Standards

### File Naming

| File Type       | Convention     | Example            |
| --------------- | -------------- | ------------------ |
| React Component | PascalCase.jsx | RingDesigner.jsx   |
| React Page      | PascalCase.jsx | Dashboard.jsx      |
| React Hook      | camelCase.js   | useGeometry.js     |
| Service         | camelCase.js   | projectService.js  |
| Utility         | camelCase.js   | unitConverter.js   |
| Constants       | camelCase.js   | cadConstants.js    |
| Worker          | name.worker.js | geometry.worker.js |
| Schema          | name.schema.js | project.schema.js  |
| Unit Test       | name.test.js   | units.test.js      |
| Component Test  | name.test.jsx  | RingCard.test.jsx  |
| Browser Test    | name.spec.js   | foundation.spec.js |

### JavaScript Standards

- Use ES modules.
- Prefer const over let.
- Avoid var.
- Use descriptive identifiers.
- Use async and await for asynchronous workflows.
- Validate external inputs.
- Handle asynchronous failures.
- Avoid unnecessary global variables.
- Avoid duplicated business logic.
- Use centralized constants.
- Avoid hardcoded configuration values.
- Use strict equality.
- Prefer small, focused functions.

### React Standards

- Use functional components.
- Use React hooks appropriately.
- Use JSX for React components.
- Keep components focused and reusable.
- Separate UI from CAD computation.
- Avoid unnecessary component re-renders.
- Clean up subscriptions and event listeners.
- Avoid storing derived state unnecessarily.
- Use stable identifiers for rendered collections.
- Provide accessible labels and keyboard support.

### Material UI Standards

- Use centralized theme tokens.
- Avoid duplicated color definitions.
- Use reusable components.
- Support light and dark themes.
- Maintain consistent spacing.
- Maintain accessible contrast.
- Use semantic status colors.

### CAD Development Standards

- Use millimetres as canonical length units.
- Use radians internally for angles.
- Validate all geometry parameters.
- Avoid non-finite numerical values.
- Keep exact geometry separate from display meshes.
- Version geometry commands and feature schemas.
- Dispose native and GPU resources.
- Test geometry against analytical fixtures.
- Avoid silent geometry failures.

### Formatting Standards

| Property             | Standard                    |
| -------------------- | --------------------------- |
| Indentation          | 2 spaces for JavaScript     |
| Preferred Line Width | 100 characters              |
| JavaScript Quotes    | Single                      |
| JSX Attribute Quotes | Double                      |
| Semicolons           | Enabled                     |
| Trailing Commas      | Enabled where supported     |
| Encoding             | UTF-8                       |
| Line Endings         | LF for primary source files |

CAD assets and generated files must not be reformatted.

---

## 26. Git Workflow

### Branch Naming

    main
    develop
    feature/phase-01-foundation
    feature/ring-designer
    fix/geometry-validation
    hotfix/production-error
    docs/update-readme
    refactor/cad-command-layer

The develop branch is a proposed integration convention.

### Commit Message Format

    type(scope): description

Examples:

    chore: initialize JewelCAD Studio
    docs: add project documentation
    feat(cad): add geometry worker protocol
    feat(ring): implement parametric ring band
    fix(viewport): dispose unused mesh resources
    test(geometry): validate ring volume
    refactor(api): centralize request handling

### Commit Types

| Type     | Purpose                     |
| -------- | --------------------------- |
| feat     | New functionality           |
| fix      | Bug fix                     |
| docs     | Documentation               |
| chore    | Maintenance                 |
| refactor | Internal code restructuring |
| test     | Testing                     |
| style    | Formatting-only changes     |
| perf     | Performance improvements    |
| build    | Build configuration         |
| ci       | Continuous integration      |

### Git Rules

- Do not commit secrets.
- Do not commit customer jewellery designs without approval.
- Do not commit generated build outputs.
- Preserve package-lock.json.
- Preserve approved source assets and test fixtures.
- Review changes before committing.
- Keep commits focused.
- Use pull requests for shared development.
- Require passing checks before production merges.
- Review large binary assets before adding them to Git.

---

## 27. Testing Strategy

### Unit Testing

Use Vitest to test:

- Unit conversions.
- Geometry parameter validation.
- Mathematical calculations.
- Application state.
- Workspace state.
- Feature graph utilities.
- Cost calculations.

### Component Testing

Use React Testing Library to test:

- Forms.
- Dialogs.
- Navigation.
- Theme switching.
- Loading states.
- Error states.
- User interactions.

### Geometry Testing

Geometry tests should include:

- Analytical reference fixtures.
- Exact dimensions.
- Solid validity.
- Volume calculations.
- Boolean operation correctness.
- Feature regeneration.
- STEP round-trip.
- STL mesh validation.
- Invalid input handling.
- Geometry failure recovery.

### Worker Testing

Test:

- Request identifiers.
- Protocol versions.
- Initialization.
- Successful responses.
- Failed responses.
- Timeouts.
- Cancellation where supported.
- Worker termination.
- Stale response handling.
- Native resource cleanup.

### End-to-End Testing

Use Playwright to test:

- Application startup.
- Navigation.
- Project workflows.
- Workspace interactions.
- Project saving and reopening.
- Authentication when implemented.
- Export workflows when implemented.

### Performance Testing

Measure:

- Initial application loading.
- CAD kernel initialization.
- Geometry operation duration.
- Viewport frame rate.
- Memory consumption.
- Repeated operation behavior.
- Large project loading.
- Export processing duration.

### Manufacturing Testing

- Validate reference geometry.
- Compare dimensions with physical measurements.
- Review printed and cast samples.
- Verify gemstone fit.
- Verify process-specific tolerances.
- Obtain manufacturing reviewer approval.

Software geometry tests do not replace physical
manufacturing validation.

---

## 28. Security Standards

### Authentication and Authorization

- Use secure authentication.
- Enforce backend role-based authorization.
- Scope project access by organization and user.
- Protect session credentials.
- Use secure cookie settings where applicable.
- Implement CSRF protection when required.
- Apply rate limiting.
- Record security-sensitive activity.

### API Security

- Validate request parameters.
- Validate request bodies.
- Restrict cross-origin access.
- Use secure HTTP headers.
- Prevent unauthorized object access.
- Avoid exposing internal error details.
- Use HTTPS in production.

### CAD File Security

- Validate uploaded file types.
- Validate file content where feasible.
- Apply file size limits.
- Isolate untrusted geometry processing.
- Apply processing time and memory limits.
- Prevent path traversal.
- Protect object storage access.
- Use authorized short-lived download URLs.
- Maintain file integrity information.

### Data Security

- Never expose database credentials.
- Never expose object storage credentials.
- Use private storage buckets.
- Protect customer intellectual property.
- Maintain appropriate audit logs.
- Implement backup and recovery procedures.
- Define data retention policies.

---

## 29. Performance Standards

### Frontend

- Use route-level lazy loading.
- Avoid unnecessary re-renders.
- Use selective state subscriptions.
- Cache appropriate remote data.
- Virtualize large object lists.
- Avoid repeated API requests.
- Load large assets on demand.

### CAD Engine

- Execute geometry operations outside the UI thread.
- Use transferable typed arrays where appropriate.
- Avoid unnecessary geometry regeneration.
- Cache validated geometry by revision and parameters.
- Dispose unused native geometry.
- Support cancellation or worker restart where appropriate.
- Prevent unbounded processing queues.

### Three.js

- Dispose unused geometries and materials.
- Dispose unused textures.
- Avoid unnecessary continuous rendering.
- Use instancing where appropriate.
- Use configurable tessellation quality.
- Avoid unnecessary draw calls.
- Monitor GPU and memory usage.

### Backend

- Use indexed database queries.
- Use pagination.
- Avoid unnecessary database requests.
- Use background jobs for expensive operations.
- Limit concurrent geometry processing.
- Monitor service health.

Performance targets must be established using measured
reference workloads and supported hardware.

---

## 30. Error Handling

JewelCAD Studio will use centralized error handling.

### Planned Error Categories

- Configuration errors.
- Authentication errors.
- Authorization errors.
- Network errors.
- API validation errors.
- CAD kernel initialization errors.
- Invalid geometry errors.
- Boolean operation errors.
- Worker communication errors.
- File import errors.
- File export errors.
- Manufacturing validation errors.
- Local storage errors.

### Error Handling Rules

- Display understandable user messages.
- Preserve the last valid project state.
- Avoid silently discarding user changes.
- Provide recovery options when possible.
- Log technical details without exposing secrets.
- Use stable error codes.
- Handle worker termination safely.
- Prevent stale operations from overwriting current work.
- Separate recoverable errors from fatal errors.

---

## 31. Licensing

JewelCAD Studio currently uses an UNLICENSED package
configuration to prevent assumptions of public distribution.

The final commercial licensing model requires approval
from the project owner.

### Third-Party Dependencies

All third-party libraries must be reviewed before
commercial distribution.

The review must include:

- React.
- Material UI.
- Three.js.
- React Three Fiber.
- OpenCascade.js.
- Open CASCADE Technology.
- WebAssembly runtime components.
- Fonts.
- Icons.
- Rendering environments.
- Jewellery templates.
- Gemstone models.

OpenCascade.js and the underlying Open CASCADE Technology
may have different applicable licensing terms depending
on the selected build and distribution method.

The project must review the exact license texts,
exceptions, notices and redistribution obligations.

Maintain third-party attribution and license documentation.

Do not distribute unlicensed jewellery assets or
proprietary CAD models without authorization.

---

## 32. Known Limitations

At the current development stage:

- The React application is not yet initialized.
- The CAD workspace is not implemented.
- OpenCascade.js compatibility is not verified.
- Exact geometry generation is not implemented.
- Manufacturing validation is not implemented.
- Backend APIs are not implemented.
- Database integration is not implemented.
- Authentication is not implemented.
- CAD import and export are not implemented.
- Desktop support is not implemented.
- Production deployment is not available.

Future technical limitations may include:

- Browser memory constraints.
- WebAssembly initialization time.
- Complex geometry processing time.
- CAD format compatibility.
- Numerical precision constraints.
- GPU limitations.
- Browser compatibility.
- Manufacturing process variability.

JewelCAD Studio must not be represented as production-ready
CAD software until the required acceptance tests and
manufacturing pilot have been completed.

---

## 33. Contribution Guidelines

Before contributing:

1. Review the Product Requirements Document.
2. Review the application architecture.
3. Review the current development phase.
4. Create an appropriate Git branch.
5. Follow the centralized coding standards.
6. Implement the assigned development step.
7. Add relevant tests.
8. Verify existing functionality.
9. Review source changes.
10. Submit changes for review.

### Development Workflow

Each implementation step should include:

- Exact source file path.
- Complete source code.
- Dependency requirements.
- Integration instructions.
- Verification commands.
- Acceptance criteria.
- Known limitations.
- Updated development status.

Do not proceed to the next development step until
the current step has been accepted.

Preserve existing functionality unless a change is
explicitly required and documented.

---

## 34. Project Ownership

Project Name: JewelCAD Studio

Project Version: 0.1.0

Project Status: Foundation Development

Primary Documentation: JewelCAD Studio PRD v1.0

Project ownership, contributor information, support contacts
and commercial distribution terms will be finalized by
the project owner.

---

## Disclaimer

JewelCAD Studio is under active development.

Geometry calculations, material estimates, manufacturing
recommendations and exported files require independent
verification before use in commercial jewellery production.

Manufacturing suitability depends on the selected material,
equipment, production process and validated design geometry.

---

JewelCAD Studio - Precision Jewellery Design and Manufacturing.

Built with React JSX, Material UI, Three.js and a proposed
OpenCascade-based precision CAD architecture.
