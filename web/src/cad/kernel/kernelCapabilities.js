export const KERNEL_CAPABILITIES_VERSION = "1.0.0";
export const KERNEL_CAPABILITY_VERSION = KERNEL_CAPABILITIES_VERSION;

export const KERNEL_CAPABILITIES = Object.freeze({
  kernelInitialized: false,
  exactCad: false,
  geometryWorker: false,
  manufacturingValidation: false,
  geometryExport: false,
});
