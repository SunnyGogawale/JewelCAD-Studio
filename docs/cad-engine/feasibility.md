# JewelCAD Studio — CAD Engine Feasibility

## 1. Document Information

| Property                    | Value                        |
| --------------------------- | ---------------------------- |
| Application                 | JewelCAD Studio              |
| Phase                       | Phase 1 — Project Foundation |
| Step                        | 1.6.1                        |
| Document Version            | 1.0.0                        |
| Architecture Version        | 1                            |
| CAD Protocol Version        | 1                            |
| Feature Schema Version      | 1                            |
| Proposed CAD Engine         | OpenCascade.js               |
| Rendering Engine            | Three.js                     |
| React Rendering Integration | React Three Fiber            |
| Execution Environment       | WebAssembly and Web Workers  |
| Canonical Length Unit       | Millimeter                   |
| Canonical Angle Unit        | Radian                       |
| Coordinate System           | Right-handed, Z-up           |
| Default Sketch Plane        | XY                           |
| Feasibility Status          | Pending                      |
| Production Readiness        | Not Approved                 |
| Manufacturing Certification | Not Certified                |

---

## 2. Purpose

This document defines the technical feasibility requirements,
architecture, implementation boundaries, numerical standards,
performance targets, and acceptance criteria for the JewelCAD
Studio jewellery CAD engine.

The objective is to establish whether browser-based exact
geometry modelling can support professional jewellery design
using OpenCascade.js, WebAssembly, Three.js, and React.

This document does not certify the proposed engine.

All experimental results must be recorded during the
Phase 4 CAD feasibility implementation.

No unexecuted test shall be marked as passed.

---

## 3. Existing Application Integration

The CAD engine must integrate with the existing Phase 1
application foundation.

| Existing File                                   | Responsibility                        |
| ----------------------------------------------- | ------------------------------------- |
| web/src/config/env.js                           | Environment configuration             |
| web/src/config/appConfig.js                     | Centralized runtime configuration     |
| web/src/constants/cadConstants.js               | CAD operation and workspace constants |
| web/src/constants/units.js                      | Canonical units and conversions       |
| web/src/constants/storageKeys.js                | Storage namespaces and versions       |
| web/src/schemas/project.schema.js               | Project and revision validation       |
| web/src/store/index.js                          | Application state management          |
| web/src/store/slices/appSlice.js                | Application lifecycle                 |
| web/src/workspaceStore/useWorkspaceStore.js     | Interactive CAD workspace state       |
| web/src/config/queryClient.js                   | Remote metadata caching               |
| web/src/services/api/apiClient.js               | Backend communication                 |
| web/src/services/storage/localStorageService.js | Lightweight preferences               |
| web/src/services/recovery/recoveryStore.js      | Local recovery snapshots              |
| web/src/theme/palette.js                        | CAD and application design tokens     |
| web/src/theme/index.js                          | Material UI theme                     |
| web/src/contexts/ThemeContext.jsx               | Theme and accessibility preferences   |
| web/src/providers/AppProviders.jsx              | Application provider lifecycle        |
| web/src/styles/global.css                       | Workspace layout and global styling   |

### 3.1 Configuration Authority

The existing appConfig.js remains the centralized
runtime configuration authority.

The CAD engine must consume the following configuration
groups where applicable:

- kernelConfig
- wasmConfig
- workerConfig
- measurementConfig
- toleranceConfig
- tessellationConfig
- webglConfig
- cameraConfig
- gridConfig
- workspaceConfig
- geometryCacheConfig
- recoveryConfig
- autosaveConfig
- importConfig
- exportConfig
- manufacturingConfig
- performanceConfig
- securityConfig

The exact exported contracts must be verified against
the local repository before implementation.

This document must not introduce a competing runtime
configuration system.

### 3.2 Configuration Conflict Resolution

If existing files contain conflicting CAD defaults:

1. Identify the conflicting configuration.
2. Compare it with the approved architecture.
3. Record the conflict.
4. Obtain approval for the correction.
5. Update the relevant source file in a separate step.
6. Add regression tests.

Canonical geometry requirements:

- Right-handed coordinates.
- Z-up world orientation.
- XY default sketch plane.
- Millimeters for lengths.
- Radians for angles.
- Double-precision geometry calculations.
- No intermediate geometry rounding.

Previously generated storage preference fallbacks must
not override these canonical geometry requirements.

---

## 4. Technology Stack

| Layer                     | Proposed Technology           |
| ------------------------- | ----------------------------- |
| Frontend                  | React JSX                     |
| Build Tool                | Vite                          |
| UI Framework              | Material UI                   |
| Rendering                 | Three.js                      |
| React Rendering           | React Three Fiber             |
| Rendering Utilities       | React Three Drei              |
| CAD Kernel                | OpenCascade.js                |
| Geometry Runtime          | WebAssembly                   |
| Geometry Execution        | Dedicated Web Worker          |
| Application State         | Redux Toolkit                 |
| Workspace State           | Zustand                       |
| Remote State              | TanStack Query                |
| Schema Validation         | Zod                           |
| Local Recovery            | IndexedDB and idb             |
| Backend                   | Node.js and Express           |
| Metadata Database         | MongoDB                       |
| Geometry Artifact Storage | Private S3-compatible storage |
| Background Jobs           | Redis-backed durable queue    |
| Desktop Distribution      | Electron, future phase        |
| Unit Testing              | Vitest                        |
| Browser Testing           | Playwright                    |

### 4.1 Technology Selection Status

React, Material UI, Three.js, and React Three Fiber
are the selected frontend technologies.

OpenCascade.js is the proposed exact geometry kernel.

The following remain unverified:

- OpenCascade.js package version.
- Compatible OCCT version.
- Required native bindings.
- WASM build size.
- Browser memory consumption.
- STEP reader and writer availability.
- BREP reader and writer availability.
- STL reader and writer availability.
- Thread-enabled build compatibility.
- Native object ownership behavior.
- Distribution licensing obligations.

No production dependency version shall be selected
solely on the basis of this document.

---

## 5. CAD Engine Design Principles

The CAD architecture must follow these principles:

1. Exact geometry is authoritative.
2. Rendering geometry is derived.
3. CAD operations execute outside the UI thread.
4. Geometry commands are versioned.
5. Parametric feature graphs are serializable.
6. Native kernel handles are temporary.
7. Geometry operations are deterministic within
   documented numerical tolerances.
8. Failed operations preserve the last valid model.
9. Approved project revisions remain immutable.
10. Manufacturing exports require validation.
11. Browser recovery data is not authoritative.
12. Security authorization remains server-side.
13. Geometry capabilities are verified individually.
14. Rendering success does not prove geometric validity.

---

## 6. High-Level Architecture

### 6.1 Application Architecture

    React Application
          |
          +-- Material UI
          |
          +-- Redux Application State
          |
          +-- Zustand Workspace State
          |
          +-- TanStack Query
          |
          +-- CAD Command Dispatcher
                    |
                    v
              Kernel Client
                    |
                    v
              Geometry Worker
                    |
                    +-- Protocol Validator
                    +-- Command Scheduler
                    +-- Feature Evaluator
                    +-- Native Object Registry
                    +-- Geometry Validator
                    +-- Tessellation Service
                    +-- Import/Export Adapter
                    |
                    v
              OpenCascade.js
                    |
                    v
              WebAssembly Runtime

### 6.2 Rendering Architecture

    Exact B-rep Geometry
              |
              v
       Tessellation Service
              |
              v
       Transferable Mesh Buffers
              |
              v
       Three.js BufferGeometry
              |
              v
       React Three Fiber Scene
              |
              v
       Interactive CAD Viewport

### 6.3 Production Export Architecture

    Saved Project Revision
              |
              v
       Backend Authorization
              |
              v
       Durable Geometry Job
              |
              v
       Isolated Geometry Worker
              |
              v
       Exact Geometry Regeneration
              |
              v
       Manufacturing Validation
              |
              v
       Export Artifact Generation
              |
              v
       Artifact Checksum
              |
              v
       Private Object Storage
              |
              v
       Authorized Download

Production exports must not depend exclusively on
browser-generated meshes or client-side validation.

---

## 7. Exact Geometry Versus Rendering Geometry

### 7.1 Exact B-rep Geometry

Boundary representation describes solid geometry using
topological entities and mathematical geometry.

Typical entities include:

- Vertex.
- Edge.
- Wire.
- Face.
- Shell.
- Solid.
- Compound.
- CompSolid.

Typical geometric definitions include:

- Lines.
- Circles.
- Ellipses.
- B-spline curves.
- Planes.
- Cylindrical surfaces.
- Conical surfaces.
- Spherical surfaces.
- Toroidal surfaces.
- B-spline surfaces.

Exact geometry supports engineering operations such as:

- Boolean union.
- Boolean subtraction.
- Boolean intersection.
- Extrusion.
- Revolution.
- Sweep.
- Loft.
- Fillet.
- Chamfer.
- Surface evaluation.
- Mass property calculation.
- Topological validation.

The term exact geometry refers to the mathematical
representation used by the CAD kernel.

It does not imply infinite numerical precision or
freedom from floating-point errors.

### 7.2 Tessellated Geometry

Three.js renders triangle-based geometry.

Typical mesh data includes:

- Vertex positions.
- Triangle indices.
- Vertex normals.
- Optional UV coordinates.
- Optional vertex colors.
- Bounding boxes.
- Face identification mappings.

Tessellated meshes are generated from exact geometry
using configurable approximation tolerances.

Meshes are not authoritative for:

- Parametric feature regeneration.
- Exact Boolean modelling.
- Exact wall thickness calculations.
- Exact volume calculations.
- Manufacturing approval.
- STEP geometry reconstruction.

### 7.3 Geometry Authority Rules

| Geometry Type                   | Authoritative              | Persisted          |
| ------------------------------- | -------------------------- | ------------------ |
| Parametric feature graph        | Design intent              | Yes                |
| Validated B-rep artifact        | Exact evaluated geometry   | Yes, when required |
| Three.js mesh                   | No                         | No, by default     |
| Native WASM handle              | No                         | Never              |
| WASM memory buffer              | No                         | Never              |
| Thumbnail                       | No                         | Optional           |
| Manufacturing validation result | Revision-specific evidence | Yes                |

A feature graph containing imported geometry must also
reference immutable source geometry artifacts.

A feature graph alone may not be sufficient to
reconstruct imported models.

### 7.4 Prohibited Geometry Practices

Do not:

- Treat a Three.js mesh as an exact solid.
- Automatically convert arbitrary STL files into
  valid manufacturing B-rep solids.
- Calculate manufacturing-certified weight from an
  unvalidated display mesh.
- Store native OpenCascade pointers in project JSON.
- Persist raw WebAssembly memory.
- Use visual appearance as proof of valid topology.
- Reuse a validation result after geometry changes.

---

## 8. OpenCascade.js Feasibility

### 8.1 Proposed Capabilities

The following operations must be evaluated against
the selected OpenCascade.js build.

| Capability                 | Required Phase | Status  |
| -------------------------- | -------------- | ------- |
| WASM initialization        | Phase 4        | Pending |
| Point and vector creation  | Phase 4        | Pending |
| Coordinate transformations | Phase 4        | Pending |
| Box creation               | Phase 4        | Pending |
| Cylinder creation          | Phase 4        | Pending |
| Sphere creation            | Phase 4        | Pending |
| Torus creation             | Phase 4        | Pending |
| Solid validation           | Phase 4        | Pending |
| Boolean subtraction        | Phase 4        | Pending |
| Boolean union              | Phase 4        | Pending |
| Boolean intersection       | Phase 4        | Pending |
| Tessellation               | Phase 4        | Pending |
| Bounding box calculation   | Phase 4        | Pending |
| Exact volume calculation   | Phase 4        | Pending |
| STEP import                | Phase 4        | Pending |
| STEP export                | Phase 4        | Pending |
| STL export                 | Phase 4        | Pending |
| BREP exchange              | Phase 4        | Pending |
| Extrusion                  | Phase 6        | Pending |
| Revolution                 | Phase 6        | Pending |
| Sweep                      | Phase 6        | Pending |
| Loft                       | Phase 6        | Pending |
| Fillet                     | Phase 6        | Pending |
| Chamfer                    | Phase 6        | Pending |
| Advanced surface modelling | Phase 12       | Pending |
| Manufacturing validation   | Phase 14       | Pending |

### 8.2 Candidate Native APIs

The following OCCT API families are candidates.

Actual JavaScript bindings and constructor overloads
must be inspected before use.

#### Geometry

- gp_Pnt
- gp_Vec
- gp_Dir
- gp_Ax1
- gp_Ax2
- gp_Trsf

#### Primitive Creation

- BRepPrimAPI_MakeBox
- BRepPrimAPI_MakeCylinder
- BRepPrimAPI_MakeSphere
- BRepPrimAPI_MakeCone
- BRepPrimAPI_MakeTorus

#### Topology

- TopoDS_Shape
- TopoDS_Vertex
- TopoDS_Edge
- TopoDS_Wire
- TopoDS_Face
- TopoDS_Shell
- TopoDS_Solid
- TopExp_Explorer

#### Sketch Construction

- BRepBuilderAPI_MakeVertex
- BRepBuilderAPI_MakeEdge
- BRepBuilderAPI_MakeWire
- BRepBuilderAPI_MakeFace

#### Boolean Operations

- BRepAlgoAPI_Fuse
- BRepAlgoAPI_Cut
- BRepAlgoAPI_Common

#### Feature Modelling

- BRepPrimAPI_MakePrism
- BRepPrimAPI_MakeRevol
- BRepOffsetAPI_MakePipe
- BRepOffsetAPI_ThruSections
- BRepFilletAPI_MakeFillet
- BRepFilletAPI_MakeChamfer

#### Validation and Repair

- BRepCheck_Analyzer
- ShapeFix_Shape

#### Tessellation

- BRepMesh_IncrementalMesh
- BRep_Tool
- Poly_Triangulation

#### Mass Properties

- GProp_GProps
- BRepGProp
- BRepBndLib
- Bnd_Box

#### Data Exchange

- STEPControl_Reader
- STEPControl_Writer
- StlAPI_Reader
- StlAPI_Writer
- BRepTools

These names identify native OCCT API families.

Their presence in a particular OpenCascade.js package
is not guaranteed.

---

## 9. WASM Runtime Architecture

### 9.1 Runtime Initialization

The geometry worker must own the WASM instance.

Initialization sequence:

1. Validate runtime configuration.
2. Verify WebAssembly availability.
3. Verify worker availability.
4. Verify configured asset URLs.
5. Load the selected JavaScript module.
6. Resolve the corresponding WASM binary.
7. Initialize the native runtime.
8. Inspect required native bindings.
9. Execute a minimal geometry smoke test.
10. Publish verified capabilities.
11. Mark the worker ready.

The UI must remain responsive throughout initialization.

### 9.2 Runtime States

Proposed kernel states:

- uninitialized
- initializing
- ready
- degraded
- unavailable
- restarting
- failed
- disposed

Existing cadConstants.js values must be reused when
equivalent states already exist.

### 9.3 Runtime Configuration

The following are initial configuration targets
derived from the application foundation.

| Property                  | Initial Target          |
| ------------------------- | ----------------------- |
| Engine                    | opencascade             |
| Engine Version            | Unselected              |
| Protocol Version          | 1                       |
| Feature Schema Version    | 1                       |
| Lazy Initialization       | Enabled                 |
| Initialization Timeout    | 60 seconds              |
| Initial WASM Memory       | 128 MiB                 |
| Maximum WASM Memory       | 1024 MiB                |
| Worker Type               | Module                  |
| Concurrent Native Jobs    | 1                       |
| Maximum Queued Jobs       | 20                      |
| Default Operation Timeout | 30 seconds              |
| Export Timeout            | 120 seconds             |
| Worker Restart Attempts   | 2                       |
| Worker Restart Delay      | 1000 milliseconds       |
| Multithreading            | Disabled initially      |
| SIMD                      | Disabled until verified |

These values are configuration intentions.

The selected WASM build must explicitly support the
requested memory and runtime configuration.

JavaScript configuration alone cannot guarantee
compiled WASM memory limits.

### 9.4 Asset Structure

Proposed local asset structure:

    web/
      public/
        wasm/
          opencascade.js
          opencascade.wasm
          manifest.json

The final loader and binary filenames depend on the
selected package and build strategy.

The loader must resolve assets using the existing
wasmConfig and public asset URL helpers.

### 9.5 WASM Asset Manifest

The future asset manifest should contain:

    {
      "engine": "opencascade",
      "engineVersion": null,
      "occtVersion": null,
      "buildId": null,
      "protocolVersion": 1,
      "loader": "opencascade.js",
      "binary": "opencascade.wasm",
      "sha256": null,
      "threaded": false,
      "simd": false,
      "licenseVerified": false
    }

This is a proposed manifest contract.

Null values must be replaced with verified build
metadata before production distribution.

### 9.6 Hosting Requirements

WASM assets must be served with:

- HTTPS in production.
- application/wasm MIME type for WASM binaries.
- Correct JavaScript module MIME types.
- Appropriate cache headers.
- Versioned or content-addressed asset URLs.
- Compatible Content Security Policy.
- Same-origin hosting by default.
- Appropriate cross-origin resource policies.

Do not weaken the entire application security policy
solely to make an experimental WASM build execute.

---

## 10. Web Worker Architecture

### 10.1 Worker Responsibilities

The geometry worker owns:

- WASM initialization.
- Native geometry objects.
- Geometry command execution.
- Feature graph evaluation.
- Exact solid validation.
- Geometry tessellation.
- Bounding box calculations.
- Mass property calculations.
- Import and export operations.
- Native object disposal.
- Worker-local geometry cache.
- Runtime diagnostics.

### 10.2 Main Thread Responsibilities

The main thread owns:

- React rendering.
- Material UI components.
- User interactions.
- Camera controls.
- Selection interactions.
- Workspace state.
- Feature graph editing.
- Command dispatch.
- Recovery scheduling.
- Rendering mesh lifecycle.
- User notifications.
- Project metadata communication.

### 10.3 Worker Restrictions

The worker must not:

- Access the DOM.
- Access localStorage.
- Render Material UI components.
- Import React application components.
- Manage authentication sessions.
- Store authentication credentials.
- Perform unauthorized remote requests.
- Persist native object pointers.
- Return native OpenCascade objects.
- Mutate Redux or Zustand state directly.

### 10.4 Worker Lifecycle

    Created
       |
       v
    Initializing
       |
       +---- Failure ----> Failed
       |
       v
      Ready
       |
       v
    Executing
       |
       +---- Recoverable Error ----> Ready
       |
       +---- Fatal Error ----------> Restarting
       |
       v
      Ready
       |
       v
     Disposed

### 10.5 Worker Restart

When a fatal worker error occurs:

1. Stop accepting new geometry commands.
2. Reject or invalidate pending requests.
3. Terminate the failed worker.
4. Increment the worker generation.
5. Invalidate all previous native geometry identifiers.
6. Initialize a replacement worker.
7. Restore the latest valid feature graph.
8. Regenerate required exact geometry.
9. Rebuild derived rendering meshes.
10. Resume workspace operations.

The application must never reuse a native identifier
from an earlier worker generation.

---

## 11. Geometry Command Protocol

### 11.1 Protocol Requirements

The command protocol must be:

- Versioned.
- Serializable.
- Schema-validated.
- Explicitly typed.
- Correlated by request identifier.
- Scoped to a project and revision.
- Protected against stale results.
- Compatible with transferable buffers.
- Independent of React components.
- Independent of native pointer addresses.

### 11.2 Protocol Version

Initial protocol version:

    1

Protocol compatibility must be checked before command
execution.

Unsupported versions must be rejected explicitly.

### 11.3 Proposed Command Categories

#### Lifecycle Commands

- initialize
- getCapabilities
- getDiagnostics
- ping
- cancel
- dispose

#### Primitive Commands

- createBox
- createCylinder
- createSphere
- createCone
- createTorus

#### Transformation Commands

- translate
- rotate
- scale
- mirror
- transform

#### Sketch Commands

- createPoint
- createLine
- createCircle
- createRectangle
- createArc
- createSpline
- createWire
- createFace

#### Modelling Commands

- extrude
- revolve
- sweep
- loft
- fillet
- chamfer

#### Boolean Commands

- union
- subtract
- intersect

#### Geometry Commands

- validateGeometry
- calculateBoundingBox
- calculateVolume
- calculateSurfaceArea
- calculateMassProperties
- tessellate
- regenerateFeatureGraph

#### Exchange Commands

- importSTEP
- exportSTEP
- importSTL
- exportSTL
- importBREP
- exportBREP

#### Resource Commands

- releaseGeometry
- releaseProjectGeometry
- clearGeometryCache

These command names are proposed protocol identifiers.

They must be reconciled with existing CAD constants
during Step 1.6.2.

Unsupported commands must return a structured error.

### 11.4 Request Envelope

Example request:

    {
      "protocolVersion": 1,
      "messageType": "request",
      "requestId": "request-001",
      "workerGeneration": 1,
      "projectId": "project-001",
      "revisionId": "revision-001",
      "workspaceGeneration": 1,
      "modelVersion": 12,
      "command": "createCylinder",
      "payload": {
        "radiusMm": 9,
        "heightMm": 3,
        "origin": [0, 0, 0],
        "axis": [0, 0, 1]
      }
    }

### 11.5 Successful Response Envelope

    {
      "protocolVersion": 1,
      "messageType": "response",
      "requestId": "request-001",
      "workerGeneration": 1,
      "projectId": "project-001",
      "revisionId": "revision-001",
      "workspaceGeneration": 1,
      "modelVersion": 12,
      "status": "success",
      "result": {
        "geometryId": "geometry-001",
        "geometryType": "solid",
        "validationStatus": "passed"
      }
    }

The response above is illustrative.

It does not represent an executed geometry operation.

### 11.6 Error Response Envelope

    {
      "protocolVersion": 1,
      "messageType": "response",
      "requestId": "request-001",
      "workerGeneration": 1,
      "status": "error",
      "error": {
        "code": "INVALID_GEOMETRY",
        "message": "Geometry validation failed.",
        "recoverable": true
      }
    }

### 11.7 Progress Event

    {
      "protocolVersion": 1,
      "messageType": "progress",
      "requestId": "request-001",
      "workerGeneration": 1,
      "stage": "tessellation",
      "progress": 0.65
    }

Progress values must be between 0 and 1.

Progress must be reported only when the operation
provides meaningful progress information.

Do not fabricate progress percentages for opaque
native operations.

### 11.8 Error Codes

Proposed error codes:

- INVALID_PROTOCOL_VERSION
- INVALID_MESSAGE
- INVALID_COMMAND
- INVALID_PARAMETERS
- UNSUPPORTED_COMMAND
- KERNEL_NOT_INITIALIZED
- KERNEL_INITIALIZATION_FAILED
- KERNEL_UNAVAILABLE
- WORKER_UNAVAILABLE
- WORKER_TERMINATED
- WORKER_GENERATION_MISMATCH
- WORKSPACE_GENERATION_MISMATCH
- PROJECT_MISMATCH
- REVISION_MISMATCH
- STALE_MODEL_VERSION
- GEOMETRY_NOT_FOUND
- INVALID_GEOMETRY
- INVALID_TOPOLOGY
- INVALID_TRANSFORMATION
- INVALID_SKETCH
- BOOLEAN_OPERATION_FAILED
- TESSELLATION_FAILED
- IMPORT_FAILED
- EXPORT_FAILED
- UNSUPPORTED_FORMAT
- RESOURCE_LIMIT_EXCEEDED
- MEMORY_LIMIT_EXCEEDED
- QUEUE_LIMIT_EXCEEDED
- OPERATION_TIMEOUT
- OPERATION_CANCELLED
- NATIVE_EXCEPTION
- INTERNAL_ERROR

### 11.9 Stale Response Protection

A geometry result may be applied only when:

- The request is still active.
- The worker generation matches.
- The workspace generation matches.
- The project identifier matches.
- The revision identifier matches.
- The model version matches.
- The request has not been cancelled.
- The application session remains valid.

Stale rendering buffers must be discarded.

Any associated native geometry must be released
when ownership can be safely identified.

---

## 12. Geometry Command Scheduling

### 12.1 Scheduling Policy

The initial worker uses a single native execution queue.

The scheduler must support:

- FIFO ordering for dependent mutations.
- Request correlation.
- Bounded queue size.
- Request cancellation.
- Operation timeouts.
- Duplicate request rejection.
- Workspace generation invalidation.
- Project-specific resource cleanup.

Interactive previews may be coalesced when intermediate
results are no longer required.

Dependent modelling operations must not be reordered.

### 12.2 Cancellation Limitations

A synchronous native WASM operation may block the
worker event loop.

A cancellation message cannot interrupt such an
operation unless the selected runtime provides
cooperative cancellation.

Supported cancellation strategies:

1. Remove a queued command before execution.
2. Mark an executing request as obsolete.
3. Discard its result when execution completes.
4. Use verified native progress interruption support.
5. Terminate and rebuild the worker when necessary.

Promise rejection alone does not stop native execution.

### 12.3 Timeout Handling

When an operation exceeds its timeout:

- Reject the pending application request.
- Prevent the result from mutating the workspace.
- Determine whether the worker remains responsive.
- Terminate the worker if hard cancellation is required.
- Rebuild from the last valid feature graph.

Do not mark an interrupted operation as committed.

---

## 13. Native Memory Management

### 13.1 Ownership Model

Every native object must have a documented owner.

Ownership categories:

- Temporary operation object.
- Persistent worker geometry object.
- Borrowed native reference.
- Cached geometry object.
- Imported geometry object.
- Export operation object.

Native object ownership must be verified against
the selected OpenCascade.js bindings.

### 13.2 Native Object Registry

The worker should maintain a registry containing:

    {
      "geometryId": "geometry-001",
      "projectId": "project-001",
      "revisionId": "revision-001",
      "workerGeneration": 1,
      "geometryType": "solid",
      "referenceCount": 1,
      "createdAt": 0,
      "lastAccessedAt": 0
    }

The actual native handle remains worker-local.

It must not be serialized or returned to the UI.

### 13.3 Disposal Rules

Every native operation must use explicit cleanup.

Conceptual pattern:

    function executeNativeOperation(kernel, parameters) {
      const ownedObjects = [];

      try {
        const operation = createOperation(
          kernel,
          parameters
        );

        ownedObjects.push(operation);

        const result = evaluateOperation(operation);

        validateResult(result);

        return transferResultOwnership(result);
      } finally {
        for (
          let index = ownedObjects.length - 1;
          index >= 0;
          index -= 1
        ) {
          disposeOwnedObject(ownedObjects[index]);
        }
      }
    }

This is architectural pseudocode.

Actual constructor, result ownership, and disposal
methods must be verified for the selected bindings.

### 13.4 Disposal Requirements

- Dispose temporary native wrappers.
- Dispose failed operation results.
- Dispose replaced geometry.
- Release geometry when projects close.
- Release geometry during logout.
- Release cache entries when evicted.
- Avoid disposing borrowed references incorrectly.
- Avoid double disposal.
- Avoid use-after-disposal.
- Avoid retaining unnecessary native wrappers.
- Do not rely on JavaScript garbage collection alone.

### 13.5 WASM Memory Growth

WASM linear memory may grow during execution.

Released native allocations may become reusable without
reducing the total WASM memory capacity.

Therefore:

- WASM capacity is not equivalent to live allocations.
- Stable capacity does not prove absence of leaks.
- Growing capacity does not independently prove a leak.
- Native allocation diagnostics are required where available.
- Memory tests must include repeated operation cycles.

Typed-array views referencing WASM memory may become
invalid after memory growth.

Do not retain long-lived views into mutable WASM memory.

### 13.6 Resource Limits

Initial application limits:

| Resource                   | Proposed Limit |
| -------------------------- | -------------: |
| Workspace Objects          |           1000 |
| Parametric Features        |           5000 |
| Mesh Vertices              |        1000000 |
| Mesh Triangles             |        2000000 |
| Geometry Cache Entries     |             50 |
| Geometry Cache Budget      |        128 MiB |
| Geometry Cache TTL         |     10 minutes |
| WASM Memory Target Maximum |       1024 MiB |
| Import File Size           |          50 MB |
| Export File Size           |         100 MB |

These are initial application limits, not guarantees
of safe operation on every browser or device.

Use the existing configured byte values at runtime.

A worker must reject operations exceeding its verified
resource budget.

---

## 14. Three.js Integration

### 14.1 Rendering Responsibilities

Three.js is responsible for:

- Rendering tessellated geometry.
- Scene management.
- Camera management.
- Lighting.
- Material previews.
- Raycasting.
- Selection highlighting.
- Transform gizmos.
- Grid rendering.
- XYZ axis rendering.
- Bounding box visualization.
- Measurement overlays.
- Geometry visibility.
- Viewport interaction.

Three.js is not the exact CAD modelling authority.

### 14.2 BufferGeometry Contract

Required rendering buffers:

| Buffer    | Type         |               Components |
| --------- | ------------ | -----------------------: |
| positions | Float32Array |                        3 |
| normals   | Float32Array |                        3 |
| indices   | Uint32Array  |                        1 |
| uvs       | Float32Array |              2, optional |
| faceIds   | Uint32Array  | 1 per triangle, optional |

Required metadata:

- geometryId
- projectId
- revisionId
- workerGeneration
- modelVersion
- vertexCount
- triangleCount
- boundingBox
- tessellationQuality
- coordinateSystem
- lengthUnit

### 14.3 Buffer Validation

Before creating BufferGeometry:

- Validate typed-array types.
- Validate buffer lengths.
- Validate vertex counts.
- Validate triangle counts.
- Reject non-finite positions.
- Reject non-finite normals.
- Reject out-of-range indices.
- Validate optional attribute lengths.
- Validate configured memory limits.
- Reject stale geometry results.

### 14.4 Transferable Buffers

Large rendering buffers should be transferred rather
than cloned between the worker and the main thread.

Conceptual example:

    self.postMessage(
      {
        messageType: 'mesh',
        requestId,
        positions,
        normals,
        indices
      },
      [
        positions.buffer,
        normals.buffer,
        indices.buffer
      ]
    );

The worker must transfer independently owned buffers.

Do not transfer the WebAssembly linear memory buffer.

Transferred buffers become detached from the sender.

The worker must not continue using detached buffers.

### 14.5 Rendering Geometry Disposal

When replacing a mesh:

1. Remove the old mesh from the scene.
2. Release its BufferGeometry when no longer shared.
3. Release unshared materials.
4. Release unshared textures.
5. Release unused render targets.
6. Remove event listeners.
7. Release references from workspace caches.

Shared rendering resources require explicit ownership
or reference counting.

Do not dispose resources still used by another mesh.

---

## 15. React Three Fiber Integration

### 15.1 Viewport Architecture

    CadViewport
        |
        +-- Canvas
        |
        +-- CadScene
        |
        +-- CadCamera
        |
        +-- CadLighting
        |
        +-- CadGrid
        |
        +-- CadAxisIndicator
        |
        +-- CadGeometryRenderer
        |
        +-- CadSelectionOverlay
        |
        +-- CadTransformControls
        |
        +-- CadMeasurementOverlay

### 15.2 Rendering Policy

The default rendering policy is demand-based rendering.

Invalidate the viewport when:

- Geometry changes.
- Camera changes.
- Selection changes.
- Material changes.
- Visibility changes.
- Theme changes.
- Grid preferences change.
- Transform previews change.
- Measurement overlays change.

Continuous rendering should be enabled only when
required by an active interaction or animation.

### 15.3 Initial Renderer Configuration

| Property                   | Initial Value    |
| -------------------------- | ---------------- |
| WebGL Version              | WebGL 2          |
| Antialiasing               | Enabled          |
| Alpha                      | Disabled         |
| Preserve Drawing Buffer    | Disabled         |
| Power Preference           | High Performance |
| Minimum Device Pixel Ratio | 1                |
| Maximum Device Pixel Ratio | 2                |
| Default Render Mode        | Demand           |
| Target Frame Rate          | 60 FPS           |
| Adaptive Quality           | Enabled          |
| Context Recovery           | Enabled          |

Runtime values must come from appConfig.js.

### 15.4 React State Restrictions

Do not:

- Store native geometry objects in React state.
- Store large mesh buffers in Redux.
- Serialize Three.js scene objects into project JSON.
- Dispatch Redux actions every animation frame.
- Trigger complete React tree updates during pointer movement.
- Recreate BufferGeometry on every React render.
- Recreate shared materials unnecessarily.

High-frequency transient interaction state should use
appropriate refs or narrowly subscribed workspace state.

### 15.5 Accessibility Integration

The viewport must support:

- Keyboard-accessible tools.
- Accessible tool names.
- Visible focus indicators.
- Reduced motion preferences.
- High contrast overlays.
- Text-based object selection.
- Text-based coordinate information.
- Non-color-only validation indicators.

A WebGL canvas alone is not an accessible representation
of the complete CAD workspace.

---

## 16. Coordinate System

### 16.1 Canonical World Coordinates

JewelCAD Studio uses:

- Right-handed coordinate system.
- Positive X axis.
- Positive Y axis.
- Positive Z axis.
- Z-up world orientation.
- XY default sketch plane.

### 16.2 Axis Colors

| Axis | Color   |
| ---- | ------- |
| X    | #EF4444 |
| Y    | #22C55E |
| Z    | #3B82F6 |

Axis colors must be obtained from the existing
centralized configuration and CAD theme.

Axis labels must accompany color indicators.

### 16.3 Three.js Coordinate Adaptation

Three.js commonly uses Y-up camera and object defaults.

JewelCAD Studio must explicitly configure its camera,
controls, helpers, and scene conventions for Z-up.

Conceptual configuration:

    camera.up.set(0, 0, 1);

The actual grid helper must be oriented to the XY plane.

Do not apply a global geometry rotation without
documenting its coordinate transformation.

### 16.4 Standard Views

| View      | Camera Direction From Target |
| --------- | ---------------------------- |
| Front     | [0, -1, 0]                   |
| Back      | [0, 1, 0]                    |
| Top       | [0, 0, 1]                    |
| Bottom    | [0, 0, -1]                   |
| Left      | [-1, 0, 0]                   |
| Right     | [1, 0, 0]                    |
| Isometric | [1, -1, 1]                   |

Top and bottom views require a non-collinear camera
up vector.

For example:

- Top view screen-up direction: positive Y.
- Bottom view screen-up direction: negative Y.

View orientation must be verified using axis-labelled
reference geometry.

### 16.5 Initial Camera

| Property                 | Value        |
| ------------------------ | ------------ |
| Type                     | Perspective  |
| Position                 | [35, 35, 35] |
| Target                   | [0, 0, 0]    |
| Field of View            | 45 degrees   |
| Near Plane               | 0.1 mm       |
| Far Plane                | 10000 mm     |
| Minimum Orbit Distance   | 1 mm         |
| Maximum Orbit Distance   | 1000 mm      |
| Orthographic View Height | 50 mm        |

The rendering adapter must convert camera parameters
to the units expected by Three.js.

Three.js camera FOV is expressed in degrees even
though canonical CAD angles are radians.

---

## 17. Canonical Measurement Units

### 17.1 Unit Definitions

| Measurement     | Canonical Unit |
| --------------- | -------------- |
| Length          | mm             |
| Angle           | rad            |
| Area            | mm2            |
| Volume          | mm3            |
| Mass            | g              |
| Density         | g/cm3          |
| Gemstone Weight | ct             |

### 17.2 Conversion Rules

    1 cm = 10 mm

    1 m = 1000 mm

    1 in = 25.4 mm

    1 cm2 = 100 mm2

    1 cm3 = 1000 mm3

    1 kg = 1000 g

    1 ct = 0.2 g

    radians = degrees * PI / 180

    degrees = radians * 180 / PI

### 17.3 Geometry Precision

Geometry calculations must retain full available
floating-point precision.

Display rounding must not modify stored geometry.

Example:

    Internal dimension:
    18.123456789 mm

    Display dimension:
    18.123 mm

    Stored dimension:
    18.123456789 mm

### 17.4 Unit Integration

Use existing conversion utilities from:

    web/src/constants/units.js

Do not duplicate runtime unit conversion functions
inside individual CAD tools.

Import and export adapters must normalize external
units to canonical millimeters.

---

## 18. Numerical Tolerances

### 18.1 Initial Tolerance Configuration

| Tolerance                     | Initial Value |
| ----------------------------- | ------------: |
| Geometry Tolerance            |     0.0001 mm |
| Linear Tolerance              |      0.001 mm |
| Angular Tolerance             |    0.0001 rad |
| Point Merge Tolerance         |      0.001 mm |
| Curve Join Tolerance          |      0.001 mm |
| Reference Dimension Tolerance |       0.01 mm |
| Reference Volume Tolerance    |      0.01 mm3 |
| Minimum Feature Size          |       0.01 mm |
| Maximum Model Dimension       |       1000 mm |

These are provisional engineering configuration
values inherited from the application foundation.

They are not manufacturing-certified tolerances.

### 18.2 Tolerance Categories

The system must distinguish:

- Kernel modelling tolerance.
- Sketch constraint tolerance.
- Point coincidence tolerance.
- Boolean operation tolerance.
- Tessellation approximation tolerance.
- Measurement display precision.
- Import healing tolerance.
- Manufacturing process tolerance.

These values must not be treated as interchangeable.

### 18.3 Tolerance Rules

- Do not use Number.EPSILON as a universal CAD tolerance.
- Do not compare geometric coordinates using exact equality.
- Reject NaN and infinite values.
- Validate dimensions before native execution.
- Apply documented absolute and relative tolerances.
- Preserve model scale information.
- Do not silently increase tolerances to force success.
- Record tolerance changes in operation diagnostics.

### 18.4 Reference Comparison

Conceptual comparison:

    absoluteError = abs(actual - expected)

    allowedError = max(
      absoluteTolerance,
      relativeTolerance * abs(expected)
    )

    passed = absoluteError <= allowedError

Each fixture must define its own approved comparison
criteria.

### 18.5 Manufacturing Tolerances

Manufacturing tolerances depend on:

- Material.
- Alloy composition.
- Casting process.
- Printing process.
- Printer resolution.
- Finishing process.
- Gemstone dimensions.
- Setting technique.
- Manufacturer capabilities.

No universal manufacturing minimum wall thickness,
prong diameter, clearance, or shrinkage percentage
is approved by this document.

---

## 19. Tessellation Architecture

### 19.1 Tessellation Presets

| Quality | Linear Deflection | Angular Deflection |
| ------- | ----------------: | -----------------: |
| Preview |           0.15 mm |            0.5 rad |
| Low     |           0.15 mm |            0.5 rad |
| Medium  |           0.05 mm |            0.3 rad |
| High    |           0.01 mm |            0.1 rad |
| Export  |           0.01 mm |            0.1 rad |

Default viewport quality:

    medium

These presets are initial approximation settings.

The selected native meshing implementation must
verify their actual behavior.

### 19.2 Tessellation Workflow

1. Retrieve valid exact geometry.
2. Resolve tessellation configuration.
3. Generate native triangulation.
4. Traverse required faces.
5. Apply face location transformations.
6. Correct triangle winding for reversed faces.
7. Generate or transform normals.
8. Build independent typed-array buffers.
9. Validate buffer contents.
10. Validate configured resource limits.
11. Transfer buffers to the main thread.
12. Create Three.js BufferGeometry.

### 19.3 Tessellation Requirements

- Preserve canonical coordinates.
- Preserve face orientation.
- Produce valid triangle indices.
- Reject degenerate triangles where required.
- Maintain face identification mappings where possible.
- Support adaptive rendering quality.
- Avoid unnecessary mesh regeneration.
- Keep display tessellation separate from export tessellation.

### 19.4 Geometry Cache Identity

A tessellation cache entry must depend on:

- User scope.
- Organization scope.
- Project identifier.
- Revision identifier.
- Feature identifier.
- Geometry content checksum.
- Kernel version.
- Protocol version.
- Feature schema version.
- Tessellation settings.
- Relevant tolerance settings.

Do not reuse cached geometry after a relevant
dependency changes.

---

## 20. Boolean Operations

### 20.1 Supported Boolean Types

| Operation | Meaning                        |
| --------- | ------------------------------ |
| Union     | Combined volume of operands    |
| Subtract  | Remove tool volume from target |
| Intersect | Shared volume of operands      |

### 20.2 Boolean Preconditions

Before executing a Boolean operation:

- Verify operand identifiers.
- Verify worker generation.
- Verify project ownership scope.
- Verify operands exist.
- Verify required geometry types.
- Verify finite transformations.
- Verify input topology.
- Verify applicable tolerance configuration.
- Verify operation resource limits.

### 20.3 Boolean Execution

1. Resolve input geometry.
2. Create the native Boolean operation.
3. Execute the operation.
4. Inspect native completion status.
5. Inspect reported errors and warnings.
6. Retrieve the result.
7. Validate resulting topology.
8. Calculate required mass properties.
9. Evaluate expected result constraints.
10. Generate rendering tessellation.
11. Commit the valid feature result.
12. Dispose temporary native objects.

### 20.4 Boolean Failure Policy

When a Boolean operation fails:

- Preserve original operands.
- Preserve the last valid geometry.
- Do not commit an invalid result.
- Record structured diagnostics.
- Mark the feature as failed.
- Allow the designer to modify parameters.
- Release failed temporary geometry.

### 20.5 Boolean Edge Cases

Required tests:

- Disjoint solids.
- Fully overlapping solids.
- Partially overlapping solids.
- Identical operands.
- Tangent solids.
- Coincident faces.
- Coplanar faces.
- Nearly coincident geometry.
- Thin walls.
- Small intersection volumes.
- Empty subtraction result.
- Multi-solid result.
- Invalid input topology.

An empty result may be mathematically valid.

Its acceptance depends on the feature operation
and intended jewellery design.

### 20.6 Geometry Repair Policy

Automatic healing must not silently alter
manufacturing-critical dimensions.

Any repair operation must:

- Record the original geometry identity.
- Record repair settings.
- Record detected defects.
- Validate repaired geometry.
- Report significant geometry changes.
- Preserve the original imported artifact.
- Require approval when design intent changes.

---

## 21. Parametric Feature Graph

### 21.1 Purpose

The parametric feature graph stores editable design intent.

It enables:

- Feature regeneration.
- Parameter editing.
- Dependency tracking.
- Undo and redo.
- Project recovery.
- Revision comparison.
- Deterministic evaluation.
- Server-side geometry reconstruction.

### 21.2 Feature Graph Structure

Illustrative feature graph:

    {
      "schemaVersion": 1,
      "projectId": "project-001",
      "revisionId": "revision-001",
      "modelVersion": 1,
      "units": {
        "length": "mm",
        "angle": "rad"
      },
      "coordinateSystem": {
        "handedness": "right",
        "upAxis": "Z",
        "sketchPlane": "XY"
      },
      "features": [
        {
          "id": "feature-outer-cylinder",
          "type": "createCylinder",
          "dependencies": [],
          "parameters": {
            "radiusMm": 10.8,
            "heightMm": 3,
            "origin": [0, 0, 0],
            "axis": [0, 0, 1]
          },
          "suppressed": false
        },
        {
          "id": "feature-inner-cylinder",
          "type": "createCylinder",
          "dependencies": [],
          "parameters": {
            "radiusMm": 9,
            "heightMm": 3,
            "origin": [0, 0, 0],
            "axis": [0, 0, 1]
          },
          "suppressed": false
        },
        {
          "id": "feature-ring-shank",
          "type": "subtract",
          "dependencies": [
            "feature-outer-cylinder",
            "feature-inner-cylinder"
          ],
          "parameters": {
            "targetFeatureId": "feature-outer-cylinder",
            "toolFeatureId": "feature-inner-cylinder"
          },
          "suppressed": false
        }
      ],
      "outputFeatureIds": [
        "feature-ring-shank"
      ]
    }

This is a proposed illustrative graph.

The final runtime contract must conform to
project.schema.js and the approved feature schema.

### 21.3 Graph Validation

The evaluator must reject:

- Duplicate feature identifiers.
- Missing dependencies.
- Circular dependencies.
- Unsupported feature types.
- Invalid parameter values.
- Non-finite numbers.
- Invalid unit declarations.
- Invalid coordinate systems.
- Excessive graph depth.
- Excessive feature counts.
- Unauthorized external artifact references.
- Native pointers or runtime objects.
- Unsupported schema versions.

### 21.4 Evaluation Order

The graph must be evaluated in dependency order.

Use a deterministic topological ordering algorithm.

When a feature changes:

1. Identify the changed feature.
2. Identify all downstream dependencies.
3. Invalidate affected geometry cache entries.
4. Preserve unaffected valid geometry.
5. Regenerate affected features.
6. Validate generated geometry.
7. Publish a new valid model version.

### 21.5 Feature States

Proposed feature states:

- pending
- evaluating
- valid
- warning
- failed
- suppressed
- blocked
- stale

A feature depending on a failed or suppressed
required dependency must not execute as if that
dependency were valid.

### 21.6 Persistent Topology References

Native face and edge indices may change after
feature regeneration.

The system must not assume that face index 5 in one
model revision identifies the same face in another.

Persistent topology references require a strategy
based on:

- Feature identifiers.
- Operation history.
- Semantic subshape identifiers.
- Geometric signatures.
- Reference validation.
- Ambiguity detection.

Stable topology naming is a significant unresolved
CAD engineering requirement.

Advanced fillets, chamfers, gemstone settings, and
face-dependent operations must account for this risk.

### 21.7 Graph Persistence

Persist only serializable design information.

Allowed:

- Feature identifiers.
- Feature parameters.
- Dependency identifiers.
- Transformations.
- Sketch definitions.
- Constraint definitions.
- Material references.
- Source artifact references.
- Schema versions.
- Kernel version metadata.
- Revision metadata.

Prohibited:

- Native geometry handles.
- WASM pointers.
- Raw WASM memory.
- Authentication tokens.
- Three.js scene objects.
- React component instances.
- Large derived mesh buffers.

---

## 22. Jewellery Geometry Reference Fixtures

### 22.1 Fixture Policy

Analytical fixtures provide known mathematical
reference values.

They are used to evaluate:

- Primitive creation.
- Boolean correctness.
- Exact volume calculation.
- Bounding boxes.
- Unit consistency.
- Geometry transformations.
- Tessellation quality.
- Import and export round trips.

The values in this section are expected analytical
results, not measured CAD engine results.

### 22.2 Fixture CAD-001: Cube

Parameters:

    Width = 10 mm
    Depth = 10 mm
    Height = 10 mm

Expected volume:

    V = width * depth * height

    V = 1000 mm3

Expected surface area:

    A = 6 * 10 * 10

    A = 600 mm2

Expected bounding box dimensions:

    X = 10 mm
    Y = 10 mm
    Z = 10 mm

### 22.3 Fixture CAD-002: Cylinder

Parameters:

    Radius = 5 mm
    Height = 10 mm

Expected volume:

    V = PI * radius^2 * height

    V = 250 * PI

    V = 785.398163397448 mm3

Expected surface area:

    A = 2 * PI * radius * (radius + height)

    A = 150 * PI

    A = 471.238898038469 mm2

Expected bounding box dimensions:

    X = 10 mm
    Y = 10 mm
    Z = 10 mm

### 22.4 Fixture CAD-003: Sphere

Parameters:

    Radius = 5 mm

Expected volume:

    V = (4 / 3) * PI * radius^3

    V = 523.598775598299 mm3

Expected surface area:

    A = 4 * PI * radius^2

    A = 314.159265358979 mm2

Expected bounding box dimensions:

    X = 10 mm
    Y = 10 mm
    Z = 10 mm

### 22.5 Fixture CAD-004: Straight Ring Shank

This fixture represents a rectangular-section ring.

It is not a finished comfort-fit jewellery ring.

Parameters:

    Inner diameter = 18 mm
    Inner radius = 9 mm
    Radial thickness = 1.8 mm
    Outer radius = 10.8 mm
    Outer diameter = 21.6 mm
    Band width = 3 mm

Expected inner circumference:

    C = PI * innerDiameter

    C = 56.548667764616 mm

Expected volume:

    V = PI * (
      outerRadius^2 - innerRadius^2
    ) * bandWidth

    V = PI * (
      10.8^2 - 9^2
    ) * 3

    V = 106.92 * PI

    V = 335.899086521820 mm3

Expected surface area:

    A = 2 * PI * (
      outerRadius^2 - innerRadius^2
    ) + 2 * PI * bandWidth * (
      outerRadius + innerRadius
    )

    A = 190.08 * PI

    A = 597.153931594348 mm2

Expected bounding box dimensions:

    X = 21.6 mm
    Y = 21.6 mm
    Z = 3 mm

Expected solid count:

    1

Expected geometry properties:

- Valid closed solid.
- Positive volume.
- No unintended internal faces.
- Correct inner diameter.
- Correct outer diameter.
- Correct axial width.
- Correct radial thickness.

### 22.6 Ring Construction

Create an outer cylinder:

    Radius = 10.8 mm
    Height = 3 mm
    Axis = Z

Create an inner cylinder:

    Radius = 9 mm
    Height = 3 mm
    Axis = Z

Subtract the inner cylinder from the outer cylinder.

The initial fixture intentionally tests coincident
top and bottom operand planes.

A separate robustness fixture may extend the cutting
cylinder beyond both axial ends.

Any such extension must be documented.

### 22.7 Fixture CAD-005: Torus Ring

Parameters:

    Major radius = 10 mm
    Minor radius = 1 mm

Expected inner diameter:

    D = 2 * (majorRadius - minorRadius)

    D = 18 mm

Expected outer diameter:

    D = 2 * (majorRadius + minorRadius)

    D = 22 mm

Expected volume:

    V = 2 * PI^2 * majorRadius * minorRadius^2

    V = 20 * PI^2

    V = 197.392088021787 mm3

Expected surface area:

    A = 4 * PI^2 * majorRadius * minorRadius

    A = 40 * PI^2

    A = 394.784176043574 mm2

Expected bounding box dimensions:

    X = 22 mm
    Y = 22 mm
    Z = 2 mm

### 22.8 Fixture CAD-006: Overlapping Cubes

Cube A:

    Minimum = [0, 0, 0]
    Maximum = [10, 10, 10]

Cube B:

    Minimum = [5, 0, 0]
    Maximum = [15, 10, 10]

Expected individual volumes:

    Volume A = 1000 mm3
    Volume B = 1000 mm3

Expected intersection:

    5 * 10 * 10 = 500 mm3

Expected union:

    1000 + 1000 - 500 = 1500 mm3

Expected subtraction A minus B:

    1000 - 500 = 500 mm3

### 22.9 Fixture CAD-007: Translation

Input:

    Cube dimensions = [10, 10, 10]

    Translation = [5, -3, 2]

Expected properties:

- Volume remains 1000 mm3.
- Surface area remains 600 mm2.
- Bounding box shifts by the translation vector.
- Geometry remains valid.

### 22.10 Fixture CAD-008: Uniform Scaling

Input:

    Cube dimensions = [10, 10, 10]

    Scale factor = 2

Expected dimensions:

    [20, 20, 20]

Expected volume:

    1000 * 2^3 = 8000 mm3

Expected surface area:

    600 * 2^2 = 2400 mm2

### 22.11 Fixture CAD-009: Rotation

Input:

    Point = [10, 0, 0]

    Rotation axis = [0, 0, 1]

    Rotation angle = PI / 2 radians

Expected point:

    [0, 10, 0]

The comparison must use the configured numerical
tolerance rather than exact floating-point equality.

### 22.12 Fixture CAD-010: Invalid Geometry Inputs

Required rejection cases:

- Negative radius.
- Zero radius.
- Negative height.
- Zero height.
- Non-finite dimensions.
- Invalid axis vector.
- Zero-length direction vector.
- Unsupported geometry type.
- Dimensions exceeding configured limits.
- Invalid dependency identifiers.

### 22.13 Fixture Summary

| Fixture                | Expected Volume mm3 | Status       |
| ---------------------- | ------------------: | ------------ |
| CAD-001 Cube           |                1000 | Not Executed |
| CAD-002 Cylinder       |    785.398163397448 | Not Executed |
| CAD-003 Sphere         |    523.598775598299 | Not Executed |
| CAD-004 Ring Shank     |    335.899086521820 | Not Executed |
| CAD-005 Torus          |    197.392088021787 | Not Executed |
| CAD-006 Union          |                1500 | Not Executed |
| CAD-006 Subtraction    |                 500 | Not Executed |
| CAD-006 Intersection   |                 500 | Not Executed |
| CAD-007 Translation    |                1000 | Not Executed |
| CAD-008 Scaling        |                8000 | Not Executed |
| CAD-009 Rotation       |      Not Applicable | Not Executed |
| CAD-010 Invalid Inputs |            Rejected | Not Executed |

---

## 23. Weight Calculation Feasibility

### 23.1 Exact Metal Weight

Formula:

    volumeCm3 = volumeMm3 / 1000

    metalWeightG = volumeCm3 * densityGPerCm3

For the analytical straight ring fixture:

    volumeMm3 = 335.899086521820

    volumeCm3 = 0.335899086521820

Using an illustrative density of 19.32 g/cm3:

    weightG = 0.335899086521820 * 19.32

    weightG = approximately 6.48957 g

The density above is an illustrative pure-gold
reference, not a verified jewellery alloy density.

It must not be used as the default density for
18K, 14K, or other jewellery alloys.

### 23.2 Weight Requirements

Weight calculation requires:

- Valid exact solid geometry.
- Verified material density.
- Explicit material identifier.
- Material composition or grade.
- Correct volume units.
- Correct density units.
- Documented calculation method.

### 23.3 Estimated Weight

Mesh-based weight calculations may be offered
as estimates when explicitly enabled.

They must:

- Be labelled estimated.
- Identify the source mesh.
- Validate mesh suitability.
- Document approximation limitations.
- Never replace verified exact solid calculations.

---

## 24. STEP Exchange Feasibility

### 24.1 STEP Purpose

STEP is the preferred candidate format for
interoperable exact geometry exchange.

Typical extensions:

- .step
- .stp

### 24.2 STEP Import Requirements

- Validate file extension.
- Validate file size.
- Inspect file content.
- Detect supported STEP schema where possible.
- Detect or resolve source units.
- Import geometry using verified native bindings.
- Normalize geometry to millimeters.
- Validate imported topology.
- Record import warnings.
- Preserve original source artifact.
- Generate rendering tessellation.

### 24.3 STEP Export Requirements

- Verify exact geometry availability.
- Validate export capability.
- Validate source revision.
- Verify manufacturing export authorization.
- Select a supported STEP schema.
- Configure units explicitly.
- Generate the STEP artifact.
- Validate generated output.
- Calculate artifact checksum.
- Record engine version.
- Record export metadata.

### 24.4 STEP Round-Trip Test

    Analytical Ring
          |
          v
    Exact B-rep Geometry
          |
          v
       STEP Export
          |
          v
    Independent STEP Import
          |
          v
    Geometry Validation
          |
          v
    Reference Comparison

The imported result must be evaluated independently
from the original native geometry handle.

Compare:

- Solid count.
- Geometry validity.
- Bounding box dimensions.
- Exact volume.
- Relevant surface area.
- Inner diameter.
- Outer diameter.
- Band width.
- Unit consistency.

### 24.5 STEP Limitations

STEP exchange does not guarantee preservation of:

- Original feature graph.
- Undo history.
- Application-specific constraints.
- Stable native face identifiers.
- Jewellery-specific semantic metadata.
- Complete material metadata.
- Original manufacturing approval.

STEP capability remains pending until tested.

---

## 25. STL Exchange Feasibility

### 25.1 STL Purpose

STL represents triangulated surface geometry.

Typical use cases:

- 3D printing.
- Jewellery casting preparation.
- External mesh inspection.
- Manufacturing preview exchange.

### 25.2 STL Limitations

STL does not reliably encode:

- Length units.
- Exact mathematical surfaces.
- Parametric feature history.
- Material composition.
- Gemstone information.
- Manufacturing tolerances.
- Application-specific revision metadata.

An STL import must not be represented as recovered
exact parametric geometry.

### 25.3 STL Export Requirements

- Validate source exact geometry.
- Generate export-quality tessellation.
- Validate triangle orientation.
- Validate finite vertex positions.
- Validate degenerate triangle conditions.
- Validate manifold topology where required.
- Validate watertightness.
- Validate connected components.
- Check self-intersections where required.
- Record explicit export units.
- Generate binary or ASCII STL.
- Verify artifact readability.
- Calculate artifact checksum.

### 25.4 STL Mesh Validation

A manufacturing candidate mesh should satisfy:

- No invalid indices.
- No non-finite coordinates.
- No zero-area triangles beyond approved tolerance.
- No unintended open boundaries.
- Consistent triangle orientation.
- Positive enclosed volume.
- No unintended disconnected components.
- No unresolved self-intersections.

STL validation must account for duplicated vertex
coordinates in triangle-based file representations.

Vertex welding for validation must use a documented
tolerance.

A watertight mesh is not automatically manufacturable.

### 25.5 STL Unit Handling

The user must explicitly select source units when
importing a unitless STL file.

Supported import units should follow the existing
application configuration.

The normalized internal geometry uses millimeters.

Export metadata must identify the intended units,
even when the STL file itself cannot encode them.

### 25.6 STL Acceptance Status

    Pending

No STL manufacturing compatibility has been verified.

---

## 26. BREP Exchange Feasibility

### 26.1 BREP Purpose

BREP is a candidate format for storing and exchanging
native exact geometry representations.

Potential uses:

- Geometry checkpoints.
- Exact geometry caching.
- Server-generated geometry artifacts.
- Imported source geometry preservation.
- Internal CAD debugging.

### 26.2 BREP Requirements

- Verify native reader bindings.
- Verify native writer bindings.
- Validate format compatibility.
- Record kernel version.
- Record file checksum.
- Validate loaded topology.
- Validate source units or associated metadata.
- Verify geometry properties after round trip.

### 26.3 BREP Limitations

BREP compatibility may depend on:

- OCCT version.
- Serialization format version.
- Selected native build.
- Geometry representation.
- External application support.

BREP files must not replace the application's
parametric feature graph.

BREP exchange remains pending.

---

## 27. Import and Export Security

### 27.1 Input Validation

Every imported file is untrusted.

Validation must include:

- Maximum file size.
- Supported extension.
- Content inspection.
- Parser capability checks.
- Explicit unit handling.
- Geometry complexity limits.
- Processing timeout.
- Memory budget.
- Safe filename handling.
- Path traversal prevention.
- External reference restrictions.

### 27.2 Native Parser Isolation

Browser imports should execute inside the geometry worker.

Production server imports must execute in an isolated
processing environment with:

- Restricted filesystem access.
- Restricted network access.
- CPU limits.
- Memory limits.
- Execution time limits.
- Temporary working directories.
- Artifact cleanup.
- Structured error reporting.

A browser Web Worker improves responsiveness and
isolation from the DOM, but it is not a complete
security sandbox for untrusted native parsers.

### 27.3 Temporary File Management

When native readers or writers require a virtual
filesystem:

- Use generated temporary filenames.
- Do not trust uploaded filenames as paths.
- Limit temporary file sizes.
- Remove temporary files after processing.
- Avoid exposing unrelated files.
- Dispose temporary native resources.

### 27.4 Artifact Integrity

Persist artifact metadata containing:

- Artifact identifier.
- Project identifier.
- Revision identifier.
- Format.
- Byte length.
- SHA-256 checksum.
- Kernel version.
- Export configuration.
- Validation reference.
- Creation timestamp.

Checksums verify byte integrity.

They do not independently establish authorization,
geometric validity, or manufacturing safety.

---

## 28. Browser Compatibility

### 28.1 Proposed Browser Targets

| Browser         | Target                           | Status  |
| --------------- | -------------------------------- | ------- |
| Chrome Desktop  | Current supported stable release | Pending |
| Edge Desktop    | Current supported stable release | Pending |
| Firefox Desktop | Current supported stable release | Pending |
| Safari macOS    | Current supported stable release | Pending |
| Chrome Android  | Limited workspace feasibility    | Pending |
| Safari iOS      | Limited workspace feasibility    | Pending |
| Electron        | Future desktop phase             | Pending |

The exact tested browser versions must be recorded
during Phase 4.

### 28.2 Required Browser Features

- WebAssembly.
- Dedicated Web Workers.
- Module Workers.
- WebGL 2.
- Typed arrays.
- Transferable ArrayBuffers.
- ES module support.
- IndexedDB for local recovery.
- Web Crypto for checksums.
- Secure context for relevant production APIs.

### 28.3 Runtime Capability Detection

Detect capabilities at runtime.

Do not rely exclusively on browser names or
user-agent strings.

Required checks include:

    typeof WebAssembly !== 'undefined'

    typeof Worker !== 'undefined'

    typeof ArrayBuffer !== 'undefined'

    typeof Float32Array !== 'undefined'

    typeof Uint32Array !== 'undefined'

    typeof indexedDB !== 'undefined'

    typeof globalThis.crypto?.subtle !== 'undefined'

    globalThis.isSecureContext === true

    globalThis.crossOriginIsolated === true

Cross-origin isolation is required only for features
that depend on it.

WebGL 2 must be tested using actual context creation.

Module Worker support must be tested by successfully
creating and communicating with a worker.

### 28.4 Device Support Policy

Initial full modelling target:

- Desktop computers.
- Laptops.
- Modern supported browsers.
- Suitable GPU and memory resources.

Mobile modelling remains experimental.

Mobile devices may initially support:

- Project browsing.
- Geometry preview.
- Basic camera interaction.
- Review workflows.
- Measurement display.

Full mobile CAD authoring must not be advertised
until validated on representative devices.

---

## 29. WASM Multithreading Feasibility

### 29.1 Initial Policy

Multithreading remains disabled during the initial
single-worker feasibility implementation.

Initial execution model:

    One geometry worker
    One WASM runtime
    One native operation queue

### 29.2 Threading Requirements

A threaded WASM build may require:

- Emscripten pthread support.
- SharedArrayBuffer.
- Atomics.
- Cross-origin isolation.
- Compatible browser implementation.
- Compatible OCCT build.
- Compatible worker initialization.
- Verified native thread safety.

### 29.3 Cross-Origin Isolation

Typical response headers:

    Cross-Origin-Opener-Policy: same-origin

    Cross-Origin-Embedder-Policy: require-corp

Dependent resources must satisfy the selected
cross-origin embedding policy.

Alternative policies must be evaluated explicitly.

### 29.4 Integration Risks

Cross-origin isolation may affect:

- Third-party assets.
- Embedded content.
- Authentication popups.
- External image loading.
- CDN resources.
- Payment or external service integrations.

Do not enable cross-origin isolation globally without
testing the complete application.

### 29.5 Thread Safety

Multiple workers must not share mutable native
geometry handles unless explicitly supported.

Parallel execution must verify:

- Native library thread safety.
- Independent object ownership.
- Deterministic results.
- Resource consumption.
- Cancellation behavior.
- Error propagation.

### 29.6 Threading Acceptance

Enable multithreading only after:

- Single-thread feasibility passes.
- Thread-enabled build is available.
- Browser compatibility is verified.
- Security header integration is verified.
- Memory usage remains acceptable.
- Measurable performance improvement is demonstrated.

Current status:

    Not Evaluated

---

## 30. Performance Benchmark Plan

### 30.1 Benchmark Principles

Performance targets are provisional acceptance goals.

They are not measured results.

Every benchmark must record:

- Test identifier.
- Application commit.
- Kernel version.
- OCCT version.
- WASM build identifier.
- Browser and version.
- Operating system.
- CPU model.
- Available RAM.
- GPU model.
- Device pixel ratio.
- Geometry complexity.
- Tessellation settings.
- Sample count.
- Median duration.
- P95 duration.
- Maximum duration.
- Memory observations.
- Result status.

### 30.2 Proposed Reference Device

Initial desktop benchmark class:

- Modern 64-bit desktop or laptop.
- At least 4 logical CPU cores.
- At least 8 GB system RAM.
- WebGL 2 compatible GPU.
- Hardware acceleration enabled.

This is a proposed benchmark environment.

It is not a verified minimum system requirement.

### 30.3 Benchmark Targets

| ID       | Operation                   | Initial Target  | Status  |
| -------- | --------------------------- | --------------- | ------- |
| PERF-001 | Cold kernel initialization  | P95 <= 10 s     | Pending |
| PERF-002 | Warm kernel initialization  | P95 <= 3 s      | Pending |
| PERF-003 | Worker ping                 | P95 <= 50 ms    | Pending |
| PERF-004 | Simple primitive creation   | P95 <= 250 ms   | Pending |
| PERF-005 | Reference ring subtraction  | P95 <= 1000 ms  | Pending |
| PERF-006 | Ring tessellation           | P95 <= 500 ms   | Pending |
| PERF-007 | Exact ring volume           | P95 <= 250 ms   | Pending |
| PERF-008 | Simple STEP export          | P95 <= 5 s      | Pending |
| PERF-009 | Simple STEP import          | P95 <= 5 s      | Pending |
| PERF-010 | Simple STL export           | P95 <= 3 s      | Pending |
| PERF-011 | 100-feature regeneration    | P95 <= 5 s      | Pending |
| PERF-012 | Worker restart and recovery | P95 <= 15 s     | Pending |
| PERF-013 | Viewport interaction        | Target 60 FPS   | Pending |
| PERF-014 | Interactive frame duration  | Target 16.67 ms | Pending |
| PERF-015 | Large mesh transfer         | P95 <= 250 ms   | Pending |

### 30.4 Benchmark Methodology

For repeatable operation benchmarks:

1. Initialize the selected runtime.
2. Record environment metadata.
3. Execute five warm-up operations.
4. Execute at least thirty measured operations.
5. Dispose operation resources after each sample.
6. Record durations using performance.now().
7. Calculate median and P95.
8. Record failures separately.
9. Record memory observations.
10. Preserve benchmark evidence.

Cold initialization must be measured independently
without applying the warm-up procedure.

Cold initialization should distinguish:

- Network download duration.
- WASM compilation duration.
- Runtime initialization duration.
- Geometry smoke test duration.

### 30.5 Benchmark Result Format

    {
      "benchmarkId": "PERF-005",
      "status": "not_executed",
      "environment": {
        "browser": null,
        "browserVersion": null,
        "operatingSystem": null,
        "cpu": null,
        "ramGB": null,
        "gpu": null
      },
      "kernel": {
        "engine": "opencascade",
        "engineVersion": null,
        "occtVersion": null,
        "buildId": null
      },
      "samples": [],
      "medianMs": null,
      "p95Ms": null,
      "maximumMs": null,
      "failureCount": null,
      "memoryBeforeBytes": null,
      "memoryAfterBytes": null
    }

Do not replace null values with estimated measurements.

### 30.6 Performance Failure Policy

When a benchmark misses its target:

- Record the actual result.
- Identify the bottleneck.
- Evaluate algorithmic improvements.
- Evaluate tessellation improvements.
- Evaluate resource ownership.
- Evaluate runtime build configuration.
- Retest using the same fixture.
- Document approved target changes.

Do not mark failed benchmarks as passed by silently
changing acceptance criteria.

---

## 31. Memory Benchmark Plan

### 31.1 Memory Test Scenarios

| ID      | Scenario                            | Status  |
| ------- | ----------------------------------- | ------- |
| MEM-001 | Kernel initialization               | Pending |
| MEM-002 | 100 primitive create/dispose cycles | Pending |
| MEM-003 | 100 ring Boolean cycles             | Pending |
| MEM-004 | 100 tessellation replacement cycles | Pending |
| MEM-005 | 20 project open/close cycles        | Pending |
| MEM-006 | Repeated STEP imports               | Pending |
| MEM-007 | Repeated STEP exports               | Pending |
| MEM-008 | Worker termination and restart      | Pending |
| MEM-009 | Cache eviction                      | Pending |
| MEM-010 | Logout resource cleanup             | Pending |

### 31.2 Memory Metrics

Record available measurements for:

- WASM linear memory capacity.
- Native live allocation count.
- Native registry object count.
- JavaScript heap observations.
- Rendering buffer byte counts.
- Texture counts.
- BufferGeometry counts.
- Geometry cache size.
- Worker count.
- Pending request count.

Browser memory APIs vary in availability.

Unsupported measurements must be recorded as
unavailable rather than fabricated.

### 31.3 Initial Memory Acceptance Targets

- Temporary native object registry returns to baseline.
- No unresolved pending requests after cleanup.
- No unexpected worker instances remain.
- No stale project geometry remains accessible.
- No detached buffers are reused.
- No monotonic unbounded growth during repeated tests.
- Cache usage remains within configured limits.
- Worker termination releases worker-owned resources.

A quantitative memory growth budget must be established
after measuring the selected native runtime.

---

## 32. Geometry Validation

### 32.1 Validation Levels

#### Level 1: Input Validation

- Parameter types.
- Finite numeric values.
- Supported units.
- Supported operations.
- Dimension limits.
- Dependency validity.

#### Level 2: Native Geometry Validation

- Native operation completion.
- Non-null geometry.
- Expected topology type.
- Valid shape analysis.
- Required solid count.
- Positive volume where applicable.

#### Level 3: Rendering Validation

- Valid typed arrays.
- Valid triangle indices.
- Finite vertex positions.
- Valid bounding box.
- Resource budget compliance.

#### Level 4: Manufacturing Validation

- Material-specific wall thickness.
- Prong dimensions.
- Gemstone clearances.
- Engraving dimensions.
- Mesh manifold checks.
- Manufacturing process restrictions.
- Manufacturer-specific requirements.

#### Level 5: Production Authorization

- Authorized user.
- Approved immutable revision.
- Verified manufacturing profile.
- Valid revision checksum.
- Required server-side validation.
- Approved export format.
- Authorized artifact download.

### 32.2 Validation Result Contract

Illustrative result:

    {
      "status": "pending",
      "projectId": "project-001",
      "revisionId": "revision-001",
      "geometryChecksum": null,
      "validatorVersion": null,
      "manufacturingProfileVersion": null,
      "checks": [],
      "warnings": [],
      "errors": [],
      "validatedAt": null
    }

The actual result schema must integrate with the
existing project schema and future validation modules.

### 32.3 Validation States

- pending
- running
- passed
- warning
- failed
- unavailable

### 32.4 Validation Severity

- info
- warning
- error
- critical

### 32.5 Validation Invalidation

Validation must be invalidated when any relevant
dependency changes.

Examples:

- Geometry changes.
- Feature parameters change.
- Kernel version changes.
- Validation algorithm changes.
- Manufacturing profile changes.
- Material changes.
- Export settings change.
- Revision checksum changes.

---

## 33. Project Persistence and Recovery

### 33.1 Persistence Architecture

The application must preserve:

- Project metadata.
- Parametric feature graph.
- Immutable source artifact references.
- Revision information.
- Geometry checksum references.
- Workspace preferences.
- Recovery metadata.

### 33.2 Local Recovery

Use the existing recovery service:

    web/src/services/recovery/recoveryStore.js

Recovery snapshots must be:

- User scoped.
- Organization scoped.
- Project scoped.
- Schema-versioned.
- Checksum-validated.
- Subject to retention policies.
- Subject to storage limits.

### 33.3 Recovery Restrictions

Recovery must never persist:

- Native kernel handles.
- Raw WASM memory.
- Authentication tokens.
- Large derived rendering buffers.
- Unnecessary private credentials.

### 33.4 Crash Recovery Workflow

1. Detect an available recovery checkpoint.
2. Verify the current user scope.
3. Verify the current organization scope.
4. Validate checkpoint schema.
5. Validate checkpoint checksum.
6. Verify required source artifacts.
7. Restore the feature graph as a draft.
8. Initialize the CAD worker.
9. Regenerate exact geometry.
10. Validate regenerated geometry.
11. Rebuild rendering meshes.
12. Notify the user of recovery results.

### 33.5 Approved Revision Protection

Recovery must not overwrite an approved revision.

Restoring a checkpoint derived from an approved
revision must create a new draft revision.

Production approval must not be inherited by
recovered or modified geometry.

---

## 34. Security Architecture

### 34.1 Security Principles

- Treat geometry commands as untrusted input.
- Treat imported files as untrusted input.
- Validate all protocol messages.
- Enforce resource limits.
- Reject unsupported operations.
- Prevent unauthorized artifact access.
- Keep credentials outside geometry payloads.
- Avoid exposing sensitive diagnostics.
- Verify dependency provenance.
- Use HTTPS in production.

### 34.2 Browser Security Boundaries

The frontend is not the authoritative security boundary.

Client-side checks improve usability and reduce
invalid requests.

The backend must independently enforce:

- Authentication.
- Organization membership.
- Project access.
- Revision access.
- Approval permissions.
- Export permissions.
- Artifact download permissions.

### 34.3 Geometry Denial-of-Service Risks

Potential risks include:

- Extremely complex feature graphs.
- Excessive Boolean operations.
- Oversized imported files.
- Excessive tessellation density.
- Malformed native parser input.
- Excessive native memory allocations.
- Unbounded command queues.
- Recursive feature dependencies.
- Repeated worker initialization.

Required mitigations:

- Bounded queues.
- Schema validation.
- Complexity limits.
- Processing timeouts.
- Memory limits.
- Worker termination.
- Server process isolation.
- Rate limiting.
- Dependency graph validation.

### 34.4 Logging Restrictions

Logs must not include:

- Authentication tokens.
- Passwords.
- Private keys.
- Raw authorization headers.
- Complete confidential project geometry.
- Raw WASM memory.
- Sensitive uploaded file contents.

Diagnostics may include:

- Request identifiers.
- Operation names.
- Error codes.
- Operation duration.
- Worker generation.
- Kernel version.
- Resource counts.
- Sanitized failure descriptions.

### 34.5 Supply Chain Security

Before selecting the native CAD dependency:

- Verify package identity.
- Verify repository provenance.
- Inspect dependency tree.
- Review installation scripts.
- Review known vulnerabilities.
- Pin approved versions.
- Preserve the lockfile.
- Record build checksums.
- Review transitive dependencies.
- Maintain a software bill of materials.

---

## 35. Licensing Considerations

### 35.1 OpenCascade Licensing

OCCT is commonly distributed under LGPL version 2.1
with an additional exception.

The exact license terms of the selected OCCT version
and OpenCascade.js distribution must be verified.

Do not assume that every JavaScript package, generated
WASM build, binding layer, or bundled dependency uses
identical licensing terms.

### 35.2 Required Licensing Review

Review:

- Selected OpenCascade.js package license.
- Selected OCCT version license.
- Applicable additional exceptions.
- JavaScript binding license.
- Emscripten runtime components.
- Modified native source distribution.
- Browser-delivered WASM binaries.
- Electron distribution obligations.
- Third-party dependencies.
- Commercial application distribution requirements.

### 35.3 Distribution Considerations

Delivering a WASM binary to a browser may constitute
distribution of the corresponding software.

The licensing review must determine applicable
obligations concerning:

- Copyright notices.
- License text inclusion.
- Source code availability.
- Modified library source.
- Relinking or replacement rights.
- Build information.
- Applicable exceptions.
- Third-party notices.

No commercial distribution approval is granted
by this document.

### 35.4 Candidate Review Sources

Official project and documentation locations:

- https://github.com/donalffons/opencascade.js
- https://ocjs.org/
- https://dev.opencascade.org/
- https://github.com/Open-Cascade-SAS/OCCT
- https://emscripten.org/docs/
- https://threejs.org/docs/
- https://r3f.docs.pmnd.rs/

These are reference locations for the feasibility
investigation.

The selected package versions and current licensing
terms have not been independently verified for
this document.

### 35.5 Licensing Gate

Production distribution is blocked until:

- Exact dependency versions are recorded.
- License texts are reviewed.
- Required notices are prepared.
- Distribution obligations are documented.
- Commercial usage compatibility is confirmed.

Current status:

    Pending Review

---

## 36. Fallback Strategy

### 36.1 Kernel Initialization Failure

When the CAD kernel cannot initialize:

- Display a structured error.
- Keep project metadata accessible.
- Preserve recovery data.
- Allow supported read-only previews.
- Disable exact modelling operations.
- Provide a controlled retry option.
- Record sanitized diagnostics.

### 36.2 Missing Native Capability

When a specific native binding is unavailable:

- Mark that capability unsupported.
- Disable dependent CAD tools.
- Display an appropriate unavailable state.
- Preserve unrelated verified functionality.
- Evaluate an alternative compatible build.

Do not simulate successful exact modelling using
unverified rendering-only operations.

### 36.3 WebGL Failure

When WebGL 2 is unavailable:

- Disable interactive 3D rendering.
- Display project thumbnails where available.
- Preserve project metadata access.
- Allow supported non-3D workflows.
- Provide compatibility diagnostics.

### 36.4 Browser Memory Failure

When memory limits are exceeded:

- Stop accepting new geometry operations.
- Release unused rendering resources.
- Evict eligible geometry cache entries.
- Reduce rendering quality where appropriate.
- Preserve the last valid feature graph.
- Restart the worker when required.
- Offer recovery after successful initialization.

### 36.5 Alternative CAD Execution

If browser-based exact modelling cannot meet the
required reliability or performance targets, evaluate:

#### Option A: Custom OpenCascade.js Build

Build a controlled WASM distribution containing
only required and verified native bindings.

#### Option B: Server-Side Geometry Engine

Execute exact geometry operations on isolated
backend geometry workers.

The browser receives validated geometry results
and derived rendering meshes.

#### Option C: Hybrid Architecture

Use browser geometry for supported interactive
operations and server geometry for complex operations,
validation, and production exports.

#### Option D: Desktop Native Integration

Evaluate a native CAD processing component with
Electron or another approved desktop architecture.

The final fallback decision must follow measured
Phase 4 results.

---

## 37. Proof-of-Concept Implementation Scope

### 37.1 Phase 1 Deliverables

Phase 1 establishes the application foundation.

Required CAD-related files:

    docs/cad-engine/feasibility.md

    web/src/cad/kernel/kernelProtocol.js

    web/src/cad/kernel/kernelCapabilities.js

    web/src/cad/kernel/kernelClient.js

    web/src/workers/geometry.worker.js

    web/src/cad/viewport/ViewportProbe.jsx

### 37.2 Phase 1 Boundaries

Phase 1 may implement:

- Protocol contracts.
- Runtime capability detection.
- Worker communication.
- Request correlation.
- Worker lifecycle.
- Timeout handling.
- Capability reporting.
- Viewport rendering probe.
- Basic Three.js scene validation.
- Configuration integration.

Phase 1 must not claim verified exact CAD operations
unless the actual native implementation is installed,
executed, and tested.

A Three.js demonstration primitive must be clearly
identified as a rendering probe.

### 37.3 Phase 4 Deliverables

Phase 4 must evaluate:

- OpenCascade.js dependency selection.
- Native binding inspection.
- WASM asset loading.
- Worker-based native initialization.
- Exact primitive creation.
- Exact solid validation.
- Boolean operations.
- Ring geometry fixture.
- Native tessellation.
- Three.js rendering integration.
- Exact mass properties.
- STEP round-trip.
- STL export.
- BREP exchange.
- Resource cleanup.
- Browser compatibility.
- Performance benchmarks.
- Licensing requirements.

---

## 38. Phase 4 Implementation Gates

### Gate G01: Dependency Selection

Required evidence:

- Selected package version.
- Selected OCCT version.
- Build provenance.
- Required binding inventory.
- Build artifact checksums.
- Dependency security review.

Status:

    Pending

### Gate G02: WASM Initialization

Required evidence:

- Successful runtime initialization.
- Successful worker initialization.
- Correct asset loading.
- Correct capability reporting.
- Initialization timeout handling.
- Initialization failure handling.

Status:

    Pending

### Gate G03: Exact Primitive Geometry

Required evidence:

- Cube fixture passes.
- Cylinder fixture passes.
- Sphere fixture passes.
- Torus fixture passes.
- Native topology validation passes.
- Analytical volume comparisons pass.

Status:

    Pending

### Gate G04: Boolean Modelling

Required evidence:

- Union fixture passes.
- Subtraction fixture passes.
- Intersection fixture passes.
- Straight ring fixture passes.
- Invalid operands are rejected.
- Failed operations preserve valid geometry.

Status:

    Pending

### Gate G05: Rendering Integration

Required evidence:

- Native tessellation succeeds.
- Mesh buffers pass validation.
- Transferable buffers work correctly.
- Three.js renders the ring.
- Z-up orientation is correct.
- XY grid orientation is correct.
- Selection mapping is verified.
- Rendering resources are disposed.

Status:

    Pending

### Gate G06: Numerical Accuracy

Required evidence:

- Reference dimensions pass configured tolerances.
- Reference volumes pass configured tolerances.
- Transformation fixtures pass.
- Unit conversion tests pass.
- Invalid numeric inputs are rejected.

Status:

    Pending

### Gate G07: STEP Exchange

Required evidence:

- STEP export succeeds.
- Independent STEP import succeeds.
- Imported geometry is valid.
- Round-trip dimensions pass.
- Round-trip volume passes.
- Source units are preserved or normalized correctly.

Status:

    Pending

### Gate G08: STL Exchange

Required evidence:

- STL export succeeds.
- Exported file is readable.
- Mesh topology is evaluated.
- Required watertightness checks pass.
- Intended units are documented.
- Invalid geometry export is rejected.

Status:

    Pending

### Gate G09: BREP Exchange

Required evidence:

- BREP serialization succeeds.
- Independent BREP loading succeeds.
- Loaded geometry is valid.
- Reference dimensions pass.
- Reference volume passes.
- Version compatibility is documented.

Status:

    Pending

### Gate G10: Memory Management

Required evidence:

- Native object ownership is documented.
- Repeated disposal tests pass.
- Project cleanup tests pass.
- Worker restart tests pass.
- Cache eviction tests pass.
- No unresolved critical memory leaks.

Status:

    Pending

### Gate G11: Performance

Required evidence:

- Benchmark environment is documented.
- Actual benchmark samples are preserved.
- Required targets are met or formally revised.
- UI remains responsive during native operations.
- Resource limits are enforced.

Status:

    Pending

### Gate G12: Browser Compatibility

Required evidence:

- Chrome test results.
- Edge test results.
- Firefox test results.
- Safari test results.
- Unsupported environment handling.
- WebGL context failure handling.

Status:

    Pending

### Gate G13: Security

Required evidence:

- Protocol validation tests.
- Invalid file rejection tests.
- Resource limit tests.
- Timeout tests.
- Stale response rejection tests.
- Worker isolation review.
- Artifact integrity checks.

Status:

    Pending

### Gate G14: Licensing

Required evidence:

- Exact dependency license review.
- Native distribution obligations.
- Required notices.
- Commercial distribution assessment.

Status:

    Pending

### Gate G15: Recovery and Regeneration

Required evidence:

- Feature graph persistence.
- Checkpoint validation.
- Worker restart regeneration.
- Restore-as-draft behavior.
- Approved revision protection.
- Stale geometry invalidation.

Status:

    Pending

---

## 39. Proof-of-Concept Acceptance Criteria

The Phase 4 proof of concept may be approved only
when all required acceptance gates are satisfied
or explicitly reviewed with documented exceptions.

### 39.1 Runtime Acceptance

- [ ] Selected native package version is recorded.
- [ ] Selected OCCT version is recorded.
- [ ] WASM loads successfully.
- [ ] Native runtime initializes inside a worker.
- [ ] Capabilities are reported accurately.
- [ ] Unsupported capabilities are disabled.
- [ ] Initialization errors are handled.
- [ ] Worker restart is verified.

### 39.2 Geometry Acceptance

- [ ] Cube creation is verified.
- [ ] Cylinder creation is verified.
- [ ] Sphere creation is verified.
- [ ] Torus creation is verified.
- [ ] Boolean union is verified.
- [ ] Boolean subtraction is verified.
- [ ] Boolean intersection is verified.
- [ ] Straight ring geometry is verified.
- [ ] Exact volume calculation is verified.
- [ ] Bounding box calculation is verified.
- [ ] Geometry validation is verified.
- [ ] Failed operations preserve valid geometry.

### 39.3 Rendering Acceptance

- [ ] Native tessellation is verified.
- [ ] Mesh buffers are validated.
- [ ] Transferable buffers are verified.
- [ ] Three.js geometry rendering is verified.
- [ ] React Three Fiber integration is verified.
- [ ] Z-up coordinates are verified.
- [ ] XY sketch plane is verified.
- [ ] XYZ axis indicators are verified.
- [ ] Camera controls are verified.
- [ ] Rendering disposal is verified.

### 39.4 Exchange Acceptance

- [ ] STEP import is verified.
- [ ] STEP export is verified.
- [ ] STEP round-trip is verified.
- [ ] STL export is verified.
- [ ] STL mesh validation is verified.
- [ ] BREP import is verified.
- [ ] BREP export is verified.
- [ ] BREP round-trip is verified.
- [ ] Import unit handling is verified.
- [ ] Artifact checksums are verified.

### 39.5 Reliability Acceptance

- [ ] Native object ownership is verified.
- [ ] Native disposal is verified.
- [ ] Repeated operation tests pass.
- [ ] Worker cancellation behavior is verified.
- [ ] Worker timeout handling is verified.
- [ ] Stale result protection is verified.
- [ ] Recovery regeneration is verified.
- [ ] Project resource cleanup is verified.

### 39.6 Performance Acceptance

- [ ] Benchmark environment is recorded.
- [ ] Initialization benchmarks are executed.
- [ ] Primitive benchmarks are executed.
- [ ] Boolean benchmarks are executed.
- [ ] Tessellation benchmarks are executed.
- [ ] Import/export benchmarks are executed.
- [ ] Memory benchmarks are executed.
- [ ] Performance results are reviewed.

### 39.7 Security and Licensing Acceptance

- [ ] Protocol validation is verified.
- [ ] File validation is verified.
- [ ] Resource limits are verified.
- [ ] Dependency security review is completed.
- [ ] License obligations are documented.
- [ ] Distribution requirements are reviewed.

---

## 40. Test Directory Structure

Proposed future test structure:

    web/
      tests/
        geometry/
          fixtures/
            cube.fixture.js
            cylinder.fixture.js
            sphere.fixture.js
            ring.fixture.js
            torus.fixture.js
            boolean.fixture.js

          primitives.spec.js
          boolean.spec.js
          transformations.spec.js
          tessellation.spec.js
          massProperties.spec.js
          stepRoundTrip.spec.js
          stlExport.spec.js
          brepRoundTrip.spec.js
          nativeDisposal.spec.js

        performance/
          initialization.bench.js
          primitives.bench.js
          boolean.bench.js
          tessellation.bench.js
          exchange.bench.js
          memory.bench.js

        e2e/
          cadViewport.spec.js
          cadWorker.spec.js
          cadRecovery.spec.js
          cadCompatibility.spec.js

    docs/
      cad-engine/
        feasibility.md
        benchmark-results.md
        compatibility-matrix.md
        licensing-review.md
        capability-matrix.md
        native-ownership.md

Only feasibility.md is created during this step.

All remaining files are future implementation
deliverables.

---

## 41. Testing Strategy

### 41.1 Unit Tests

Use Vitest for:

- Protocol validation.
- Unit conversions.
- Numerical comparisons.
- Feature graph validation.
- Dependency ordering.
- Cache key generation.
- Stale result detection.
- Command scheduling.
- Error normalization.

### 41.2 Native Geometry Tests

Use the selected native runtime for:

- Primitive geometry.
- Boolean operations.
- Topology validation.
- Exact mass properties.
- Tessellation.
- Import/export.
- Native resource disposal.

Mocked geometry results cannot satisfy exact geometry
feasibility acceptance criteria.

### 41.3 Browser Integration Tests

Use Playwright for:

- WASM asset loading.
- Module Worker communication.
- WebGL viewport rendering.
- Camera controls.
- Geometry interaction.
- Worker error handling.
- Recovery behavior.
- Browser compatibility.

Playwright WebKit results do not independently
establish compatibility with every Safari release.

Actual Safari testing is also required.

### 41.4 Regression Tests

Every resolved geometry defect should produce:

- A reproducible fixture.
- Expected behavior.
- Actual failure evidence.
- Corrected implementation.
- Regression test.
- Relevant tolerance documentation.

### 41.5 Test Status Values

- not_executed
- passed
- failed
- blocked
- unsupported

A blocked or unsupported test must include a reason.

---

## 42. Risk Register

| ID  | Risk                                 | Severity | Mitigation                                   |
| --- | ------------------------------------ | -------- | -------------------------------------------- |
| R01 | Required native bindings unavailable | High     | Inspect package and evaluate custom build    |
| R02 | Excessive WASM memory consumption    | High     | Resource budgets and ownership tests         |
| R03 | Boolean failures on complex geometry | High     | Fixtures and validated failure handling      |
| R04 | Unstable topology references         | High     | Persistent naming strategy                   |
| R05 | STEP exchange incompatibility        | High     | Independent round-trip tests                 |
| R06 | Invalid manufacturing meshes         | Critical | Server-side mesh validation                  |
| R07 | Browser compatibility limitations    | High     | Runtime detection and browser matrix         |
| R08 | Native parser vulnerabilities        | High     | Isolation and input limits                   |
| R09 | Commercial licensing obligations     | High     | Version-specific legal review                |
| R10 | Worker cancellation limitations      | Medium   | Stale results and worker restart             |
| R11 | Large initial WASM download          | Medium   | Lazy loading and asset optimization          |
| R12 | UI performance degradation           | High     | Worker execution and demand rendering        |
| R13 | Geometry recovery inconsistency      | High     | Versioned graph and checksum validation      |
| R14 | Incorrect unit conversions           | Critical | Canonical units and analytical fixtures      |
| R15 | Manufacturing tolerance assumptions  | Critical | Verified manufacturer profiles               |
| R16 | Cross-origin isolation conflicts     | Medium   | Single-thread baseline                       |
| R17 | Mobile memory limitations            | High     | Restricted initial mobile scope              |
| R18 | Kernel upgrade changes geometry      | High     | Versioned artifacts and regression tests     |
| R19 | Unauthorized production export       | Critical | Server authorization and immutable revisions |
| R20 | Native memory ownership errors       | High     | Explicit ownership and disposal tests        |

All listed risks remain open until their associated
verification activities are completed.

---

## 43. Architecture Decisions

### ADR-001: Exact Geometry Authority

Decision:

Use OpenCascade.js as the proposed exact geometry
authority.

Status:

    Proposed, pending feasibility.

### ADR-002: Rendering Separation

Decision:

Use Three.js and React Three Fiber for derived
geometry visualization.

Status:

    Selected.

### ADR-003: Dedicated Geometry Worker

Decision:

Execute native CAD operations in a dedicated
Web Worker.

Status:

    Selected, native implementation pending.

### ADR-004: Canonical Units

Decision:

Use millimeters and radians internally.

Status:

    Selected.

### ADR-005: Coordinate System

Decision:

Use a right-handed Z-up coordinate system with
an XY default sketch plane.

Status:

    Selected.

### ADR-006: Feature Graph Persistence

Decision:

Persist serializable parametric feature graphs and
required immutable source geometry references.

Status:

    Selected, evaluator implementation pending.

### ADR-007: Single-Thread Baseline

Decision:

Start with a single-threaded WASM runtime.

Status:

    Selected for feasibility.

### ADR-008: Production Export Validation

Decision:

Require server-side authorization, exact geometry
regeneration, revision integrity, and manufacturing
validation for production exports.

Status:

    Selected, backend implementation pending.

### ADR-009: Native Resource Ownership

Decision:

Keep native handles worker-local with explicit
ownership and disposal.

Status:

    Selected, binding-specific behavior pending.

### ADR-010: Dependency Version Selection

Decision:

Defer the exact OpenCascade.js and OCCT version
selection until binding inspection and feasibility
testing are completed.

Status:

    Pending.

---

## 44. Feature Availability Policy

CAD feature availability must depend on:

- Application feature configuration.
- Browser capability.
- Worker availability.
- Native runtime availability.
- Verified native binding capability.
- Current project state.
- Current revision state.
- User permissions.
- Resource availability.

Conceptual evaluation:

    featureAvailable =
      configuredFeatureEnabled &&
      browserSupported &&
      workerReady &&
      nativeCapabilityVerified &&
      projectEditable &&
      userAuthorized

Client-side feature availability is not a replacement
for backend authorization.

### 44.1 Initial Feature Policy

| Feature                  | Initial Availability       |
| ------------------------ | -------------------------- |
| Application Foundation   | Enabled                    |
| Theme System             | Enabled                    |
| 3D Viewport Probe        | Enabled                    |
| Worker Communication     | Enabled                    |
| Exact CAD Kernel         | Disabled until verified    |
| Primitive Modelling      | Disabled until verified    |
| Boolean Modelling        | Disabled until verified    |
| Parametric Regeneration  | Disabled until verified    |
| STEP Exchange            | Disabled until verified    |
| STL Production Export    | Disabled until verified    |
| Manufacturing Validation | Disabled until implemented |
| Production Export        | Disabled until approved    |

Existing feature flags in appConfig.js must control
the actual runtime behavior.

---

## 45. Phase 1 Remaining CAD Implementation Sequence

### Step 1.6.1

File:

    docs/cad-engine/feasibility.md

Responsibility:

- CAD architecture.
- Feasibility requirements.
- Analytical fixtures.
- Benchmark plan.
- Implementation gates.

Status:

    Document drafted.
    Experimental verification pending.

### Step 1.6.2

File:

    web/src/cad/kernel/kernelProtocol.js

Responsibility:

- Protocol version.
- Command definitions.
- Message schemas.
- Request validation.
- Response validation.
- Error contracts.
- Progress events.
- Cancellation contracts.
- Transferable buffer contracts.

Status:

    Pending.

### Step 1.6.3

File:

    web/src/cad/kernel/kernelCapabilities.js

Responsibility:

- Browser capability detection.
- WASM capability detection.
- Worker capability detection.
- WebGL capability detection.
- Runtime capability reporting.
- Verified feature availability.

Status:

    Pending.

### Step 1.6.4

File:

    web/src/cad/kernel/kernelClient.js

Responsibility:

- Worker lifecycle.
- Request correlation.
- Initialization.
- Queue management.
- Timeouts.
- Cancellation.
- Stale response protection.
- Worker restart.
- Resource cleanup.

Status:

    Pending.

### Step 1.6.5

File:

    web/src/workers/geometry.worker.js

Responsibility:

- Worker message handling.
- Protocol validation.
- Runtime state management.
- Capability reporting.
- Command dispatch.
- Safe unsupported-operation handling.
- Diagnostics.
- Resource cleanup.

Status:

    Pending.

### Step 1.6.6

File:

    web/src/cad/viewport/ViewportProbe.jsx

Responsibility:

- React Three Fiber integration.
- WebGL capability handling.
- Z-up camera.
- XY grid.
- XYZ axes.
- Rendering probe geometry.
- Orbit controls.
- Theme integration.
- Resource disposal.
- Worker diagnostics.

Status:

    Pending.

---

## 46. Phase 4 Feasibility Result Template

### Runtime

| Property                        | Result        |
| ------------------------------- | ------------- |
| Selected OpenCascade.js Version | Not Selected  |
| Selected OCCT Version           | Not Selected  |
| WASM Build Identifier           | Not Available |
| WASM Binary Size                | Not Measured  |
| Initialization Duration         | Not Measured  |
| Native Binding Coverage         | Not Verified  |
| Threading Support               | Not Verified  |
| SIMD Support                    | Not Verified  |

### Geometry

| Capability          | Result       |
| ------------------- | ------------ |
| Primitive Creation  | Not Executed |
| Boolean Operations  | Not Executed |
| Exact Ring Geometry | Not Executed |
| Geometry Validation | Not Executed |
| Exact Volume        | Not Executed |
| Bounding Box        | Not Executed |
| Tessellation        | Not Executed |

### Exchange

| Capability      | Result       |
| --------------- | ------------ |
| STEP Import     | Not Executed |
| STEP Export     | Not Executed |
| STEP Round-Trip | Not Executed |
| STL Export      | Not Executed |
| BREP Import     | Not Executed |
| BREP Export     | Not Executed |
| BREP Round-Trip | Not Executed |

### Reliability

| Capability              | Result       |
| ----------------------- | ------------ |
| Native Memory Disposal  | Not Executed |
| Worker Restart          | Not Executed |
| Crash Recovery          | Not Executed |
| Cancellation            | Not Executed |
| Stale Result Protection | Not Executed |

### Approval

| Review                      | Status  |
| --------------------------- | ------- |
| Architecture Review         | Pending |
| Geometry Engineering Review | Pending |
| Performance Review          | Pending |
| Security Review             | Pending |
| Licensing Review            | Pending |
| Manufacturing Review        | Pending |

---

## 47. Final Feasibility Decision

### Current Decision

    PENDING_FEASIBILITY

### Architecture Status

The proposed combination of React, Three.js,
React Three Fiber, WebAssembly, Web Workers,
and OpenCascade.js provides a candidate architecture
for browser-based jewellery CAD development.

Actual suitability remains dependent on:

- Verified native binding coverage.
- Exact geometry correctness.
- Numerical accuracy.
- Boolean reliability.
- Memory consumption.
- Browser compatibility.
- Import/export compatibility.
- Security review.
- Licensing review.
- Manufacturing validation.

### Current Blockers

- Exact OpenCascade.js version is not selected.
- Exact OCCT version is not selected.
- Native binding availability is not verified.
- No native geometry tests have been executed.
- No performance benchmarks have been executed.
- No browser compatibility tests have been executed.
- No STEP/STL/BREP exchange tests have been executed.
- Native ownership semantics are not verified.
- Persistent topology naming remains unresolved.
- Manufacturing thresholds are not certified.
- Commercial distribution licensing remains pending.
- Existing local source contracts require verification.

### Design Decisions Introduced

The following are proposed implementation decisions
requiring confirmation through development and testing:

- Initial single-threaded execution.
- Worker-local native object registry.
- Versioned command protocol.
- Worker generation protection.
- Feature dependency evaluation.
- Analytical geometry fixture selection.
- Initial performance targets.
- Browser support targets.
- Geometry resource budgets.
- Server-side production export architecture.
- Native runtime fallback strategy.

### Document Completion Boundary

This step completes the feasibility planning document.

It does not complete:

- OpenCascade.js installation.
- Native CAD kernel implementation.
- Exact jewellery modelling.
- Production manufacturing validation.
- CAD engine certification.

All previous source files remain unchanged.

The next implementation step is:

    Phase 1 — Step 1.6.2

    web/src/cad/kernel/kernelProtocol.js

---

End of Document
