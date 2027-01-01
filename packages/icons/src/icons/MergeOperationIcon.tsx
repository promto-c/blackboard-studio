import React, { useId } from 'react';

/**
 * Compact, reusable Merge operation glyphs.
 *
 * A = Additional (upper-left), B = Base (lower-right). Both use the current theme color.
 * Compositing glyphs visualize the full operation at Mix 100% with opaque inputs.
 * Other operations use semantic marks, not misleading Porter-Duff coverage diagrams.
 *
 * Serialized modes intentionally mirror Merge's persisted operator IDs without
 * depending on the editor/types package.
 */
export const MERGE_OPERATION_ICON_MODES = [
  'normal',
  'under',
  'in',
  'out',
  'atop',
  'xor',
  'stencil',
  'mask',
  'copy',
  'add',
  'minus',
  'from',
  'multiply',
  'screen',
  'difference',
  'max',
  'min',
  'divide',
  'overlay',
  'soft_light',
  'hard_light',
  'color_dodge',
  'color_burn',
  'exclusion',
  'disjoint_over',
  'conjoint_over',
  'hypot',
] as const;

export type MergeOperationIconMode = (typeof MERGE_OPERATION_ICON_MODES)[number];

type IconProps = { className?: string };

const PORTER_DUFF_MODES: readonly MergeOperationIconMode[] = [
  'normal',
  'under',
  'in',
  'out',
  'atop',
  'xor',
  'stencil',
  'mask',
  'copy',
];

/** Neutral coverage diagrams based on overlapping opaque A/B shapes.
 * Filled regions show contributions to the result; thin outlines show input extents.
 * All visible fills and strokes inherit currentColor from the surrounding UI.
 */
function CoverageGlyph({
  mode,
  clipB,
  maskOutB,
  maskOutA,
  clipA,
}: {
  mode: MergeOperationIconMode;
  clipB: string;
  maskOutB: string;
  maskOutA: string;
  clipA: string;
}) {
  const base = (opacity = 0.72) => (
    <rect
      x="8"
      y="8"
      width="13"
      height="13"
      rx="2"
      fill="currentColor"
      fillOpacity={opacity}
      data-merge-result-region="base"
    />
  );
  const additional = (opacity = 0.9) => (
    <rect
      x="3"
      y="3"
      width="13"
      height="13"
      rx="2"
      fill="currentColor"
      fillOpacity={opacity}
      data-merge-result-region="additional"
    />
  );
  const guides = (
    <>
      <rect
        x="3"
        y="3"
        width="13"
        height="13"
        rx="2"
        stroke="currentColor"
        strokeOpacity=".48"
        strokeWidth="1.2"
        fill="none"
        data-merge-guide="additional"
      />
      <rect
        x="8"
        y="8"
        width="13"
        height="13"
        rx="2"
        stroke="currentColor"
        strokeOpacity=".48"
        strokeWidth="1.2"
        fill="none"
        data-merge-guide="base"
      />
    </>
  );

  switch (mode) {
    case 'normal':
      return (
        <>
          {base(0.33)}
          {additional(0.94)}
          {guides}
        </>
      );
    case 'under':
      return (
        <>
          {additional(0.33)}
          {base(0.94)}
          {guides}
        </>
      );
    case 'in':
      return (
        <>
          <g clipPath={`url(#${clipB})`}>{additional()}</g>
          {guides}
        </>
      );
    case 'out':
      return (
        <>
          <g mask={`url(#${maskOutB})`}>{additional()}</g>
          {guides}
        </>
      );
    case 'atop':
      return (
        <>
          {base(0.42)}
          <g clipPath={`url(#${clipB})`}>{additional()}</g>
          {guides}
        </>
      );
    case 'xor':
      return (
        <>
          <g mask={`url(#${maskOutA})`}>{base()}</g>
          <g mask={`url(#${maskOutB})`}>{additional()}</g>
          {guides}
        </>
      );
    case 'stencil':
      return (
        <>
          <g mask={`url(#${maskOutA})`}>{base(0.94)}</g>
          {guides}
        </>
      );
    case 'mask':
      return (
        <>
          <g clipPath={`url(#${clipA})`}>{base(0.94)}</g>
          {guides}
        </>
      );
    case 'copy':
      return (
        <>
          {additional(0.94)}
          {guides}
        </>
      );
    default:
      return null;
  }
}

/** Symbolic marks for color/math/technical operators (coverage is retained). */
function BlendGlyph({ mode }: { mode: MergeOperationIconMode }) {
  const common = {
    stroke: 'currentColor',
    strokeWidth: 2.1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  let mark: React.ReactNode;
  switch (mode) {
    case 'add':
      mark = <path d="M12 7v10M7 12h10" {...common} />;
      break;
    case 'minus':
      mark = <path d="M6.5 12h11" {...common} />;
      break;
    case 'from':
      mark = <path d="M7 12h11M10 9l-3 3 3 3" {...common} />;
      break;
    case 'multiply':
      mark = <path d="M8 8l8 8M16 8l-8 8" {...common} />;
      break;
    case 'screen':
      mark = (
        <>
          <circle cx="12" cy="12" r="3" stroke={'currentColor'} strokeWidth="1.5" />
          <path
            d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2M6.6 6.6 8 8M16 16l1.4 1.4M17.4 6.6 16 8M8 16l-1.4 1.4"
            {...common}
            strokeWidth="1.5"
          />
        </>
      );
      break;
    case 'difference':
      mark = <path d="M7 9h10M7 15h10M15.5 6.5l-7 11" {...common} />;
      break;
    case 'max':
      mark = <path d="M7 15l5-6 5 6M12 9v9" {...common} />;
      break;
    case 'min':
      mark = <path d="M7 9l5 6 5-6M12 6v9" {...common} />;
      break;
    case 'divide':
      mark = (
        <>
          <path d="M7 12h10" {...common} />
          <circle cx="12" cy="7.5" r="1.4" fill={'currentColor'} />
          <circle cx="12" cy="16.5" r="1.4" fill={'currentColor'} />
        </>
      );
      break;
    case 'overlay':
      mark = (
        <>
          <path d="M6 12h12" {...common} />
          <path d="M6 10V7h12v3M6 14v3h12v-3" {...common} strokeWidth="1.2" />
          <path d="M7.5 9l9 6" {...common} strokeWidth="1.5" />
        </>
      );
      break;
    case 'soft_light':
      mark = (
        <>
          <circle cx="11" cy="12" r="4.4" fill="currentColor" fillOpacity=".22" />
          <path d="M6 14c1.8-5 5-7 10-5M8 18c3-3 5-3 9-3" {...common} strokeWidth="1.5" />
        </>
      );
      break;
    case 'hard_light':
      mark = (
        <path
          d="M13 5 7.5 13h4l-1 6 6-9h-4z"
          fill="currentColor"
          stroke={'currentColor'}
          strokeWidth=".9"
          strokeLinejoin="round"
        />
      );
      break;
    case 'color_dodge':
      mark = (
        <>
          <path d="M12 17V8m-4 4 4-4 4 4" {...common} />
          <path d="M6 6l1 1M18 6l-1 1M12 4.5v1.5" {...common} strokeWidth="1.3" />
        </>
      );
      break;
    case 'color_burn':
      mark = (
        <>
          <path d="M12 7v9m-4-4 4 4 4-4" {...common} />
          <path d="M7 19h10" {...common} strokeWidth="1.5" />
        </>
      );
      break;
    case 'exclusion':
      mark = (
        <>
          <path d="M7 7l10 10M17 7 7 17" {...common} strokeWidth="1.7" />
          <circle
            cx="12"
            cy="12"
            r="6.6"
            stroke={'currentColor'}
            strokeWidth="1"
            fill="none"
            strokeDasharray="2 2"
          />
        </>
      );
      break;
    case 'disjoint_over':
      mark = (
        <>
          <path d="M6 7v10M18 7v10" {...common} />
          <path d="M9.5 9.5h5M9.5 14.5h5" {...common} strokeWidth="1.3" />
        </>
      );
      break;
    case 'conjoint_over':
      mark = (
        <>
          <rect
            x="6.5"
            y="7"
            width="8"
            height="8"
            rx="1.2"
            stroke={'currentColor'}
            strokeWidth="1.5"
            fill="none"
          />
          <rect
            x="9.5"
            y="10"
            width="8"
            height="8"
            rx="1.2"
            stroke={'currentColor'}
            strokeWidth="1.5"
            fill="none"
          />
          <rect x="9.5" y="10" width="5" height="5" fill="currentColor" fillOpacity=".78" />
        </>
      );
      break;
    case 'hypot':
      mark = (
        <>
          <path d="M7 7v10h10L7 7z" {...common} />
          <path d="M10 17v-3h-3" {...common} strokeWidth="1.2" />
        </>
      );
      break;
    default:
      mark = null;
  }

  return (
    <>
      <rect
        x="3"
        y="4"
        width="15"
        height="15"
        rx="2"
        fill="currentColor"
        fillOpacity=".38"
        stroke={'currentColor'}
        strokeOpacity=".5"
        strokeWidth="1"
      />
      <rect
        x="8"
        y="7"
        width="13"
        height="13"
        rx="2"
        stroke="currentColor"
        strokeOpacity=".45"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity=".12"
      />
      <rect x="5.5" y="5.5" width="13" height="13" rx="3" fill="currentColor" fillOpacity=".07" />
      {mark}
    </>
  );
}

/** Draws a consistent 24px SVG icon for each Merge operation. */
export function MergeOperationIcon({
  mode,
  className,
}: IconProps & { mode: MergeOperationIconMode }) {
  const prefix = useId().replace(/:/g, '');
  const clipB = `${prefix}-merge-clip-b`;
  const clipA = `${prefix}-merge-clip-a`;
  const maskOutB = `${prefix}-merge-out-b`;
  const maskOutA = `${prefix}-merge-out-a`;
  const isCoverage = PORTER_DUFF_MODES.includes(mode);
  const needsCutouts =
    mode === 'in' ||
    mode === 'out' ||
    mode === 'atop' ||
    mode === 'xor' ||
    mode === 'stencil' ||
    mode === 'mask';
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
      data-merge-operation-icon={mode}
    >
      {needsCutouts ? (
        <defs>
          <clipPath id={clipB}>
            <rect x="8" y="8" width="13" height="13" rx="2" />
          </clipPath>
          <clipPath id={clipA}>
            <rect x="3" y="3" width="13" height="13" rx="2" />
          </clipPath>
          <mask id={maskOutB} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
            <rect width="24" height="24" fill="white" />
            <rect x="8" y="8" width="13" height="13" rx="2" fill="black" />
          </mask>
          <mask id={maskOutA} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
            <rect width="24" height="24" fill="white" />
            <rect x="3" y="3" width="13" height="13" rx="2" fill="black" />
          </mask>
        </defs>
      ) : null}
      {isCoverage ? (
        <CoverageGlyph
          mode={mode}
          clipB={clipB}
          clipA={clipA}
          maskOutB={maskOutB}
          maskOutA={maskOutA}
        />
      ) : (
        <BlendGlyph mode={mode} />
      )}
    </svg>
  );
}

/** Stable component identity for sliding segmented control options. */
export function createMergeOperationIcon(
  mode: MergeOperationIconMode,
): React.ComponentType<IconProps> {
  function NamedMergeOperationIcon({ className }: IconProps) {
    return <MergeOperationIcon mode={mode} className={className} />;
  }
  NamedMergeOperationIcon.displayName = `MergeOperationIcon(${mode})`;
  return NamedMergeOperationIcon;
}
