// @vitest-environment node

// web/src/constants/units.test.js

import { describe, it, expect } from 'vitest';

import * as units from './units.js';

import appConfig from '../config/appConfig.js';

/**
 * JewelCAD Studio
 * Phase 1 — Step 1.8.3
 *
 * Numerical measurement and geometry regression tests.
 *
 * Verification limitations:
 * - Exact units.js source was unavailable for inspection.
 * - Conversion signatures follow the previously established
 *   units.js interface: (value, fromUnit, toUnit).
 * - Confirm snapping, point validation and ring helper exports
 *   against the local units.js before executing this suite.
 * - Analytical ring fixtures verify mathematical expectations,
 *   not native OpenCascade B-rep geometry.
 * - Manufacturing certification is outside this test suite.
 * - These tests have not yet been executed.
 */

/* =========================================================
 * Test constants
 * ======================================================= */

const NUMERICAL_PRECISION = 10;

const ROUND_TRIP_PRECISION = 8;

const REFERENCE_DIMENSION_TOLERANCE_MM = 0.01;

const REFERENCE_VOLUME_TOLERANCE_MM3 = 0.01;

const INVALID_NUMBERS = [NaN, Infinity, -Infinity];

const INVALID_VALUE_TYPES = [undefined, null, '', '10', 'invalid', true, false, {}, []];

const LENGTH_CONVERSION_CASES = [
  [1, 'mm', 'mm', 1],
  [0, 'mm', 'cm', 0],
  [10, 'mm', 'cm', 1],
  [1, 'cm', 'mm', 10],
  [2.54, 'cm', 'in', 1],
  [1, 'in', 'mm', 25.4],
  [2, 'in', 'mm', 50.8],
  [25.4, 'mm', 'in', 1],
  [100, 'mm', 'cm', 10],
  [0.5, 'in', 'mm', 12.7],
  [0.001, 'cm', 'mm', 0.01],
  [18, 'mm', 'in', 18 / 25.4],
  [21.6, 'mm', 'cm', 2.16],
];

const ANGLE_CONVERSION_CASES = [
  [0, 'deg', 'rad', 0],
  [30, 'deg', 'rad', Math.PI / 6],
  [45, 'deg', 'rad', Math.PI / 4],
  [60, 'deg', 'rad', Math.PI / 3],
  [90, 'deg', 'rad', Math.PI / 2],
  [180, 'deg', 'rad', Math.PI],
  [270, 'deg', 'rad', (3 * Math.PI) / 2],
  [360, 'deg', 'rad', 2 * Math.PI],
  [720, 'deg', 'rad', 4 * Math.PI],
  [-90, 'deg', 'rad', -Math.PI / 2],
  [Math.PI, 'rad', 'deg', 180],
  [Math.PI / 2, 'rad', 'deg', 90],
  [Math.PI / 4, 'rad', 'deg', 45],
  [2 * Math.PI, 'rad', 'deg', 360],
  [1, 'rad', 'rad', 1],
];

const AREA_CONVERSION_CASES = [
  [0, 'mm2', 'cm2', 0],
  [1, 'mm2', 'mm2', 1],
  [100, 'mm2', 'cm2', 1],
  [1, 'cm2', 'mm2', 100],
  [2.5, 'cm2', 'mm2', 250],
  [0.01, 'cm2', 'mm2', 1],
  [1, 'in2', 'mm2', 645.16],
  [645.16, 'mm2', 'in2', 1],
  [1, 'in2', 'cm2', 6.4516],
];

const VOLUME_CONVERSION_CASES = [
  [0, 'mm3', 'cm3', 0],
  [1, 'mm3', 'mm3', 1],
  [1000, 'mm3', 'cm3', 1],
  [1, 'cm3', 'mm3', 1000],
  [2.5, 'cm3', 'mm3', 2500],
  [0.001, 'cm3', 'mm3', 1],
  [1, 'in3', 'mm3', 16387.064],
  [16387.064, 'mm3', 'in3', 1],
  [1, 'in3', 'cm3', 16.387064],
];

const MASS_CONVERSION_CASES = [
  [0, 'g', 'kg', 0],
  [1, 'g', 'g', 1],
  [1000, 'g', 'kg', 1],
  [1, 'kg', 'g', 1000],
  [0.001, 'kg', 'g', 1],
  [1, 'g', 'mg', 1000],
  [1000, 'mg', 'g', 1],
  [250, 'mg', 'g', 0.25],
  [2.5, 'kg', 'g', 2500],
];

const DENSITY_CONVERSION_CASES = [
  [1, 'g/cm3', 'g/cm3', 1],
  [1, 'g/cm3', 'kg/m3', 1000],
  [1000, 'kg/m3', 'g/cm3', 1],
  [19.32, 'g/cm3', 'kg/m3', 19320],
  [10490, 'kg/m3', 'g/cm3', 10.49],
  [2.7, 'g/cm3', 'kg/m3', 2700],
];

const GEMSTONE_WEIGHT_CONVERSION_CASES = [
  [0, 'ct', 'g', 0],
  [1, 'ct', 'ct', 1],
  [1, 'ct', 'g', 0.2],
  [5, 'ct', 'g', 1],
  [1, 'g', 'ct', 5],
  [0.2, 'g', 'ct', 1],
  [0.5, 'ct', 'g', 0.1],
  [2.5, 'ct', 'g', 0.5],
  [10, 'ct', 'g', 2],
  [0.01, 'ct', 'g', 0.002],
];

/* =========================================================
 * Assertion utilities
 * ======================================================= */

function expectFiniteNumber(value) {
  expect(typeof value).toBe('number');

  expect(Number.isFinite(value)).toBe(true);
}

function expectApproximately(actual, expected, precision = NUMERICAL_PRECISION) {
  expectFiniteNumber(actual);

  expect(actual).toBeCloseTo(expected, precision);
}

function expectWithinTolerance(actual, expected, tolerance) {
  expectFiniteNumber(actual);

  expectFiniteNumber(expected);

  expect(tolerance).toBeGreaterThan(0);

  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
}

function expectRelativeAccuracy(actual, expected, tolerance = 1e-12) {
  expectFiniteNumber(actual);

  expectFiniteNumber(expected);

  const scale = Math.max(Math.abs(expected), 1);

  const relativeError = Math.abs(actual - expected) / scale;

  expect(relativeError).toBeLessThanOrEqual(tolerance);
}

function expectRejected(operation) {
  expect(operation).toThrow();
}

function requireUnitHelper(...names) {
  for (const name of names) {
    if (typeof units[name] === 'function') {
      return units[name];
    }
  }

  throw new Error(`Missing units.js helper: ${names.join(' or ')}`);
}

/* =========================================================
 * Independent analytical geometry fixtures
 *
 * These reference calculations must remain independent
 * of the production ring calculation implementation.
 * ======================================================= */

function createAnalyticalRingFixture({ innerDiameterMm, radialThicknessMm, bandWidthMm }) {
  const innerRadiusMm = innerDiameterMm / 2;

  const outerRadiusMm = innerRadiusMm + radialThicknessMm;

  const outerDiameterMm = outerRadiusMm * 2;

  const innerCircumferenceMm = Math.PI * innerDiameterMm;

  const outerCircumferenceMm = Math.PI * outerDiameterMm;

  const crossSectionAreaMm2 = radialThicknessMm * bandWidthMm;

  const annularAreaMm2 = Math.PI * (outerRadiusMm ** 2 - innerRadiusMm ** 2);

  const volumeMm3 = annularAreaMm2 * bandWidthMm;

  return {
    innerDiameterMm,
    innerRadiusMm,
    outerDiameterMm,
    outerRadiusMm,
    radialThicknessMm,
    bandWidthMm,
    innerCircumferenceMm,
    outerCircumferenceMm,
    crossSectionAreaMm2,
    annularAreaMm2,
    volumeMm3,
  };
}

const DEFAULT_RING_FIXTURE = Object.freeze(
  createAnalyticalRingFixture({
    innerDiameterMm: 18,
    radialThicknessMm: 1.8,
    bandWidthMm: 3,
  }),
);

const RING_REGRESSION_FIXTURES = [
  {
    name: 'Default JewelCAD ring',
    innerDiameterMm: 18,
    radialThicknessMm: 1.8,
    bandWidthMm: 3,
    expectedVolumeMm3: 106.92 * Math.PI,
  },

  {
    name: 'CAD feasibility reference ring',
    innerDiameterMm: 18,
    radialThicknessMm: 2,
    bandWidthMm: 5,
    expectedVolumeMm3: 200 * Math.PI,
  },

  {
    name: 'Thin ring band',
    innerDiameterMm: 16,
    radialThicknessMm: 1,
    bandWidthMm: 2,
    expectedVolumeMm3: 34 * Math.PI,
  },

  {
    name: 'Wide ring band',
    innerDiameterMm: 20,
    radialThicknessMm: 2.5,
    bandWidthMm: 8,
    expectedVolumeMm3: 450 * Math.PI,
  },

  {
    name: 'Small analytical ring',
    innerDiameterMm: 10,
    radialThicknessMm: 0.5,
    bandWidthMm: 1,
    expectedVolumeMm3: 5.25 * Math.PI,
  },
];

/* =========================================================
 * Public module contract
 * ======================================================= */

describe('units.js — public module contract', () => {
  it.each([
    'convertUnit',
    'convertLength',
    'convertAngle',
    'convertArea',
    'convertVolume',
    'convertMass',
    'convertDensity',
    'convertGemstoneWeight',
    'toCanonicalUnit',
    'fromCanonicalUnit',
    'normalizeUnit',
    'isValidUnit',
    'isFiniteNumber',
    'formatMeasurement',
  ])('exports %s', (name) => {
    expect(typeof units[name]).toBe('function');
  });

  it('exports canonical measurement units', () => {
    expect(units.CANONICAL_UNITS).toBeDefined();

    expect(typeof units.CANONICAL_UNITS).toBe('object');
  });

  it('exports display measurement units', () => {
    expect(units.DISPLAY_UNITS).toBeDefined();
  });

  it('exports geometry tolerances', () => {
    expect(units.GEOMETRY_TOLERANCES).toBeDefined();
  });

  it('exports measurement precision settings', () => {
    expect(units.MEASUREMENT_PRECISION).toBeDefined();
  });
});

/* =========================================================
 * Canonical measurement units
 * ======================================================= */

describe('Canonical measurement units', () => {
  it.each([
    ['LENGTH', 'mm'],
    ['ANGLE', 'rad'],
    ['AREA', 'mm2'],
    ['VOLUME', 'mm3'],
    ['MASS', 'g'],
    ['DENSITY', 'g/cm3'],
    ['GEMSTONE_WEIGHT', 'ct'],
  ])('uses %s = %s', (type, expected) => {
    expect(units.CANONICAL_UNITS[type]).toBe(expected);
  });

  it('uses millimeters for internal CAD dimensions', () => {
    expect(units.CANONICAL_UNITS.LENGTH).toBe('mm');
  });

  it('uses radians for internal CAD rotations', () => {
    expect(units.CANONICAL_UNITS.ANGLE).toBe('rad');
  });

  it('uses degrees for default display angles', () => {
    expect(units.DISPLAY_UNITS.ANGLE).toBe('deg');
  });

  it('uses millimeters for default display lengths', () => {
    expect(units.DISPLAY_UNITS.LENGTH).toBe('mm');
  });

  it('uses grams for default display mass', () => {
    expect(units.DISPLAY_UNITS.MASS).toBe('g');
  });

  it('uses carats for gemstone weight', () => {
    expect(units.DISPLAY_UNITS.GEMSTONE_WEIGHT).toBe('ct');
  });
});

/* =========================================================
 * Centralized configuration consistency
 * ======================================================= */

describe('Measurement configuration consistency', () => {
  it.each([
    ['LENGTH', 'length'],
    ['ANGLE', 'angle'],
    ['AREA', 'area'],
    ['VOLUME', 'volume'],
    ['MASS', 'mass'],
    ['DENSITY', 'density'],
    ['GEMSTONE_WEIGHT', 'gemstoneWeight'],
  ])('matches %s with appConfig.measurement.canonical.%s', (constantKey, configKey) => {
    expect(units.CANONICAL_UNITS[constantKey]).toBe(appConfig.measurement.canonical[configKey]);
  });

  it('matches the configured display length unit', () => {
    expect(units.DISPLAY_UNITS.LENGTH).toBe(appConfig.measurement.display.length);
  });

  it('matches the configured display angle unit', () => {
    expect(units.DISPLAY_UNITS.ANGLE).toBe(appConfig.measurement.display.angle);
  });

  it('does not round internal CAD geometry', () => {
    expect(appConfig.measurement.roundGeometryInternally).toBe(false);
  });

  it('defines the exact inch-to-millimeter factor', () => {
    expect(appConfig.measurement.conversion.millimetersPerInch).toBe(25.4);
  });

  it('defines the exact carat-to-gram factor', () => {
    expect(appConfig.measurement.conversion.gramsPerCarat).toBe(0.2);
  });

  it('defines the exact cubic centimeter conversion', () => {
    expect(appConfig.measurement.conversion.cubicMillimetersPerCubicCentimeter).toBe(1000);
  });

  it('does not declare manufacturing certification', () => {
    expect(appConfig.tolerances.manufacturingCertified).toBe(false);
  });
});

/* =========================================================
 * Finite number validation
 * ======================================================= */

describe('Finite number validation', () => {
  it.each([
    0,
    -0,
    1,
    -1,
    0.000001,
    0.01,
    18,
    25.4,
    1000,
    Math.PI,
    Number.MAX_SAFE_INTEGER,
    Number.MIN_SAFE_INTEGER,
  ])('accepts finite number %s', (value) => {
    expect(units.isFiniteNumber(value)).toBe(true);
  });

  it.each(INVALID_NUMBERS)('rejects non-finite number %s', (value) => {
    expect(units.isFiniteNumber(value)).toBe(false);
  });

  it.each(INVALID_VALUE_TYPES.map((value) => [value]))('rejects non-numeric input %j', (value) => {
    expect(units.isFiniteNumber(value)).toBe(false);
  });
});

/* =========================================================
 * Length conversions
 * ======================================================= */

describe('Length conversions', () => {
  it.each(LENGTH_CONVERSION_CASES)('converts %s %s to %s', (value, fromUnit, toUnit, expected) => {
    expectApproximately(units.convertLength(value, fromUnit, toUnit), expected);
  });

  it('preserves signed coordinate values', () => {
    expectApproximately(units.convertLength(-2.54, 'cm', 'mm'), -25.4);
  });

  it('preserves fractional dimensions', () => {
    expectApproximately(units.convertLength(0.123456789, 'cm', 'mm'), 1.23456789);
  });

  it('does not round to display precision', () => {
    const value = 18.123456789;

    const converted = units.convertLength(value, 'mm', 'in');

    expectApproximately(converted, value / 25.4);

    expect(converted).not.toBe(Number(converted.toFixed(3)));
  });

  it('preserves the minimum reference feature size', () => {
    expectApproximately(units.convertLength(0.01, 'mm', 'cm'), 0.001);
  });

  it('converts the maximum configured model dimension', () => {
    expectApproximately(units.convertLength(1000, 'mm', 'cm'), 100);
  });
});

/* =========================================================
 * Angle conversions
 * ======================================================= */

describe('Angle conversions', () => {
  it.each(ANGLE_CONVERSION_CASES)('converts %s %s to %s', (value, fromUnit, toUnit, expected) => {
    expectApproximately(units.convertAngle(value, fromUnit, toUnit), expected);
  });

  it('preserves negative rotations', () => {
    expectApproximately(units.convertAngle(-180, 'deg', 'rad'), -Math.PI);
  });

  it('does not normalize full rotations to zero', () => {
    expectApproximately(units.convertAngle(360, 'deg', 'rad'), 2 * Math.PI);
  });

  it('preserves multiple revolutions', () => {
    expectApproximately(units.convertAngle(1080, 'deg', 'rad'), 6 * Math.PI);
  });

  it('preserves small angular increments', () => {
    expectApproximately(units.convertAngle(0.0001, 'rad', 'deg'), 0.0001 * (180 / Math.PI));
  });

  it('matches the configured angular snap increment', () => {
    expectApproximately(
      units.convertAngle(appConfig.grid.snapping.rotationDeg, 'deg', 'rad'),
      appConfig.grid.snapping.rotationRad,
    );
  });
});

/* =========================================================
 * Area conversions
 * ======================================================= */

describe('Area conversions', () => {
  it.each(AREA_CONVERSION_CASES)('converts %s %s to %s', (value, fromUnit, toUnit, expected) => {
    expectApproximately(units.convertArea(value, fromUnit, toUnit), expected);
  });

  it('applies squared length conversion factors', () => {
    const lengthFactor = units.convertLength(1, 'in', 'mm');

    expectApproximately(units.convertArea(1, 'in2', 'mm2'), lengthFactor ** 2);
  });

  it('preserves small surface areas', () => {
    expectApproximately(units.convertArea(0.0001, 'mm2', 'cm2'), 0.000001);
  });

  it('converts rectangular surface area consistently', () => {
    const widthMm = 12;

    const heightMm = 8;

    const areaMm2 = widthMm * heightMm;

    const widthCm = units.convertLength(widthMm, 'mm', 'cm');

    const heightCm = units.convertLength(heightMm, 'mm', 'cm');

    expectApproximately(units.convertArea(areaMm2, 'mm2', 'cm2'), widthCm * heightCm);
  });
});

/* =========================================================
 * Volume conversions
 * ======================================================= */

describe('Volume conversions', () => {
  it.each(VOLUME_CONVERSION_CASES)('converts %s %s to %s', (value, fromUnit, toUnit, expected) => {
    expectApproximately(units.convertVolume(value, fromUnit, toUnit), expected);
  });

  it('applies cubed length conversion factors', () => {
    const lengthFactor = units.convertLength(1, 'in', 'mm');

    expectApproximately(units.convertVolume(1, 'in3', 'mm3'), lengthFactor ** 3);
  });

  it('preserves small geometry volumes', () => {
    expectApproximately(units.convertVolume(0.001, 'mm3', 'cm3'), 0.000001);
  });

  it('converts rectangular solid volume consistently', () => {
    const dimensionsMm = [10, 20, 30];

    const volumeMm3 = dimensionsMm.reduce((volume, dimension) => volume * dimension, 1);

    const volumeCm3 = dimensionsMm
      .map((dimension) => units.convertLength(dimension, 'mm', 'cm'))
      .reduce((volume, dimension) => volume * dimension, 1);

    expectApproximately(units.convertVolume(volumeMm3, 'mm3', 'cm3'), volumeCm3);
  });
});

/* =========================================================
 * Mass conversions
 * ======================================================= */

describe('Mass conversions', () => {
  it.each(MASS_CONVERSION_CASES)('converts %s %s to %s', (value, fromUnit, toUnit, expected) => {
    expectApproximately(units.convertMass(value, fromUnit, toUnit), expected);
  });

  it('preserves fractional jewellery mass', () => {
    expectApproximately(units.convertMass(0.125, 'g', 'mg'), 125);
  });

  it('preserves small mass values', () => {
    expectApproximately(units.convertMass(0.001, 'g', 'mg'), 1);
  });

  it('uses grams as the canonical mass unit', () => {
    expect(units.CANONICAL_UNITS.MASS).toBe('g');
  });
});

/* =========================================================
 * Weight conversion compatibility
 * ======================================================= */

describe('Weight conversion compatibility', () => {
  it('exports the weight conversion helper', () => {
    expect(typeof units.convertWeight).toBe('function');
  });

  it.each(MASS_CONVERSION_CASES)(
    'matches mass conversion for %s %s to %s',
    (value, fromUnit, toUnit, expected) => {
      expectApproximately(units.convertWeight(value, fromUnit, toUnit), expected);

      expectApproximately(
        units.convertWeight(value, fromUnit, toUnit),
        units.convertMass(value, fromUnit, toUnit),
      );
    },
  );
});

/* =========================================================
 * Density conversions
 *
 * Density values below are numerical test inputs only.
 * They are not certified manufacturing material records.
 * ======================================================= */

describe('Density conversions', () => {
  it.each(DENSITY_CONVERSION_CASES)('converts %s %s to %s', (value, fromUnit, toUnit, expected) => {
    expectApproximately(units.convertDensity(value, fromUnit, toUnit), expected);
  });

  it('preserves fractional density precision', () => {
    expectApproximately(units.convertDensity(12.3456789, 'g/cm3', 'kg/m3'), 12345.6789);
  });

  it('uses grams per cubic centimeter internally', () => {
    expect(units.CANONICAL_UNITS.DENSITY).toBe('g/cm3');
  });

  it('preserves mass-volume dimensional consistency', () => {
    const densityGPerCm3 = 10;

    const volumeMm3 = 500;

    const volumeCm3 = units.convertVolume(volumeMm3, 'mm3', 'cm3');

    const massGrams = densityGPerCm3 * volumeCm3;

    expectApproximately(massGrams, 5);

    const densityKgPerM3 = units.convertDensity(densityGPerCm3, 'g/cm3', 'kg/m3');

    const volumeM3 = volumeMm3 / 1_000_000_000;

    const massKg = densityKgPerM3 * volumeM3;

    expectApproximately(units.convertMass(massKg, 'kg', 'g'), massGrams);
  });
});

/* =========================================================
 * Gemstone carat conversions
 * ======================================================= */

describe('Gemstone weight conversions', () => {
  it.each(GEMSTONE_WEIGHT_CONVERSION_CASES)(
    'converts %s %s to %s',
    (value, fromUnit, toUnit, expected) => {
      expectApproximately(units.convertGemstoneWeight(value, fromUnit, toUnit), expected);
    },
  );

  it('converts a one-carat gemstone to 200 milligrams', () => {
    const grams = units.convertGemstoneWeight(1, 'ct', 'g');

    expectApproximately(units.convertMass(grams, 'g', 'mg'), 200);
  });

  it('preserves fractional carat precision', () => {
    expectApproximately(units.convertGemstoneWeight(0.123456789, 'ct', 'g'), 0.0246913578);
  });

  it('converts multiple gemstone weights consistently', () => {
    const caratWeights = [0.25, 0.5, 1, 1.25, 2];

    const totalCarats = caratWeights.reduce((total, weight) => total + weight, 0);

    const totalGrams = caratWeights
      .map((weight) => units.convertGemstoneWeight(weight, 'ct', 'g'))
      .reduce((total, weight) => total + weight, 0);

    expectApproximately(totalCarats, 5);

    expectApproximately(totalGrams, 1);
  });
});

/* =========================================================
 * Generic conversion API
 * ======================================================= */

describe('Generic measurement conversion API', () => {
  it.each([
    ['length', 1, 'in', 'mm', 25.4],
    ['angle', 180, 'deg', 'rad', Math.PI],
    ['area', 1, 'cm2', 'mm2', 100],
    ['volume', 1, 'cm3', 'mm3', 1000],
    ['mass', 1, 'kg', 'g', 1000],
    ['density', 1, 'g/cm3', 'kg/m3', 1000],
  ])('converts %s measurements', (type, value, fromUnit, toUnit, expected) => {
    expectApproximately(units.convertUnit(value, type, fromUnit, toUnit), expected);
  });

  it('matches the specialized length converter', () => {
    expectApproximately(
      units.convertUnit(2, 'length', 'in', 'mm'),
      units.convertLength(2, 'in', 'mm'),
    );
  });

  it('matches the specialized angle converter', () => {
    expectApproximately(
      units.convertUnit(45, 'angle', 'deg', 'rad'),
      units.convertAngle(45, 'deg', 'rad'),
    );
  });

  it('rejects unknown measurement categories', () => {
    expectRejected(() => {
      units.convertUnit(10, 'unsupported-measurement', 'mm', 'cm');
    });
  });

  it('rejects incompatible dimensional units', () => {
    expectRejected(() => {
      units.convertUnit(10, 'length', 'mm', 'g');
    });
  });
});

/* =========================================================
 * Canonical conversion API
 *
 * Expected signatures:
 *
 * toCanonicalUnit(value, measurementType, fromUnit)
 *
 * fromCanonicalUnit(value, measurementType, toUnit)
 * ======================================================= */

describe('Canonical conversion API', () => {
  it.each([
    [1, 'length', 'in', 25.4],
    [2, 'length', 'cm', 20],
    [180, 'angle', 'deg', Math.PI],
    [1, 'area', 'cm2', 100],
    [1, 'volume', 'cm3', 1000],
    [1, 'mass', 'kg', 1000],
    [1000, 'density', 'kg/m3', 1],
  ])('normalizes %s %s from %s', (value, type, fromUnit, expected) => {
    expectApproximately(units.toCanonicalUnit(value, type, fromUnit), expected);
  });

  it.each([
    [25.4, 'length', 'in', 1],
    [20, 'length', 'cm', 2],
    [Math.PI, 'angle', 'deg', 180],
    [100, 'area', 'cm2', 1],
    [1000, 'volume', 'cm3', 1],
    [1000, 'mass', 'kg', 1],
    [1, 'density', 'kg/m3', 1000],
  ])('converts canonical %s %s to %s', (value, type, toUnit, expected) => {
    expectApproximately(units.fromCanonicalUnit(value, type, toUnit), expected);
  });
});

/* =========================================================
 * Round-trip conversion regression tests
 * ======================================================= */

const ROUND_TRIP_CASES = [
  {
    name: 'Length — millimeters and inches',
    convert: units.convertLength,
    source: 'mm',
    destination: 'in',
    values: [0, 0.001, 0.01, 1, 18, 21.6, 1000],
  },

  {
    name: 'Length — millimeters and centimeters',
    convert: units.convertLength,
    source: 'mm',
    destination: 'cm',
    values: [0, 0.001, 1, 18, 100, 1000],
  },

  {
    name: 'Angle — degrees and radians',
    convert: units.convertAngle,
    source: 'deg',
    destination: 'rad',
    values: [-720, -90, 0, 0.001, 45, 180, 360, 720],
  },

  {
    name: 'Area — square millimeters and square inches',
    convert: units.convertArea,
    source: 'mm2',
    destination: 'in2',
    values: [0, 0.001, 1, 100, 1000, 1000000],
  },

  {
    name: 'Volume — cubic millimeters and cubic inches',
    convert: units.convertVolume,
    source: 'mm3',
    destination: 'in3',
    values: [0, 0.001, 1, 100, 1000, 1000000],
  },

  {
    name: 'Mass — grams and kilograms',
    convert: units.convertMass,
    source: 'g',
    destination: 'kg',
    values: [0, 0.001, 0.25, 1, 100, 1000],
  },

  {
    name: 'Density — metric density units',
    convert: units.convertDensity,
    source: 'g/cm3',
    destination: 'kg/m3',
    values: [0.001, 1, 2.7, 10.49, 19.32],
  },

  {
    name: 'Gemstone weight — carats and grams',
    convert: units.convertGemstoneWeight,
    source: 'ct',
    destination: 'g',
    values: [0, 0.001, 0.01, 0.5, 1, 5, 100],
  },
];

describe('Round-trip numerical regression', () => {
  for (const fixture of ROUND_TRIP_CASES) {
    describe(fixture.name, () => {
      it.each(fixture.values)('preserves %s after round-trip conversion', (value) => {
        const converted = fixture.convert(value, fixture.source, fixture.destination);

        const restored = fixture.convert(converted, fixture.destination, fixture.source);

        expectRelativeAccuracy(restored, value);
      });
    });
  }
});

/* =========================================================
 * Repeated conversion stability
 * ======================================================= */

describe('Repeated numerical conversion stability', () => {
  it('preserves ring diameter after 1000 unit switches', () => {
    const original = 18.123456789;

    let value = original;

    for (let index = 0; index < 1000; index += 1) {
      value = units.convertLength(value, 'mm', 'in');

      value = units.convertLength(value, 'in', 'mm');
    }

    expectApproximately(value, original, ROUND_TRIP_PRECISION);
  });

  it('preserves rotation after 1000 angle switches', () => {
    const original = 1.23456789;

    let value = original;

    for (let index = 0; index < 1000; index += 1) {
      value = units.convertAngle(value, 'rad', 'deg');

      value = units.convertAngle(value, 'deg', 'rad');
    }

    expectApproximately(value, original, ROUND_TRIP_PRECISION);
  });

  it('preserves gemstone weight after 1000 switches', () => {
    const original = 0.123456789;

    let value = original;

    for (let index = 0; index < 1000; index += 1) {
      value = units.convertGemstoneWeight(value, 'ct', 'g');

      value = units.convertGemstoneWeight(value, 'g', 'ct');
    }

    expectApproximately(value, original, ROUND_TRIP_PRECISION);
  });
});

/* =========================================================
 * Measurement precision
 * ======================================================= */

describe('Measurement precision configuration', () => {
  it.each([
    ['LENGTH', 3],
    ['ANGLE', 2],
    ['AREA', 3],
    ['VOLUME', 3],
    ['MASS', 3],
    ['DENSITY', 4],
    ['GEMSTONE_WEIGHT', 3],
    ['CURRENCY', 2],
  ])('defines %s display precision as %s', (type, expected) => {
    expect(units.MEASUREMENT_PRECISION[type]).toBe(expected);
  });

  it('keeps numerical conversions independent of display precision', () => {
    const original = 0.123456789;

    const result = units.convertLength(original, 'mm', 'mm');

    expect(result).toBe(original);
  });

  it('preserves exact zero during identity conversions', () => {
    expect(units.convertLength(0, 'mm', 'mm')).toBe(0);

    expect(units.convertAngle(0, 'rad', 'rad')).toBe(0);

    expect(units.convertVolume(0, 'mm3', 'mm3')).toBe(0);

    expect(units.convertMass(0, 'g', 'g')).toBe(0);
  });

  it('does not mutate numerical input values', () => {
    const original = 18.123456789;

    const converted = units.convertLength(original, 'mm', 'in');

    expect(original).toBe(18.123456789);

    expectFiniteNumber(converted);
  });
});

/* =========================================================
 * Measurement formatting
 *
 * Avoid asserting locale-specific spacing or Unicode
 * symbols unless they are part of the public contract.
 * ======================================================= */

describe('Measurement display formatting', () => {
  it('returns a formatted length string', () => {
    const formatted = units.formatMeasurement(18.123456, 'length');

    expect(typeof formatted).toBe('string');

    expect(formatted).toContain('18.123');
  });

  it('formats a zero length without non-finite output', () => {
    const formatted = units.formatMeasurement(0, 'length');

    expect(typeof formatted).toBe('string');

    expect(formatted).toMatch(/0/);

    expect(formatted).not.toMatch(/NaN|Infinity/);
  });

  it('does not modify the original canonical value', () => {
    const original = 18.123456789;

    units.formatMeasurement(original, 'length');

    expect(original).toBe(18.123456789);
  });
});

/* =========================================================
 * Geometry tolerance configuration
 * ======================================================= */

describe('Geometry tolerance configuration', () => {
  it.each([
    ['GEOMETRY_MM', 0.0001],
    ['LINEAR_MM', 0.001],
    ['ANGULAR_RAD', 0.0001],
    ['POINT_MERGE_MM', 0.001],
    ['CURVE_JOIN_MM', 0.001],
    ['REFERENCE_DIMENSION_MM', 0.01],
    ['REFERENCE_VOLUME_MM3', 0.01],
    ['MIN_FEATURE_SIZE_MM', 0.01],
    ['MAX_MODEL_DIMENSION_MM', 1000],
  ])('defines %s as %s', (name, expected) => {
    expectApproximately(units.GEOMETRY_TOLERANCES[name], expected);
  });

  it.each([
    ['GEOMETRY_MM', 'geometryMm'],
    ['LINEAR_MM', 'linearMm'],
    ['ANGULAR_RAD', 'angularRad'],
    ['POINT_MERGE_MM', 'pointMergeMm'],
    ['CURVE_JOIN_MM', 'curveJoinMm'],
    ['REFERENCE_DIMENSION_MM', 'referenceDimensionMm'],
    ['REFERENCE_VOLUME_MM3', 'referenceVolumeMm3'],
    ['MIN_FEATURE_SIZE_MM', 'minimumFeatureSizeMm'],
    ['MAX_MODEL_DIMENSION_MM', 'maximumModelDimensionMm'],
  ])('matches %s with centralized %s', (constantKey, configKey) => {
    expectApproximately(units.GEOMETRY_TOLERANCES[constantKey], appConfig.tolerances[configKey]);
  });

  it('keeps geometry tolerance smaller than linear tolerance', () => {
    expect(units.GEOMETRY_TOLERANCES.GEOMETRY_MM).toBeLessThan(units.GEOMETRY_TOLERANCES.LINEAR_MM);
  });

  it('keeps linear tolerance smaller than minimum feature size', () => {
    expect(units.GEOMETRY_TOLERANCES.LINEAR_MM).toBeLessThan(
      units.GEOMETRY_TOLERANCES.MIN_FEATURE_SIZE_MM,
    );
  });

  it('keeps minimum feature size below maximum model dimension', () => {
    expect(units.GEOMETRY_TOLERANCES.MIN_FEATURE_SIZE_MM).toBeLessThan(
      units.GEOMETRY_TOLERANCES.MAX_MODEL_DIMENSION_MM,
    );
  });

  it('uses a positive reference dimension tolerance', () => {
    expect(units.GEOMETRY_TOLERANCES.REFERENCE_DIMENSION_MM).toBeGreaterThan(0);
  });
});

/* =========================================================
 * Grid snapping
 *
 * Confirm the local helper name and signature.
 * Expected signature: snap(value, increment).
 * Missing helpers fail explicitly rather than skipping tests.
 * ======================================================= */

describe('CAD grid snapping', () => {
  function snap(value, increment) {
    const helper = requireUnitHelper('snap', 'snapToIncrement', 'snapValue');

    return helper(value, increment);
  }

  it.each([
    [0, 0.1, 0],
    [1.04, 0.1, 1],
    [1.06, 0.1, 1.1],
    [1.24, 0.5, 1],
    [1.26, 0.5, 1.5],
    [18.02, 0.1, 18],
    [18.08, 0.1, 18.1],
    [0.004, 0.01, 0],
    [0.006, 0.01, 0.01],
    [-1.04, 0.1, -1],
    [-1.06, 0.1, -1.1],
    [99.9, 10, 100],
  ])('snaps %s to increment %s', (value, increment, expected) => {
    expectApproximately(snap(value, increment), expected);
  });

  it('uses the configured position snap increment', () => {
    const increment = appConfig.grid.snapping.positionMm;

    expectApproximately(snap(18.06, increment), 18.1);
  });

  it('supports angular snapping in radians', () => {
    const increment = appConfig.grid.snapping.rotationRad;

    const angle = units.convertAngle(44, 'deg', 'rad');

    expectApproximately(snap(angle, increment), Math.PI / 4);
  });

  it('is idempotent after snapping', () => {
    const first = snap(18.123456, 0.1);

    const second = snap(first, 0.1);

    expectApproximately(second, first);
  });

  it('rejects a zero snap increment', () => {
    expectRejected(() => {
      snap(10, 0);
    });
  });

  it('rejects a negative snap increment', () => {
    expectRejected(() => {
      snap(10, -0.1);
    });
  });

  it.each(INVALID_NUMBERS)('rejects invalid snap value %s', (value) => {
    expectRejected(() => {
      snap(value, 0.1);
    });
  });

  it.each(INVALID_NUMBERS)('rejects invalid snap increment %s', (increment) => {
    expectRejected(() => {
      snap(10, increment);
    });
  });
});

/* =========================================================
 * Geometry dimension validation
 *
 * Confirm the existing validation helper contract.
 * Expected predicate: isValidDimension(value).
 * ======================================================= */

describe('Geometry dimension validation', () => {
  function isValidDimension(value) {
    const helper = requireUnitHelper(
      'isValidDimension',
      'isValidGeometryDimension',
      'isValidDimensionMm',
    );

    return helper(value);
  }

  it.each([0.01, 0.1, 1, 1.8, 3, 18, 21.6, 100, 1000])(
    'accepts valid model dimension %s mm',
    (value) => {
      expect(isValidDimension(value)).toBe(true);
    },
  );

  it.each([0, -0.01, -1, 0.000001, 0.009, 1000.001, 1001, NaN, Infinity, -Infinity])(
    'rejects invalid model dimension %s',
    (value) => {
      expect(isValidDimension(value)).toBe(false);
    },
  );

  it('accepts the configured minimum feature size', () => {
    expect(isValidDimension(appConfig.tolerances.minimumFeatureSizeMm)).toBe(true);
  });

  it('accepts the configured maximum model dimension', () => {
    expect(isValidDimension(appConfig.tolerances.maximumModelDimensionMm)).toBe(true);
  });

  it.each(INVALID_VALUE_TYPES.map((value) => [value]))(
    'rejects non-numeric geometry dimension %j',
    (value) => {
      expect(isValidDimension(value)).toBe(false);
    },
  );
});

/* =========================================================
 * Point validation
 *
 * Expected canonical point structure:
 *
 * { x: number, y: number, z: number }
 *
 * Point validation is separate from positive dimension
 * validation because coordinates may be zero or negative.
 * ======================================================= */

describe('Canonical 3D point validation', () => {
  function isValidPoint(point) {
    const helper = requireUnitHelper('isValidPoint3D', 'isValidPoint', 'isFinitePoint3D');

    return helper(point);
  }

  it.each([
    [{ x: 0, y: 0, z: 0 }],
    [{ x: 1, y: 2, z: 3 }],
    [{ x: -1, y: -2, z: -3 }],
    [{ x: 0.001, y: 0.002, z: 0.003 }],
    [{ x: 18, y: 21.6, z: 3 }],
    [{ x: -100, y: 100, z: 0 }],
  ])('accepts valid point %j', (point) => {
    expect(isValidPoint(point)).toBe(true);
  });

  it.each([
    [null],
    [undefined],
    [{}],
    [{ x: 1 }],
    [{ x: 1, y: 2 }],
    [{ x: 1, y: 2, z: NaN }],
    [{ x: Infinity, y: 0, z: 0 }],
    [{ x: 0, y: -Infinity, z: 0 }],
    [{ x: '1', y: 2, z: 3 }],
    [{ x: 1, y: null, z: 3 }],
    [{ x: 1, y: 2, z: undefined }],
    [{ x: true, y: 2, z: 3 }],
    [[1, 2, 3]],
  ])('rejects invalid point %j', (point) => {
    expect(isValidPoint(point)).toBe(false);
  });

  it('does not mutate the supplied point', () => {
    const point = Object.freeze({
      x: 1.234567,
      y: -2.345678,
      z: 3.456789,
    });

    expect(isValidPoint(point)).toBe(true);

    expect(point).toEqual({
      x: 1.234567,
      y: -2.345678,
      z: 3.456789,
    });
  });
});

/* =========================================================
 * Analytical ring dimensions
 *
 * These tests describe a rectangular-section annular band.
 * Comfort-fit, tapered and complex ring profiles require
 * separate analytical or native geometry fixtures.
 * ======================================================= */

describe('Analytical ring dimensions', () => {
  it('uses the configured default ring dimensions', () => {
    const defaults = appConfig.jewellery.ring.defaults;

    expect(defaults.innerDiameterMm).toBe(18);

    expect(defaults.innerRadiusMm).toBe(9);

    expect(defaults.radialThicknessMm).toBe(1.8);

    expect(defaults.bandWidthMm).toBe(3);
  });

  it('matches the analytical inner radius', () => {
    expectApproximately(
      appConfig.jewellery.ring.defaults.innerRadiusMm,
      DEFAULT_RING_FIXTURE.innerRadiusMm,
    );
  });

  it('matches the analytical outer diameter', () => {
    expectWithinTolerance(
      appConfig.jewellery.ring.defaults.outerDiameterMm,
      DEFAULT_RING_FIXTURE.outerDiameterMm,
      REFERENCE_DIMENSION_TOLERANCE_MM,
    );
  });

  it('matches the analytical inner circumference', () => {
    expectWithinTolerance(
      appConfig.jewellery.ring.defaults.innerCircumferenceMm,
      DEFAULT_RING_FIXTURE.innerCircumferenceMm,
      REFERENCE_DIMENSION_TOLERANCE_MM,
    );
  });

  it('preserves the default outer diameter during conversion', () => {
    const diameterMm = DEFAULT_RING_FIXTURE.outerDiameterMm;

    const diameterInches = units.convertLength(diameterMm, 'mm', 'in');

    const restoredDiameter = units.convertLength(diameterInches, 'in', 'mm');

    expectWithinTolerance(restoredDiameter, 21.6, REFERENCE_DIMENSION_TOLERANCE_MM);
  });

  it('preserves radial thickness independently of band width', () => {
    expectApproximately(
      DEFAULT_RING_FIXTURE.outerRadiusMm - DEFAULT_RING_FIXTURE.innerRadiusMm,
      1.8,
    );

    expectApproximately(DEFAULT_RING_FIXTURE.bandWidthMm, 3);
  });

  it('preserves ring dimensions when switching display units', () => {
    const dimensions = [
      DEFAULT_RING_FIXTURE.innerDiameterMm,
      DEFAULT_RING_FIXTURE.outerDiameterMm,
      DEFAULT_RING_FIXTURE.radialThicknessMm,
      DEFAULT_RING_FIXTURE.bandWidthMm,
    ];

    for (const dimension of dimensions) {
      const inches = units.convertLength(dimension, 'mm', 'in');

      const restored = units.convertLength(inches, 'in', 'mm');

      expectWithinTolerance(restored, dimension, REFERENCE_DIMENSION_TOLERANCE_MM);
    }
  });
});

/* =========================================================
 * Production ring helper regression tests
 *
 * Existing helper contracts:
 *
 * circumference(diameterMm)
 * outerDiameter(innerDiameterMm, radialThicknessMm)
 * volume({ innerDiameterMm, radialThicknessMm, bandWidthMm })
 *
 * No fallback analytical implementation is substituted for
 * a missing production helper.
 * ======================================================= */

describe('Ring calculation helper contracts', () => {
  it('calculates inner circumference from diameter', () => {
    const calculate = requireUnitHelper(
      'calculateRingCircumference',
      'calculateRingInnerCircumference',
      'calculateCircumference',
      'diameterToCircumference',
    );

    expectWithinTolerance(calculate(18), 18 * Math.PI, REFERENCE_DIMENSION_TOLERANCE_MM);
  });

  it('calculates diameter from circumference', () => {
    const calculate = requireUnitHelper(
      'calculateRingDiameter',
      'circumferenceToDiameter',
      'calculateDiameterFromCircumference',
    );

    expectWithinTolerance(calculate(18 * Math.PI), 18, REFERENCE_DIMENSION_TOLERANCE_MM);
  });

  it('calculates the outer diameter of the default ring', () => {
    const calculate = requireUnitHelper(
      'calculateRingOuterDiameter',
      'calculateOuterDiameter',
      'getRingOuterDiameter',
    );

    expectWithinTolerance(calculate(18, 1.8), 21.6, REFERENCE_DIMENSION_TOLERANCE_MM);
  });

  it.each(RING_REGRESSION_FIXTURES)(
    'calculates analytical volume for $name',
    ({ innerDiameterMm, radialThicknessMm, bandWidthMm, expectedVolumeMm3 }) => {
      const calculate = requireUnitHelper(
        'calculateRingVolume',
        'calculateRingBandVolume',
        'calculateAnnularBandVolume',
      );

      const actual = calculate({
        innerDiameterMm,
        radialThicknessMm,
        bandWidthMm,
      });

      expectWithinTolerance(actual, expectedVolumeMm3, REFERENCE_VOLUME_TOLERANCE_MM3);

      expect(actual).toBeGreaterThan(0);
    },
  );
});

/* =========================================================
 * Analytical ring volume reference fixtures
 *
 * Independent reference tests verify conversion behavior
 * using known mathematical geometry volumes.
 *
 * They do not verify production B-rep generation.
 * ======================================================= */

describe('Analytical ring volume reference fixtures', () => {
  it.each(RING_REGRESSION_FIXTURES)(
    'matches independent reference volume for $name',
    ({ innerDiameterMm, radialThicknessMm, bandWidthMm, expectedVolumeMm3 }) => {
      const fixture = createAnalyticalRingFixture({
        innerDiameterMm,
        radialThicknessMm,
        bandWidthMm,
      });

      expectWithinTolerance(fixture.volumeMm3, expectedVolumeMm3, REFERENCE_VOLUME_TOLERANCE_MM3);

      expect(fixture.volumeMm3).toBeGreaterThan(0);

      expect(fixture.outerRadiusMm).toBeGreaterThan(fixture.innerRadiusMm);

      const convertedVolume = units.convertVolume(fixture.volumeMm3, 'mm3', 'cm3');

      expectApproximately(convertedVolume, expectedVolumeMm3 / 1000);
    },
  );

  it('matches the default ring analytical volume', () => {
    expectApproximately(DEFAULT_RING_FIXTURE.volumeMm3, 106.92 * Math.PI);
  });

  it('matches the CAD feasibility reference volume', () => {
    const fixture = createAnalyticalRingFixture({
      innerDiameterMm: 18,
      radialThicknessMm: 2,
      bandWidthMm: 5,
    });

    expectWithinTolerance(fixture.volumeMm3, 628.3185307179587, REFERENCE_VOLUME_TOLERANCE_MM3);
  });

  it('preserves volume during cubic-unit round trips', () => {
    const original = DEFAULT_RING_FIXTURE.volumeMm3;

    const volumeCm3 = units.convertVolume(original, 'mm3', 'cm3');

    const volumeIn3 = units.convertVolume(volumeCm3, 'cm3', 'in3');

    const restored = units.convertVolume(volumeIn3, 'in3', 'mm3');

    expectWithinTolerance(restored, original, REFERENCE_VOLUME_TOLERANCE_MM3);
  });

  it('scales analytical ring volume linearly with band width', () => {
    const first = createAnalyticalRingFixture({
      innerDiameterMm: 18,
      radialThicknessMm: 1.8,
      bandWidthMm: 3,
    });

    const second = createAnalyticalRingFixture({
      innerDiameterMm: 18,
      radialThicknessMm: 1.8,
      bandWidthMm: 6,
    });

    expectApproximately(second.volumeMm3, first.volumeMm3 * 2);
  });

  it('scales volume cubically under uniform dimension scaling', () => {
    const scale = 2;

    const scaled = createAnalyticalRingFixture({
      innerDiameterMm: DEFAULT_RING_FIXTURE.innerDiameterMm * scale,

      radialThicknessMm: DEFAULT_RING_FIXTURE.radialThicknessMm * scale,

      bandWidthMm: DEFAULT_RING_FIXTURE.bandWidthMm * scale,
    });

    expectApproximately(scaled.volumeMm3, DEFAULT_RING_FIXTURE.volumeMm3 * scale ** 3);
  });
});

/* =========================================================
 * Analytical mass and density consistency
 *
 * Synthetic density fixtures are intentionally used.
 * These tests do not establish verified material densities.
 * ======================================================= */

describe('Analytical jewellery mass consistency', () => {
  it('calculates reference mass from volume and density', () => {
    const volumeMm3 = 1000;

    const syntheticDensityGPerCm3 = 10;

    const volumeCm3 = units.convertVolume(volumeMm3, 'mm3', 'cm3');

    const massGrams = volumeCm3 * syntheticDensityGPerCm3;

    expectApproximately(massGrams, 10);
  });

  it('preserves mass consistency for the reference ring', () => {
    const volumeMm3 = DEFAULT_RING_FIXTURE.volumeMm3;

    const syntheticDensityGPerCm3 = 10;

    const volumeCm3 = units.convertVolume(volumeMm3, 'mm3', 'cm3');

    const massGrams = volumeCm3 * syntheticDensityGPerCm3;

    expectApproximately(massGrams, (106.92 * Math.PI * 10) / 1000);
  });

  it('preserves total mass across metal and gemstone units', () => {
    const metalMassGrams = 5;

    const gemstoneWeightCarats = 2.5;

    const gemstoneMassGrams = units.convertGemstoneWeight(gemstoneWeightCarats, 'ct', 'g');

    const totalMassGrams = metalMassGrams + gemstoneMassGrams;

    expectApproximately(totalMassGrams, 5.5);
  });

  it('preserves density after converting reference mass and volume', () => {
    const massGrams = 10;

    const volumeMm3 = 500;

    const volumeCm3 = units.convertVolume(volumeMm3, 'mm3', 'cm3');

    const densityGPerCm3 = massGrams / volumeCm3;

    expectApproximately(densityGPerCm3, 20);

    expectApproximately(units.convertDensity(densityGPerCm3, 'g/cm3', 'kg/m3'), 20000);
  });
});

/* =========================================================
 * Invalid conversion inputs
 *
 * Expected policy: reject invalid inputs by throwing.
 * Do not silently coerce strings, NaN or Infinity.
 * ======================================================= */

const CONVERTER_VALIDATION_CASES = [
  {
    name: 'Length',
    convert: units.convertLength,
    from: 'mm',
    to: 'cm',
  },

  {
    name: 'Angle',
    convert: units.convertAngle,
    from: 'deg',
    to: 'rad',
  },

  {
    name: 'Area',
    convert: units.convertArea,
    from: 'mm2',
    to: 'cm2',
  },

  {
    name: 'Volume',
    convert: units.convertVolume,
    from: 'mm3',
    to: 'cm3',
  },

  {
    name: 'Mass',
    convert: units.convertMass,
    from: 'g',
    to: 'kg',
  },

  {
    name: 'Density',
    convert: units.convertDensity,
    from: 'g/cm3',
    to: 'kg/m3',
  },

  {
    name: 'Gemstone weight',
    convert: units.convertGemstoneWeight,
    from: 'ct',
    to: 'g',
  },
];

describe('Default unit arguments', () => {
  it('uses configured defaults when conversion units are omitted', () => {
    expect(units.convertLength(1)).toBe(1);
    expect(units.convertAngle(Math.PI)).toBe(180);
    expect(units.convertArea(1)).toBe(1);
    expect(units.convertVolume(1)).toBe(1);
    expect(units.convertMass(1)).toBe(1);
    expect(units.convertDensity(1)).toBe(1);
    expect(units.convertGemstoneWeight(1)).toBe(1);
  });

  it('uses defaults for explicitly undefined unit arguments', () => {
    expectApproximately(units.convertLength(25.4, undefined, 'in'), 1);
    expectApproximately(units.convertLength(1, 'in', undefined), 25.4);
  });
});

describe('Invalid conversion input handling', () => {
  for (const fixture of CONVERTER_VALIDATION_CASES) {
    describe(fixture.name, () => {
      it.each(INVALID_NUMBERS)('rejects non-finite value %s', (value) => {
        expectRejected(() => {
          fixture.convert(value, fixture.from, fixture.to);
        });
      });

      it.each(INVALID_VALUE_TYPES.map((value) => [value]))(
        'rejects non-numeric value %j',
        (value) => {
          expectRejected(() => {
            fixture.convert(value, fixture.from, fixture.to);
          });
        },
      );

      it.each(['invalid', 'unsupported-unit', '', null, 123])(
        'rejects invalid source unit %s',
        (unit) => {
          expectRejected(() => {
            fixture.convert(10, unit, fixture.to);
          });
        },
      );

      it.each(['invalid', 'unsupported-unit', '', null, 123])(
        'rejects invalid destination unit %s',
        (unit) => {
          expectRejected(() => {
            fixture.convert(10, fixture.from, unit);
          });
        },
      );

      it('rejects an unknown identity conversion', () => {
        expectRejected(() => {
          fixture.convert(10, 'unknown-unit', 'unknown-unit');
        });
      });

      it('rejects non-finite identity conversion inputs', () => {
        expectRejected(() => {
          fixture.convert(Infinity, fixture.from, fixture.from);
        });
      });
    });
  }
});

/* =========================================================
 * Incompatible unit categories
 * ======================================================= */

describe('Incompatible measurement units', () => {
  it.each([
    [units.convertLength, 'mm', 'g'],
    [units.convertLength, 'mm', 'rad'],
    [units.convertAngle, 'deg', 'mm'],
    [units.convertArea, 'mm2', 'mm3'],
    [units.convertVolume, 'mm3', 'mm2'],
    [units.convertMass, 'g', 'mm'],
    [units.convertDensity, 'g/cm3', 'deg'],
    [units.convertGemstoneWeight, 'ct', 'mm'],
  ])('rejects incompatible conversion from %s to %s', (convert, fromUnit, toUnit) => {
    expectRejected(() => {
      convert(10, fromUnit, toUnit);
    });
  });
});

/* =========================================================
 * Numerical boundary conditions
 * ======================================================= */

describe('Numerical boundary conditions', () => {
  it('preserves a very small finite length', () => {
    expectApproximately(units.convertLength(1e-9, 'mm', 'cm'), 1e-10, 15);
  });

  it('preserves a small finite angular value', () => {
    expectApproximately(units.convertAngle(1e-8, 'rad', 'deg'), 1e-8 * (180 / Math.PI), 14);
  });

  it('converts large finite numerical values without unnecessary rounding', () => {
    expectRelativeAccuracy(units.convertLength(1e9, 'mm', 'cm'), 1e8);
  });

  it('preserves a large finite volume', () => {
    expectRelativeAccuracy(units.convertVolume(1e9, 'mm3', 'cm3'), 1e6);
  });

  it('rejects numerical overflow during length conversion', () => {
    expectRejected(() => {
      units.convertLength(Number.MAX_VALUE, 'in', 'mm');
    });
  });

  it('rejects numerical overflow during volume conversion', () => {
    expectRejected(() => {
      units.convertVolume(Number.MAX_VALUE, 'cm3', 'mm3');
    });
  });

  it('rejects numerical overflow during mass conversion', () => {
    expectRejected(() => {
      units.convertMass(Number.MAX_VALUE, 'kg', 'g');
    });
  });

  it('keeps zero separate from invalid numeric input', () => {
    expect(units.isFiniteNumber(0)).toBe(true);

    expect(units.isFiniteNumber(null)).toBe(false);

    expect(units.isFiniteNumber(undefined)).toBe(false);

    expect(units.isFiniteNumber(NaN)).toBe(false);
  });
});

/* =========================================================
 * Deterministic numerical regression fixtures
 *
 * Fixed inputs are used instead of Math.random().
 * ======================================================= */

const DETERMINISTIC_LENGTH_VALUES = Object.freeze([
  0.0001, 0.001, 0.01, 0.0254, 0.1, 0.125, 0.2, 0.5, 1, 1.23456789, 1.8, 2.54, 3, 5, 9, 10, 12.7,
  16, 18, 18.123456789, 20, 21.6, 25.4, 50.8, 100, 250, 500, 1000,
]);

describe('Deterministic numerical regression', () => {
  it.each(DETERMINISTIC_LENGTH_VALUES)('preserves canonical length %s mm', (value) => {
    const centimeters = units.convertLength(value, 'mm', 'cm');

    const inches = units.convertLength(centimeters, 'cm', 'in');

    const millimeters = units.convertLength(inches, 'in', 'mm');

    expectRelativeAccuracy(millimeters, value);
  });

  it.each(DETERMINISTIC_LENGTH_VALUES)(
    'preserves dimensional area consistency for %s mm',
    (lengthMm) => {
      const lengthCm = units.convertLength(lengthMm, 'mm', 'cm');

      const convertedArea = units.convertArea(lengthMm ** 2, 'mm2', 'cm2');

      expectRelativeAccuracy(convertedArea, lengthCm ** 2);
    },
  );

  it.each(DETERMINISTIC_LENGTH_VALUES)(
    'preserves dimensional volume consistency for %s mm',
    (lengthMm) => {
      const lengthCm = units.convertLength(lengthMm, 'mm', 'cm');

      const convertedVolume = units.convertVolume(lengthMm ** 3, 'mm3', 'cm3');

      expectRelativeAccuracy(convertedVolume, lengthCm ** 3);
    },
  );

  it('produces identical results for identical inputs', () => {
    const results = Array.from({ length: 100 }, () =>
      units.convertLength(18.123456789, 'mm', 'in'),
    );

    for (const result of results) {
      expect(result).toBe(results[0]);
    }
  });

  it('preserves additive length conversion consistency', () => {
    const first = 18.123456;

    const second = 1.876544;

    const combined = units.convertLength(first + second, 'mm', 'in');

    const separate =
      units.convertLength(first, 'mm', 'in') + units.convertLength(second, 'mm', 'in');

    expectApproximately(combined, separate);
  });

  it('preserves multiplicative scaling consistency', () => {
    const original = 18.123456;

    const scale = 2.5;

    const converted = units.convertLength(original * scale, 'mm', 'in');

    const expected = units.convertLength(original, 'mm', 'in') * scale;

    expectApproximately(converted, expected);
  });
});

/* =========================================================
 * CAD coordinate-system configuration
 * ======================================================= */

describe('Canonical CAD coordinate system', () => {
  it('uses a right-handed coordinate system', () => {
    expect(appConfig.camera.coordinateSystem.handedness).toBe('right');
  });

  it('uses Z as the vertical axis', () => {
    expect(appConfig.camera.coordinateSystem.upAxis).toBe('Z');
  });

  it('uses the canonical Z-up vector', () => {
    expect(appConfig.camera.coordinateSystem.upVector).toEqual([0, 0, 1]);
  });

  it('uses the XY plane as the default grid plane', () => {
    expect(appConfig.grid.plane).toBe('XY');
  });

  it('uses a positive grid snap increment', () => {
    expect(appConfig.grid.snapping.positionMm).toBeGreaterThan(0);
  });

  it('uses a positive angular snap increment', () => {
    expect(appConfig.grid.snapping.rotationRad).toBeGreaterThan(0);
  });
});

/* =========================================================
 * Geometry authority and manufacturing verification
 *
 * These assertions verify configuration policies only.
 * They do not initialize OpenCascade.js or execute
 * native geometry operations.
 * ======================================================= */

describe('Geometry verification boundaries', () => {
  it('keeps exact B-rep geometry authoritative', () => {
    expect(appConfig.kernel.geometryAuthority.exactGeometry).toBe('brep');
  });

  it('does not treat rendering meshes as authoritative', () => {
    expect(appConfig.kernel.geometryAuthority.meshIsAuthoritative).toBe(false);
  });

  it('does not claim manufacturing-certified tolerances', () => {
    expect(appConfig.tolerances.manufacturingCertified).toBe(false);
  });

  it('does not claim manufacturing certification', () => {
    expect(appConfig.manufacturing.certified).toBe(false);
  });

  it('blocks unverified production export', () => {
    expect(appConfig.manufacturing.exportPolicy.allowUnverifiedProductionExport).toBe(false);
  });

  it('requires server validation for production export', () => {
    expect(appConfig.manufacturing.exportPolicy.requireServerValidation).toBe(true);
  });

  it('requires approved revisions for production export', () => {
    expect(appConfig.manufacturing.exportPolicy.requireApprovedRevision).toBe(true);
  });

  it('keeps numerical measurement independent of native kernel initialization', () => {
    expectApproximately(units.convertLength(1, 'in', 'mm'), 25.4);

    expectApproximately(units.convertAngle(180, 'deg', 'rad'), Math.PI);

    expectApproximately(units.convertVolume(1, 'cm3', 'mm3'), 1000);
  });
});
