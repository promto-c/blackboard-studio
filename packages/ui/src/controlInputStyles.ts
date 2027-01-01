const CONTROL_INPUT_BASE_CLASS =
  'bb-control-input box-border rounded-lg border border-white/10 bg-white/[0.06] text-gray-200 outline-none hover:border-white/15 hover:bg-white/[0.08]';

export const CONTROL_INPUT_SURFACE_CLASS = `${CONTROL_INPUT_BASE_CLASS} focus-visible:border-primary-400/40 focus-visible:ring-2 focus-visible:ring-primary-400/20 disabled:opacity-55`;

export const CONTROL_INPUT_CONTAINER_CLASS = `${CONTROL_INPUT_BASE_CLASS} focus-within:border-primary-400/40 focus-within:ring-2 focus-within:ring-primary-400/20`;

export const DEFAULT_CONTROL_INPUT_CLASS = `${CONTROL_INPUT_SURFACE_CLASS} block w-full min-w-0`;

/** Compact text-entry surface; separate from numeric, select and button chrome. */
export const TEXT_INPUT_SURFACE_CLASS =
  'bb-text-input rounded-[8px] border-0 bg-[#121212] hover:border-0 focus-visible:border-0 focus-visible:ring-0';

/** Native numeric inputs and composite NumberField share the same recessed well. */
export const RECESSED_NUMBER_SURFACE_CLASS =
  'bb-recessed-number-surface box-border rounded-[8px] border-0 bg-[#121212]';

/** The same neutral inset well for native and composed multiline editors. */
export const RECESSED_MULTILINE_SURFACE_CLASS =
  'bb-recessed-multiline-surface box-border rounded-[8px] border-0 bg-[#121212]';
