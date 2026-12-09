import { z } from 'zod';

import * as application from '../config/appConfig.js';
import * as roleConstants from '../constants/roles.js';
import * as unitConstants from '../constants/units.js';
import * as cadConstants from '../constants/cadConstants.js';

import {
  STORAGE_SCHEMA_VERSIONS,
  DEFAULT_WORKSPACE_PREFERENCES,
  DEFAULT_CAMERA_PREFERENCES,
  DEFAULT_GRID_PREFERENCES,
  DEFAULT_SNAPPING_PREFERENCES,
  RECOVERY_STATUSES,
  RECOVERY_TYPES,
  AUTOSAVE_STATUSES,
  AUTOSAVE_TRIGGERS,
  isValidStorageIdentifier,
  isValidStorageValue,
} from '../constants/storageKeys.js';

/* =========================================================
   CONFIGURATION
========================================================= */

const appConfig =
  application.appConfig ?? application.APP_CONFIG ?? application.default ?? application;

const cadConfig = appConfig.cad ?? {};

const manufacturingConfig = appConfig.manufacturing ?? {};

const measurementConfig = appConfig.measurement ?? appConfig.units ?? {};

const geometryConfig = cadConfig.geometry ?? appConfig.geometry ?? {};

const jewelleryConfig = appConfig.jewellery ?? appConfig.jewelry ?? {};

const exchangeConfig = appConfig.exchange ?? appConfig.importExport ?? {};

const env = import.meta.env ?? {};

function positiveNumber(value, fallback) {
  const number = Number(value);

  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function positiveInteger(value, fallback) {
  const number = Number(value);

  return Number.isSafeInteger(number) && number > 0 ? number : fallback;
}

function enumValues(source, fallback) {
  const values = Array.isArray(source) ? source : Object.values(source ?? {});

  const strings = values.filter((value) => typeof value === 'string');

  return [...new Set(strings.length ? strings : fallback)];
}

function enumSchema(source, fallback) {
  return z.enum(enumValues(source, fallback));
}

function cloneValue(value) {
  return structuredClone(value);
}

/* =========================================================
   PROJECT SCHEMA VERSIONS
========================================================= */

export const PROJECT_SCHEMA_VERSION = STORAGE_SCHEMA_VERSIONS.PROJECT;

export const FEATURE_SCHEMA_VERSION = STORAGE_SCHEMA_VERSIONS.FEATURE_GRAPH;

export const RECOVERY_SCHEMA_VERSION = STORAGE_SCHEMA_VERSIONS.RECOVERY;

export const AUTOSAVE_SCHEMA_VERSION = STORAGE_SCHEMA_VERSIONS.AUTOSAVE;

/* =========================================================
   PROJECT LIMITS
========================================================= */

export const PROJECT_LIMITS = Object.freeze({
  NAME_LENGTH: 150,

  DESCRIPTION_LENGTH: 5000,

  MAX_TAGS: 30,

  TAG_LENGTH: 50,

  MAX_MEMBERS: 100,

  MAX_OBJECTS: positiveInteger(
    cadConfig.maxProjectObjects ?? env.VITE_CAD_MAX_PROJECT_OBJECTS,
    1000,
  ),

  MAX_FEATURES: positiveInteger(cadConfig.maxFeatureCount ?? env.VITE_CAD_MAX_FEATURE_COUNT, 5000),

  MAX_MATERIALS: 1000,

  MAX_GEMSTONES: 5000,

  MAX_SETTINGS: 5000,

  MAX_DEPENDENCIES_PER_FEATURE: 100,

  MAX_MODEL_DIMENSION_MM: positiveNumber(
    geometryConfig.maxModelDimensionMm ?? env.VITE_CAD_MAX_MODEL_DIMENSION_MM,
    1000,
  ),

  MIN_FEATURE_SIZE_MM: positiveNumber(
    geometryConfig.minFeatureSizeMm ?? env.VITE_CAD_MIN_FEATURE_SIZE_MM,
    0.01,
  ),

  MAX_IMPORT_BYTES:
    positiveNumber(exchangeConfig.maxImportFileSizeMb ?? env.VITE_CAD_MAX_IMPORT_FILE_SIZE_MB, 50) *
    1024 *
    1024,

  MAX_EXPORT_BYTES:
    positiveNumber(
      exchangeConfig.maxExportFileSizeMb ?? env.VITE_CAD_MAX_EXPORT_FILE_SIZE_MB,
      100,
    ) *
    1024 *
    1024,
});

/* =========================================================
   PROJECT ENUMERATIONS
========================================================= */

export const JEWELLERY_CATEGORIES = Object.freeze({
  RING: 'ring',
  EARRING: 'earring',
  PENDANT: 'pendant',
  NECKLACE: 'necklace',
  BRACELET: 'bracelet',
  BANGLE: 'bangle',
  BROOCH: 'brooch',
  CHAIN: 'chain',
  CHARM: 'charm',
  CUSTOM: 'custom',
});

export const PROJECT_STATUSES = Object.freeze({
  DRAFT: 'draft',
  IN_PROGRESS: 'in-progress',
  IN_REVIEW: 'in-review',
  CHANGES_REQUESTED: 'changes-requested',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  PRODUCTION_READY: 'production-ready',
  ARCHIVED: 'archived',
});

export const REVISION_STATUSES = Object.freeze({
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  IN_REVIEW: 'in-review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUPERSEDED: 'superseded',
  ARCHIVED: 'archived',
});

export const PROJECT_VISIBILITY = Object.freeze({
  PRIVATE: 'private',
  ORGANIZATION: 'organization',
  SHARED: 'shared',
});

export const PROJECT_MEMBER_STATUSES = Object.freeze({
  ACTIVE: 'active',
  INVITED: 'invited',
  INACTIVE: 'inactive',
  REVOKED: 'revoked',
});

export const PROJECT_SOURCES = Object.freeze({
  NEW: 'new',
  TEMPLATE: 'template',
  DUPLICATED: 'duplicated',
  IMPORTED: 'imported',
  RECOVERED: 'recovered',
});

export const GEOMETRY_REPRESENTATIONS = Object.freeze({
  BREP: 'brep',
  MESH: 'mesh',
  CURVE: 'curve',
  SKETCH: 'sketch',
  POINT: 'point',
  REFERENCE: 'reference',
});

export const FEATURE_STATUSES = Object.freeze({
  PENDING: 'pending',
  VALID: 'valid',
  INVALID: 'invalid',
  SUPPRESSED: 'suppressed',
  FAILED: 'failed',
  DIRTY: 'dirty',
});

export const VALIDATION_SEVERITIES = Object.freeze({
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical',
});

export const VALIDATION_STATUSES = Object.freeze({
  NOT_VALIDATED: 'not-validated',
  PENDING: 'pending',
  RUNNING: 'running',
  PASSED: 'passed',
  PASSED_WITH_WARNINGS: 'passed-with-warnings',
  FAILED: 'failed',
  STALE: 'stale',
});

export const EXCHANGE_STATUSES = Object.freeze({
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
});

export const EXPORT_PURPOSES = Object.freeze({
  PREVIEW: 'preview',
  REVIEW: 'review',
  EXCHANGE: 'exchange',
  MANUFACTURING: 'manufacturing',
});

export const MANUFACTURING_METHODS = Object.freeze({
  LOST_WAX_CASTING: 'lost-wax-casting',
  RESIN_PRINTING: 'resin-printing',
  DIRECT_METAL_PRINTING: 'direct-metal-printing',
  CNC_MACHINING: 'cnc-machining',
  HAND_FABRICATION: 'hand-fabrication',
});

/* =========================================================
   PROJECT LIFECYCLE TRANSITIONS
========================================================= */

export const PROJECT_STATUS_TRANSITIONS = Object.freeze({
  draft: Object.freeze(['in-progress', 'archived']),

  'in-progress': Object.freeze(['in-review', 'archived']),

  'in-review': Object.freeze(['approved', 'rejected', 'changes-requested']),

  'changes-requested': Object.freeze(['in-progress', 'archived']),

  rejected: Object.freeze(['in-progress', 'archived']),

  approved: Object.freeze(['production-ready', 'archived']),

  'production-ready': Object.freeze(['archived']),

  archived: Object.freeze([]),
});

export const REVISION_STATUS_TRANSITIONS = Object.freeze({
  draft: Object.freeze(['submitted', 'archived']),

  submitted: Object.freeze(['in-review', 'rejected']),

  'in-review': Object.freeze(['approved', 'rejected']),

  approved: Object.freeze(['superseded', 'archived']),

  rejected: Object.freeze(['archived']),

  superseded: Object.freeze(['archived']),

  archived: Object.freeze([]),
});

/* =========================================================
   BASE SCHEMAS
========================================================= */

export const identifierSchema = z.string().refine(isValidStorageIdentifier, 'Invalid identifier.');

export const nullableIdentifierSchema = identifierSchema.nullable();

export const timestampSchema = z.number().int().nonnegative().max(8640000000000000);

export const isoDateSchema = z.string().datetime({ offset: true });

export const schemaVersionSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);

export const finiteNumberSchema = z.number().finite();

export const positiveNumberSchema = finiteNumberSchema.positive();

export const nonNegativeNumberSchema = finiteNumberSchema.nonnegative();

export const positiveIntegerSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);

export const nonNegativeIntegerSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);

export const sha256Schema = z
  .string()
  .regex(/^[a-fA-F0-9]{64}$/, 'Expected a SHA-256 hexadecimal hash.')
  .transform((value) => value.toLowerCase());

export const colorSchema = z.string().regex(/^#[a-fA-F0-9]{6}$/, 'Invalid hexadecimal color.');

export const safeJsonSchema = z
  .unknown()
  .refine(isValidStorageValue, 'Value must contain safe JSON-compatible data.');

export const metadataSchema = z.record(z.string(), safeJsonSchema).default({});

/* =========================================================
   PROJECT ENUM SCHEMAS
========================================================= */

export const jewelleryCategorySchema = enumSchema(JEWELLERY_CATEGORIES, ['ring']);

export const projectStatusSchema = enumSchema(PROJECT_STATUSES, ['draft']);

export const revisionStatusSchema = enumSchema(REVISION_STATUSES, ['draft']);

export const projectVisibilitySchema = enumSchema(PROJECT_VISIBILITY, ['private']);

export const projectSourceSchema = enumSchema(PROJECT_SOURCES, ['new']);

export const projectMemberStatusSchema = enumSchema(PROJECT_MEMBER_STATUSES, ['active']);

export const featureStatusSchema = enumSchema(FEATURE_STATUSES, ['pending']);

export const validationSeveritySchema = enumSchema(VALIDATION_SEVERITIES, ['error']);

export const validationStatusSchema = enumSchema(VALIDATION_STATUSES, ['not-validated']);

export const exchangeStatusSchema = enumSchema(EXCHANGE_STATUSES, ['pending']);

export const exportPurposeSchema = enumSchema(EXPORT_PURPOSES, ['preview']);

/* =========================================================
   ROLE AND PERMISSION SCHEMAS
========================================================= */

const configuredRoles =
  roleConstants.ROLES ??
  roleConstants.USER_ROLES ??
  roleConstants.ROLE_TYPES ??
  roleConstants.default?.roles;

const configuredPermissions =
  roleConstants.PERMISSIONS ??
  roleConstants.PERMISSION_VALUES ??
  roleConstants.default?.permissions;

export const projectRoleSchema = enumSchema(configuredRoles, [
  'owner',
  'admin',
  'designer',
  'reviewer',
  'manufacturer',
  'viewer',
]);

export const projectPermissionSchema = enumSchema(configuredPermissions, [
  'project.read',
  'project.create',
  'project.update',
  'project.delete',
  'project.archive',
  'project.share',
  'project.manage-members',
  'cad.read',
  'cad.create',
  'cad.update',
  'cad.delete',
  'cad.import',
  'cad.export',
  'manufacturing.validate',
  'manufacturing.review',
  'manufacturing.approve',
  'manufacturing.export',
]);

export const projectMemberSchema = z
  .object({
    userId: identifierSchema,

    role: projectRoleSchema,

    status: projectMemberStatusSchema.default('active'),

    permissions: z.array(projectPermissionSchema).max(200).default([]),

    invitedBy: nullableIdentifierSchema.default(null),

    invitedAt: timestampSchema.nullable().default(null),

    joinedAt: timestampSchema.nullable().default(null),

    updatedAt: timestampSchema,
  })
  .strict();

export const projectOwnershipSchema = z
  .object({
    ownerId: identifierSchema,

    organizationId: nullableIdentifierSchema.default(null),

    createdBy: identifierSchema,

    updatedBy: identifierSchema,

    members: z.array(projectMemberSchema).max(PROJECT_LIMITS.MAX_MEMBERS).default([]),
  })
  .strict()
  .superRefine((ownership, context) => {
    const users = new Set();

    ownership.members.forEach((member, index) => {
      if (users.has(member.userId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['members', index, 'userId'],
          message: 'Duplicate project member.',
        });
      }

      users.add(member.userId);

      if (member.userId === ownership.ownerId && member.status !== 'active') {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['members', index, 'status'],
          message: 'Project owner must remain active.',
        });
      }

      if (member.role === 'owner' && member.userId !== ownership.ownerId) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['members', index, 'role'],
          message: 'Only the project owner may hold the owner role.',
        });
      }
    });
  });

/* =========================================================
   CANONICAL MEASUREMENT UNITS
========================================================= */

const canonicalUnits =
  unitConstants.CANONICAL_UNITS ??
  unitConstants.CAD_UNITS ??
  unitConstants.default?.canonicalUnits ??
  {};

export const PROJECT_CANONICAL_UNITS = Object.freeze({
  length: canonicalUnits.LENGTH ?? canonicalUnits.length ?? 'mm',

  angle: canonicalUnits.ANGLE ?? canonicalUnits.angle ?? 'rad',

  area: canonicalUnits.AREA ?? canonicalUnits.area ?? 'mm2',

  volume: canonicalUnits.VOLUME ?? canonicalUnits.volume ?? 'mm3',

  mass: canonicalUnits.MASS ?? canonicalUnits.mass ?? 'g',

  density: canonicalUnits.DENSITY ?? canonicalUnits.density ?? 'g/cm3',

  gemstoneWeight: canonicalUnits.GEMSTONE_WEIGHT ?? canonicalUnits.gemstoneWeight ?? 'ct',
});

export const canonicalUnitsSchema = z
  .object({
    length: z.literal('mm').default('mm'),

    angle: z.literal('rad').default('rad'),

    area: z.literal('mm2').default('mm2'),

    volume: z.literal('mm3').default('mm3'),

    mass: z.literal('g').default('g'),

    density: z.literal('g/cm3').default('g/cm3'),

    gemstoneWeight: z.literal('ct').default('ct'),
  })
  .strict();

export const displayLengthUnitSchema = z.enum(['mm', 'cm', 'm', 'in', 'ft']);

export const displayAngleUnitSchema = z.enum(['deg', 'rad']);

export const displayMassUnitSchema = z.enum(['mg', 'g', 'kg', 'oz', 'ozt']);

export const displayUnitsSchema = z
  .object({
    length: displayLengthUnitSchema.default('mm'),

    angle: displayAngleUnitSchema.default('deg'),

    mass: displayMassUnitSchema.default('g'),

    gemstoneWeight: z.literal('ct').default('ct'),
  })
  .strict();

/* =========================================================
   GEOMETRY NUMERIC SCHEMAS
========================================================= */

export const coordinateSchema = finiteNumberSchema
  .min(-PROJECT_LIMITS.MAX_MODEL_DIMENSION_MM)
  .max(PROJECT_LIMITS.MAX_MODEL_DIMENSION_MM);

export const dimensionSchema = positiveNumberSchema.max(PROJECT_LIMITS.MAX_MODEL_DIMENSION_MM);

export const featureDimensionSchema = dimensionSchema.min(PROJECT_LIMITS.MIN_FEATURE_SIZE_MM);

export const angleRadiansSchema = finiteNumberSchema;

export const normalizedNumberSchema = finiteNumberSchema.min(0).max(1);

export const scaleFactorSchema = positiveNumberSchema.max(10000);

export const vector2Schema = z.tuple([coordinateSchema, coordinateSchema]);

export const vector3Schema = z.tuple([coordinateSchema, coordinateSchema, coordinateSchema]);

export const finiteVector3Schema = z.tuple([
  finiteNumberSchema,
  finiteNumberSchema,
  finiteNumberSchema,
]);

export const rotationVectorSchema = z.tuple([
  angleRadiansSchema,
  angleRadiansSchema,
  angleRadiansSchema,
]);

export const scaleVectorSchema = z.tuple([scaleFactorSchema, scaleFactorSchema, scaleFactorSchema]);

export const quaternionSchema = z
  .tuple([finiteNumberSchema, finiteNumberSchema, finiteNumberSchema, finiteNumberSchema])
  .refine((value) => {
    const length = Math.hypot(...value);

    return Math.abs(length - 1) <= 0.000001;
  }, 'Quaternion must have unit length.');

export const directionVectorSchema = finiteVector3Schema.refine(
  (value) => Math.hypot(...value) > 0.000000001,
  'Direction vector cannot be zero.',
);

export const boundingBoxSchema = z
  .object({
    min: vector3Schema,

    max: vector3Schema,
  })
  .strict()
  .superRefine((box, context) => {
    box.min.forEach((minimum, index) => {
      const maximum = box.max[index];

      if (minimum > maximum) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['max', index],
          message: 'Maximum must be greater than or equal to minimum.',
        });
      }

      if (maximum - minimum > PROJECT_LIMITS.MAX_MODEL_DIMENSION_MM) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['max', index],
          message: 'Bounding box exceeds model dimension limit.',
        });
      }
    });
  });

/* =========================================================
   TRANSFORMATION SCHEMAS
========================================================= */

export const DEFAULT_TRANSFORMATION = Object.freeze({
  position: Object.freeze([0, 0, 0]),

  rotation: Object.freeze([0, 0, 0]),

  scale: Object.freeze([1, 1, 1]),

  rotationOrder: 'XYZ',

  coordinateSystem: 'world',
});

export const transformationSchema = z
  .object({
    position: vector3Schema.default([0, 0, 0]),

    rotation: rotationVectorSchema.default([0, 0, 0]),

    scale: scaleVectorSchema.default([1, 1, 1]),

    rotationOrder: z.enum(['XYZ', 'XZY', 'YXZ', 'YZX', 'ZXY', 'ZYX']).default('XYZ'),

    coordinateSystem: enumSchema(cadConstants.COORDINATE_SYSTEMS, [
      'world',
      'local',
      'custom',
    ]).default('world'),

    pivot: vector3Schema.default([0, 0, 0]),
  })
  .strict();

/* =========================================================
   GEOMETRY ARTIFACT REFERENCES
========================================================= */

export const geometryArtifactSchema = z
  .object({
    artifactId: identifierSchema,

    storageKey: z.string().min(1).max(1024),

    format: z.enum(['brep', 'step', 'stp', 'stl', 'obj', 'glb', 'gltf', 'mesh']),

    contentHash: sha256Schema,

    sizeBytes: positiveIntegerSchema,

    kernelVersion: z.string().min(1).max(100),

    createdAt: timestampSchema,
  })
  .strict();

export const massPropertiesSchema = z
  .object({
    volumeMm3: nonNegativeNumberSchema.nullable().default(null),

    surfaceAreaMm2: nonNegativeNumberSchema.nullable().default(null),

    centerOfMass: vector3Schema.nullable().default(null),

    massGrams: nonNegativeNumberSchema.nullable().default(null),

    source: z.enum(['exact-kernel', 'mesh-estimate', 'analytical']),

    geometryHash: sha256Schema,

    calculatedAt: timestampSchema,
  })
  .strict();

/* =========================================================
   GEOMETRY SCHEMAS
========================================================= */

export const geometryTypeSchema = enumSchema(cadConstants.GEOMETRY_TYPES, [
  'point',
  'line',
  'curve',
  'surface',
  'solid',
  'mesh',
  'compound',
  'shell',
  'wire',
  'face',
  'edge',
  'vertex',
]);

export const geometryRepresentationSchema = enumSchema(GEOMETRY_REPRESENTATIONS, ['brep']);

export const geometrySchema = z
  .object({
    id: identifierSchema,

    type: geometryTypeSchema,

    representation: geometryRepresentationSchema,

    featureId: nullableIdentifierSchema.default(null),

    exactArtifact: geometryArtifactSchema.nullable().default(null),

    previewArtifact: geometryArtifactSchema.nullable().default(null),

    boundingBox: boundingBoxSchema.nullable().default(null),

    massProperties: massPropertiesSchema.nullable().default(null),

    geometryHash: sha256Schema.nullable().default(null),

    isValid: z.boolean().default(false),

    isClosed: z.boolean().default(false),

    isManifold: z.boolean().default(false),

    isAuthoritative: z.boolean().default(false),

    vertexCount: nonNegativeIntegerSchema.default(0),

    triangleCount: nonNegativeIntegerSchema.default(0),

    generatedAt: timestampSchema.nullable().default(null),
  })
  .strict()
  .superRefine((geometry, context) => {
    if (
      geometry.isAuthoritative &&
      (geometry.representation !== 'brep' || !geometry.exactArtifact || !geometry.geometryHash)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['isAuthoritative'],
        message: 'Authoritative geometry requires an exact B-rep artifact and hash.',
      });
    }

    if (geometry.massProperties && geometry.massProperties.geometryHash !== geometry.geometryHash) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['massProperties', 'geometryHash'],
        message: 'Mass properties reference stale geometry.',
      });
    }
  });

/* =========================================================
   MATERIAL SCHEMAS
========================================================= */

export const MATERIAL_TYPES = Object.freeze({
  GOLD: 'gold',
  SILVER: 'silver',
  PLATINUM: 'platinum',
  PALLADIUM: 'palladium',
  BRASS: 'brass',
  COPPER: 'copper',
  TITANIUM: 'titanium',
  RESIN: 'resin',
  WAX: 'wax',
  OTHER: 'other',
});

export const materialTypeSchema = enumSchema(MATERIAL_TYPES, ['other']);

export const materialAppearanceSchema = z
  .object({
    color: colorSchema.default('#D4AF37'),

    metalness: normalizedNumberSchema.default(1),

    roughness: normalizedNumberSchema.default(0.25),

    opacity: normalizedNumberSchema.default(1),

    reflectivity: normalizedNumberSchema.default(0.5),

    clearcoat: normalizedNumberSchema.default(0),

    clearcoatRoughness: normalizedNumberSchema.default(0),
  })
  .strict();

export const materialSchema = z
  .object({
    id: identifierSchema,

    name: z.string().trim().min(1).max(150),

    code: z.string().trim().min(1).max(50),

    type: materialTypeSchema,

    description: z.string().max(1000).default(''),

    karat: z.number().finite().positive().max(24).nullable().default(null),

    purityPercent: finiteNumberSchema.min(0).max(100).nullable().default(null),

    densityGPerCm3: positiveNumberSchema.nullable().default(null),

    densitySource: z.string().max(500).nullable().default(null),

    densityVerified: z.boolean().default(false),

    appearance: materialAppearanceSchema.default({}),

    pricePerGram: nonNegativeNumberSchema.nullable().default(null),

    currency: z
      .string()
      .regex(/^[A-Z]{3}$/)
      .default('INR'),

    priceUpdatedAt: timestampSchema.nullable().default(null),

    isActive: z.boolean().default(true),

    metadata: metadataSchema,
  })
  .strict()
  .superRefine((material, context) => {
    if (material.densityVerified && (material.densityGPerCm3 === null || !material.densitySource)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['densityVerified'],
        message: 'Verified density requires a value and source.',
      });
    }

    if (material.karat !== null && material.type !== 'gold') {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['karat'],
        message: 'Karat is applicable to gold materials.',
      });
    }
  });

/* =========================================================
   GEMSTONE SCHEMAS
========================================================= */

export const GEMSTONE_SHAPES = Object.freeze({
  ROUND: 'round',
  PRINCESS: 'princess',
  OVAL: 'oval',
  PEAR: 'pear',
  MARQUISE: 'marquise',
  EMERALD: 'emerald',
  CUSHION: 'cushion',
  ASSCHER: 'asscher',
  HEART: 'heart',
  RADIANT: 'radiant',
  BAGUETTE: 'baguette',
  TRILLION: 'trillion',
  CUSTOM: 'custom',
});

export const gemstoneShapeSchema = enumSchema(GEMSTONE_SHAPES, ['round']);

export const gemstoneDimensionsSchema = z
  .object({
    lengthMm: featureDimensionSchema,

    widthMm: featureDimensionSchema,

    depthMm: featureDimensionSchema,

    diameterMm: featureDimensionSchema.nullable().default(null),

    tablePercent: finiteNumberSchema.min(0).max(100).nullable().default(null),

    crownAngleRad: nonNegativeNumberSchema.nullable().default(null),

    pavilionAngleRad: nonNegativeNumberSchema.nullable().default(null),

    girdleThicknessMm: nonNegativeNumberSchema.nullable().default(null),
  })
  .strict();

export const gemstoneSchema = z
  .object({
    id: identifierSchema,

    libraryGemstoneId: nullableIdentifierSchema.default(null),

    objectId: nullableIdentifierSchema.default(null),

    name: z.string().trim().min(1).max(150),

    species: z.string().trim().min(1).max(100),

    shape: gemstoneShapeSchema,

    dimensions: gemstoneDimensionsSchema,

    caratWeight: positiveNumberSchema.nullable().default(null),

    caratWeightSource: z.enum(['measured', 'supplier', 'estimated', 'unknown']).default('unknown'),

    color: colorSchema.default('#FFFFFF'),

    colorGrade: z.string().max(30).nullable().default(null),

    clarity: z.string().max(30).nullable().default(null),

    cutGrade: z.string().max(30).nullable().default(null),

    refractiveIndex: positiveNumberSchema.nullable().default(null),

    densityGPerCm3: positiveNumberSchema.nullable().default(null),

    transformation: transformationSchema.default({}),

    price: nonNegativeNumberSchema.nullable().default(null),

    currency: z
      .string()
      .regex(/^[A-Z]{3}$/)
      .default('INR'),

    metadata: metadataSchema,
  })
  .strict()
  .superRefine((gemstone, context) => {
    if (gemstone.shape === 'round' && gemstone.dimensions.diameterMm === null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dimensions', 'diameterMm'],
        message: 'Round gemstones require a diameter.',
      });
    }
  });

/* =========================================================
   JEWELLERY SETTING SCHEMAS
========================================================= */

export const JEWELLERY_SETTING_TYPES = Object.freeze({
  PRONG: 'prong',
  BEZEL: 'bezel',
  PAVE: 'pave',
  CHANNEL: 'channel',
  HALO: 'halo',
  TENSION: 'tension',
  FLUSH: 'flush',
  BAR: 'bar',
  CLUSTER: 'cluster',
  CUSTOM: 'custom',
});

export const jewellerySettingTypeSchema = enumSchema(JEWELLERY_SETTING_TYPES, ['prong']);

export const prongSettingParametersSchema = z
  .object({
    prongCount: z.number().int().min(2).max(24),

    prongDiameterMm: featureDimensionSchema,

    prongHeightMm: featureDimensionSchema,

    seatDepthMm: nonNegativeNumberSchema,

    tipRadiusMm: nonNegativeNumberSchema,

    angularOffsetRad: angleRadiansSchema.default(0),
  })
  .strict();

export const bezelSettingParametersSchema = z
  .object({
    wallThicknessMm: featureDimensionSchema,

    wallHeightMm: featureDimensionSchema,

    seatDepthMm: nonNegativeNumberSchema,

    coverageAngleRad: positiveNumberSchema.max(Math.PI * 2),
  })
  .strict();

export const paveSettingParametersSchema = z
  .object({
    stoneSpacingMm: nonNegativeNumberSchema,

    beadDiameterMm: featureDimensionSchema,

    seatDepthMm: nonNegativeNumberSchema,

    rows: positiveIntegerSchema.max(100),
  })
  .strict();

export const channelSettingParametersSchema = z
  .object({
    channelWidthMm: featureDimensionSchema,

    channelDepthMm: featureDimensionSchema,

    wallThicknessMm: featureDimensionSchema,

    stoneSpacingMm: nonNegativeNumberSchema,
  })
  .strict();

const settingParameterSchemas = {
  prong: prongSettingParametersSchema,

  bezel: bezelSettingParametersSchema,

  pave: paveSettingParametersSchema,

  channel: channelSettingParametersSchema,
};

export const jewellerySettingSchema = z
  .object({
    id: identifierSchema,

    name: z.string().trim().min(1).max(150),

    type: jewellerySettingTypeSchema,

    gemstoneIds: z.array(identifierSchema).min(1).max(PROJECT_LIMITS.MAX_GEMSTONES),

    objectIds: z.array(identifierSchema).max(PROJECT_LIMITS.MAX_OBJECTS).default([]),

    materialId: identifierSchema,

    parameters: z.record(z.string(), safeJsonSchema),

    clearanceMm: nonNegativeNumberSchema,

    transformation: transformationSchema.default({}),

    isValid: z.boolean().default(false),

    metadata: metadataSchema,
  })
  .strict()
  .superRefine((setting, context) => {
    const schema = settingParameterSchemas[setting.type];

    if (schema) {
      const result = schema.safeParse(setting.parameters);

      if (!result.success) {
        result.error.issues.forEach((issue) => {
          context.addIssue({
            ...issue,
            path: ['parameters', ...issue.path],
          });
        });
      }
    }

    if (new Set(setting.gemstoneIds).size !== setting.gemstoneIds.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gemstoneIds'],
        message: 'Duplicate gemstone references.',
      });
    }
  });

/* =========================================================
   RING DESIGN SCHEMA
========================================================= */

export const ringDesignSchema = z
  .object({
    innerDiameterMm: featureDimensionSchema,

    bandWidthMm: featureDimensionSchema,

    radialThicknessMm: featureDimensionSchema,

    profile: z
      .enum(['flat', 'half-round', 'round', 'comfort-fit', 'knife-edge', 'custom'])
      .default('flat'),

    ringSizeSystem: z
      .enum(['us', 'uk', 'eu', 'india', 'diameter', 'circumference'])
      .default('diameter'),

    ringSizeLabel: z.string().max(30).nullable().default(null),

    gemstoneId: nullableIdentifierSchema.default(null),

    settingId: nullableIdentifierSchema.default(null),

    materialId: nullableIdentifierSchema.default(null),
  })
  .strict()
  .superRefine((ring, context) => {
    const outerDiameter = ring.innerDiameterMm + ring.radialThicknessMm * 2;

    if (outerDiameter > PROJECT_LIMITS.MAX_MODEL_DIMENSION_MM) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['radialThicknessMm'],
        message: 'Ring outer diameter exceeds model limits.',
      });
    }
  });

/* =========================================================
   CAD OBJECT SCHEMAS
========================================================= */

export const cadObjectTypeSchema = enumSchema(
  cadConstants.CAD_OBJECT_TYPES ?? cadConstants.OBJECT_TYPES,
  [
    'primitive',
    'solid',
    'surface',
    'mesh',
    'curve',
    'sketch',
    'group',
    'ring',
    'gemstone',
    'setting',
    'reference',
    'imported',
  ],
);

export const cadObjectSchema = z
  .object({
    id: identifierSchema,

    name: z.string().trim().min(1).max(150),

    type: cadObjectTypeSchema,

    parentId: nullableIdentifierSchema.default(null),

    layerId: nullableIdentifierSchema.default(null),

    featureId: nullableIdentifierSchema.default(null),

    geometryId: nullableIdentifierSchema.default(null),

    materialId: nullableIdentifierSchema.default(null),

    gemstoneId: nullableIdentifierSchema.default(null),

    settingId: nullableIdentifierSchema.default(null),

    transformation: transformationSchema.default({}),

    visible: z.boolean().default(true),

    locked: z.boolean().default(false),

    suppressed: z.boolean().default(false),

    displayOrder: nonNegativeIntegerSchema.default(0),

    color: colorSchema.nullable().default(null),

    createdAt: timestampSchema,

    updatedAt: timestampSchema,

    metadata: metadataSchema,
  })
  .strict()
  .superRefine((object, context) => {
    if (object.parentId === object.id) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['parentId'],
        message: 'An object cannot be its own parent.',
      });
    }

    if (object.updatedAt < object.createdAt) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['updatedAt'],
        message: 'Update time cannot precede creation.',
      });
    }
  });

/* =========================================================
   CAD LAYER SCHEMA
========================================================= */

export const cadLayerSchema = z
  .object({
    id: identifierSchema,

    name: z.string().trim().min(1).max(100),

    parentId: nullableIdentifierSchema.default(null),

    color: colorSchema.default('#FFFFFF'),

    visible: z.boolean().default(true),

    locked: z.boolean().default(false),

    displayOrder: nonNegativeIntegerSchema.default(0),
  })
  .strict();

/* =========================================================
   SKETCH ENTITY SCHEMAS
========================================================= */

export const sketchEntityTypeSchema = enumSchema(cadConstants.SKETCH_ENTITY_TYPES, [
  'point',
  'line',
  'circle',
  'arc',
  'ellipse',
  'rectangle',
  'polyline',
  'spline',
]);

export const sketchEntitySchema = z
  .object({
    id: identifierSchema,

    type: sketchEntityTypeSchema,

    construction: z.boolean().default(false),

    parameters: z.record(z.string(), safeJsonSchema),

    visible: z.boolean().default(true),
  })
  .strict();

export const sketchConstraintTypeSchema = enumSchema(
  cadConstants.CONSTRAINT_TYPES ?? cadConstants.SKETCH_CONSTRAINT_TYPES,
  [
    'coincident',
    'horizontal',
    'vertical',
    'parallel',
    'perpendicular',
    'tangent',
    'concentric',
    'equal',
    'distance',
    'angle',
    'radius',
    'diameter',
    'fixed',
    'symmetry',
  ],
);

export const sketchConstraintSchema = z
  .object({
    id: identifierSchema,

    type: sketchConstraintTypeSchema,

    entityIds: z.array(identifierSchema).min(1).max(20),

    value: finiteNumberSchema.nullable().default(null),

    driving: z.boolean().default(true),

    suppressed: z.boolean().default(false),
  })
  .strict();

export const sketchSchema = z
  .object({
    id: identifierSchema,

    name: z.string().trim().min(1).max(150),

    plane: z.enum(['xy', 'xz', 'yz', 'custom']),

    origin: vector3Schema.default([0, 0, 0]),

    normal: directionVectorSchema,

    entities: z.array(sketchEntitySchema).max(10000).default([]),

    constraints: z.array(sketchConstraintSchema).max(10000).default([]),

    solverStatus: z
      .enum([
        'unsolved',
        'under-constrained',
        'fully-constrained',
        'over-constrained',
        'inconsistent',
      ])
      .default('unsolved'),

    isClosed: z.boolean().default(false),
  })
  .strict()
  .superRefine((sketch, context) => {
    const entityIds = new Set();

    sketch.entities.forEach((entity, index) => {
      if (entityIds.has(entity.id)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['entities', index, 'id'],
          message: 'Duplicate sketch entity.',
        });
      }

      entityIds.add(entity.id);
    });

    const constraintIds = new Set();

    sketch.constraints.forEach((constraint, index) => {
      if (constraintIds.has(constraint.id)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['constraints', index, 'id'],
          message: 'Duplicate sketch constraint.',
        });
      }

      constraintIds.add(constraint.id);

      constraint.entityIds.forEach((entityId) => {
        if (!entityIds.has(entityId)) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['constraints', index, 'entityIds'],
            message: `Unknown sketch entity: ${entityId}`,
          });
        }
      });
    });
  });

/* =========================================================
   PARAMETRIC FEATURE SCHEMAS
========================================================= */

export const featureTypeSchema = enumSchema(
  cadConstants.FEATURE_TYPES ?? cadConstants.FEATURE_GRAPH_TYPES,
  [
    'primitive',
    'sketch',
    'extrude',
    'revolve',
    'sweep',
    'loft',
    'union',
    'subtract',
    'intersect',
    'boolean',
    'fillet',
    'chamfer',
    'shell',
    'offset',
    'mirror',
    'linear-array',
    'circular-array',
    'transform',
    'ring',
    'gemstone',
    'setting',
    'engraving',
    'import',
  ],
);

export const featureParameterSchema = z
  .object({
    name: z.string().trim().min(1).max(100),

    value: safeJsonSchema,

    unit: z.string().max(20).nullable().default(null),

    expression: z.string().max(500).nullable().default(null),

    editable: z.boolean().default(true),
  })
  .strict();

export const featureErrorSchema = z
  .object({
    code: z.string().min(1).max(100),

    message: z.string().min(1).max(2000),

    occurredAt: timestampSchema,
  })
  .strict();

export const featureNodeSchema = z
  .object({
    id: identifierSchema,

    name: z.string().trim().min(1).max(150),

    type: featureTypeSchema,

    schemaVersion: z.literal(FEATURE_SCHEMA_VERSION),

    dependencyIds: z
      .array(identifierSchema)
      .max(PROJECT_LIMITS.MAX_DEPENDENCIES_PER_FEATURE)
      .default([]),

    inputObjectIds: z.array(identifierSchema).max(PROJECT_LIMITS.MAX_OBJECTS).default([]),

    outputObjectIds: z.array(identifierSchema).max(PROJECT_LIMITS.MAX_OBJECTS).default([]),

    parameters: z.array(featureParameterSchema).max(500).default([]),

    sketchId: nullableIdentifierSchema.default(null),

    status: featureStatusSchema.default('pending'),

    suppressed: z.boolean().default(false),

    contentHash: sha256Schema.nullable().default(null),

    lastValidGeometryHash: sha256Schema.nullable().default(null),

    error: featureErrorSchema.nullable().default(null),

    executionOrder: nonNegativeIntegerSchema,

    createdAt: timestampSchema,

    updatedAt: timestampSchema,
  })
  .strict()
  .superRefine((feature, context) => {
    if (feature.dependencyIds.includes(feature.id)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dependencyIds'],
        message: 'Feature cannot depend on itself.',
      });
    }

    if (new Set(feature.dependencyIds).size !== feature.dependencyIds.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dependencyIds'],
        message: 'Duplicate feature dependencies.',
      });
    }

    const parameterNames = feature.parameters.map((parameter) => parameter.name);

    if (new Set(parameterNames).size !== parameterNames.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['parameters'],
        message: 'Feature parameter names must be unique.',
      });
    }

    if (feature.updatedAt < feature.createdAt) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['updatedAt'],
        message: 'Invalid feature timestamps.',
      });
    }
  });

/* =========================================================
   FEATURE GRAPH TOPOLOGICAL SORT
========================================================= */

export function sortFeatureGraph(features) {
  const featureMap = new Map();

  const incomingEdges = new Map();

  const dependents = new Map();

  features.forEach((feature) => {
    if (featureMap.has(feature.id)) {
      throw new Error(`Duplicate feature ID: ${feature.id}`);
    }

    featureMap.set(feature.id, feature);

    incomingEdges.set(feature.id, 0);

    dependents.set(feature.id, []);
  });

  features.forEach((feature) => {
    const dependencies = new Set(feature.dependencyIds);

    dependencies.forEach((dependencyId) => {
      if (!featureMap.has(dependencyId)) {
        throw new Error(`Missing dependency: ${dependencyId}`);
      }

      incomingEdges.set(feature.id, incomingEdges.get(feature.id) + 1);

      dependents.get(dependencyId).push(feature.id);
    });
  });

  const queue = features
    .filter((feature) => incomingEdges.get(feature.id) === 0)
    .sort(
      (first, second) =>
        first.executionOrder - second.executionOrder || first.id.localeCompare(second.id),
    )
    .map((feature) => feature.id);

  const sorted = [];

  let cursor = 0;

  while (cursor < queue.length) {
    const featureId = queue[cursor];

    cursor += 1;

    sorted.push(featureMap.get(featureId));

    dependents.get(featureId).forEach((dependentId) => {
      const remaining = incomingEdges.get(dependentId) - 1;

      incomingEdges.set(dependentId, remaining);

      if (remaining === 0) {
        queue.push(dependentId);
      }
    });
  }

  if (sorted.length !== features.length) {
    throw new Error('Circular feature dependency detected.');
  }

  return sorted;
}

export function validateFeatureDependencies(features) {
  try {
    const sorted = sortFeatureGraph(features);

    return {
      valid: true,
      executionOrder: sorted.map((feature) => feature.id),
      errors: [],
    };
  } catch (error) {
    return {
      valid: false,
      executionOrder: [],
      errors: [error instanceof Error ? error.message : 'Feature dependency validation failed.'],
    };
  }
}

export const featureGraphSchema = z
  .object({
    schemaVersion: z.literal(FEATURE_SCHEMA_VERSION),

    nodes: z.array(featureNodeSchema).max(PROJECT_LIMITS.MAX_FEATURES).default([]),

    rootFeatureIds: z.array(identifierSchema).max(PROJECT_LIMITS.MAX_FEATURES).default([]),

    graphHash: sha256Schema.nullable().default(null),

    updatedAt: timestampSchema,
  })
  .strict()
  .superRefine((graph, context) => {
    const result = validateFeatureDependencies(graph.nodes);

    result.errors.forEach((message) => {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['nodes'],
        message,
      });
    });

    const roots = graph.nodes
      .filter((feature) => feature.dependencyIds.length === 0)
      .map((feature) => feature.id);

    const expectedRoots = new Set(roots);

    const actualRoots = new Set(graph.rootFeatureIds);

    if (
      actualRoots.size !== graph.rootFeatureIds.length ||
      expectedRoots.size !== actualRoots.size ||
      roots.some((id) => !actualRoots.has(id))
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['rootFeatureIds'],
        message: 'Root feature references do not match the graph.',
      });
    }
  });

/* =========================================================
   CAMERA PREFERENCE SCHEMA
========================================================= */

export const cameraPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SCHEMA_VERSIONS.CAMERA),

    type: z.enum(['perspective', 'orthographic']),

    preset: z.string().min(1).max(50),

    position: finiteVector3Schema,

    target: finiteVector3Schema,

    up: directionVectorSchema,

    zoom: positiveNumberSchema,

    fov: finiteNumberSchema.min(1).max(179),

    near: positiveNumberSchema,

    far: positiveNumberSchema,

    orthographicScale: positiveNumberSchema,

    enableDamping: z.boolean(),

    dampingFactor: normalizedNumberSchema,

    enablePan: z.boolean(),

    enableRotate: z.boolean(),

    enableZoom: z.boolean(),
  })
  .strict()
  .superRefine((camera, context) => {
    if (camera.far <= camera.near) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['far'],
        message: 'Far plane must exceed near plane.',
      });
    }

    const direction = camera.position.map((value, index) => value - camera.target[index]);

    if (Math.hypot(...direction) <= 0.000001) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['position'],
        message: 'Camera position and target cannot coincide.',
      });
    }
  });

/* =========================================================
   GRID PREFERENCE SCHEMA
========================================================= */

export const gridPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SCHEMA_VERSIONS.GRID),

    visible: z.boolean(),

    sizeMm: positiveNumberSchema,

    divisions: positiveIntegerSchema.max(10000),

    majorIntervalMm: positiveNumberSchema,

    plane: z.enum(['xy', 'xz', 'yz']),

    showAxes: z.boolean(),

    showOrigin: z.boolean(),

    showViewCube: z.boolean(),

    opacity: normalizedNumberSchema,
  })
  .strict()
  .superRefine((grid, context) => {
    if (grid.majorIntervalMm > grid.sizeMm) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['majorIntervalMm'],
        message: 'Major interval cannot exceed grid size.',
      });
    }
  });

/* =========================================================
   SNAPPING PREFERENCE SCHEMA
========================================================= */

export const snappingModeSchema = enumSchema(
  cadConstants.SNAP_MODES ?? cadConstants.SNAPPING_MODES,
  [
    'grid',
    'endpoint',
    'midpoint',
    'center',
    'intersection',
    'nearest',
    'tangent',
    'perpendicular',
    'vertex',
    'edge',
    'face',
  ],
);

export const snappingPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SCHEMA_VERSIONS.SNAPPING),

    enabled: z.boolean(),

    gridEnabled: z.boolean(),

    objectEnabled: z.boolean(),

    angleEnabled: z.boolean(),

    activeModes: z.array(snappingModeSchema).max(50),

    positionIncrementMm: positiveNumberSchema,

    rotationIncrementDeg: positiveNumberSchema.max(360),

    scaleIncrement: positiveNumberSchema,

    tolerancePx: positiveNumberSchema.max(100),
  })
  .strict();

/* =========================================================
   WORKSPACE PREFERENCE SCHEMAS
========================================================= */

export const workspaceLayoutSchema = z
  .object({
    leftPanelWidth: nonNegativeIntegerSchema.max(2000),

    rightPanelWidth: nonNegativeIntegerSchema.max(2000),

    bottomPanelHeight: nonNegativeIntegerSchema.max(2000),

    leftPanelCollapsed: z.boolean(),

    rightPanelCollapsed: z.boolean(),

    bottomPanelCollapsed: z.boolean(),
  })
  .strict();

export const workspacePanelVisibilitySchema = z
  .object({
    toolbar: z.boolean(),

    objectExplorer: z.boolean(),

    propertiesPanel: z.boolean(),

    featureTree: z.boolean(),

    layerPanel: z.boolean(),

    statusBar: z.boolean(),

    viewCube: z.boolean(),

    commandHistory: z.boolean(),
  })
  .strict();

export const workspacePreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SCHEMA_VERSIONS.WORKSPACE),

    activeTool: enumSchema(cadConstants.MODELLING_TOOLS ?? cadConstants.CAD_TOOLS, [
      'select',
      'move',
      'rotate',
      'scale',
      'sketch',
      'measure',
    ]),

    coordinateSystem: enumSchema(cadConstants.COORDINATE_SYSTEMS, ['world', 'local', 'custom']),

    viewportMode: z.enum(['shaded', 'wireframe', 'solid', 'rendered', 'xray']),

    transformMode: enumSchema(cadConstants.TRANSFORM_MODES ?? cadConstants.TRANSFORMATION_MODES, [
      'translate',
      'rotate',
      'scale',
    ]),

    displayLengthUnit: displayLengthUnitSchema,

    displayAngleUnit: displayAngleUnitSchema,

    layout: workspaceLayoutSchema,

    panelVisibility: workspacePanelVisibilitySchema,

    camera: cameraPreferenceSchema,

    grid: gridPreferenceSchema,

    snapping: snappingPreferenceSchema,
  })
  .strict();

export const workspaceSchema = z
  .object({
    id: identifierSchema,

    name: z.string().trim().min(1).max(100),

    activeLayerId: nullableIdentifierSchema.default(null),

    preferences: workspacePreferenceSchema,

    displayUnits: displayUnitsSchema.default({}),

    updatedAt: timestampSchema,
  })
  .strict();

/* =========================================================
   MANUFACTURING PROFILE SCHEMA
========================================================= */

export const manufacturingMethodSchema = enumSchema(MANUFACTURING_METHODS, ['lost-wax-casting']);

export const manufacturingProfileSchema = z
  .object({
    id: identifierSchema,

    version: positiveIntegerSchema,

    name: z.string().trim().min(1).max(150),

    method: manufacturingMethodSchema,

    materialId: identifierSchema,

    manufacturerId: nullableIdentifierSchema.default(null),

    minimumWallThicknessMm: positiveNumberSchema,

    minimumProngDiameterMm: positiveNumberSchema,

    minimumProngHeightMm: positiveNumberSchema,

    minimumGemstoneClearanceMm: nonNegativeNumberSchema,

    minimumFeatureSizeMm: positiveNumberSchema,

    dimensionalToleranceMm: positiveNumberSchema,

    shrinkagePercent: finiteNumberSchema.min(0).lt(100),

    maximumDimensionsMm: z
      .object({
        width: dimensionSchema,

        height: dimensionSchema,

        depth: dimensionSchema,
      })
      .strict(),

    requireClosedSolid: z.literal(true).default(true),

    requireManifoldMesh: z.literal(true).default(true),

    allowSelfIntersections: z.literal(false).default(false),

    approvedBy: nullableIdentifierSchema.default(null),

    approvedAt: timestampSchema.nullable().default(null),

    isVerified: z.boolean().default(false),

    notes: z.string().max(5000).default(''),

    createdAt: timestampSchema,

    updatedAt: timestampSchema,
  })
  .strict()
  .superRefine((profile, context) => {
    if (profile.isVerified && (profile.approvedBy === null || profile.approvedAt === null)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['isVerified'],
        message: 'Verified profile requires approval metadata.',
      });
    }

    if (profile.updatedAt < profile.createdAt) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['updatedAt'],
        message: 'Invalid manufacturing profile timestamps.',
      });
    }
  });

/* =========================================================
   MANUFACTURING VALIDATION CHECKS
========================================================= */

export const MANUFACTURING_CHECK_TYPES = Object.freeze({
  VALID_SOLID: 'valid-solid',

  CLOSED_SOLID: 'closed-solid',

  MANIFOLD_MESH: 'manifold-mesh',

  SELF_INTERSECTION: 'self-intersection',

  WALL_THICKNESS: 'wall-thickness',

  PRONG_DIAMETER: 'prong-diameter',

  PRONG_HEIGHT: 'prong-height',

  GEMSTONE_CLEARANCE: 'gemstone-clearance',

  GEMSTONE_COLLISION: 'gemstone-collision',

  MINIMUM_FEATURE_SIZE: 'minimum-feature-size',

  MODEL_DIMENSIONS: 'model-dimensions',

  DEGENERATE_FACES: 'degenerate-faces',

  DUPLICATE_GEOMETRY: 'duplicate-geometry',

  OPEN_EDGES: 'open-edges',

  INVERTED_NORMALS: 'inverted-normals',

  DISCONNECTED_COMPONENTS: 'disconnected-components',

  MATERIAL_DENSITY: 'material-density',

  EXPORT_INTEGRITY: 'export-integrity',
});

export const manufacturingCheckTypeSchema = enumSchema(MANUFACTURING_CHECK_TYPES, ['valid-solid']);

export const manufacturingValidationIssueSchema = z
  .object({
    id: identifierSchema,

    code: z.string().min(1).max(100),

    checkType: manufacturingCheckTypeSchema,

    severity: validationSeveritySchema,

    message: z.string().min(1).max(2000),

    objectId: nullableIdentifierSchema.default(null),

    featureId: nullableIdentifierSchema.default(null),

    location: vector3Schema.nullable().default(null),

    measuredValue: finiteNumberSchema.nullable().default(null),

    requiredValue: finiteNumberSchema.nullable().default(null),

    unit: z.string().max(20).nullable().default(null),

    recommendation: z.string().max(2000).default(''),

    blocking: z.boolean().default(false),
  })
  .strict();

export const manufacturingCheckResultSchema = z
  .object({
    checkType: manufacturingCheckTypeSchema,

    status: z.enum(['passed', 'failed', 'warning', 'skipped', 'not-applicable']),

    reason: z.string().max(2000).default(''),

    durationMs: nonNegativeNumberSchema.default(0),
  })
  .strict();

export const manufacturingValidationResultSchema = z
  .object({
    id: identifierSchema,

    projectId: identifierSchema,

    revisionId: identifierSchema,

    profileId: identifierSchema,

    profileVersion: positiveIntegerSchema,

    geometryHash: sha256Schema,

    validatorVersion: z.string().min(1).max(100),

    kernelVersion: z.string().min(1).max(100),

    executionSource: z.enum(['client-preview', 'server-kernel']),

    status: validationStatusSchema,

    checks: z.array(manufacturingCheckResultSchema).max(200).default([]),

    issues: z.array(manufacturingValidationIssueSchema).max(10000).default([]),

    validatedBy: nullableIdentifierSchema.default(null),

    validatedAt: timestampSchema,

    durationMs: nonNegativeNumberSchema.default(0),
  })
  .strict()
  .superRefine((result, context) => {
    const passed = ['passed', 'passed-with-warnings'].includes(result.status);

    const blockingIssue = result.issues.some(
      (issue) => issue.blocking || ['error', 'critical'].includes(issue.severity),
    );

    const failedCheck = result.checks.some((check) => check.status === 'failed');

    if (passed && (blockingIssue || failedCheck)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: 'Validation cannot pass with blocking issues.',
      });
    }

    const checkTypes = result.checks.map((check) => check.checkType);

    if (new Set(checkTypes).size !== checkTypes.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checks'],
        message: 'Duplicate manufacturing checks.',
      });
    }

    if (result.status === 'passed' && result.issues.some((issue) => issue.severity === 'warning')) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: 'Warning issues require passed-with-warnings status.',
      });
    }
  });

/* =========================================================
   PROJECT APPROVAL SCHEMA
========================================================= */

export const projectApprovalSchema = z
  .object({
    id: identifierSchema,

    projectId: identifierSchema,

    revisionId: identifierSchema,

    reviewerId: identifierSchema,

    decision: z.enum(['approved', 'rejected', 'changes-requested']),

    comments: z.string().max(5000).default(''),

    geometryHash: sha256Schema,

    validationResultId: nullableIdentifierSchema.default(null),

    manufacturingProfileId: nullableIdentifierSchema.default(null),

    manufacturingProfileVersion: positiveIntegerSchema.nullable().default(null),

    decidedAt: timestampSchema,
  })
  .strict();

/* =========================================================
   IMPORT AND EXPORT FILE SCHEMAS
========================================================= */

export const IMPORT_FILE_FORMATS = Object.freeze([
  'step',
  'stp',
  'stl',
  'brep',
  'obj',
  'glb',
  'gltf',
]);

export const EXPORT_FILE_FORMATS = Object.freeze(['step', 'stl', 'brep', 'obj', 'glb']);

export const importFormatSchema = z.enum(IMPORT_FILE_FORMATS);

export const exportFormatSchema = z.enum(EXPORT_FILE_FORMATS);

function containsAsciiControlCharacter(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (codePoint <= 0x1f || codePoint === 0x7f) {
      return true;
    }
  }

  return false;
}

export const fileNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(255)
  .refine(
    (value) =>
      !/[\\/:*?"<>|]/.test(value) &&
      !containsAsciiControlCharacter(value) &&
      !value.startsWith('.') &&
      !value.endsWith('.') &&
      !value.endsWith(' '),
    'Invalid file name.',
  );

export const fileMetadataSchema = z
  .object({
    fileName: fileNameSchema,

    sizeBytes: positiveIntegerSchema,

    mimeType: z.string().max(150).default(''),

    contentHash: sha256Schema.nullable().default(null),

    lastModified: timestampSchema.nullable().default(null),
  })
  .strict();

export const importOptionsSchema = z
  .object({
    sourceUnit: displayLengthUnitSchema,

    targetUnit: z.literal('mm').default('mm'),

    preserveHierarchy: z.boolean().default(true),

    preserveMaterials: z.boolean().default(true),

    validateGeometry: z.boolean().default(true),

    repairGeometry: z.boolean().default(false),

    mergeObjects: z.boolean().default(false),
  })
  .strict();

export const importRequestSchema = z
  .object({
    projectId: identifierSchema,

    revisionId: identifierSchema,

    format: importFormatSchema,

    file: fileMetadataSchema,

    options: importOptionsSchema,
  })
  .strict()
  .superRefine((request, context) => {
    if (request.file.sizeBytes > PROJECT_LIMITS.MAX_IMPORT_BYTES) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['file', 'sizeBytes'],
        message: 'Import file exceeds configured size limit.',
      });
    }

    const extension = request.file.fileName.split('.').pop().toLowerCase();

    if (extension !== request.format) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['file', 'fileName'],
        message: 'File extension does not match import format.',
      });
    }
  });

export const exportOptionsSchema = z
  .object({
    unit: z.literal('mm').default('mm'),

    linearDeflectionMm: positiveNumberSchema.default(0.01),

    angularDeflectionRad: positiveNumberSchema.max(Math.PI).default(0.1),

    includeMetadata: z.boolean().default(true),

    includeMaterials: z.boolean().default(true),

    validateGeometry: z.boolean().default(true),

    validateMesh: z.boolean().default(true),

    binary: z.boolean().default(true),
  })
  .strict();

export const exportRequestSchema = z
  .object({
    projectId: identifierSchema,

    revisionId: identifierSchema,

    format: exportFormatSchema,

    purpose: exportPurposeSchema,

    fileName: fileNameSchema,

    geometryHash: sha256Schema,

    validationResultId: nullableIdentifierSchema.default(null),

    approvalId: nullableIdentifierSchema.default(null),

    options: exportOptionsSchema,
  })
  .strict()
  .superRefine((request, context) => {
    const extension = request.fileName.split('.').pop().toLowerCase();

    if (extension !== request.format) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fileName'],
        message: 'File extension does not match export format.',
      });
    }

    if (request.purpose === 'manufacturing') {
      if (!request.validationResultId) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['validationResultId'],
          message: 'Manufacturing export requires validation.',
        });
      }

      if (!request.approvalId) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['approvalId'],
          message: 'Manufacturing export requires approval.',
        });
      }

      if (!request.options.validateGeometry || !request.options.validateMesh) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: 'Manufacturing validation cannot be disabled.',
        });
      }

      if (!['step', 'stl', 'brep'].includes(request.format)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['format'],
          message: 'Unsupported manufacturing export format.',
        });
      }
    }
  });

export const exchangeRecordSchema = z
  .object({
    id: identifierSchema,

    projectId: identifierSchema,

    revisionId: identifierSchema,

    requestedBy: identifierSchema,

    operation: z.enum(['import', 'export']),

    format: z.string().min(1).max(20),

    status: exchangeStatusSchema,

    file: fileMetadataSchema,

    artifact: geometryArtifactSchema.nullable().default(null),

    progressPercent: finiteNumberSchema.min(0).max(100).default(0),

    errorCode: z.string().max(100).nullable().default(null),

    errorMessage: z.string().max(2000).nullable().default(null),

    createdAt: timestampSchema,

    completedAt: timestampSchema.nullable().default(null),
  })
  .strict()
  .superRefine((record, context) => {
    const allowedFormats =
      record.operation === 'import' ? IMPORT_FILE_FORMATS : EXPORT_FILE_FORMATS;

    const maxBytes =
      record.operation === 'import'
        ? PROJECT_LIMITS.MAX_IMPORT_BYTES
        : PROJECT_LIMITS.MAX_EXPORT_BYTES;

    if (!allowedFormats.includes(record.format)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['format'],
        message: 'Unsupported exchange format.',
      });
    }

    if (record.file.sizeBytes > maxBytes) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['file', 'sizeBytes'],
        message: 'Exchange file exceeds configured size limit.',
      });
    }

    if (
      record.status === 'completed' &&
      (record.completedAt === null || record.progressPercent !== 100)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: 'Completed exchange requires completion metadata.',
      });
    }
  });

/* =========================================================
   PROJECT DESIGN CONTENT
========================================================= */

const projectContentBaseSchema = z
  .object({
    units: canonicalUnitsSchema.default({}),

    objects: z.array(cadObjectSchema).max(PROJECT_LIMITS.MAX_OBJECTS).default([]),

    geometries: z
      .array(geometrySchema)
      .max(PROJECT_LIMITS.MAX_OBJECTS * 5)
      .default([]),

    layers: z.array(cadLayerSchema).max(1000).default([]),

    sketches: z.array(sketchSchema).max(PROJECT_LIMITS.MAX_FEATURES).default([]),

    featureGraph: featureGraphSchema,

    materials: z.array(materialSchema).max(PROJECT_LIMITS.MAX_MATERIALS).default([]),

    gemstones: z.array(gemstoneSchema).max(PROJECT_LIMITS.MAX_GEMSTONES).default([]),

    settings: z.array(jewellerySettingSchema).max(PROJECT_LIMITS.MAX_SETTINGS).default([]),

    ringDesign: ringDesignSchema.nullable().default(null),

    manufacturingProfile: manufacturingProfileSchema.nullable().default(null),

    workspace: workspaceSchema,

    metadata: metadataSchema,
  })
  .strict();

/* =========================================================
   CROSS-REFERENCE VALIDATION
========================================================= */

function collectIds(items, field, context) {
  const ids = new Set();

  items.forEach((item, index) => {
    if (ids.has(item.id)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: [field, index, 'id'],
        message: `Duplicate ${field} ID: ${item.id}`,
      });
    }

    ids.add(item.id);
  });

  return ids;
}

function validateReference(value, allowedIds, path, context) {
  if (value !== null && value !== undefined && !allowedIds.has(value)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path,
      message: `Unknown reference: ${value}`,
    });
  }
}

function validateParentHierarchy(items, field, context) {
  const parentMap = new Map(items.map((item) => [item.id, item.parentId]));

  const completed = new Set();

  items.forEach((item, index) => {
    const visited = new Set();

    let currentId = item.id;

    while (currentId !== null) {
      if (completed.has(currentId)) {
        break;
      }

      if (visited.has(currentId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field, index, 'parentId'],
          message: 'Circular parent hierarchy detected.',
        });

        break;
      }

      if (!parentMap.has(currentId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field, index, 'parentId'],
          message: `Unknown parent: ${currentId}`,
        });

        break;
      }

      visited.add(currentId);

      currentId = parentMap.get(currentId);
    }

    visited.forEach((id) => completed.add(id));
  });
}

function collectContentReferences(content, context) {
  return {
    objects: collectIds(content.objects, 'objects', context),

    geometries: collectIds(content.geometries, 'geometries', context),

    layers: collectIds(content.layers, 'layers', context),

    sketches: collectIds(content.sketches, 'sketches', context),

    features: collectIds(content.featureGraph.nodes, 'featureGraph.nodes', context),

    materials: collectIds(content.materials, 'materials', context),

    gemstones: collectIds(content.gemstones, 'gemstones', context),

    settings: collectIds(content.settings, 'settings', context),
  };
}

function validateObjectReferences(content, references, context) {
  const fields = {
    parentId: references.objects,

    layerId: references.layers,

    featureId: references.features,

    geometryId: references.geometries,

    materialId: references.materials,

    gemstoneId: references.gemstones,

    settingId: references.settings,
  };

  content.objects.forEach((object, index) => {
    Object.entries(fields).forEach(([field, allowedIds]) => {
      validateReference(object[field], allowedIds, ['objects', index, field], context);
    });
  });
}

function validateFeatureReferences(content, references, context) {
  content.featureGraph.nodes.forEach((feature, index) => {
    const basePath = ['featureGraph', 'nodes', index];

    validateReference(feature.sketchId, references.sketches, [...basePath, 'sketchId'], context);

    feature.inputObjectIds.forEach((objectId, objectIndex) => {
      validateReference(
        objectId,
        references.objects,
        [...basePath, 'inputObjectIds', objectIndex],
        context,
      );
    });

    feature.outputObjectIds.forEach((objectId, objectIndex) => {
      validateReference(
        objectId,
        references.objects,
        [...basePath, 'outputObjectIds', objectIndex],
        context,
      );
    });
  });
}

function validateJewelleryReferences(content, references, context) {
  content.gemstones.forEach((gemstone, index) => {
    validateReference(
      gemstone.objectId,
      references.objects,
      ['gemstones', index, 'objectId'],
      context,
    );
  });

  content.settings.forEach((setting, index) => {
    validateReference(
      setting.materialId,
      references.materials,
      ['settings', index, 'materialId'],
      context,
    );

    setting.gemstoneIds.forEach((gemstoneId, gemstoneIndex) => {
      validateReference(
        gemstoneId,
        references.gemstones,
        ['settings', index, 'gemstoneIds', gemstoneIndex],
        context,
      );
    });

    setting.objectIds.forEach((objectId, objectIndex) => {
      validateReference(
        objectId,
        references.objects,
        ['settings', index, 'objectIds', objectIndex],
        context,
      );
    });
  });

  if (content.ringDesign) {
    const ringReferences = {
      materialId: references.materials,

      gemstoneId: references.gemstones,

      settingId: references.settings,
    };

    Object.entries(ringReferences).forEach(([field, allowedIds]) => {
      validateReference(content.ringDesign[field], allowedIds, ['ringDesign', field], context);
    });
  }
}

export const projectContentSchema = projectContentBaseSchema.superRefine((content, context) => {
  const references = collectContentReferences(content, context);

  validateObjectReferences(content, references, context);

  validateFeatureReferences(content, references, context);

  validateJewelleryReferences(content, references, context);

  validateParentHierarchy(content.objects, 'objects', context);

  validateParentHierarchy(content.layers, 'layers', context);

  content.geometries.forEach((geometry, index) => {
    validateReference(
      geometry.featureId,
      references.features,
      ['geometries', index, 'featureId'],
      context,
    );
  });

  validateReference(
    content.workspace.activeLayerId,
    references.layers,
    ['workspace', 'activeLayerId'],
    context,
  );

  if (content.manufacturingProfile) {
    validateReference(
      content.manufacturingProfile.materialId,
      references.materials,
      ['manufacturingProfile', 'materialId'],
      context,
    );
  }
});

/* =========================================================
   PROJECT REVISION SCHEMA
========================================================= */

function validateRevisionLinks(revision, context) {
  if (revision.validationResult) {
    const validation = revision.validationResult;

    if (
      validation.projectId !== revision.projectId ||
      validation.revisionId !== revision.id ||
      validation.geometryHash !== revision.geometryHash
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['validationResult'],
        message: 'Validation result does not match revision geometry.',
      });
    }
  }

  if (revision.approval) {
    const approval = revision.approval;

    if (
      approval.projectId !== revision.projectId ||
      approval.revisionId !== revision.id ||
      approval.geometryHash !== revision.geometryHash
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['approval'],
        message: 'Approval does not match revision geometry.',
      });
    }
  }
}

export const projectRevisionSchema = z
  .object({
    id: identifierSchema,

    projectId: identifierSchema,

    revisionNumber: positiveIntegerSchema,

    parentRevisionId: nullableIdentifierSchema.default(null),

    schemaVersion: z.literal(PROJECT_SCHEMA_VERSION),

    featureSchemaVersion: z.literal(FEATURE_SCHEMA_VERSION),

    name: z.string().trim().min(1).max(150),

    description: z.string().max(5000).default(''),

    status: revisionStatusSchema.default('draft'),

    content: projectContentSchema,

    contentHash: sha256Schema.nullable().default(null),

    geometryHash: sha256Schema.nullable().default(null),

    kernelVersion: z.string().max(100).nullable().default(null),

    validationResult: manufacturingValidationResultSchema.nullable().default(null),

    approval: projectApprovalSchema.nullable().default(null),

    immutable: z.boolean().default(false),

    createdBy: identifierSchema,

    createdAt: timestampSchema,

    updatedAt: timestampSchema,

    approvedAt: timestampSchema.nullable().default(null),
  })
  .strict()
  .superRefine((revision, context) => {
    if (revision.parentRevisionId === revision.id) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['parentRevisionId'],
        message: 'Revision cannot reference itself.',
      });
    }

    if (revision.revisionNumber === 1 && revision.parentRevisionId !== null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['parentRevisionId'],
        message: 'Initial revision cannot have a parent.',
      });
    }

    if (revision.revisionNumber > 1 && revision.parentRevisionId === null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['parentRevisionId'],
        message: 'Subsequent revision requires a parent.',
      });
    }

    if (revision.updatedAt < revision.createdAt) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['updatedAt'],
        message: 'Invalid revision timestamps.',
      });
    }

    if (
      ['approved', 'superseded'].includes(revision.status) &&
      (!revision.immutable ||
        !revision.contentHash ||
        !revision.geometryHash ||
        !revision.approval ||
        revision.approval.decision !== 'approved' ||
        revision.approvedAt === null)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: 'Approved revisions require immutable content and approval metadata.',
      });
    }

    validateRevisionLinks(revision, context);
  });

/* =========================================================
   PROJECT METADATA SCHEMA
========================================================= */

export const projectNameSchema = z
  .string()
  .trim()
  .min(1, 'Project name is required.')
  .max(PROJECT_LIMITS.NAME_LENGTH);

export const projectDescriptionSchema = z.string().trim().max(PROJECT_LIMITS.DESCRIPTION_LENGTH);

export const projectTagsSchema = z
  .array(z.string().trim().min(1).max(PROJECT_LIMITS.TAG_LENGTH))
  .max(PROJECT_LIMITS.MAX_TAGS)
  .transform((tags) => {
    const uniqueTags = new Map();

    tags.forEach((tag) => {
      const key = tag.toLowerCase();

      if (!uniqueTags.has(key)) {
        uniqueTags.set(key, tag);
      }
    });

    return [...uniqueTags.values()];
  });

export const projectMetadataSchema = z
  .object({
    id: identifierSchema,

    schemaVersion: z.literal(PROJECT_SCHEMA_VERSION),

    name: projectNameSchema,

    description: projectDescriptionSchema.default(''),

    category: jewelleryCategorySchema,

    status: projectStatusSchema.default('draft'),

    visibility: projectVisibilitySchema.default('private'),

    source: projectSourceSchema.default('new'),

    ownership: projectOwnershipSchema,

    tags: projectTagsSchema.default([]),

    templateId: nullableIdentifierSchema.default(null),

    sourceProjectId: nullableIdentifierSchema.default(null),

    activeRevisionId: identifierSchema,

    latestRevisionNumber: positiveIntegerSchema.default(1),

    thumbnailArtifactId: nullableIdentifierSchema.default(null),

    isFavorite: z.boolean().default(false),

    archivedAt: timestampSchema.nullable().default(null),

    archivedBy: nullableIdentifierSchema.default(null),

    createdAt: timestampSchema,

    updatedAt: timestampSchema,

    lastOpenedAt: timestampSchema.nullable().default(null),

    metadata: metadataSchema,
  })
  .strict()
  .superRefine((project, context) => {
    if (project.updatedAt < project.createdAt) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['updatedAt'],
        message: 'Project update time cannot precede creation.',
      });
    }

    if (
      project.status === 'archived' &&
      (project.archivedAt === null || project.archivedBy === null)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: 'Archived project requires archival metadata.',
      });
    }

    if (project.visibility === 'organization' && project.ownership.organizationId === null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['visibility'],
        message: 'Organization visibility requires an organization.',
      });
    }
  });

/* =========================================================
   COMPLETE PROJECT DOCUMENT
========================================================= */

export const projectSchema = z
  .object({
    metadata: projectMetadataSchema,

    activeRevision: projectRevisionSchema,

    exchangeRecords: z.array(exchangeRecordSchema).max(1000).default([]),
  })
  .strict()
  .superRefine((project, context) => {
    const { metadata, activeRevision } = project;

    if (activeRevision.projectId !== metadata.id) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['activeRevision', 'projectId'],
        message: 'Revision belongs to another project.',
      });
    }

    if (activeRevision.id !== metadata.activeRevisionId) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['metadata', 'activeRevisionId'],
        message: 'Active revision reference is inconsistent.',
      });
    }

    if (activeRevision.revisionNumber > metadata.latestRevisionNumber) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['metadata', 'latestRevisionNumber'],
        message: 'Latest revision number is inconsistent.',
      });
    }

    if (
      ['approved', 'production-ready'].includes(metadata.status) &&
      activeRevision.status !== 'approved'
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['metadata', 'status'],
        message: 'Project requires an approved active revision.',
      });
    }

    project.exchangeRecords.forEach((record, index) => {
      if (record.projectId !== metadata.id) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['exchangeRecords', index, 'projectId'],
          message: 'Exchange record belongs to another project.',
        });
      }
    });
  });

/* =========================================================
   CREATE PROJECT REQUEST
========================================================= */

export const createProjectSchema = z
  .object({
    name: projectNameSchema,

    description: projectDescriptionSchema.default(''),

    category: jewelleryCategorySchema.default('ring'),

    visibility: projectVisibilitySchema.default('private'),

    organizationId: nullableIdentifierSchema.default(null),

    templateId: nullableIdentifierSchema.default(null),

    tags: projectTagsSchema.default([]),
  })
  .strict()
  .superRefine((request, context) => {
    if (request.visibility === 'organization' && request.organizationId === null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['organizationId'],
        message: 'Organization is required.',
      });
    }
  });

/* =========================================================
   UPDATE PROJECT REQUEST
========================================================= */

export const updateProjectSchema = z
  .object({
    projectId: identifierSchema,

    expectedUpdatedAt: timestampSchema,

    name: projectNameSchema.optional(),

    description: projectDescriptionSchema.optional(),

    category: jewelleryCategorySchema.optional(),

    visibility: projectVisibilitySchema.optional(),

    tags: projectTagsSchema.optional(),
  })
  .strict()
  .refine(
    (request) =>
      [request.name, request.description, request.category, request.visibility, request.tags].some(
        (value) => value !== undefined,
      ),
    'At least one update field is required.',
  );

/* =========================================================
   PROJECT CONTENT UPDATE REQUEST
========================================================= */

export const updateProjectContentSchema = z
  .object({
    projectId: identifierSchema,

    revisionId: identifierSchema,

    expectedUpdatedAt: timestampSchema,

    expectedContentHash: sha256Schema.nullable(),

    content: projectContentSchema,
  })
  .strict();

/* =========================================================
   DUPLICATE PROJECT REQUEST
========================================================= */

export const duplicateProjectSchema = z
  .object({
    sourceProjectId: identifierSchema,

    sourceRevisionId: nullableIdentifierSchema.default(null),

    name: projectNameSchema,

    includeMaterials: z.boolean().default(true),

    includeGemstones: z.boolean().default(true),

    includeWorkspacePreferences: z.boolean().default(true),

    includeManufacturingProfile: z.boolean().default(false),

    includeApproval: z.literal(false).default(false),

    includeValidationResults: z.literal(false).default(false),

    includeRevisionHistory: z.literal(false).default(false),
  })
  .strict();

/* =========================================================
   ARCHIVE AND RESTORE REQUESTS
========================================================= */

export const archiveProjectSchema = z
  .object({
    projectId: identifierSchema,

    expectedUpdatedAt: timestampSchema,

    reason: z.string().trim().min(1).max(1000),
  })
  .strict();

export const restoreProjectSchema = z
  .object({
    projectId: identifierSchema,

    expectedUpdatedAt: timestampSchema,

    reason: z.string().trim().min(1).max(1000),
  })
  .strict();

/* =========================================================
   PROJECT OWNERSHIP TRANSFER REQUEST
========================================================= */

export const transferProjectOwnershipSchema = z
  .object({
    projectId: identifierSchema,

    newOwnerId: identifierSchema,

    expectedUpdatedAt: timestampSchema,

    confirmation: z.literal(true),
  })
  .strict();

/* =========================================================
   PROJECT MEMBER MANAGEMENT
========================================================= */

export const addProjectMemberSchema = z
  .object({
    projectId: identifierSchema,

    userId: identifierSchema,

    role: projectRoleSchema.refine(
      (role) => role !== 'owner',
      'Use ownership transfer to assign an owner.',
    ),
  })
  .strict();

export const updateProjectMemberSchema = z
  .object({
    projectId: identifierSchema,

    userId: identifierSchema,

    role: projectRoleSchema
      .refine((role) => role !== 'owner', 'Owner role requires ownership transfer.')
      .optional(),

    status: projectMemberStatusSchema.optional(),
  })
  .strict()
  .refine(
    (request) => request.role !== undefined || request.status !== undefined,
    'Member role or status is required.',
  );

export const removeProjectMemberSchema = z
  .object({
    projectId: identifierSchema,

    userId: identifierSchema,
  })
  .strict();

/* =========================================================
   REVISION MANAGEMENT REQUESTS
========================================================= */

export const createRevisionSchema = z
  .object({
    projectId: identifierSchema,

    parentRevisionId: identifierSchema,

    name: projectNameSchema,

    description: projectDescriptionSchema.default(''),

    expectedParentContentHash: sha256Schema,
  })
  .strict();

export const submitRevisionSchema = z
  .object({
    projectId: identifierSchema,

    revisionId: identifierSchema,

    contentHash: sha256Schema,

    geometryHash: sha256Schema,

    comments: z.string().max(5000).default(''),
  })
  .strict();

export const reviewRevisionSchema = z
  .object({
    projectId: identifierSchema,

    revisionId: identifierSchema,

    decision: z.enum(['approved', 'rejected', 'changes-requested']),

    expectedContentHash: sha256Schema,

    expectedGeometryHash: sha256Schema,

    comments: z.string().max(5000).default(''),

    validationResultId: nullableIdentifierSchema.default(null),
  })
  .strict()
  .superRefine((request, context) => {
    if (request.decision !== 'approved' && request.comments.trim().length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['comments'],
        message: 'Review comments are required.',
      });
    }
  });

/* =========================================================
   PROJECT RECOVERY SCHEMA
========================================================= */

export const recoveryStatusSchema = enumSchema(RECOVERY_STATUSES, ['available']);

export const recoveryTypeSchema = enumSchema(RECOVERY_TYPES, ['autosave']);

export const projectRecoverySchema = z
  .object({
    id: identifierSchema,

    schemaVersion: z.literal(RECOVERY_SCHEMA_VERSION),

    userId: identifierSchema,

    projectId: identifierSchema,

    revisionId: identifierSchema,

    workspaceId: identifierSchema,

    type: recoveryTypeSchema,

    status: recoveryStatusSchema,

    content: projectContentSchema,

    contentHash: sha256Schema,

    baseContentHash: sha256Schema.nullable().default(null),

    isDirty: z.boolean().default(true),

    sizeBytes: positiveIntegerSchema,

    createdAt: timestampSchema,

    updatedAt: timestampSchema,

    expiresAt: timestampSchema,

    restoredAt: timestampSchema.nullable().default(null),

    errorCode: z.string().max(100).nullable().default(null),
  })
  .strict()
  .superRefine((record, context) => {
    if (record.workspaceId !== record.content.workspace.id) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['workspaceId'],
        message: 'Recovery workspace reference is inconsistent.',
      });
    }

    if (record.expiresAt <= record.createdAt || record.updatedAt < record.createdAt) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['expiresAt'],
        message: 'Invalid recovery timestamps.',
      });
    }

    if (record.status === 'restored' && record.restoredAt === null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['restoredAt'],
        message: 'Restored record requires restoration time.',
      });
    }
  });

/* =========================================================
   AUTOSAVE METADATA SCHEMA
========================================================= */

export const autosaveStatusSchema = enumSchema(AUTOSAVE_STATUSES, ['idle']);

export const autosaveTriggerSchema = enumSchema(AUTOSAVE_TRIGGERS, ['interval']);

export const autosaveMetadataSchema = z
  .object({
    id: identifierSchema,

    userId: identifierSchema,

    projectId: identifierSchema,

    workspaceId: identifierSchema,

    revisionId: identifierSchema,

    schemaVersion: z.literal(AUTOSAVE_SCHEMA_VERSION),

    featureSchemaVersion: z.literal(FEATURE_SCHEMA_VERSION),

    status: autosaveStatusSchema,

    trigger: autosaveTriggerSchema.nullable().default(null),

    isDirty: z.boolean().default(false),

    lastSavedAt: timestampSchema.nullable().default(null),

    lastAttemptAt: timestampSchema.nullable().default(null),

    nextRetryAt: timestampSchema.nullable().default(null),

    retryCount: nonNegativeIntegerSchema.default(0),

    contentHash: sha256Schema.nullable().default(null),

    lastErrorCode: z.string().max(100).nullable().default(null),

    updatedAt: timestampSchema,
  })
  .strict()
  .superRefine((metadata, context) => {
    if (
      metadata.status === 'saved' &&
      (metadata.lastSavedAt === null || metadata.contentHash === null || metadata.isDirty)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: 'Saved state requires a hash, save time and clean content.',
      });
    }

    if (metadata.status === 'retrying' && metadata.nextRetryAt === null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['nextRetryAt'],
        message: 'Retrying state requires a scheduled retry time.',
      });
    }
  });

export const autosaveSnapshotSchema = z
  .object({
    metadata: autosaveMetadataSchema,

    content: projectContentSchema,
  })
  .strict()
  .superRefine((snapshot, context) => {
    if (snapshot.metadata.workspaceId !== snapshot.content.workspace.id) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['metadata', 'workspaceId'],
        message: 'Autosave workspace reference is inconsistent.',
      });
    }
  });

/* =========================================================
   PROJECT QUERY SCHEMA
========================================================= */

export const projectListQuerySchema = z
  .object({
    page: z.coerce.number().int().positive().default(1),

    pageSize: z.coerce
      .number()
      .int()
      .positive()
      .max(positiveInteger(appConfig.api?.maxPageSize, 100))
      .default(25),

    search: z.string().trim().max(200).default(''),

    category: jewelleryCategorySchema.optional(),

    status: projectStatusSchema.optional(),

    ownerId: identifierSchema.optional(),

    organizationId: identifierSchema.optional(),

    sortBy: z
      .enum(['name', 'createdAt', 'updatedAt', 'lastOpenedAt', 'category', 'status'])
      .default('updatedAt'),

    sortOrder: z.enum(['asc', 'desc']).default('desc'),

    includeArchived: z
      .union([z.boolean(), z.enum(['true', 'false'])])
      .transform((value) => value === true || value === 'true')
      .default(false),
  })
  .strict();

/* =========================================================
   DEFAULT RING DESIGN
========================================================= */

export const DEFAULT_RING_DESIGN = Object.freeze({
  innerDiameterMm: positiveNumber(
    jewelleryConfig.ring?.defaultInnerDiameterMm ?? env.VITE_RING_DEFAULT_INNER_DIAMETER_MM,
    18,
  ),

  bandWidthMm: positiveNumber(
    jewelleryConfig.ring?.defaultBandWidthMm ?? env.VITE_RING_DEFAULT_BAND_WIDTH_MM,
    3,
  ),

  radialThicknessMm: positiveNumber(
    jewelleryConfig.ring?.defaultRadialThicknessMm ?? env.VITE_RING_DEFAULT_RADIAL_THICKNESS_MM,
    1.8,
  ),

  profile: 'flat',

  ringSizeSystem: 'diameter',

  ringSizeLabel: null,

  gemstoneId: null,

  settingId: null,

  materialId: null,
});

/* =========================================================
   DEFAULT PROJECT VALUES
========================================================= */

export const DEFAULT_PROJECT_VALUES = Object.freeze({
  schemaVersion: PROJECT_SCHEMA_VERSION,

  name: 'Untitled Project',

  description: '',

  category: jewelleryConfig.defaultCategory ?? 'ring',

  status: 'draft',

  visibility: 'private',

  source: 'new',

  latestRevisionNumber: 1,

  isFavorite: false,
});

export const DEFAULT_MANUFACTURING_POLICY = Object.freeze({
  requireProfile: true,

  requireVerifiedProfile: true,

  requireApprovedRevision: true,

  requireServerValidation: true,

  blockInvalidExport: true,

  validateSolid: true,

  validateMesh: true,

  validateWallThickness: true,

  validateProngDimensions: true,

  validateGemstoneClearance: true,

  configuredProfileId: manufacturingConfig.defaultProfileId || null,
});

/* =========================================================
   IDENTIFIER GENERATION
========================================================= */

export function createProjectIdentifier() {
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    throw new Error('Secure UUID generation is unavailable.');
  }

  return globalThis.crypto.randomUUID();
}

/* =========================================================
   DEFAULT WORKSPACE FACTORY
========================================================= */

export function createDefaultWorkspace(options = {}) {
  const preferences = cloneValue(DEFAULT_WORKSPACE_PREFERENCES);

  preferences.camera = cloneValue(DEFAULT_CAMERA_PREFERENCES);

  preferences.grid = cloneValue(DEFAULT_GRID_PREFERENCES);

  preferences.snapping = cloneValue(DEFAULT_SNAPPING_PREFERENCES);

  return workspaceSchema.parse({
    id: options.id ?? createProjectIdentifier(),

    name: options.name ?? 'Main Workspace',

    activeLayerId: options.activeLayerId ?? null,

    preferences,

    displayUnits: {
      length: measurementConfig.displayLengthUnit ?? 'mm',

      angle: measurementConfig.displayAngleUnit ?? 'deg',

      mass: 'g',

      gemstoneWeight: 'ct',
    },

    updatedAt: options.now ?? Date.now(),
  });
}

/* =========================================================
   DEFAULT FEATURE GRAPH FACTORY
========================================================= */

export function createEmptyFeatureGraph(now = Date.now()) {
  return featureGraphSchema.parse({
    schemaVersion: FEATURE_SCHEMA_VERSION,

    nodes: [],

    rootFeatureIds: [],

    graphHash: null,

    updatedAt: now,
  });
}

/* =========================================================
   DEFAULT PROJECT CONTENT FACTORY
========================================================= */

export function createDefaultProjectContent(options = {}) {
  const now = options.now ?? Date.now();

  const category = jewelleryCategorySchema.parse(
    options.category ?? DEFAULT_PROJECT_VALUES.category,
  );

  const defaultLayerId = createProjectIdentifier();

  return projectContentSchema.parse({
    units: PROJECT_CANONICAL_UNITS,

    objects: [],

    geometries: [],

    sketches: [],

    layers: [
      {
        id: defaultLayerId,

        name: 'Default',

        parentId: null,

        color: '#FFFFFF',

        visible: true,

        locked: false,

        displayOrder: 0,
      },
    ],

    featureGraph: createEmptyFeatureGraph(now),

    materials: [],

    gemstones: [],

    settings: [],

    ringDesign: category === 'ring' ? cloneValue(DEFAULT_RING_DESIGN) : null,

    manufacturingProfile: null,

    workspace: createDefaultWorkspace({
      activeLayerId: defaultLayerId,

      now,
    }),

    metadata: {},
  });
}

/* =========================================================
   DEFAULT PROJECT FACTORY
========================================================= */

export function createDefaultProject(input, ownerId) {
  const request = createProjectSchema.parse(input);

  const validatedOwnerId = identifierSchema.parse(ownerId);

  const now = Date.now();

  const projectId = createProjectIdentifier();

  const revisionId = createProjectIdentifier();

  const content = createDefaultProjectContent({
    category: request.category,

    now,
  });

  return projectSchema.parse({
    metadata: {
      id: projectId,

      schemaVersion: PROJECT_SCHEMA_VERSION,

      name: request.name,

      description: request.description,

      category: request.category,

      status: 'draft',

      visibility: request.visibility,

      source: request.templateId === null ? 'new' : 'template',

      ownership: {
        ownerId: validatedOwnerId,

        organizationId: request.organizationId,

        createdBy: validatedOwnerId,

        updatedBy: validatedOwnerId,

        members: [],
      },

      tags: request.tags,

      templateId: request.templateId,

      sourceProjectId: null,

      activeRevisionId: revisionId,

      latestRevisionNumber: 1,

      thumbnailArtifactId: null,

      isFavorite: false,

      archivedAt: null,

      archivedBy: null,

      createdAt: now,

      updatedAt: now,

      lastOpenedAt: now,

      metadata: {},
    },

    activeRevision: {
      id: revisionId,

      projectId,

      revisionNumber: 1,

      parentRevisionId: null,

      schemaVersion: PROJECT_SCHEMA_VERSION,

      featureSchemaVersion: FEATURE_SCHEMA_VERSION,

      name: 'Revision 1',

      description: 'Initial project revision.',

      status: 'draft',

      content,

      contentHash: null,

      geometryHash: null,

      kernelVersion: null,

      validationResult: null,

      approval: null,

      immutable: false,

      createdBy: validatedOwnerId,

      createdAt: now,

      updatedAt: now,

      approvedAt: null,
    },

    exchangeRecords: [],
  });
}

/* =========================================================
   DEFAULT AUTOSAVE METADATA FACTORY
========================================================= */

export function createDefaultAutosaveMetadata(options) {
  return autosaveMetadataSchema.parse({
    id: createProjectIdentifier(),

    userId: options.userId,

    projectId: options.projectId,

    workspaceId: options.workspaceId,

    revisionId: options.revisionId,

    schemaVersion: AUTOSAVE_SCHEMA_VERSION,

    featureSchemaVersion: FEATURE_SCHEMA_VERSION,

    status: 'idle',

    trigger: null,

    isDirty: false,

    lastSavedAt: null,

    lastAttemptAt: null,

    nextRetryAt: null,

    retryCount: 0,

    contentHash: null,

    lastErrorCode: null,

    updatedAt: Date.now(),
  });
}

/* =========================================================
   PROJECT LIFECYCLE HELPERS
========================================================= */

export function canTransitionProjectStatus(currentStatus, nextStatus) {
  if (
    !projectStatusSchema.safeParse(currentStatus).success ||
    !projectStatusSchema.safeParse(nextStatus).success
  ) {
    return false;
  }

  return PROJECT_STATUS_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;
}

export function canTransitionRevisionStatus(currentStatus, nextStatus) {
  if (
    !revisionStatusSchema.safeParse(currentStatus).success ||
    !revisionStatusSchema.safeParse(nextStatus).success
  ) {
    return false;
  }

  return REVISION_STATUS_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;
}

export function isRevisionEditable(revision) {
  return Boolean(revision && revision.status === 'draft' && revision.immutable === false);
}

export function isProjectArchived(project) {
  return project?.metadata?.status === 'archived';
}

export function isProjectEditable(project) {
  return Boolean(
    project &&
    ['draft', 'in-progress', 'changes-requested', 'rejected'].includes(project.metadata?.status) &&
    isRevisionEditable(project.activeRevision),
  );
}

/* =========================================================
   PROJECT ACCESS HELPERS
========================================================= */

export function isProjectOwner(project, userId) {
  return Boolean(
    isValidStorageIdentifier(userId) && project?.metadata?.ownership?.ownerId === userId,
  );
}

export function getProjectMember(project, userId) {
  if (!isValidStorageIdentifier(userId)) {
    return null;
  }

  return (
    project?.metadata?.ownership?.members?.find(
      (member) => member.userId === userId && member.status === 'active',
    ) ?? null
  );
}

export function getProjectUserRole(project, userId) {
  if (isProjectOwner(project, userId)) {
    return configuredRoles?.OWNER ?? configuredRoles?.OWNER_ADMIN ?? 'owner';
  }

  return getProjectMember(project, userId)?.role ?? null;
}

export function hasProjectAccess(project, userId) {
  return isProjectOwner(project, userId) || getProjectMember(project, userId) !== null;
}

export function hasProjectPermission(project, userId, permission) {
  if (!projectPermissionSchema.safeParse(permission).success) {
    return false;
  }

  const role = getProjectUserRole(project, userId);

  if (!role) {
    return false;
  }

  const permissionMap =
    roleConstants.ROLE_PERMISSIONS ??
    roleConstants.ROLE_PERMISSION_MAP ??
    roleConstants.default?.rolePermissions ??
    {};

  const permissions = permissionMap[role];

  if (Array.isArray(permissions)) {
    return permissions.includes(permission);
  }

  if (permissions instanceof Set) {
    return permissions.has(permission);
  }

  return false;
}

/* =========================================================
   MANUFACTURING EXPORT PRECHECK
========================================================= */

function collectRequiredManufacturingChecks(revision, format) {
  const checks = [
    MANUFACTURING_CHECK_TYPES.VALID_SOLID,

    MANUFACTURING_CHECK_TYPES.CLOSED_SOLID,

    MANUFACTURING_CHECK_TYPES.SELF_INTERSECTION,

    MANUFACTURING_CHECK_TYPES.WALL_THICKNESS,

    MANUFACTURING_CHECK_TYPES.MINIMUM_FEATURE_SIZE,

    MANUFACTURING_CHECK_TYPES.MODEL_DIMENSIONS,
  ];

  if (format === 'stl') {
    checks.push(
      MANUFACTURING_CHECK_TYPES.MANIFOLD_MESH,

      MANUFACTURING_CHECK_TYPES.INVERTED_NORMALS,

      MANUFACTURING_CHECK_TYPES.OPEN_EDGES,
    );
  }

  if (revision.content.gemstones.length > 0) {
    checks.push(
      MANUFACTURING_CHECK_TYPES.GEMSTONE_CLEARANCE,

      MANUFACTURING_CHECK_TYPES.GEMSTONE_COLLISION,
    );
  }

  if (revision.content.settings.some((setting) => setting.type === 'prong')) {
    checks.push(
      MANUFACTURING_CHECK_TYPES.PRONG_DIAMETER,

      MANUFACTURING_CHECK_TYPES.PRONG_HEIGHT,
    );
  }

  return checks;
}

function validateManufacturingApproval(revision, profile, validation, errors) {
  const approval = revision.approval;

  if (!approval || approval.decision !== 'approved') {
    errors.push('REVISION_APPROVAL_REQUIRED');

    return;
  }

  if (approval.geometryHash !== revision.geometryHash) {
    errors.push('STALE_REVISION_APPROVAL');
  }

  if (!validation || approval.validationResultId !== validation.id) {
    errors.push('APPROVAL_VALIDATION_MISMATCH');
  }

  if (
    !profile ||
    approval.manufacturingProfileId !== profile.id ||
    approval.manufacturingProfileVersion !== profile.version
  ) {
    errors.push('APPROVAL_PROFILE_MISMATCH');
  }
}

function validateManufacturingResults(revision, profile, validation, format, errors) {
  if (!validation) {
    errors.push('MANUFACTURING_VALIDATION_REQUIRED');

    return;
  }

  if (validation.executionSource !== 'server-kernel') {
    errors.push('SERVER_VALIDATION_REQUIRED');
  }

  if (!['passed', 'passed-with-warnings'].includes(validation.status)) {
    errors.push('MANUFACTURING_VALIDATION_FAILED');
  }

  if (validation.geometryHash !== revision.geometryHash) {
    errors.push('STALE_GEOMETRY_VALIDATION');
  }

  if (
    !profile ||
    validation.profileId !== profile.id ||
    validation.profileVersion !== profile.version
  ) {
    errors.push('STALE_MANUFACTURING_PROFILE');
  }

  if (validation.kernelVersion !== revision.kernelVersion) {
    errors.push('KERNEL_VERSION_MISMATCH');
  }

  const results = new Map(validation.checks.map((check) => [check.checkType, check.status]));

  collectRequiredManufacturingChecks(revision, format).forEach((checkType) => {
    if (results.get(checkType) !== 'passed') {
      errors.push(`REQUIRED_CHECK_NOT_PASSED:${checkType}`);
    }
  });

  if (
    validation.issues.some(
      (issue) => issue.blocking || ['error', 'critical'].includes(issue.severity),
    )
  ) {
    errors.push('BLOCKING_MANUFACTURING_ISSUES');
  }
}

export function validateManufacturingExportReadiness(project, format = 'stl') {
  const parsed = projectSchema.safeParse(project);

  if (!parsed.success) {
    return {
      valid: false,

      errors: ['INVALID_PROJECT_DOCUMENT'],
    };
  }

  const errors = [];

  const { metadata, activeRevision: revision } = parsed.data;

  const profile = revision.content.manufacturingProfile;

  const validation = revision.validationResult;

  if (!['step', 'stl', 'brep'].includes(format)) {
    errors.push('UNSUPPORTED_MANUFACTURING_FORMAT');
  }

  if (!['approved', 'production-ready'].includes(metadata.status)) {
    errors.push('PROJECT_NOT_APPROVED');
  }

  if (revision.status !== 'approved' || !revision.immutable) {
    errors.push('IMMUTABLE_APPROVED_REVISION_REQUIRED');
  }

  if (!revision.geometryHash || !revision.contentHash) {
    errors.push('REVISION_HASH_REQUIRED');
  }

  if (
    !revision.kernelVersion ||
    ['unknown', 'unselected'].includes(revision.kernelVersion.toLowerCase())
  ) {
    errors.push('RESOLVED_KERNEL_VERSION_REQUIRED');
  }

  if (!profile?.isVerified) {
    errors.push('VERIFIED_MANUFACTURING_PROFILE_REQUIRED');
  }

  const geometryMap = new Map(
    revision.content.geometries.map((geometry) => [geometry.id, geometry]),
  );

  const productionObjects = revision.content.objects.filter(
    (object) =>
      !object.suppressed &&
      object.type !== 'reference' &&
      object.type !== 'group' &&
      object.type !== 'sketch' &&
      object.type !== 'curve' &&
      object.type !== 'gemstone',
  );

  if (productionObjects.length === 0) {
    errors.push('NO_MANUFACTURING_OBJECTS');
  }

  productionObjects.forEach((object) => {
    const geometry = geometryMap.get(object.geometryId);

    if (
      !geometry ||
      !geometry.isAuthoritative ||
      !geometry.isValid ||
      !geometry.isClosed ||
      !geometry.exactArtifact
    ) {
      errors.push(`INVALID_EXACT_GEOMETRY:${object.id}`);
    }
  });

  validateManufacturingResults(revision, profile, validation, format, errors);

  validateManufacturingApproval(revision, profile, validation, errors);

  return {
    valid: errors.length === 0,

    errors: [...new Set(errors)],
  };
}

/* =========================================================
   FILE VALIDATION HELPERS
========================================================= */

export function getFileExtension(fileName) {
  if (typeof fileName !== 'string' || !fileName.includes('.')) {
    return null;
  }

  return fileName.split('.').pop().toLowerCase();
}

export function validateImportFile(file) {
  if (!file || typeof file !== 'object') {
    return {
      valid: false,

      errors: ['FILE_REQUIRED'],
    };
  }

  const errors = [];

  const nameResult = fileNameSchema.safeParse(file.name);

  if (!nameResult.success) {
    errors.push('INVALID_FILE_NAME');
  }

  const format = getFileExtension(file.name);

  if (!IMPORT_FILE_FORMATS.includes(format)) {
    errors.push('UNSUPPORTED_FILE_FORMAT');
  }

  if (!Number.isSafeInteger(file.size) || file.size <= 0) {
    errors.push('INVALID_FILE_SIZE');
  }

  if (file.size > PROJECT_LIMITS.MAX_IMPORT_BYTES) {
    errors.push('IMPORT_FILE_TOO_LARGE');
  }

  return {
    valid: errors.length === 0,

    format,

    errors,
  };
}

/* =========================================================
   SCHEMA ERROR FORMATTING
========================================================= */

export function formatSchemaErrors(error) {
  if (!(error instanceof z.ZodError)) {
    return [
      {
        path: '',

        code: 'VALIDATION_ERROR',

        message: error instanceof Error ? error.message : 'Unknown validation error.',
      },
    ];
  }

  return error.issues.map((issue) => ({
    path: issue.path.join('.'),

    code: issue.code,

    message: issue.message,
  }));
}

/* =========================================================
   GENERIC SCHEMA VALIDATION
========================================================= */

export function validateSchema(schema, value) {
  const result = schema.safeParse(value);

  if (result.success) {
    return {
      valid: true,

      data: result.data,

      errors: [],
    };
  }

  return {
    valid: false,

    data: null,

    errors: formatSchemaErrors(result.error),
  };
}

/* =========================================================
   REUSABLE PROJECT VALIDATION HELPERS
========================================================= */

export function validateProject(value) {
  return validateSchema(projectSchema, value);
}

export function validateProjectMetadata(value) {
  return validateSchema(projectMetadataSchema, value);
}

export function validateProjectContent(value) {
  return validateSchema(projectContentSchema, value);
}

export function validateProjectRevision(value) {
  return validateSchema(projectRevisionSchema, value);
}

export function validateCreateProject(value) {
  return validateSchema(createProjectSchema, value);
}

export function validateUpdateProject(value) {
  return validateSchema(updateProjectSchema, value);
}

export function validateCadObject(value) {
  return validateSchema(cadObjectSchema, value);
}

export function validateGeometry(value) {
  return validateSchema(geometrySchema, value);
}

export function validateFeatureGraph(value) {
  return validateSchema(featureGraphSchema, value);
}

export function validateMaterial(value) {
  return validateSchema(materialSchema, value);
}

export function validateGemstone(value) {
  return validateSchema(gemstoneSchema, value);
}

export function validateJewellerySetting(value) {
  return validateSchema(jewellerySettingSchema, value);
}

export function validateWorkspacePreferences(value) {
  return validateSchema(workspacePreferenceSchema, value);
}

export function validateManufacturingProfile(value) {
  return validateSchema(manufacturingProfileSchema, value);
}

export function validateManufacturingResult(value) {
  return validateSchema(manufacturingValidationResultSchema, value);
}

export function validateRecoveryRecord(value) {
  return validateSchema(projectRecoverySchema, value);
}

export function validateAutosaveMetadata(value) {
  return validateSchema(autosaveMetadataSchema, value);
}

export function validateAutosaveSnapshot(value) {
  return validateSchema(autosaveSnapshotSchema, value);
}

export function validateImportRequest(value) {
  return validateSchema(importRequestSchema, value);
}

export function validateExportRequest(value) {
  return validateSchema(exportRequestSchema, value);
}

/* =========================================================
   PROJECT SCHEMA VERSION HELPERS
========================================================= */

export function isSupportedProjectSchemaVersion(version) {
  return version === PROJECT_SCHEMA_VERSION;
}

export function isSupportedFeatureSchemaVersion(version) {
  return version === FEATURE_SCHEMA_VERSION;
}

export function requiresProjectMigration(version) {
  return Number.isSafeInteger(version) && version > 0 && version < PROJECT_SCHEMA_VERSION;
}

export function requiresFeatureGraphMigration(version) {
  return Number.isSafeInteger(version) && version > 0 && version < FEATURE_SCHEMA_VERSION;
}

/* =========================================================
   CENTRALIZED PROJECT SCHEMA REGISTRY
========================================================= */

export const PROJECT_SCHEMAS = Object.freeze({
  identifier: identifierSchema,

  timestamp: timestampSchema,

  project: projectSchema,

  metadata: projectMetadataSchema,

  ownership: projectOwnershipSchema,

  member: projectMemberSchema,

  revision: projectRevisionSchema,

  content: projectContentSchema,

  create: createProjectSchema,

  update: updateProjectSchema,

  updateContent: updateProjectContentSchema,

  duplicate: duplicateProjectSchema,

  archive: archiveProjectSchema,

  restore: restoreProjectSchema,

  transferOwnership: transferProjectOwnershipSchema,

  addMember: addProjectMemberSchema,

  updateMember: updateProjectMemberSchema,

  removeMember: removeProjectMemberSchema,

  createRevision: createRevisionSchema,

  submitRevision: submitRevisionSchema,

  reviewRevision: reviewRevisionSchema,

  cadObject: cadObjectSchema,

  geometry: geometrySchema,

  geometryArtifact: geometryArtifactSchema,

  transformation: transformationSchema,

  boundingBox: boundingBoxSchema,

  massProperties: massPropertiesSchema,

  layer: cadLayerSchema,

  sketch: sketchSchema,

  sketchEntity: sketchEntitySchema,

  sketchConstraint: sketchConstraintSchema,

  featureNode: featureNodeSchema,

  featureGraph: featureGraphSchema,

  featureParameter: featureParameterSchema,

  material: materialSchema,

  gemstone: gemstoneSchema,

  jewellerySetting: jewellerySettingSchema,

  ringDesign: ringDesignSchema,

  workspace: workspaceSchema,

  workspacePreferences: workspacePreferenceSchema,

  cameraPreferences: cameraPreferenceSchema,

  gridPreferences: gridPreferenceSchema,

  snappingPreferences: snappingPreferenceSchema,

  manufacturingProfile: manufacturingProfileSchema,

  manufacturingValidation: manufacturingValidationResultSchema,

  manufacturingValidationIssue: manufacturingValidationIssueSchema,

  approval: projectApprovalSchema,

  recovery: projectRecoverySchema,

  autosaveMetadata: autosaveMetadataSchema,

  autosaveSnapshot: autosaveSnapshotSchema,

  fileMetadata: fileMetadataSchema,

  importRequest: importRequestSchema,

  exportRequest: exportRequestSchema,

  exchangeRecord: exchangeRecordSchema,

  projectListQuery: projectListQuerySchema,
});

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default PROJECT_SCHEMAS;

/*
 * Integration limitations:
 *
 * Existing appConfig.js, roles.js, units.js and cadConstants.js
 * exports have not been verified against the local repository.
 *
 * Client-side permission and manufacturing checks are
 * preliminary checks, not authoritative authorization,
 * geometry validation or production certification.
 *
 * Server-side authorization, revision immutability,
 * artifact integrity, file-content inspection, template
 * loading, feature-specific geometry validation and schema
 * migrations must be enforced by subsequent services.
 *
 * Syntax, lint and runtime integration tests have not
 * been executed in the local JewelCAD Studio repository.
 */
